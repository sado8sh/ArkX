const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// 1. Schema with isDeleted & expirationDate
const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true, min: [0, "Price must be positive"] },
    description: String,
    inStock: { type: Boolean, default: true },
    category: { type: String, default: "General" },
    createdAt: { type: Date, default: Date.now },
    isDeleted: { type: Boolean, default: false },
    expirationDate: { type: Date },
});

// 2. Model
const ProductModel = mongoose.model("Product", ProductSchema, "products");

// 3. Connect DB
mongoose.connect("mongodb://127.0.0.1:27017/testdb").then(() => {
    console.log("MongoDB connected");
});

// --- Routes ---

// Update Product Price by Name
app.put("/products/update/:name", async (req, res) => {
    const { name } = req.params;
    const { price } = req.body;

    const updated = await ProductModel.findOneAndUpdate(
        { name },
        { $set: { price } },
        { new: true }
    );

    if (updated) {
        res.json({ message: "Product updated", product: updated });
    } else {
        res.status(404).json({ message: "Product not found" });
    }
});

// Soft Delete Product by Name
app.patch("/products/soft-delete/:name", async (req, res) => {
    const { name } = req.params;

    const softDeleted = await ProductModel.findOneAndUpdate(
        { name },
        { $set: { isDeleted: true } },
        { new: true }
    );

    if (softDeleted) {
        res.json({ message: "Product soft deleted", product: softDeleted });
    } else {
        res.status(404).json({ message: "Product not found" });
    }
});

// Hard Delete Expired Products
app.delete("/products/hard-delete/expired", async (req, res) => {
    const result = await ProductModel.deleteMany({
        expirationDate: { $lt: new Date() },
    });

    res.json({
        message: "Hard deleted expired products",
        deletedCount: result.deletedCount,
    });
});

// Bulk Update Descriptions for In-Stock Products
app.patch("/products/bulk-update", async (req, res) => {
    const { description } = req.body;

    const result = await ProductModel.updateMany(
        { inStock: true },
        { $set: { description } }
    );

    res.json({
        message: "Bulk updated in-stock products",
        modifiedCount: result.modifiedCount,
    });
});

// Bulk Delete Out-of-Stock Products
app.delete("/products/bulk-delete/out-of-stock", async (req, res) => {
    const result = await ProductModel.deleteMany({ inStock: false });

    res.json({
        message: "Bulk deleted out-of-stock products",
        deletedCount: result.deletedCount,
    });
});

// Start Server
app.listen(4000, () => {
    console.log("Server running on http://localhost:4000");
});
