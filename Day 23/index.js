const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
    session({
        secret: "sado-secret-key",
        resave: false,
        saveUninitialized: false,
        cookie: { secure: false }, // secure: true only in HTTPS
    })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Server variable to store users
const users = [];

// Local Strategy for login
passport.use(
    new LocalStrategy(async (username, password, done) => {
        const user = users.find((u) => u.username === username);
        if (!user) {
            return done(null, false, { message: "User not found" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return done(null, false, { message: "Invalid password" });
        }

        return done(null, user);
    })
);

// Serialize user to session
passport.serializeUser((user, done) => {
    done(null, user.username); // store only username in session
});

// Deserialize user from session
passport.deserializeUser((username, done) => {
    const user = users.find((u) => u.username === username);
    if (user) {
        done(null, user);
    } else {
        done(null, false);
    }
});


// Registration Route
app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    // Check if user exists
    const userExists = users.find((user) => user.username === username);
    if (userExists) {
        return res.status(400).send("User already exists.");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    users.push({ username, password: hashedPassword });
    res.send("Registration successful!");
});

// Login Route with Passport
app.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login-failure",
        successRedirect: "/login-success",
    })
);

// Login success
app.get("/login-success", (req, res) => {
    res.send(`Welcome ${req.user.username}, you are logged in!`);
});

// Login failure
app.get("/login-failure", (req, res) => {
    res.status(401).send("Invalid username or password.");
});

// Middleware to protect routes
function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.status(401).send("Unauthorized. Please log in.");
}

// Protected Route
app.get("/protected", isAuthenticated, (req, res) => {
    res.send(`Hello ${req.user.username}, this is a protected route!`);
});

// Logout Route
app.post("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.clearCookie("connect.sid");
        res.send("Logged out successfully.");
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});