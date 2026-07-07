const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');
const { setLanguage } = require('../middleware/i18n');

router.get('/lang/:code', setLanguage);

router.get('/', publicController.showHome);
router.get('/materials', publicController.showMaterials);
router.get('/materials/:id', publicController.showMaterialDetail);
router.get('/projects', publicController.showProjects);
router.get('/contact', publicController.showContact);
router.post('/contact', publicController.contactValidationRules, publicController.submitContact);

module.exports = router;