const express = require('express');
const session = require('express-session');
const csrf = require('csurf');
const helmet = require('helmet');

const app = express();

// Security headers
app.use(helmet());

// Parse form data
app.use(express.urlencoded({ extended: false }));

// Sessions (must come before csrf)
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // set to true in production behind HTTPS
    maxAge: 1000 * 60 * 15 // 15 min
  }
}));

// CSRF middleware
app.use(csrf());

// Routes
app.get('/', (req, res) => {
  res.send('Welcome to the Sample Vulnerable Node.js Application (with CSRF protection)');
});

app.get('/login', (req, res) => {
  res.send(`
    <h1>Login</h1>
    <form action="/login" method="POST">
      <input type="hidden" name="_csrf" value="${req.csrfToken()}">
      <input type="text" name="username" placeholder="Username" required><br>
      <input type="password" name="password" placeholder="Password" required><br>
      <button type="submit">Login</button>
    </form>
  `);
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  // Fake authentication (vulnerable by design)
  if (username === 'admin' && password === 'password') {
    req.session.authenticated = true;
    req.session.username = username; // now set properly
    res.redirect('/profile');
  } else {
    res.send('Invalid username or password');
  }
});

app.get('/profile', (req, res) => {
  if (req.session.authenticated) {
    const safeName = String(req.session.username || 'user')
      .replace(/[<>\"'&]/g, ''); // simple output encoding
    res.send(`<h1>Welcome to your profile, ${safeName}</h1>`);
  } else {
    res.redirect('/login');
  }
});

// Server
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
