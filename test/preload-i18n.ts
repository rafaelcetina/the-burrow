/**
 * Keep the existing English assertions green while the house UI defaults to es-MX.
 * Production and manual runs leave BURROW_LANG unset → Spanish.
 */
import { setLocale } from '../shared/i18n/locale.ts';

process.env.BURROW_LANG = process.env.BURROW_LANG || 'en';
setLocale(process.env.BURROW_LANG === 'en' || process.env.BURROW_LANG.startsWith('en') ? 'en' : 'es-MX');
