// server.js
// Entry point for the ATM Management System
// - Express server with flat static serving
// - REST API for auth, balance, deposit, withdraw, transactions
// - Uses EventEmitter-driven business logic
// - File-based storage via users.json

const path = require('path');
const express = require('express');
const events = require('./events');
const {
  loadUsers,
  findUserByAccountID,
} = require('./operations');
const { authenticateUser } = require('./authentication');

const app = express();
const PORT = 4000;

// Parse JSON bodies
app.use(express.json());

// Serve static files directly from root (flat structure)
app.use(express.static(__dirname, { extensions: ['html'] }));

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

// Health check (optional)
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Authentication middleware using headers for protected endpoints
// Requires: x-account-id and x-pin headers
function authRequired(req, res, next) {
  try {
    const accountID = req.headers['x-account-id'];
    const pin = req.headers['x-pin'];

    if (!accountID || !pin) {
      return res.status(401).json({ error: 'Missing authentication headers.' });
    }

    const users = loadUsers();
    const user = authenticateUser(accountID, pin, users);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    // For GET routes that have :accountID param, ensure it matches
    if (req.params.accountID && req.params.accountID !== accountID) {
      return res.status(403).json({ error: 'Forbidden: account mismatch.' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

// ============== AUTH ROUTES ==============

// Register new user (auto-generated accountID + PIN)
// Body: { name, initialDeposit? }
// Returns: { accountID, pin, name, balance }
app.post('/register', (req, res) => {
  const { name, initialDeposit } = req.body || {};
  events.emit('register', { name, initialDeposit }, (err, data) => {
    if (err) {
      const status = err.statusCode || 400;
      return res.status(status).json({ error: err.message });
    }
    res.status(201).json(data);
  });
});

// Login with accountID + PIN
// Body: { accountID, pin }
// Returns: { accountID, name, balance }
app.post('/login', (req, res) => {
  const { accountID, pin } = req.body || {};
  events.emit('login', { accountID, pin }, (err, data) => {
    if (err) {
      const status = err.statusCode || 401;
      return res.status(status).json({ error: err.message });
    }
    res.json(data);
  });
});

// ============== ACCOUNT ROUTES ==============

// Get current balance (requires auth headers)
// GET /balance/:accountID
app.get('/balance/:accountID', authRequired, (req, res) => {
  events.emit('checkBalance', { accountID: req.params.accountID }, (err, data) => {
    if (err) {
      const status = err.statusCode || 400;
      return res.status(status).json({ error: err.message });
    }
    res.json(data);
  });
});

// Get all transactions (requires auth headers)
// GET /transactions/:accountID
app.get('/transactions/:accountID', authRequired, (req, res) => {
  events.emit('getTransactions', { accountID: req.params.accountID }, (err, data) => {
    if (err) {
      const status = err.statusCode || 400;
      return res.status(status).json({ error: err.message });
    }
    res.json(data);
  });
});

// Deposit money (requires auth headers)
// Body: { amount }
app.post('/deposit', authRequired, (req, res) => {
  const { amount } = req.body || {};
  events.emit('deposit', { accountID: req.user.accountID, amount }, (err, data) => {
    if (err) {
      const status = err.statusCode || 400;
      return res.status(status).json({ error: err.message });
    }
    res.json(data);
  });
});

// Withdraw money (requires auth headers)
// Rules: cannot exceed balance, per-transaction ≤ $500, daily limit ≤ $1000
// Body: { amount }
app.post('/withdraw', authRequired, (req, res) => {
  const { amount } = req.body || {};
  events.emit('withdraw', { accountID: req.user.accountID, amount }, (err, data) => {
    if (err) {
      const status = err.statusCode || 400;
      return res.status(status).json({ error: err.message });
    }
    res.json(data);
  });
});

// Fallback to index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ATM server running at http://localhost:${PORT}`);
});
