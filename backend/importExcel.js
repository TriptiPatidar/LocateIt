// backend/importExcel.js
const mongoose = require("mongoose");
const xlsx = require("xlsx");
const Item = require("./models/Item");

const MONGO_URI = "mongodb+srv://locateit_user:satilogin@cluster0.4gdpmho.mongodb.net/warehouse?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

const workbook = xlsx.readFile("items.xlsx");
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const data = xlsx.utils.sheet_to_json(sheet);

async function importData() {
  try {
    await Item.deleteMany(); 
    await Item.insertMany(data);  // no mapping needed
    console.log("✅ Data imported successfully!");
  } catch (err) {
    console.error("❌ Import error:", err);
  } finally {
    mongoose.connection.close();
  }
}

importData();
