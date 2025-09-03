// events.js
// Central EventEmitter handling core banking operations

const EventEmitter = require('events');
const {
  loadUsers,
  saveUsers,
  findUserByAccountID,
  createUser,
  addTransaction,
  roundToCents,
  getDailyWithdrawalTotal,
} = require('./operations');
const { authenticateUser } = require('./authentication');
const { isValidMoneyAmount, todayISODate, generateAccountID, generatePin } = require('./utils');

class ATMEvents extends EventEmitter {}
const events = new ATMEvents();

// Register
events.on('register', (payload, cb) => {
  try {
    const { name, initialDeposit } = payload || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      const err = new Error('Name is required.');
      err.statusCode = 400;
      return cb(err);
    }

    const users = loadUsers();
    const accountID = generateAccountID(users);
    const pin = generatePin();

    let balance = 0;
    if (typeof initialDeposit !== 'undefined') {
      if (!isValidMoneyAmount(initialDeposit) || initialDeposit < 0) {
        const err = new Error('Initial deposit must be a valid non-negative amount.');
        err.statusCode = 400;
        return cb(err);
      }
      balance = roundToCents(Number(initialDeposit));
    }

    const user = createUser({ accountID, name: name.trim(), pin, balance });
    users.push(user);

    if (balance > 0) {
      addTransaction(user, 'deposit', balance, todayISODate());
    }

    saveUsers(users);

    cb(null, {
      accountID,
      pin,
      name: user.name,
      balance: user.balance,
    });
  } catch (e) {
    e.statusCode = e.statusCode || 500;
    cb(e);
  }
});

// Login
events.on('login', (payload, cb) => {
  try {
    const { accountID, pin } = payload || {};
    const users = loadUsers();
    const user = authenticateUser(accountID, pin, users);
    if (!user) {
      const err = new Error('Invalid account ID or PIN.');
      err.statusCode = 401;
      return cb(err);
    }
    cb(null, { accountID: user.accountID, name: user.name, balance: user.balance });
  } catch (e) {
    e.statusCode = e.statusCode || 500;
    cb(e);
  }
});

// Check balance
events.on('checkBalance', (payload, cb) => {
  try {
    const { accountID } = payload || {};
    const users = loadUsers();
    const user = findUserByAccountID(users, accountID);
    if (!user) {
      const err = new Error('Account not found.');
      err.statusCode = 404;
      return cb(err);
    }
    cb(null, { balance: user.balance });
  } catch (e) {
    e.statusCode = e.statusCode || 500;
    cb(e);
  }
});

// Get transactions
events.on('getTransactions', (payload, cb) => {
  try {
    const { accountID } = payload || {};
    const users = loadUsers();
    const user = findUserByAccountID(users, accountID);
    if (!user) {
      const err = new Error('Account not found.');
      err.statusCode = 404;
      return cb(err);
    }
    cb(null, { transactions: user.transactions || [] });
  } catch (e) {
    e.statusCode = e.statusCode || 500;
    cb(e);
  }
});

// Deposit
events.on('deposit', (payload, cb) => {
  try {
    const { accountID, amount } = payload || {};
    if (!isValidMoneyAmount(amount) || amount <= 0) {
      const err = new Error('Deposit amount must be a positive number.');
      err.statusCode = 400;
      return cb(err);
    }

    const amt = roundToCents(Number(amount));

    const users = loadUsers();
    const user = findUserByAccountID(users, accountID);
    if (!user) {
      const err = new Error('Account not found.');
      err.statusCode = 404;
      return cb(err);
    }

    user.balance = roundToCents(user.balance + amt);
    addTransaction(user, 'deposit', amt, todayISODate());
    saveUsers(users);

    cb(null, { balance: user.balance, message: 'Deposit successful.' });
  } catch (e) {
    e.statusCode = e.statusCode || 500;
    cb(e);
  }
});

// Withdraw
events.on('withdraw', (payload, cb) => {
  try {
    const { accountID, amount } = payload || {};
    if (!isValidMoneyAmount(amount) || amount <= 0) {
      const err = new Error('Withdrawal amount must be a positive number.');
      err.statusCode = 400;
      return cb(err);
    }

    const amt = roundToCents(Number(amount));
    const PER_TX_LIMIT = 500;
    const DAILY_LIMIT = 1000;

    if (amt > PER_TX_LIMIT) {
      const err = new Error(`Per-transaction limit is $${PER_TX_LIMIT}.`);
      err.statusCode = 400;
      return cb(err);
    }

    const users = loadUsers();
    const user = findUserByAccountID(users, accountID);
    if (!user) {
      const err = new Error('Account not found.');
      err.statusCode = 404;
      return cb(err);
    }

    if (amt > user.balance) {
      const err = new Error('Insufficient funds.');
      err.statusCode = 400;
      return cb(err);
    }

    const today = todayISODate();
    const withdrawnToday = getDailyWithdrawalTotal(user, today);
    if (roundToCents(withdrawnToday + amt) > DAILY_LIMIT) {
      const err = new Error(`Daily withdrawal limit of $${DAILY_LIMIT} exceeded.`);
      err.statusCode = 400;
      return cb(err);
    }

    user.balance = roundToCents(user.balance - amt);
    addTransaction(user, 'withdraw', amt, today);
    saveUsers(users);

    cb(null, { balance: user.balance, message: 'Withdrawal successful.' });
  } catch (e) {
    e.statusCode = e.statusCode || 500;
    cb(e);
  }
});

module.exports = events;
