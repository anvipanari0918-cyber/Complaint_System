// Shapes user records for responses: never returns password hashes.
function userPublic(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    rollNo: u.rollNo,
    department: u.department,
    phone: u.phone,
    isActive: u.isActive,
    emailVerified: Boolean(u.emailVerifiedAt),
    createdAt: u.createdAt,
  };
}
module.exports = { userPublic };
