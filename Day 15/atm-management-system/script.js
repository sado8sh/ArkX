// script.js
// Frontend logic: auth, dashboard, dialogs, fetch API, toasts

const API = {
  register: '/register',
  login: '/login',
  balance: (id) => `/balance/${encodeURIComponent(id)}`,
  transactions: (id) => `/transactions/${encodeURIComponent(id)}`,
  deposit: '/deposit',
  withdraw: '/withdraw',
};

const authSection = document.getElementById('authSection');
const dashboardSection = document.getElementById('dashboardSection');
const logoutBtn = document.getElementById('logoutBtn');

const loginForm = document.getElementById('loginForm');
const loginAccountID = document.getElementById('loginAccountID');
const loginPin = document.getElementById('loginPin');

const registerForm = document.getElementById('registerForm');
const registerName = document.getElementById('registerName');
const registerInitial = document.getElementById('registerInitial');
const registerResult = document.getElementById('registerResult');

const userNameEl = document.getElementById('userName');
const userAccountIDEl = document.getElementById('userAccountID');
const balanceDisplay = document.getElementById('balanceDisplay');
const refreshBalanceBtn = document.getElementById('refreshBalance');

const txList = document.getElementById('txList');
const refreshTxBtn = document.getElementById('refreshTx');

// Dialogs
const depositDialog = dialogFactory(document.getElementById('depositDialog'));
const withdrawDialog = dialogFactory(document.getElementById('withdrawDialog'));
const depositOpenBtn = document.getElementById('depositOpen');
const withdrawOpenBtn = document.getElementById('withdrawOpen');
const depositForm = document.getElementById('depositForm');
const withdrawForm = document.getElementById('withdrawForm');
const depositAmount = document.getElementById('depositAmount');
const withdrawAmount = document.getElementById('withdrawAmount');

// Session state (store minimally)
const session = {
  get accountID() {
    return sessionStorage.getItem('accountID');
  },
  set accountID(v) {
    sessionStorage.setItem('accountID', v);
  },
  get pin() {
    return sessionStorage.getItem('pin');
  },
  set pin(v) {
    sessionStorage.setItem('pin', v);
  },
  clear() {
    sessionStorage.clear();
  }
};

// Helpers
function toast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `radix-toast ${type}`;
  el.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="mt-0.5 h-2 w-2 rounded-full ${type === 'error' ? 'bg-error' : type === 'success' ? 'bg-success' : 'bg-primary'}"></div>
      <div class="text-sm">${message}</div>
    </div>
  `;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('hide');
    setTimeout(() => el.remove(), 200);
  }, 3000);
}

function currency(n) {
  const amount = Number(n || 0);
  return '$' + amount.toFixed(2);
}

function headersAuth() {
  return {
    'Content-Type': 'application/json',
    'x-account-id': session.accountID || '',
    'x-pin': session.pin || ''
  };
}

async function apiGet(url) {
  const res = await fetch(url, { headers: headersAuth() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function apiPost(url, body, withAuth = false) {
  const opts = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  };
  if (withAuth) Object.assign(opts.headers, headersAuth());
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function showDashboard(name, accountID) {
  userNameEl.textContent = name;
  userAccountIDEl.textContent = accountID;

  authSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');

  refreshAll();
}

function resetAuthForms() {
  loginForm.reset();
  registerForm.reset();
  registerResult.classList.add('hidden');
  registerResult.textContent = '';
}

async function refreshBalance() {
  try {
    const data = await apiGet(API.balance(session.accountID));
    balanceDisplay.textContent = currency(data.balance);
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function refreshTransactions() {
  try {
    const data = await apiGet(API.transactions(session.accountID));
    renderTransactions(data.transactions || []);
  } catch (e) {
    toast(e.message, 'error');
  }
}

function renderTransactions(list) {
  txList.innerHTML = '';
  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'text-sm text-neutral-400';
    empty.textContent = 'No transactions yet.';
    txList.appendChild(empty);
    return;
  }

  list.forEach(t => {
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between rounded-md border border-border p-3 bg-neutral-950/40';
    const color = t.type === 'deposit' ? 'text-success' : 'text-error';
    row.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="h-8 w-8 rounded-md ${t.type === 'deposit' ? 'bg-green-600/15' : 'bg-red-600/15'} flex items-center justify-center">
          <span class="${color} text-sm font-medium">${t.type === 'deposit' ? '+' : '-'}</span>
        </div>
        <div>
          <div class="text-sm font-medium capitalize">${t.type}</div>
          <div class="text-xs text-neutral-400">${new Date(t.date).toLocaleString()}</div>
        </div>
      </div>
      <div class="text-sm font-semibold ${color}">${currency(t.amount)}</div>
    `;
    txList.appendChild(row);
  });
}

async function refreshAll() {
  await Promise.allSettled([refreshBalance(), refreshTransactions()]);
}

// Event: Login
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const accountID = loginAccountID.value.trim();
  const pin = loginPin.value.trim();
  if (!accountID || !pin) {
    toast('Please enter Account ID and PIN.', 'error');
    return;
  }
  try {
    const data = await apiPost(API.login, { accountID, pin });
    session.accountID = accountID;
    session.pin = pin;
    toast('Login successful.', 'success');
    showDashboard(data.name, accountID);
  } catch (err) {
    toast(err.message, 'error');
  }
});

// Event: Register
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = registerName.value.trim();
  const initialDeposit = registerInitial.value ? Number(registerInitial.value) : undefined;
  try {
    const data = await apiPost(API.register, { name, initialDeposit });
    registerResult.classList.remove('hidden');
    registerResult.innerHTML = `
      <div class="space-y-1">
        <div class="text-sm text-neutral-300">Your account has been created.</div>
        <div class="text-sm"><span class="text-neutral-400">Account ID:</span> <span class="font-mono">${data.accountID}</span></div>
        <div class="text-sm"><span class="text-neutral-400">PIN:</span> <span class="font-mono">${data.pin}</span></div>
        <div class="text-sm"><span class="text-neutral-400">Balance:</span> ${currency(data.balance)}</div>
      </div>
      <div class="text-xs text-neutral-500 mt-2">Please store your Account ID and PIN securely.</div>
    `;
    toast('Account created successfully.', 'success');
  } catch (err) {
    toast(err.message, 'error');
  }
});

// Event: Logout
logoutBtn.addEventListener('click', () => {
  session.clear();
  dashboardSection.classList.add('hidden');
  logoutBtn.classList.add('hidden');
  authSection.classList.remove('hidden');
  resetAuthForms();
  toast('You have been logged out.', 'info');
});

// Balance refresh
refreshBalanceBtn.addEventListener('click', refreshBalance);
refreshTxBtn.addEventListener('click', refreshTransactions);

// Deposit dialog open/close
depositOpenBtn.addEventListener('click', () => depositDialog.open());
withdrawOpenBtn.addEventListener('click', () => withdrawDialog.open());

// Deposit submit
depositForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const amt = Number(depositAmount.value);
  if (!amt || amt <= 0) {
    toast('Enter a valid deposit amount.', 'error');
    return;
  }
  try {
    const data = await apiPost(API.deposit, { amount: amt }, true);
    toast('Deposit successful.', 'success');
    depositDialog.close();
    depositForm.reset();
    balanceDisplay.textContent = currency(data.balance);
    refreshTransactions();
  } catch (err) {
    toast(err.message, 'error');
  }
});

// Withdraw submit
withdrawForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const amt = Number(withdrawAmount.value);
  if (!amt || amt <= 0) {
    toast('Enter a valid withdrawal amount.', 'error');
    return;
  }
  try {
    const data = await apiPost(API.withdraw, { amount: amt }, true);
    toast('Withdrawal successful.', 'success');
    withdrawDialog.close();
    withdrawForm.reset();
    balanceDisplay.textContent = currency(data.balance);
    refreshTransactions();
  } catch (err) {
    toast(err.message, 'error');
  }
});

// Simple Radix-style dialog factory (accessible without React)
function dialogFactory(root) {
  const overlay = root.querySelector('.radix-dialog-overlay');
  const content = root.querySelector('.radix-dialog-content');
  const closeButtons = root.querySelectorAll('[data-close]');

  function open() {
    root.setAttribute('aria-hidden', 'false');
    overlay.dataset.state = 'open';
    content.dataset.state = 'open';
  }
  function close() {
    overlay.dataset.state = 'closed';
    content.dataset.state = 'closed';
    setTimeout(() => root.setAttribute('aria-hidden', 'true'), 150);
  }

  overlay.addEventListener('click', close);
  closeButtons.forEach(btn => btn.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (root.getAttribute('aria-hidden') === 'false' && e.key === 'Escape') close();
  });

  return { open, close };
}

// If session exists, auto-show dashboard
window.addEventListener('DOMContentLoaded', () => {
  const id = session.accountID;
  const pin = session.pin;
  if (id && pin) {
    // Attempt a quick balance check to validate
    apiGet(API.balance(id))
      .then(() => showDashboard('(welcome back)', id))
      .catch(() => session.clear());
  }
});
