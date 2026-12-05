const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Category = require("../models/Category");
const Product = require("../models/Product");
const ProductRow = require("../models/ProductRow");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const sourcePath = process.env.CATALOGUE_AUDIT_FIXES_PATH || path.resolve(__dirname, "../../../frontend/public/omsons_catalogue_audit_fixes.json");
const dryRun = process.argv.includes("--dry-run");

function clean(value) {
  return String(value ?? "").replace(/\u00c2/g, "").trim();
}

function normalize(value) {
  return clean(value).replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

function formatColumn(value) {
  const normalized = clean(value).replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim();
  return normalized.split(/\s+/).map((part) => {
    const lower = part.toLowerCase();
    if (lower === "ml") return "mL";
    if (lower === "mm") return "mm";
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(" ");
}

function buildRows(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const specKeys = [...new Set(variants.flatMap((variant) => Object.keys(variant.specs || {}).map(clean).filter(Boolean)))];
  const columns = ["Cat. No.", ...specKeys.map(formatColumn)];
  if (variants.some((variant) => clean(variant.packUnit))) columns.push("Pack Unit");

  const rows = variants.map((variant, index) => {
    const values = { "Cat. No.": clean(variant.catalogueId || variant.sku || variant.id) };
    specKeys.forEach((key) => { values[formatColumn(key)] = clean(variant.specs?.[key]); });
    if (clean(variant.packUnit)) values["Pack Unit"] = clean(variant.packUnit);
    return { values, sortOrder: index + 1 };
  }).filter((row) => row.values["Cat. No."]);

  return { columns: [...new Set(columns)], rows };
}

function catalogueNumber(row) {
  const key = Object.keys(row.values || {}).find((name) => /^cat\.?\s*no/i.test(name));
  return key ? clean(row.values[key]) : "";
}

function mergeColumns(existing, incoming) {
  const result = [...(existing || [])];
  const seen = new Set();
  const uniqueResult = [];
  for (const column of result) {
    const key = normalize(column);
    if (!seen.has(key)) {
      uniqueResult.push(column);
      seen.add(key);
    }
  }
  for (const column of incoming || []) {
    if (!seen.has(normalize(column))) {
      uniqueResult.push(column);
      seen.add(normalize(column));
    }
  }
  return uniqueResult;
}

function mergeValues(existing, incoming) {
  const merged = {};
  const keysByNormalizedName = new Map();
  for (const [key, value] of Object.entries(existing || {})) {
    const normalizedKey = normalize(key);
    if (!keysByNormalizedName.has(normalizedKey)) {
      keysByNormalizedName.set(normalizedKey, key);
      merged[key] = value;
    }
  }
  for (const [key, value] of Object.entries(incoming || {})) {
    if (!clean(value)) continue;
    const normalizedKey = normalize(key);
    const targetKey = keysByNormalizedName.get(normalizedKey) || key;
    keysByNormalizedName.set(normalizedKey, targetKey);
    merged[targetKey] = value;
  }
  return merged;
}

async function run() {
  if (!fs.existsSync(sourcePath)) throw new Error(`Audit fixes file not found: ${sourcePath}`);
  const payload = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  const fixes = Array.isArray(payload.products) ? payload.products : [];
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  const [products, categories, rows] = await Promise.all([
    Product.find({}).lean(),
    Category.find({}).select("_id slug name").lean(),
    ProductRow.find({}).select("_id productId values sortOrder isActive").lean(),
  ]);
  const categoryBySlug = new Map(categories.map((category) => [normalize(category.slug), category]));
  const rowsByProduct = new Map();
  const productByCatalogueNumber = new Map();
  rows.forEach((row) => {
    const id = String(row.productId);
    const list = rowsByProduct.get(id) || [];
    list.push(row);
    rowsByProduct.set(id, list);
    const number = catalogueNumber(row);
    if (number) productByCatalogueNumber.set(number, id);
  });
  products.forEach((product) => (product.catalogueNumbers || []).forEach((number) => productByCatalogueNumber.set(clean(number), String(product._id))));

  const productBySlug = new Map(products.map((product) => [normalize(product.slug), product]));
  const productByName = new Map(products.map((product) => [normalize(product.name), product]));
  const stats = { sourceProducts: fixes.length, matchedProducts: 0, createdProducts: 0, productsUpdated: 0, rowsAdded: 0, rowsUpdated: 0, duplicateRowsSkipped: 0 };
  const pendingRows = [];

  for (const fix of fixes) {
    const { columns, rows: incomingRows } = buildRows(fix);
    const incomingNumbers = incomingRows.map(catalogueNumber).filter(Boolean);
    const matchedId = incomingNumbers.map((number) => productByCatalogueNumber.get(number)).find(Boolean);
    const product = productBySlug.get(normalize(fix.slug))
      || productByName.get(normalize(fix.name))
      || (matchedId ? products.find((item) => String(item._id) === matchedId) : null);
    const category = categoryBySlug.get(normalize(fix.categorySlug));
    const productId = product?._id || new mongoose.Types.ObjectId();
    const nextColumns = mergeColumns(product?.tableColumns, columns);
    const nextCatalogueNumbers = [...new Set([...(product?.catalogueNumbers || []), ...incomingNumbers])];
    const productUpdate = {
      categoryId: category?._id || product?.categoryId,
      name: clean(fix.name) || product?.name,
      slug: product?.slug || clean(fix.slug),
      tableColumns: nextColumns,
      catalogueNumbers: nextCatalogueNumbers,
      variantCount: Math.max(Number(product?.variantCount) || 0, incomingRows.length),
      description: product?.description || clean(fix.description),
      bulletPoints: product?.bulletPoints?.length ? product.bulletPoints : (fix.points || []).map(clean).filter(Boolean),
      isActive: product?.isActive !== false,
    };

    if (product) stats.matchedProducts += 1;
    else stats.createdProducts += 1;
    if (product && (nextColumns.length !== (product.tableColumns || []).length || incomingRows.length)) stats.productsUpdated += 1;

    const existingRows = rowsByProduct.get(String(productId)) || [];
    const existingByNumber = new Map(existingRows.map((row) => [catalogueNumber(row), row]));
    for (const incomingRow of incomingRows) {
      const number = catalogueNumber(incomingRow);
      const existing = existingByNumber.get(number);
      if (existing) stats.rowsUpdated += 1;
      else stats.rowsAdded += 1;
      pendingRows.push({ productId, existing, values: mergeValues(existing?.values, incomingRow.values), sortOrder: incomingRow.sortOrder, isActive: true });
    }

    if (!dryRun) {
      await Product.findByIdAndUpdate(productId, productUpdate, { upsert: true, setDefaultsOnInsert: true, new: true });
      for (const row of pendingRows.splice(0)) {
        if (row.existing) await ProductRow.updateOne({ _id: row.existing._id }, { $set: { values: row.values, sortOrder: row.sortOrder, isActive: true } });
        else await ProductRow.create({ productId: row.productId, values: row.values, sortOrder: row.sortOrder, isActive: true });
      }
    }
  }

  console.log(JSON.stringify({ dryRun, sourcePath, stats }, null, 2));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.stack || error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
