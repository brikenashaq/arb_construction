# ARB Construction MK — Website

Node.js + Express + MySQL website for ARB Construction MK, with a public site
(home, materials, projects, contact) and an admin panel to manage content.

## Tech stack
- **Backend:** Node.js, Express
- **Database:** MySQL, via Prisma (ORM)
- **Templates:** EJS (server-rendered HTML)
- **File uploads:** Multer (for material/project images)
- **Auth:** express-session + bcrypt (admin login only — no public accounts)

## Setup (first time)

### 1. Install dependencies
```bash
npm install
```

### 2. Set up MySQL database
Make sure MySQL is installed and running locally. Then create a database:
```sql
CREATE DATABASE arb_construction;
```

### 3. Configure environment variables
Copy the example file and fill in your real values:
```bash
cp .env.example .env
```
Open `.env` and update `DATABASE_URL` with your actual MySQL username/password,
and change `SESSION_SECRET` to any random string.

### 4. Run database migrations
This creates all the tables (materials, projects, contact submissions, admin users):
```bash
npx prisma migrate dev --name init
```

### 5. Seed initial data
This creates your first admin login and populates starter categories/materials:
```bash
npm run seed
```
This will print the admin email/password to your terminal — **note it down,
then change the password** (see "Changing the admin password" below).

### 6. Start the server
```bash
npm run dev
```
Visit **http://localhost:3000** for the public site, and
**http://localhost:3000/admin/login** for the admin panel.

## Day-to-day usage

- `npm run dev` — start the server with auto-reload (use this while developing)
- `npm start` — start the server normally (closer to how it'll run in production)
- `npx prisma studio` — opens a visual database browser in your browser, useful
  for inspecting/editing data directly without writing SQL

## Changing the admin password

The seed script creates a default admin login for first access. To change it,
either:
- Use `npx prisma studio`, open the `AdminUser` table, and manually update
  (note: passwords are hashed, so you'd need to generate a new bcrypt hash), or
- Write a small one-off script using `bcrypt.hash()` to update it programmatically

A proper "change password" page inside the admin panel itself is a good next
feature to add once the core site is stable.

## Project structure

```
arb-construction/
├── app.js                  # Express app entry point
├── config/db.js            # Prisma client singleton
├── prisma/
│   ├── schema.prisma       # Database schema (tables/models)
│   └── seed.js             # Initial data + first admin user
├── routes/
│   ├── public.js           # Public site routes (/, /materials, /projects, /contact)
│   └── admin.js            # Admin panel routes (all protected except /login)
├── controllers/
│   ├── publicController.js # Logic for public pages
│   └── adminController.js  # Logic for admin panel (CRUD, auth)
├── middleware/
│   ├── auth.js              # Blocks access to admin routes if not logged in
│   └── upload.js             # Handles image upload via Multer
├── views/                  # EJS templates
│   ├── partials/           # Shared head/footer for public pages
│   └── admin/               # Admin panel templates
└── public/                 # Static files (CSS, JS, uploaded images)
```

## Notes on the rebuild from the original static site

The original `index.html` had hardcoded product cards and a fake contact form
(just changed a button's text on submit). This version:
- Pulls materials and projects from the database instead of hardcoding them
- Saves real contact form submissions to the database, viewable in the admin panel
- Adds a full admin panel so ARB staff can update content without touching code
- Adds a new **Projects** page (portfolio gallery) that didn't exist before

Multi-language support (English, Macedonian, Albanian) is built in. Use the **EN / MK / SQ**
buttons in the navbar to switch languages. Materials and projects can have translations
added in the admin panel when creating or editing entries.
