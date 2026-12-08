const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("../models/Product");
const ProductRow = require("../models/ProductRow");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const csvPath = process.argv[2] || "C:\\Users\\jainh\\Downloads\\omsons_product_table_columns_and_rows.csv";
const reportPath = process.argv[3] || path.resolve(__dirname, "../../../catalogue-audit-report.json");
const markdownReportPath = reportPath.replace(/\.json$/i, ".md");

function parseCsv(text) {
  const records = [];
  let record = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];

    if (character === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
      continue;
    }
    if (character === '"') {
      quoted = !quoted;
      continue;
    }
    if (character === "," && !quoted) {
      record.push(value);
      value = "";
      continue;
    }
    if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      record.push(value);
      if (record.some((item) => item.trim())) records.push(record);
      record = [];
      value = "";
      continue;
    }
    value += character;
  }

  if (value || record.length) {
    record.push(value);
    records.push(record);
  }

  const headers = records.shift() || [];
  return records.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] || ""])));
}

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[’‘“”°]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeColumn(value) {
  let key = normalize(value).replace(/\s+/g, "");
  key = key.replace(/(mml|ml|mm|kw|w|l|rpm|hz|v|h)$/i, "");
  if (key === "description") key = "descriptions";
  const aliases = {
    catno: "catno",
    cataloguenumber: "catno",
    packunit: "packunit",
    lengthapprox: "approxlength",
    dia1: "diameter1",
    dia2: "diameter2",
    flaskod: "flaskouterdiameter",
    neckod: "neckouterdiameter",
    od: "outerdiameter",
    approxod: "approxouterdiameter",
  };
  return aliases[key] || key;
}

function splitValues(value) {
  return String(value || "")
    .split(" | ")
    .map((item) => item.trim())
    .filter(Boolean);
}

function rowCatalogueNumbers(row) {
  return Object.entries(row.values || {})
    .filter(([key]) => /^cat\.?\s*no/i.test(key.trim()))
    .map(([, value]) => String(value || "").trim())
    .filter(Boolean);
}

function normalizedColumns(columns) {
  return new Set((columns || []).map((column) => normalizeColumn(column)).filter(Boolean));
}

async function run() {
  if (!fs.existsSync(csvPath)) throw new Error(`CSV file not found: ${csvPath}`);

  const csvProducts = parseCsv(fs.readFileSync(csvPath, "utf8"));
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  const [databaseProducts, databaseRows] = await Promise.all([
    Product.find({}).select("name slug catalogueNumbers tableColumns categoryId parentCategory subcategory").lean(),
    ProductRow.find({ isActive: true }).select("productId values").lean(),
  ]);

  const rowsByProductId = new Map();
  const databaseIds = new Set();
  databaseRows.forEach((row) => {
    const productId = String(row.productId);
    const rows = rowsByProductId.get(productId) || [];
    rows.push(row);
    rowsByProductId.set(productId, rows);
    rowCatalogueNumbers(row).forEach((number) => databaseIds.add(number));
  });

  const productByCatalogueNumber = new Map();
  databaseProducts.forEach((product) => {
    (product.catalogueNumbers || []).forEach((number) => productByCatalogueNumber.set(String(number).trim(), product));
  });
  rowsByProductId.forEach((rows, productId) => {
    const product = databaseProducts.find((item) => String(item._id) === productId);
    rows.flatMap(rowCatalogueNumbers).forEach((number) => {
      if (product) productByCatalogueNumber.set(number, product);
    });
  });

  const productByName = new Map(databaseProducts.map((product) => [normalize(product.name), product]));
  const matchedProductIds = new Set();
  const missingProducts = [];
  const missingVariantRows = [];
  const missingColumns = [];
  const incompleteRows = [];
  const csvMatchesByDatabaseProduct = new Map();

  for (const csvProduct of csvProducts) {
    const expectedIds = splitValues(csvProduct["Row Catalogue Numbers"]);
    const matchedById = expectedIds.map((id) => productByCatalogueNumber.get(id)).find(Boolean);
    const databaseProduct = matchedById || productByName.get(normalize(csvProduct["Product Name"]));

    if (!databaseProduct) {
      missingProducts.push({
        product: csvProduct["Product Name"],
        category: csvProduct.Category,
        subcategory: csvProduct.Subcategory,
        expectedVariantRows: Number(csvProduct["Variant Rows"]) || 0,
        catalogueNumbers: expectedIds,
      });
      continue;
    }

    const productId = String(databaseProduct._id);
    matchedProductIds.add(productId);
    const matchedCsvProducts = csvMatchesByDatabaseProduct.get(productId) || [];
    matchedCsvProducts.push(csvProduct["Product Name"]);
    csvMatchesByDatabaseProduct.set(productId, matchedCsvProducts);
    const actualRows = rowsByProductId.get(productId) || [];
    const actualIds = new Set(actualRows.flatMap(rowCatalogueNumbers));
    const productMissingIds = expectedIds.filter((id) => !actualIds.has(id));
    if (productMissingIds.length) {
      missingVariantRows.push({
        product: csvProduct["Product Name"],
        databaseProduct: databaseProduct.name,
        expectedVariantRows: expectedIds.length,
        actualVariantRows: actualRows.length,
        missingCatalogueNumbers: productMissingIds,
      });
    }

    const expectedColumns = splitValues(csvProduct["Column Headings"]);
    const actualColumnSet = normalizedColumns(databaseProduct.tableColumns);
    const productMissingColumns = expectedColumns.filter((column) => !actualColumnSet.has(normalizeColumn(column)));
    if (productMissingColumns.length) {
      missingColumns.push({
        product: csvProduct["Product Name"],
        databaseProduct: databaseProduct.name,
        expectedColumns,
        missingColumns: productMissingColumns,
        databaseColumns: databaseProduct.tableColumns || [],
      });
    }

    if (actualRows.length < expectedIds.length) {
      incompleteRows.push({
        product: csvProduct["Product Name"],
        expectedRows: expectedIds.length,
        actualRows: actualRows.length,
      });
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    source: csvPath,
    summary: {
      csvProducts: csvProducts.length,
      databaseProducts: databaseProducts.length,
      databaseVariantRows: databaseRows.length,
      matchedProducts: matchedProductIds.size,
      missingProducts: missingProducts.length,
      productsWithMissingVariantRows: missingVariantRows.length,
      productsWithMissingColumns: missingColumns.length,
      productsWithIncompleteRowCounts: incompleteRows.length,
      databaseProductsMatchedToMultipleCsvProducts: [...csvMatchesByDatabaseProduct.values()].filter((items) => items.length > 1).length,
    },
    missingProducts,
    missingVariantRows,
    missingColumns,
    incompleteRows,
    duplicateProductMatches: [...csvMatchesByDatabaseProduct.entries()]
      .filter(([, items]) => items.length > 1)
      .map(([databaseProductId, csvProductNames]) => ({ databaseProductId, csvProductNames })),
  };

  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  const markdown = [
    "# Catalogue Audit Report",
    "",
    `Generated: ${report.generatedAt}`,
    "",
    "## Summary",
    "",
    `- CSV products: ${report.summary.csvProducts}`,
    `- Database products: ${report.summary.databaseProducts}`,
    `- Products with missing variant rows: ${report.summary.productsWithMissingVariantRows}`,
    `- Products with missing columns: ${report.summary.productsWithMissingColumns}`,
    "",
    "## Products with Missing Variant Rows",
    "",
    ...report.missingVariantRows.flatMap((item) => [
      `### ${item.product}`,
      `- Database match: ${item.databaseProduct}`,
      `- Expected rows: ${item.expectedVariantRows}; actual rows: ${item.actualVariantRows}`,
      `- Missing catalogue numbers: ${item.missingCatalogueNumbers.join(", ")}`,
      "",
    ]),
    "## Products with Missing Columns",
    "",
    ...report.missingColumns.flatMap((item) => [
      `- **${item.product}** — missing: ${item.missingColumns.join(", ")}`,
    ]),
    "",
  ].join("\n");
  fs.writeFileSync(markdownReportPath, markdown, "utf8");
  console.log(JSON.stringify({ reportPath, summary: report.summary }, null, 2));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.stack || error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
