const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("../models/Product");
const ProductRow = require("../models/ProductRow");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const sourcePath = process.argv.find((arg) => arg.toLowerCase().endsWith(".json")) || "C:\\Users\\jainh\\Downloads\\omsons_products_matched_to_catalogue.json";
const dryRun = process.argv.includes("--dry-run");

function clean(value) { return String(value ?? "").trim(); }
function normalize(value) { return clean(value).toLowerCase().replace(/[â€™â€˜â€œâ€]/g, "'").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " "); }
function rowNumber(row) { return clean(row.values?.["Cat. No."] || row.values?.["Cat No"] || row.values?.catalogueId); }

async function run() {
  const payload = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const [products, rows] = await Promise.all([Product.find({}).lean(), ProductRow.find({}).lean()]);
  const byId = new Map(products.map((item) => [String(item._id), item]));
  const byName = new Map(products.map((item) => [normalize(item.name), item]));
  const bySlug = new Map(products.map((item) => [clean(item.slug), item]));
  const rowGroups = new Map();
  rows.forEach((row) => { const key = String(row.productId); const group = rowGroups.get(key) || []; group.push(row); rowGroups.set(key, group); });
  const stats = { sourceProducts: payload.products.length, matchedProducts: 0, skippedProducts: 0, rowsAdded: 0, rowsUpdated: 0, productsUpdated: 0, unresolved: [], dryRun };

  for (const item of payload.products) {
    const reviewId = item.databaseProductIdsToReview?.[0];
    const product = (reviewId && byId.get(String(reviewId))) || bySlug.get(clean(item.originalSlug)) || byName.get(normalize(item.reportedDatabaseProduct || item.product));
    if (!product) { stats.skippedProducts += 1; stats.unresolved.push(item.product); continue; }
    stats.matchedProducts += 1;
    const productRows = rowGroups.get(String(product._id)) || [];
    const rowsByNumber = new Map(productRows.map((row) => [rowNumber(row), row]));
    const fieldKeys = Object.values(item.matchingDatabaseFieldKeys || item.catalogueFieldKeys || {});
    const nextColumns = [...new Set([...(product.tableColumns || []), ...fieldKeys, ...(item.requestedColumns || [])])];
    if (!dryRun && (nextColumns.length !== (product.tableColumns || []).length || item.requiresDatabaseIdentityReview)) {
      await Product.updateOne({ _id: product._id }, { $set: { tableColumns: nextColumns, name: clean(item.product).replace(/â€™/g, "’").replace(/â€”/g, "—").replace(/Â°C/g, "°C") } });
      stats.productsUpdated += 1;
    }
    for (const [index, variant] of (item.variants || []).entries()) {
      const number = clean(variant.catalogueId);
      if (!number) continue;
      const existing = rowsByNumber.get(number);
      const values = { ...(existing?.values || {}) };
      Object.entries(variant.specs || {}).forEach(([key, value]) => { if (clean(value)) values[key] = clean(value); });
      if (clean(variant.packUnit)) values.packUnit = clean(variant.packUnit);
      if (existing) stats.rowsUpdated += 1; else stats.rowsAdded += 1;
      if (!dryRun) {
        if (existing) await ProductRow.updateOne({ _id: existing._id }, { $set: { values, sortOrder: existing.sortOrder || index + 1, isActive: true } });
        else await ProductRow.create({ productId: product._id, values: { "Cat. No.": number, ...values }, sortOrder: index + 1, isActive: true });
      }
    }
  }
  console.log(JSON.stringify(stats, null, 2));
  await mongoose.disconnect();
}

run().catch(async (error) => { console.error(error.stack || error.message); await mongoose.disconnect().catch(() => {}); process.exitCode = 1; });
