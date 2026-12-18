// Language codes shared by the landing pages, the cookie, and the account setting.
export const APP_LANGS = ['en', 'de', 'fr', 'es'];
export const LANG_COOKIE = 'naga_lang';
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isAppLang(value) {
  return typeof value === 'string' && APP_LANGS.includes(value);
}
