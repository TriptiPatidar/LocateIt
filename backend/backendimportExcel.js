// backend/importExcel.js
const mongoose = require("mongoose");
const XLSX = require("xlsx");
const path = require("path");

// ✅ Schema
const itemSchema = new mongoose.Schema({
  itemCode: Number,
  block: String,
  shelf: String,
});
const Item = mongoose.model("Item", itemSchema);

// ✅ MongoDB Atlas connection string
const MONGO_URI =
  "mongodb+srv://locateit_user:satilogin@cluster0.4gdpmho.mongodb.net/warehouse?retryWrites=true&w=majority&appName=Cluster0";

// ✅ Function to import Excel
async function importData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected");

    // Load Excel file
    const workbook = XLSX.readFile(path.join(__dirname, "items.xlsx"));
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const data = XLSX.utils.sheet_to_json(sheet);

    // Make sure numbers are parsed correctly
    const processedData = data.map((d) => ({
      itemCode: parseInt(d.itemCode),
      block: d.block,
      shelf: d.shelf,
    }));

    // Clear old data and insert new
    await Item.deleteMany();
    await Item.insertMany(processedData);

    console.log("✅ Excel data imported successfully!");
  } catch (err) {
    console.error("❌ Import error:", err);
  } finally {
    mongoose.connection.close();
  }
}

// Run the import
importData();
