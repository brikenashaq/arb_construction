function localizedField(record, field, lang) {
  if (!record) return '';

  if (lang === 'mk') {
    const mkValue = record[`${field}Mk`];
    if (mkValue) return mkValue;
  }

  if (lang === 'sq') {
    const sqValue = record[`${field}Sq`];
    if (sqValue) return sqValue;
  }

  return record[field] || '';
}

function localizeCategory(category, lang) {
  return {
    ...category,
    name: localizedField(category, 'name', lang)
  };
}

function localizeMaterial(material, lang) {
  return {
    ...material,
    name: localizedField(material, 'name', lang),
    description: localizedField(material, 'description', lang),
    category: material.category ? localizeCategory(material.category, lang) : material.category
  };
}

function localizeProject(project, lang) {
  return {
    ...project,
    title: localizedField(project, 'title', lang),
    description: localizedField(project, 'description', lang)
  };
}

module.exports = {
  localizedField,
  localizeCategory,
  localizeMaterial,
  localizeProject
};
