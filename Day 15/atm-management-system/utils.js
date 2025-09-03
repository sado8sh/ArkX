// utils.js
// Utility helpers for IDs, PINs, validation, and dates

function generateAccountID(users) {
  // Find the highest numbered ACCXXXX and increment
  const prefix = 'ACC';
  let max = 1000; // starting from ACC1001
  users.forEach(u => {
    const match = String(u.accountID).match(/^ACC(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  });
  return `${prefix}${max + 1}`;
}


function generatePin() {
  // 4-digit PIN, zero-padded
  const n = Math.floor(Math.random() * 10000);
  return String(n).padStart(4, '0');
}

function isValidMoneyAmount(value) {
  if (value === null || value === undefined) return false;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 1000000000;
}

function todayISODate() {
  const now = new Date();
  // Consistent ISO string with timezone-independent date portion
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString();
}

module.exports = {
  generateAccountID,
  generatePin,
  isValidMoneyAmount,
  todayISODate,
};
