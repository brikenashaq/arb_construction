const { PrismaClient } = require('@prisma/client');

// Reuse a single Prisma client instance across the whole app,
// instead of creating a new one in every file that needs the database.
const prisma = new PrismaClient();

module.exports = prisma;
