const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Category = require("../models/Category");
const Product = require("../models/Product");
const ProductRow = require("../models/ProductRow");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const SOURCE_DIR = process.env.FINAL_CATALOGUE_SOURCE_DIR || "C:\\Users\\jainh\\Downloads";
const DETAILS_FILE = path.join(SOURCE_DIR, "omsons_catalogue_without_filters_membrane.csv");
const FEATURES_FILE = path.join(SOURCE_DIR, "omsons_product_feature_points.csv");
const CARDS_FILE = path.join(SOURCE_DIR, "omsons_product_specification_cards.csv");
const IMAGE_ROOT = path.resolve(__dirname, "../../../frontend/public");
const STERILITY_DESCRIPTION = "Sterility Maintenance: Keeps products free from microorganisms until use.\nBarrier Protection: Protects against bacteria, moisture, dust, and other contaminants.\nMaterial Compatibility: Uses medical-grade materials like Tyvek®, medical paper, and plastic films.\nTamper Evidence: Shows if a package has been opened or compromised.\nEase of Use: Designed for easy opening without compromising sterility.";

function csv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i], next = text[i + 1];
    if (ch === '"' && quoted && next === '"') { cell += '"'; i += 1; continue; }
    if (ch === '"') { quoted = !quoted; continue; }
    if (ch === "," && !quoted) { row.push(cell); cell = ""; continue; }
    if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && next === "\n") i += 1;
      row.push(cell); cell = "";
      if (row.some((value) => value.trim())) rows.push(row); row = [];
      continue;
    }
    cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift().map((header) => header.replace(/^\uFEFF/, "").trim());
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, (values[index] || "").trim()])));
}

function slug(value) { return String(value || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function unique(values) { return [...new Set(values.map((value) => String(value || "").trim()).filter(Boolean))]; }
function imageFor(product) {
  const raw = String(product.imagePath || "").replace(/^\.\//, "").replace(/\\/g, "/");
  const candidates = [raw, raw.replace(/^assets\/export catalogue images\//i, "Export catalogue images/")];
  const found = candidates.find((candidate) => fs.existsSync(path.join(IMAGE_ROOT, candidate)));
  return found ? `/${found.split("/").map(encodeURIComponent).join("/")}` : "";
}

function galleryFor(product) {
  const primary = imageFor(product);
  // The catalogue provides one authoritative image path per product. Guessing
  // gallery images from filename words can attach unrelated products, such as
  // accessories or instruments, to the current product page.
  return primary ? [primary] : [];
}

function buildProducts(detailRows, featureRows, cardRows) {
  const bySlug = new Map();
  for (const row of detailRows) {
    const productSlug = row["Product slug"];
    if (!productSlug) continue;
    if (!bySlug.has(productSlug)) bySlug.set(productSlug, { name: row["Product Name"], slug: productSlug, parentCategory: row.Category, subcategory: row.Subcategory, imagePath: "", points: [], variants: [], columns: [] });
    const product = bySlug.get(productSlug);
    if (row.Field === "imagePath") product.imagePath = row["Value before checking"];
    if (row.Field === "points") product.points.push(row["Value before checking"]);
    if (row.Field === "catalogueId") product.variants.push({ "Cat. No.": row["Value before checking"] });
    if (row.Field !== "name" && row.Field !== "imagePath" && row.Field !== "slug" && row.Field !== "categorySlug" && row.Field !== "categoryName" && row.Field !== "points" && row.Field !== "description" && row.Field !== "catalogueId") {
      const variant = product.variants[product.variants.length - 1];
      if (variant) { const key = row.Field; variant[key] = row["Value before checking"]; product.columns.push(key); }
    }
  }
  const featureMap = new Map(featureRows.filter((row) => row["Product Slug"]).map((row) => [row["Product Slug"], row]));
  const cardMap = new Map(cardRows.filter((row) => row["Product Slug"]).map((row) => [row["Product Slug"], row]));
  return [...bySlug.values()].map((product) => {
    const feature = featureMap.get(product.slug) || {};
    const cardData = cardMap.get(product.slug) || {};
    const specificationCards = Array.from({ length: Number(cardData["Card Count"] || 5) }, (_, index) => ({ label: cardData[`Card ${index + 1} Label`], value: cardData[`Card ${index + 1} Value`] })).filter((card) => card.label && card.value);
    const points = unique(Array.from({ length: 18 }, (_, index) => feature[`Feature ${index + 1}`]).concat(product.points));
    const catalogueNumbers = unique(product.variants.map((variant) => variant["Cat. No."]));
    const columns = unique(["Cat. No.", ...product.columns]);
    const rows = product.variants.map((variant, index) => ({ values: Object.fromEntries(columns.map((column) => [column, variant[column] || ""])), sortOrder: index + 1 }));
    const isSterileBeaker = /beaker/i.test(product.subcategory || "") && /sterile/i.test(product.name || "");
    const galleryImages = galleryFor(product);
    return { ...product, catalogueSeries: cardData["Catalogue Series"] || feature["Catalogue Series"] || "", catalogueNumbers, variantCount: Number(feature["Variant Count"] || catalogueNumbers.length || 0), capacity: feature.Capacity || "", material: feature.Material || "", standards: feature.Standards || "", qr: feature.QR || "", otherSpecificationBadges: unique((feature["Other Specification Badges"] || "").split(/[|;,]/)), specificationCards, sterilityDescription: isSterileBeaker ? STERILITY_DESCRIPTION : "", points, columns, rows, imageUrl: galleryImages[0] || "", galleryImages };
  });
}

function supplementalProducts() {
  const kitDescriptions = {
    m50Free: "M-50 Density Petroleum Kit with Certificate and Mercury-Free Thermometer. Includes three M-50 SP density hydrometers, a mercury-free thermometer, and petroleum testing accessories in a leather carrying case.",
    m50Mercury: "M-50 Density Petroleum Kit with Certificate and Mercury Thermometer. Includes three M-50 SP density hydrometers, a mercury thermometer, and petroleum testing accessories in a leather carrying case.",
    l50Free: "L-50 Density Petroleum Kit with Certificate and Mercury-Free Thermometer. Includes three L-50 SP density hydrometers, a mercury-free thermometer, and petroleum testing accessories in a leather carrying case.",
    l50Mercury: "L-50 Density Petroleum Kit with Certificate and Mercury Thermometer. Includes three L-50 SP density hydrometers, a mercury thermometer, and petroleum testing accessories in a leather carrying case.",
    m50FirstAidFree: "M-50 Density Petroleum Kit with First Aid Box, Certificate, and Mercury-Free Thermometer. Includes three M-50 SP density hydrometers, a mercury-free thermometer, petroleum testing accessories, and a first aid box in a leather carrying case.",
    m50FirstAidMercury: "M-50 Density Petroleum Kit with First Aid Box, Certificate, and Mercury Thermometer. Includes three M-50 SP density hydrometers, a mercury thermometer, petroleum testing accessories, and a first aid box in a leather carrying case.",
    l50FirstAidFree: "L-50 Density Petroleum Kit with First Aid Box, Certificate, and Mercury-Free Thermometer. Includes three L-50 SP density hydrometers, a mercury-free thermometer, petroleum testing accessories, and a first aid box in a leather carrying case.",
    l50FirstAidMercury: "L-50 Density Petroleum Kit with First Aid Box, Certificate, and Mercury Thermometer. Includes three L-50 SP density hydrometers, a mercury thermometer, petroleum testing accessories, and a first aid box in a leather carrying case.",
  };
  return [{
    name: "Density Petroleum Kits, M-50, with Certificate",
    slug: "density-petroleum-kits-m-50-with-certificate",
    parentCategory: "Hydrometers",
    subcategory: "Petroleum Measurement",
    imagePath: "",
    catalogueSeries: "Kit with Mercury Free Thermometer / Kit with Mercury Thermometer",
    catalogueNumbers: ["5402.100.01", "5402.101.01"],
    variantCount: 2,
    capacity: "",
    material: "",
    standards: "",
    qr: "",
    otherSpecificationBadges: [],
    specificationCards: [
      { label: "Kit", value: "Mercury Free Thermometer" },
      { label: "Alternative Kit", value: "Mercury Thermometer" },
      { label: "Pack Unit", value: "1" },
    ],
    sterilityDescription: "",
    points: [
      "With Certificate.",
      "Validity from 1 to 5 Years.",
      "Calibration Certificate for Density Hydrometers & Thermometers.",
      "Traceable from N.P.L. Certificate.",
      "All goods packed in a convenient Leather case pack.",
    ],
    columns: ["Cat. No.", "Descriptions", "Pack Unit"],
    rows: [{
      values: {
        "Cat. No.": "5402.100.01",
        Descriptions: kitDescriptions.m50Free,
        "Pack Unit": "1",
      },
      sortOrder: 1,
    }, {
      values: {
        "Cat. No.": "5402.101.01",
        Descriptions: kitDescriptions.m50Mercury,
        "Pack Unit": "1",
      },
      sortOrder: 2,
    }],
    imageUrl: "",
    galleryImages: [],
  }, {
    name: "Density Petroleum Kits, L-50, with Certificate",
    slug: "density-petroleum-kits-l-50-with-certificate",
    parentCategory: "Hydrometers",
    subcategory: "Petroleum Measurement",
    imagePath: "",
    catalogueSeries: "Kit with Mercury Free Thermometer / Kit with Mercury Thermometer",
    catalogueNumbers: ["5403.100.01", "5403.101.01"],
    variantCount: 2,
    capacity: "",
    material: "",
    standards: "",
    qr: "",
    otherSpecificationBadges: [],
    specificationCards: [
      { label: "Kit", value: "Mercury Free Thermometer" },
      { label: "Alternative Kit", value: "Mercury Thermometer" },
      { label: "Pack Unit", value: "1" },
    ],
    sterilityDescription: "",
    points: [
      "With Certificate.",
      "Validity from 1 to 5 Years.",
      "Calibration Certificate for Density Hydrometers & Thermometers.",
      "Traceable from N.P.L. Certificate.",
      "All goods packed in a convenient Leather case pack.",
    ],
    columns: ["Cat. No.", "Descriptions", "Pack Unit"],
    rows: [{
      values: {
        "Cat. No.": "5403.100.01",
        Descriptions: kitDescriptions.l50Free,
        "Pack Unit": "1",
      },
      sortOrder: 1,
    }, {
      values: {
        "Cat. No.": "5403.101.01",
        Descriptions: kitDescriptions.l50Mercury,
        "Pack Unit": "1",
      },
      sortOrder: 2,
    }],
    imageUrl: "",
    galleryImages: [],
  }, {
    name: "Density Petroleum Kits, M-50 with First Aid Box, with Certificate",
    slug: "density-petroleum-kits-m-50-first-aid-box-with-certificate",
    parentCategory: "Hydrometers",
    subcategory: "Petroleum Measurement",
    imagePath: "",
    catalogueSeries: "Kit with Mercury Free Thermometer / Kit with Mercury Thermometer",
    catalogueNumbers: ["5404.100.01", "5404.101.01"],
    variantCount: 2,
    capacity: "",
    material: "",
    standards: "",
    qr: "",
    otherSpecificationBadges: [],
    specificationCards: [
      { label: "Kit", value: "Mercury Free Thermometer" },
      { label: "Alternative Kit", value: "Mercury Thermometer" },
      { label: "Pack Unit", value: "1" },
    ],
    sterilityDescription: "",
    points: [
      "With Certificate.",
      "Validity from 1 to 5 Years.",
      "Calibration Certificate for Density Hydrometers & Thermometers.",
      "Traceable from N.P.L. Certificate.",
      "All goods packed in a convenient Leather case pack.",
    ],
    columns: ["Cat. No.", "Descriptions", "Pack Unit"],
    rows: [{
      values: {
        "Cat. No.": "5404.100.01",
        Descriptions: kitDescriptions.m50FirstAidFree,
        "Pack Unit": "1",
      },
      sortOrder: 1,
    }, {
      values: {
        "Cat. No.": "5404.101.01",
        Descriptions: kitDescriptions.m50FirstAidMercury,
        "Pack Unit": "1",
      },
      sortOrder: 2,
    }],
    imageUrl: "",
    galleryImages: [],
  }, {
    name: "Density Petroleum Kits, L-50 with First Aid Box, with Certificate",
    slug: "density-petroleum-kits-l-50-first-aid-box-with-certificate",
    parentCategory: "Hydrometers",
    subcategory: "Petroleum Measurement",
    imagePath: "",
    catalogueSeries: "Kit with Mercury Free Thermometer / Kit with Mercury Thermometer",
    catalogueNumbers: ["5405.100.01", "5405.101.01"],
    variantCount: 2,
    capacity: "",
    material: "",
    standards: "",
    qr: "",
    otherSpecificationBadges: [],
    specificationCards: [
      { label: "Kit", value: "Mercury Free Thermometer" },
      { label: "Alternative Kit", value: "Mercury Thermometer" },
      { label: "Pack Unit", value: "1" },
    ],
    sterilityDescription: "",
    points: [
      "With Certificate.",
      "Validity from 1 to 5 Years.",
      "Calibration Certificate for Density Hydrometers & Thermometers.",
      "Traceable from N.P.L. Certificate.",
      "All goods packed in a convenient Leather case pack.",
    ],
    columns: ["Cat. No.", "Descriptions", "Pack Unit"],
    rows: [{
      values: {
        "Cat. No.": "5405.100.01",
        Descriptions: kitDescriptions.l50FirstAidFree,
        "Pack Unit": "1",
      },
      sortOrder: 1,
    }, {
      values: {
        "Cat. No.": "5405.101.01",
        Descriptions: kitDescriptions.l50FirstAidMercury,
        "Pack Unit": "1",
      },
      sortOrder: 2,
    }],
    imageUrl: "",
    galleryImages: [],
  }];
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing");
  const products = buildProducts(csv(fs.readFileSync(DETAILS_FILE, "utf8")), csv(fs.readFileSync(FEATURES_FILE, "utf8")), fs.existsSync(CARDS_FILE) ? csv(fs.readFileSync(CARDS_FILE, "utf8")) : []);
  const existingSlugs = new Set(products.map((product) => product.slug));
  supplementalProducts().forEach((product) => {
    if (!existingSlugs.has(product.slug)) products.push(product);
  });
  await mongoose.connect(process.env.MONGODB_URI);
  const categories = new Map();
  const productOperations = [];
  const rowOperations = [];
  const productSlugs = products.map((item) => slug(item.slug || item.name));
  const existingProducts = await Product.find({ slug: { $in: productSlugs } }).select("_id slug").lean();
  const productIds = new Map(existingProducts.map((product) => [product.slug, product._id]));
  for (const [index, item] of products.entries()) {
    const key = `${item.parentCategory}::${item.subcategory}`;
    if (!categories.has(key)) {
      const categoryName = item.subcategory || item.parentCategory || "Uncategorized";
      const baseSlug = slug(categoryName) || "uncategorized";
      const existingCategory = await Category.findOne({ name: categoryName, description: item.parentCategory || "" });
      const slugOwner = existingCategory || await Category.findOne({ slug: baseSlug });
      const categorySlug = existingCategory?.slug || (slugOwner && (slugOwner.name !== categoryName || slugOwner.description !== (item.parentCategory || ""))
        ? slug(`${item.parentCategory}-${categoryName}`)
        : baseSlug);
      const category = existingCategory || await Category.findOneAndUpdate(
        { slug: categorySlug },
        { $set: { name: categoryName, description: item.parentCategory || "", tableColumns: item.columns, isActive: true, sortOrder: categories.size + 1 } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      categories.set(key, category);
    }
    const category = categories.get(key);
    const productSlug = slug(item.slug || item.name);
    const productId = productIds.get(productSlug) || new mongoose.Types.ObjectId();
    productIds.set(productSlug, productId);
    productOperations.push({
      updateOne: {
        filter: { slug: productSlug },
        update: {
          $set: { categoryId: category._id, name: item.name, slug: productSlug, parentCategory: item.parentCategory, subcategory: item.subcategory, catalogueSeries: item.catalogueSeries, catalogueNumbers: item.catalogueNumbers, variantCount: item.variantCount, capacity: item.capacity, material: item.material, standards: item.standards, qr: item.qr, otherSpecificationBadges: item.otherSpecificationBadges, specificationCards: item.specificationCards, sterilityDescription: item.sterilityDescription, tableColumns: item.columns, description: item.points[0] || "", bulletPoints: item.points, imageUrl: item.imageUrl, galleryImages: item.galleryImages, detailSections: [{ title: "Product features", contentType: "points", points: item.points, sortOrder: 1 }], technicalTags: unique([item.parentCategory, item.subcategory]), isActive: true, sortOrder: index + 1 },
          $setOnInsert: { _id: productId },
        },
        upsert: true,
      },
    });
    const seenCatalogueNumbers = new Set();
    for (const [rowIndex, row] of item.rows.entries()) {
      const catalogueNumber = row.values?.["Cat. No."];
      if (catalogueNumber && seenCatalogueNumbers.has(catalogueNumber)) continue;
      if (catalogueNumber) seenCatalogueNumbers.add(catalogueNumber);
      const rowFilter = catalogueNumber
        ? { productId, "values.Cat. No.": catalogueNumber }
        : { productId, sortOrder: rowIndex + 1 };
      rowOperations.push({
        updateOne: {
          filter: rowFilter,
          update: { $set: { ...row, productId, isActive: true, sortOrder: row.sortOrder || rowIndex + 1 } },
          upsert: true,
        },
      });
    }
  }
  if (productOperations.length) await Product.bulkWrite(productOperations, { ordered: false });
  if (rowOperations.length) {
    // Older imports could leave duplicate rows because ProductRow has no
    // unique catalogue-number index. Replace only the imported products' rows;
    // product documents and unrelated/manual products are preserved.
    await ProductRow.deleteMany({ productId: { $in: [...new Set(productIds.values())] } });
    await ProductRow.bulkWrite(rowOperations, { ordered: false });
  }
  console.log(`Upserted ${categories.size} categories and ${products.length} products. Existing records were preserved.`);
  await mongoose.disconnect();
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
