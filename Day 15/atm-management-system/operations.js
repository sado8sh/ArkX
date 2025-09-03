// operations.js
// File storage operations and core helpers

const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, 'users.json');

function ensureUsersFile() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, '[]', 'utf8');
    }
  } catch (e) {
    console.error('Failed to ensure users file:', e);
    throw e;
  }
}

function loadUsers() {
  ensureUsersFile();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const data = JSON.parse(raw || '[]');
    if (!Array.isArray(data)) return [];
    return data;
  } catch (e) {
    console.error('Error loading users:', e);
    return [];
  }
}

function saveUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving users:', e);
    throw e;
  }
}

function findUserByAccountID(users, accountID) {
  return users.find(u => u.accountID === String(accountID));
}

function createUser({ accountID, name, pin, balance = 0 }) {
  return {
    accountID: String(accountID),
    name: String(name),
    pin: String(pin),
    balance: roundToCents(Number(balance) || 0),
    transactions: [],
  };
}

function addTransaction(user, type, amount, dateISO) {
  if (!user.transactions) user.transactions = [];
  user.transactions.unshift({
    type, // 'deposit' | 'withdraw'
    amount: roundToCents(Number(amount)),
    date: dateISO || new Date().toISOString(),
  });
}

function getDailyWithdrawalTotal(user, isoDateOnly) {
  // Sum withdraw transactions for the given date (YYYY-MM-DD)
  const day = isoDateOnly.slice(0, 10);
  return roundToCents(
    (user.transactions || [])
      .filter(t => t.type === 'withdraw' && (t.date || '').slice(0, 10) === day)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  );
}

function roundToCents(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

module.exports = {
  loadUsers,
  saveUsers,
  findUserByAccountID,
  createUser,
  addTransaction,
  getDailyWithdrawalTotal,
  roundToCents,
  USERS_FILE,
};
