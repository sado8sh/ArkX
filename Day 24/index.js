const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const GoogleStrategy = require("passport-google-oauth20").Strategy;
require("dotenv").config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: { secure: false }, // use true in production with HTTPS
    })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// In-memory users (replace with DB in production)
const users = [];

// ===== Local Strategy =====
passport.use(
    new LocalStrategy(async (username, password, done) => {
        const user = users.find((u) => u.username === username);
        if (!user) return done(null, false, { message: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return done(null, false, { message: "Invalid password" });

        return done(null, user);
    })
);

// ===== Google Strategy =====
passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "http://localhost:3000/google/callback",
        },
        (accessToken, refreshToken, profile, done) => {
            // Check if user already exists
            let user = users.find((u) => u.googleId === profile.id);
            if (!user) {
                // New user → store minimal info
                user = {
                    googleId: profile.id,
                    username: profile.displayName,
                    email: profile.emails[0].value,
                };
                users.push(user);
            }
            return done(null, user);
        }
    )
);

// ===== Serialize/Deserialize =====
passport.serializeUser((user, done) => {
    // Store a unique identifier
    done(null, user.username || user.googleId);
});

passport.deserializeUser((id, done) => {
    const user =
        users.find((u) => u.username === id) ||
        users.find((u) => u.googleId === id);
    if (user) done(null, user);
    else done(null, false);
});

// ===== Routes =====

// Registration (Local)
app.post("/register", async (req, res) => {
    const { username, password } = req.body;
    const userExists = users.find((u) => u.username === username);
    if (userExists) return res.status(400).send("User already exists.");

    const hashedPassword = await bcrypt.hash(password, 10);
    users.push({ username, password: hashedPassword });
    res.send("Registration successful!");
});

// Local login
app.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login-failure",
        successRedirect: "/login-success",
    })
);

// Google login start
app.get(
    "/auth/google",
    passport.authenticate("google", { scope: ["profile", "email"] })
);

// Google callback
app.get(
    "/google/callback",
    passport.authenticate("google", {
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
    res.status(401).send("Login failed. Try again.");
});

// Auth middleware
function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) return next();
    res.status(401).send("Unauthorized. Please log in.");
}

// Protected route
app.get("/protected", isAuthenticated, (req, res) => {
    res.send(`Hello ${req.user.username}, this is a protected route!`);
});

// Logout
app.post("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.clearCookie("connect.sid");
        res.send("Logged out successfully.");
    });
});

app.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.clearCookie("connect.sid");
        res.send("Logged out successfully.");
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});