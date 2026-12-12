// Every test process uses .env.test (database campusvoice_test), never the dev database.
process.env.NODE_ENV = "test";
