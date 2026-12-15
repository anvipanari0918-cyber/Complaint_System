// Single Prisma client shared by the whole app.
// config is loaded first: it reads .env.test when NODE_ENV=test. Without this, a script that
// requires db before config would get Prisma's own fallback (.env) and use the wrong database.
require("./config");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

module.exports = prisma;
