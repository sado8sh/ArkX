// Day 27: User Management System with MongoDB and Mongoose
// Objective: Build a user management system with CRUD operations using MongoDB and Mongoose.
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// 1. Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/userDB");
        console.log("✅ MongoDB connected");
    } catch (err) {
        console.error("❌ MongoDB connection error:", err.message);
        process.exit(1); // Exit if DB connection fails
    }
};
connectDB();

// 2. Create User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true
    },
    age: {
        type: Number,
        required: [true, "Age is required"],
        min: [0, "Age must be positive"]
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model("User", userSchema);

// 3. Create a New User
app.post("/users", async (req, res) => {
    try {
        const { name, email, age } = req.body;
        const newUser = await User.create({ name, email, age });
        res.status(201).json(newUser);
    } catch (error) {
        console.error("❌ Error creating user:", error.message);
        res.status(400).json({ error: error.message });
    }
});

// 4. Fetch Users with Pagination
app.get("/users", async (req, res) => {
    try {
        const { page = 1, limit = 5 } = req.query;
        const users = await User.find()
            .skip((page - 1) * limit)
            .limit(Number(limit));
        res.json(users);
    } catch (error) {
        console.error("❌ Error fetching users:", error.message);
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// 5. Fetch Single User (by name or email)
app.get("/users/search", async (req, res) => {
    try {
        const { name, email } = req.query;
        let user;
        
        if (name) user = await User.findOne({ name });
        else if (email) user = await User.findOne({ email });
        
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (error) {
        console.error("❌ Error searching user:", error.message);
        res.status(500).json({ error: "Failed to search user" });
    }
});

// 6. Update User Email by Name
app.put("/users/:name/email", async (req, res) => {
    try {
        const { name } = req.params;
        const { newEmail } = req.body;
        
        const user = await User.findOneAndUpdate(
            { name },
            { email: newEmail },
            { new: true, runValidators: true }
        );

        if (!user) return res.status(404).json({ error: "User not found" });

        res.json(user);
    } catch (error) {
        console.error("❌ Error updating user:", error.message);
        res.status(400).json({ error: error.message });
    }
});

// 7. Delete Users Created Before a Specific Date
app.delete("/users/cleanup", async (req, res) => {
    try {
        const { date } = req.query; // e.g. /users/cleanup?date=2025-08-25
        const cutoff = date ? new Date(date) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        
        const result = await User.deleteMany({ createdAt: { $lt: cutoff } });
        
        res.json({ deletedCount: result.deletedCount });
    } catch (error) {
        console.error("❌ Error deleting users:", error.message);
        res.status(500).json({ error: "Failed to delete users" });
    }``
});

// 8. Start Server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
