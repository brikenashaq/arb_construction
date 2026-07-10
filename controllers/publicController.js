const prisma = require('../config/db');
const { body, validationResult } = require('express-validator');
const { translate } = require('../middleware/i18n');
const { localizeMaterial, localizeCategory, localizeProject } = require('../utils/localize');

function localizedValidationErrors(errors, lang) {
  const fieldMap = {
    firstName: 'contact.errors.firstName',
    lastName: 'contact.errors.lastName',
    email: 'contact.errors.email',
    message: 'contact.errors.message'
  };

  return errors.array().map((err) => ({
    ...err,
    msg: fieldMap[err.path] ? translate(lang, fieldMap[err.path]) : err.msg
  }));
}

async function showHome(req, res, next) {
  try {
    const featuredMaterials = await prisma.material.findMany({
      take: 6,
      orderBy: { sortOrder: 'asc' },
      include: { category: true }
    });

    res.render('home', {
      featuredMaterials: featuredMaterials.map((m) => localizeMaterial(m, req.lang))
    });
  } catch (err) {
    next(err);
  }
}

async function showMaterials(req, res, next) {
  try {
    const categories = await prisma.materialCategory.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        materials: {
          orderBy: { sortOrder: 'asc' }
        }
      }
    });

    res.render('materials', {
      categories: categories.map((category) => ({
        ...localizeCategory(category, req.lang),
        materials: category.materials.map((m) => localizeMaterial(m, req.lang))
      }))
    });
  } catch (err) {
    next(err);
  }
}

async function showMaterialDetail(req, res, next) {
  try {
    const material = await prisma.material.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } }
      }
    });

    if (!material) {
      return res.status(404).render('404');
    }

    res.render('material-detail', {
      material: localizeMaterial(material, req.lang)
    });
  } catch (err) {
    next(err);
  }
}

async function showProjects(req, res, next) {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { sortOrder: 'asc' }
    });

    res.render('projects', {
      projects: projects.map((p) => localizeProject(p, req.lang))
    });
  } catch (err) {
    next(err);
  }
}

// GET /contact - contact page (empty form, or pre-filled from a material inquiry)
function showContact(req, res) {
  const materialName = req.query.material || null;
  res.render('contact', { prefillMaterial: materialName });
}

const contactValidationRules = [
  body('firstName').trim().notEmpty().withMessage('firstName'),
  body('lastName').trim().notEmpty().withMessage('lastName'),
  body('email').trim().isEmail().withMessage('email'),
  body('message').trim().notEmpty().withMessage('message')
];

async function submitContact(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.render('contact', {
        errors: localizedValidationErrors(errors, req.lang),
        formData: req.body
      });
    }

    const { firstName, lastName, email, phone, interest, message } = req.body;

    await prisma.contactSubmission.create({
      data: { firstName, lastName, email, phone, interest, message }
    });

    res.render('contact', { success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  showHome,
  showMaterials,
  showMaterialDetail,
  showProjects,
  showContact,
  submitContact,
  contactValidationRules
};