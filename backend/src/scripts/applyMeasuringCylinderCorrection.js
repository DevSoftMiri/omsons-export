const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("../models/Product");
const ProductRow = require("../models/ProductRow");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const sourcePath = path.resolve(__dirname, "../../../templates/measuring-cylinders-class-a-correction.json");
const dryRun = process.argv.includes("--dry-run");

async function run() {
  const correction = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  const product = await Product.findOne({ slug: correction.slug });
  if (!product) throw new Error(`Product not found: ${correction.slug}`);

  const existingRows = await ProductRow.find({ productId: product._id }).lean();
  const existingByNumber = new Map(existingRows.map((row) => [String(row.values?.["Cat. No."] || "").trim(), row]));
  const incomingNumbers = correction.rows.map((row) => row["Cat. No."]);
  const nextColumns = [...new Set([...(product.tableColumns || []), ...correction.tableColumns])];
  const summary = { productId: String(product._id), product: product.name, existingRows: existingRows.length, correctionRows: correction.rows.length, rowsAdded: 0, rowsUpdated: 0, dryRun };

  if (!dryRun) {
    product.name = correction.name;
    product.tableColumns = nextColumns;
    product.catalogueNumbers = [...new Set([...(product.catalogueNumbers || []), ...incomingNumbers])];
    product.variantCount = Math.max(Number(product.variantCount) || 0, incomingNumbers.length);
    await product.save();
  }

  for (const [index, values] of correction.rows.entries()) {
    const existing = existingByNumber.get(values["Cat. No."]);
    if (existing) summary.rowsUpdated += 1;
    else summary.rowsAdded += 1;
    if (!dryRun) {
      const mergedValues = { ...(existing?.values || {}), ...values };
      if (existing) await ProductRow.updateOne({ _id: existing._id }, { $set: { values: mergedValues, sortOrder: index + 1, isActive: true } });
      else await ProductRow.create({ productId: product._id, values: mergedValues, sortOrder: index + 1, isActive: true });
    }
  }

  console.log(JSON.stringify({ ...summary, tableColumns: nextColumns }, null, 2));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.stack || error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
