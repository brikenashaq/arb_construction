const fs = require('fs');
const path = require('path');

const SUPPORTED_LANGS = ['en', 'mk', 'sq'];
const DEFAULT_LANG = 'en';
const localesDir = path.join(__dirname, '..', 'locales');

const translations = {};
for (const lang of SUPPORTED_LANGS) {
  const filePath = path.join(localesDir, `${lang}.json`);
  translations[lang] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function resolveLang(sessionLang, acceptLanguage) {
  if (sessionLang && SUPPORTED_LANGS.includes(sessionLang)) {
    return sessionLang;
  }

  if (acceptLanguage) {
    const preferred = acceptLanguage
      .split(',')
      .map((part) => part.trim().split(';')[0].split('-')[0].toLowerCase())
      .find((code) => SUPPORTED_LANGS.includes(code));
    if (preferred) return preferred;
  }

  return DEFAULT_LANG;
}

function translate(lang, key) {
  const parts = key.split('.');
  let value = translations[lang];

  for (const part of parts) {
    if (value == null || typeof value !== 'object') {
      value = undefined;
      break;
    }
    value = value[part];
  }

  if (value === undefined && lang !== DEFAULT_LANG) {
    return translate(DEFAULT_LANG, key);
  }

  return value ?? key;
}

function i18nMiddleware(req, res, next) {
  const lang = resolveLang(req.session?.lang, req.headers['accept-language']);
  req.lang = lang;

  res.locals.lang = lang;
  res.locals.langs = SUPPORTED_LANGS;
  res.locals.t = (key) => translate(lang, key);

  next();
}

function setLanguage(req, res) {
  const { code } = req.params;
  if (SUPPORTED_LANGS.includes(code)) {
    req.session.lang = code;
  }

  const redirectTo = req.get('Referer') || '/';
  res.redirect(redirectTo);
}

module.exports = {
  i18nMiddleware,
  setLanguage,
  SUPPORTED_LANGS,
  DEFAULT_LANG,
  translate
};
