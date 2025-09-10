const express = require('express');
const mongoose = require('mongoose');
const XLSX = require('xlsx');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(express.json());
app.use(cors());

// MongoDB Atlas connection
const mongoURI = 'mongodb+srv://locateit_user:satilogin@cluster0.4gdpmho.mongodb.net/warehouse?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.log('❌ MongoDB connection error:', err));

// Mongoose model
const itemSchema = new mongoose.Schema({
    itemCode: Number,
    itemName: String,
    location: String,
    quantity: Number
});

const Item = mongoose.model('Item', itemSchema);

// 🔹 Import Excel and save to MongoDB (only if collection is empty)
app.get('/items/import', async (req, res) => {
    try {
        const count = await Item.countDocuments();
        if (count > 0) {
            return res.send('Items already imported!');
        }

        const workbook = XLSX.readFile(path.join(__dirname, 'items.xlsx'));
        const sheet_name_list = workbook.SheetNames;
        const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]]);

        // Fix types: ensure numbers are numbers
        const processedData = data.map(d => ({
            itemCode: parseInt(d.itemCode),
            itemName: d.itemName,
            location: d.location,
            quantity: parseInt(d.quantity)
        }));

        await Item.insertMany(processedData);
        res.send('✅ Excel data imported to MongoDB successfully!');
    } catch (err) {
        res.status(500).send('❌ Error importing Excel: ' + err.message);
    }
});

// 🔹 Fetch all items
app.get('/items', async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 🔹 Fetch single item by itemCode
app.get('/items/:itemCode', async (req, res) => {
    try {
        const { itemCode } = req.params;
        const item = await Item.findOne({ itemCode: parseInt(itemCode) });

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.json(item);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
