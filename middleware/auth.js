// Checks that an admin is logged in before allowing access to a route.
// If not, redirects to the login page instead of showing the protected content.
function requireAdminLogin(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }
  res.redirect('/admin/login');
}

module.exports = { requireAdminLogin };
