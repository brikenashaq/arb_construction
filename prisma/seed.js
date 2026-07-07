// Run with: npm run seed
// Populates initial material categories + materials (from the original static site)
// and creates a first admin login.

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminEmail = 'admin@arbconstruction.mk';
  const adminPassword = 'changeme123';

  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.adminUser.create({
      data: { email: adminEmail, passwordHash }
    });
    console.log(`Created admin user: ${adminEmail} / ${adminPassword} (CHANGE THIS PASSWORD)`);
  } else {
    console.log('Admin user already exists, skipping.');
  }

  const categoriesData = [
    {
      name: 'Building Materials',
      nameMk: 'Градежни материјали',
      nameSq: 'Materiale ndërtimi',
      slug: 'building-materials',
      icon: '🧱',
      sortOrder: 1
    },
    {
      name: 'Heating Pellets',
      nameMk: 'Пелети за греење',
      nameSq: 'Pelet druri',
      slug: 'heating-pellets',
      icon: '🌾',
      sortOrder: 2
    },
    {
      name: 'Insulation & Facades',
      nameMk: 'Изолација и фасади',
      nameSq: 'Izolim dhe fasada',
      slug: 'insulation-facades',
      icon: '🪟',
      sortOrder: 3
    },
    {
      name: 'Tools & Hardware',
      nameMk: 'Алат и опрема',
      nameSq: 'Mjete dhe harduer',
      slug: 'tools-hardware',
      icon: '🔩',
      sortOrder: 4
    }
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await prisma.materialCategory.upsert({
      where: { slug: cat.slug },
      update: {
        nameMk: cat.nameMk,
        nameSq: cat.nameSq
      },
      create: cat
    });
    categories[cat.slug] = created;
  }

  const materialsData = [
    {
      categorySlug: 'building-materials',
      name: 'Building Materials',
      nameMk: 'Градежни материјали',
      nameSq: 'Materiale ndërtimi',
      description: 'Bricks, cement, sand, gravel, and all structural materials for residential and commercial construction.',
      descriptionMk: 'Тули, цемент, песок, чакал и сите конструктивни материјали за станбена и комерцијална градба.',
      descriptionSq: 'Tulla, çimento, rërë, gurë dhe të gjitha materialet strukturore për ndërtim banese dhe komercial.',
      inStock: true,
      sortOrder: 1
    },
    {
      categorySlug: 'heating-pellets',
      name: 'Heating Pellets',
      nameMk: 'Пелети за греење',
      nameSq: 'Pelet druri',
      description: 'Premium wood and biomass pellets for efficient home heating. Multiple brands available in 15kg bags and bulk.',
      descriptionMk: 'Премиум пелети од дрво и биомаса за ефикасно греење. Повеќе брендови во 15kg торби и на големо.',
      descriptionSq: 'Pelet premium druri dhe biomase për ngrohje efikase. Marka të shumta në thasë 15kg dhe me shumicë.',
      inStock: true,
      sortOrder: 1
    },
    {
      categorySlug: 'insulation-facades',
      name: 'Insulation & Facades',
      nameMk: 'Изолација и фасади',
      nameSq: 'Izolim dhe fasada',
      description: 'Thermal and acoustic insulation materials, facade systems, and finishing products for modern homes.',
      descriptionMk: 'Термичка и акустична изолација, фасадни системи и финиш производи за модерни домови.',
      descriptionSq: 'Materiale izolimi termik dhe akustik, sisteme fasade dhe produkte përfundimi për shtëpi moderne.',
      inStock: true,
      sortOrder: 1
    },
    {
      categorySlug: 'tools-hardware',
      name: 'Tools & Hardware',
      nameMk: 'Алат и опрема',
      nameSq: 'Mjete dhe harduer',
      description: 'Construction tools, fasteners, safety equipment, and all the hardware needed for your building project.',
      descriptionMk: 'Градежен алат, спојувачи, безбедносна опрема и сиот хардвер потребен за вашиот проект.',
      descriptionSq: 'Mjete ndërtimi, lidhëse, pajisje sigurie dhe i gjithë hardueri i nevojshëm për projektin tuaj.',
      inStock: true,
      sortOrder: 1
    }
  ];

  for (const mat of materialsData) {
    const category = categories[mat.categorySlug];
    const existing = await prisma.material.findFirst({
      where: { name: mat.name, categoryId: category.id }
    });
    if (!existing) {
      await prisma.material.create({
        data: {
          categoryId: category.id,
          name: mat.name,
          nameMk: mat.nameMk,
          nameSq: mat.nameSq,
          description: mat.description,
          descriptionMk: mat.descriptionMk,
          descriptionSq: mat.descriptionSq,
          inStock: mat.inStock,
          sortOrder: mat.sortOrder
        }
      });
    } else {
      await prisma.material.update({
        where: { id: existing.id },
        data: {
          nameMk: mat.nameMk,
          nameSq: mat.nameSq,
          descriptionMk: mat.descriptionMk,
          descriptionSq: mat.descriptionSq
        }
      });
    }
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
