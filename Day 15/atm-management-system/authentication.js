// authentication.js
// Simple credential validation against file-stored users

const { findUserByAccountID } = require('./operations');

function authenticateUser(accountID, pin, users) {
  if (!accountID || !pin) return null;
  const user = findUserByAccountID(users, String(accountID));
  if (!user) return null;
  if (String(user.pin) !== String(pin)) return null;
  return user;
}

module.exports = {
  authenticateUser,
};
