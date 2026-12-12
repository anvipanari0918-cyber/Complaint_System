// Validates req.body / req.query with a zod schema and replaces it with the parsed value.
const { badRequest } = require("../utils/errors");

const validate = (schema, source = "body") => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    throw badRequest("Some fields are missing or invalid", details);
  }
  if (source === "query") req.validQuery = result.data;
  else req[source] = result.data;
  next();
};

module.exports = validate;
