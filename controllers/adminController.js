const bcrypt = require('bcrypt');
const prisma = require('../config/db');

// ── AUTH ──

function showLogin(req, res) {
  res.render('admin/login', { error: null });
}

async function handleLogin(req, res, next) {
  try {
    const { email, password } = req.body;

    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (!admin) {
      return res.render('admin/login', { error: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);

    if (!passwordMatches) {
      return res.render('admin/login', { error: 'Invalid email or password.' });
    }

    req.session.adminId = admin.id;
    res.redirect('/admin/dashboard');
  } catch (err) {
    next(err);
  }
}

function handleLogout(req, res) {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
}

// ── DASHBOARD ──

async function showDashboard(req, res, next) {
  try {
    const [materialCount, projectCount, unreadCount] = await Promise.all([
      prisma.material.count(),
      prisma.project.count(),
      prisma.contactSubmission.count({ where: { isRead: false } })
    ]);
    res.render('admin/dashboard', { materialCount, projectCount, unreadCount });
  } catch (err) {
    next(err);
  }
}

// ── MATERIALS ──

async function listMaterials(req, res, next) {
  try {
    const materials = await prisma.material.findMany({
      include: { category: true },
      orderBy: { id: 'desc' }
    });
    res.render('admin/materials-list', { materials });
  } catch (err) {
    next(err);
  }
}

async function showNewMaterialForm(req, res, next) {
  try {
    const categories = await prisma.materialCategory.findMany({ orderBy: { sortOrder: 'asc' } });
    res.render('admin/material-form', { material: null, categories });
  } catch (err) {
    next(err);
  }
}

async function createMaterial(req, res, next) {
  try {
    const { categoryId, name, nameMk, nameSq, description, descriptionMk, descriptionSq, inStock } = req.body;

    const coverFile = req.files && req.files.image ? req.files.image[0] : null;
    const galleryFiles = req.files && req.files.images ? req.files.images : [];

    const imageUrl = coverFile ? `/images/uploads/${coverFile.filename}` : null;

    const material = await prisma.material.create({
      data: {
        categoryId: parseInt(categoryId, 10),
        name,
        nameMk: nameMk || null,
        nameSq: nameSq || null,
        description,
        descriptionMk: descriptionMk || null,
        descriptionSq: descriptionSq || null,
        inStock: inStock === 'on',
        imageUrl
      }
    });

    if (galleryFiles.length > 0) {
      await prisma.materialImage.createMany({
        data: galleryFiles.map((file, index) => ({
          materialId: material.id,
          imageUrl: `/images/uploads/${file.filename}`,
          sortOrder: index
        }))
      });
    }

    res.redirect('/admin/materials');
  } catch (err) {
    next(err);
  }
}

async function showEditMaterialForm(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const [material, categories] = await Promise.all([
      prisma.material.findUnique({
        where: { id },
        include: { images: { orderBy: { sortOrder: 'asc' } } }
      }),
      prisma.materialCategory.findMany({ orderBy: { sortOrder: 'asc' } })
    ]);

    if (!material) return res.status(404).render('404');

    res.render('admin/material-form', { material, categories });
  } catch (err) {
    next(err);
  }
}

async function updateMaterial(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const { categoryId, name, nameMk, nameSq, description, descriptionMk, descriptionSq, inStock } = req.body;

    const coverFile = req.files && req.files.image ? req.files.image[0] : null;
    const galleryFiles = req.files && req.files.images ? req.files.images : [];

    const data = {
      categoryId: parseInt(categoryId, 10),
      name,
      nameMk: nameMk || null,
      nameSq: nameSq || null,
      description,
      descriptionMk: descriptionMk || null,
      descriptionSq: descriptionSq || null,
      inStock: inStock === 'on'
    };

    if (coverFile) {
      data.imageUrl = `/images/uploads/${coverFile.filename}`;
    }

    await prisma.material.update({ where: { id }, data });

    if (galleryFiles.length > 0) {
      const existingCount = await prisma.materialImage.count({ where: { materialId: id } });

      await prisma.materialImage.createMany({
        data: galleryFiles.map((file, index) => ({
          materialId: id,
          imageUrl: `/images/uploads/${file.filename}`,
          sortOrder: existingCount + index
        }))
      });
    }

    res.redirect(`/admin/materials/${id}/edit`);
  } catch (err) {
    next(err);
  }
}

async function deleteMaterial(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.material.delete({ where: { id } });
    res.redirect('/admin/materials');
  } catch (err) {
    next(err);
  }
}

async function deleteMaterialImage(req, res, next) {
  try {
    const materialId = parseInt(req.params.id, 10);
    const imageId = parseInt(req.params.imageId, 10);

    await prisma.materialImage.delete({ where: { id: imageId } });

    res.redirect(`/admin/materials/${materialId}/edit`);
  } catch (err) {
    next(err);
  }
}

// ── PROJECTS ──

async function listProjects(req, res, next) {
  try {
    const projects = await prisma.project.findMany({ orderBy: { id: 'desc' } });
    res.render('admin/projects-list', { projects });
  } catch (err) {
    next(err);
  }
}

function showNewProjectForm(req, res) {
  res.render('admin/project-form', { project: null });
}

async function createProject(req, res, next) {
  try {
    const { title, titleMk, titleSq, description, descriptionMk, descriptionSq, location, completedAt } = req.body;
    const imageUrl = req.file ? `/images/uploads/${req.file.filename}` : null;

    await prisma.project.create({
      data: {
        title,
        titleMk: titleMk || null,
        titleSq: titleSq || null,
        description,
        descriptionMk: descriptionMk || null,
        descriptionSq: descriptionSq || null,
        location: location || null,
        completedAt: completedAt ? new Date(completedAt) : null,
        imageUrl
      }
    });

    res.redirect('/admin/projects');
  } catch (err) {
    next(err);
  }
}

async function showEditProjectForm(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const project = await prisma.project.findUnique({ where: { id } });

    if (!project) return res.status(404).render('404');

    res.render('admin/project-form', { project });
  } catch (err) {
    next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const { title, titleMk, titleSq, description, descriptionMk, descriptionSq, location, completedAt } = req.body;

    const data = {
      title,
      titleMk: titleMk || null,
      titleSq: titleSq || null,
      description,
      descriptionMk: descriptionMk || null,
      descriptionSq: descriptionSq || null,
      location: location || null,
      completedAt: completedAt ? new Date(completedAt) : null
    };

    if (req.file) {
      data.imageUrl = `/images/uploads/${req.file.filename}`;
    }

    await prisma.project.update({ where: { id }, data });

    res.redirect('/admin/projects');
  } catch (err) {
    next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.project.delete({ where: { id } });
    res.redirect('/admin/projects');
  } catch (err) {
    next(err);
  }
}

// ── MESSAGES ──

async function listMessages(req, res, next) {
  try {
    const messages = await prisma.contactSubmission.findMany({ orderBy: { createdAt: 'desc' } });

    await prisma.contactSubmission.updateMany({
      where: { isRead: false },
      data: { isRead: true }
    });

    res.render('admin/messages', { messages });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  showLogin, handleLogin, handleLogout,
  showDashboard,
  listMaterials, showNewMaterialForm, createMaterial, showEditMaterialForm, updateMaterial, deleteMaterial, deleteMaterialImage,
  listProjects, showNewProjectForm, createProject, showEditProjectForm, updateProject, deleteProject,
  listMessages
};