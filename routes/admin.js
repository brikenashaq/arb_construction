const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAdminLogin } = require('../middleware/auth');
const upload = require('../middleware/upload');

// --- Public admin routes (no login required) ---
router.get('/login', adminController.showLogin);
router.post('/login', adminController.handleLogin);
router.get('/logout', adminController.handleLogout);

// --- Everything below this line requires admin login ---
router.use(requireAdminLogin);

router.get('/dashboard', adminController.showDashboard);

// Materials CRUD
router.get('/materials', adminController.listMaterials);
router.get('/materials/new', adminController.showNewMaterialForm);
router.post(
  '/materials/new',
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 10 }]),
  adminController.createMaterial
);
router.get('/materials/:id/edit', adminController.showEditMaterialForm);
router.post(
  '/materials/:id/edit',
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 10 }]),
  adminController.updateMaterial
);
router.post('/materials/:id/delete', adminController.deleteMaterial);
router.post('/materials/:id/images/:imageId/delete', adminController.deleteMaterialImage);

// Projects CRUD
router.get('/projects', adminController.listProjects);
router.get('/projects/new', adminController.showNewProjectForm);
router.post('/projects/new', upload.single('image'), adminController.createProject);
router.get('/projects/:id/edit', adminController.showEditProjectForm);
router.post('/projects/:id/edit', upload.single('image'), adminController.updateProject);
router.post('/projects/:id/delete', adminController.deleteProject);

// Messages
router.get('/messages', adminController.listMessages);

module.exports = router;