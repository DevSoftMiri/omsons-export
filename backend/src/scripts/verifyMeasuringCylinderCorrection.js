const mongoose = require("mongoose");
const path = require("path");
const dotenv = require("dotenv");
const Product = require("../models/Product");
const ProductRow = require("../models/ProductRow");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const product = await Product.findOne({ slug: "measuring-cylinders-hex-base-class-a-with-screw-thread" }).lean();
  const rows = await ProductRow.find({ productId: product._id, isActive: true }).sort({ sortOrder: 1 }).lean();
  const target = rows.filter((row) => String(row.values?.["Cat. No."]).startsWith("2412.101."));
  console.log(JSON.stringify({ product: product.name, targetRowCount: target.length, rows: target.map((row) => row.values) }, null, 2));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.stack || error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
