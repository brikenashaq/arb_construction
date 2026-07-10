require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const chatRoutes = require('./routes/chatRoutes');
const { i18nMiddleware } = require('./middleware/i18n');

const app = express();

// --- View engine setup ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Middleware ---
app.use(express.urlencoded({ extended: true })); // parse form submissions
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve CSS/JS/images

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 4 // 4 hour session
  }
}));

app.use(i18nMiddleware);

// Make admin login state available in all EJS templates automatically
app.use((req, res, next) => {
  res.locals.isAdminLoggedIn = !!(req.session && req.session.adminId);
  next();
});

// --- Routes ---
app.use('/', publicRoutes);
app.use('/admin', adminRoutes);
app.use('/api', chatRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).render('404');
});

// --- Error handler ---
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong on our end. Please try again later.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ARB Construction site running at http://localhost:${PORT}`);
});