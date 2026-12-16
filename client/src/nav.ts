import type { NavItem } from './api.ts';
import type { IconName } from './icons.tsx';
import { t } from '../../shared/i18n/index.ts';

/**
 * THE MENU, GROUPED — the desk sidebar and the phone's More sheet.
 *
 * The server still sends one flat list (`navigation()`), sorted by `order`, and
 * the server still decides who sees what. This file only decides where each
 * door hangs. It can never hide one: a place it has not been told about lands
 * in the last group, so a module added to the registry tomorrow has a door the
 * day it ships (the no-module-lost check in `test/home-nav-groups.test.ts`).
 */
export function navGroups(): readonly { id: string; title: string | null; hrefs: readonly string[] }[] {
  return [
    { id: 'today', title: null, hrefs: ['/'] },
    { id: 'scripture', title: t('nav.scripture'), hrefs: ['/remembrall'] },
    { id: 'house', title: t('nav.house'), hrefs: ['/calendar', '/map', '/music', '/tasks', '/grocery', '/wall-settings'] },
    { id: 'together', title: t('nav.together'), hrefs: ['/owlery', '/pensieve', '/family'] },
  ];
}

/** @deprecated Prefer navGroups() so titles follow the house locale. */
export const NAV_GROUPS: readonly { id: string; title: string | null; hrefs: readonly string[] }[] = [
  { id: 'today', title: null, hrefs: ['/'] },
  { id: 'scripture', title: 'Scripture & memory', hrefs: ['/remembrall'] },
  { id: 'house', title: 'The house', hrefs: ['/calendar', '/map', '/music', '/tasks', '/grocery', '/wall-settings'] },
  { id: 'together', title: 'Together', hrefs: ['/owlery', '/pensieve', '/family'] },
];

/** The Keeper's door hangs at the foot, apart from the family's places. */
export const KEEPER_HREF = '/admin';

export type NavGroup = { id: string; title: string | null; items: NavItem[] };

export function groupNavigation(nav: readonly NavItem[]): { groups: NavGroup[]; keeper: NavItem | null } {
  const byHref = new Map(nav.map((item) => [item.href, item]));
  const placed = new Set<string>([KEEPER_HREF]);
  const groups: NavGroup[] = navGroups().map((group) => {
    const items = group.hrefs.flatMap((href) => {
      const item = byHref.get(href);
      if (!item) return [];
      placed.add(href);
      return [item];
    });
    return { id: group.id, title: group.title, items };
  });
  const strays = nav.filter((item) => !placed.has(item.href));
  if (strays.length > 0) groups[groups.length - 1]!.items.push(...strays);
  return {
    groups: groups.filter((group) => group.items.length > 0),
    keeper: byHref.get(KEEPER_HREF) ?? null,
  };
}

const NAV_ICON: Record<string, IconName> = {
  '/': 'home',
  '/remembrall': 'orb',
  '/calendar': 'cal',
  '/wall-settings': 'tv',
  '/map': 'map',
  '/music': 'music',
  '/tasks': 'broom',
  '/grocery': 'basket',
  '/owlery': 'letter',
  '/pensieve': 'basin',
  '/family': 'people',
  '/admin': 'key',
};

export function navIcon(href: string): IconName {
  return NAV_ICON[href] ?? 'dot';
}

/** Home is called Today everywhere the family reads it. */
export function navLabel(item: Pick<NavItem, 'href' | 'label'>): string {
  return item.href === '/' ? t('nav.today') : item.label;
}

/**
 * THE PHONE BAR: four places and More — five slots.
 */
export const MOBILE_PINNED_HREFS = ['/', '/remembrall', '/tasks', '/owlery'] as const;

/** One short word each, so no label is cut short on a 320px phone. */
export function barLabels(): Record<(typeof MOBILE_PINNED_HREFS)[number], string> {
  return {
    '/': t('nav.today'),
    '/remembrall': t('nav.anki'),
    '/tasks': t('nav.tasks'),
    '/owlery': t('nav.letters'),
  };
}

/** @deprecated Prefer barLabels() so labels follow the house locale. */
export const BAR_LABELS: Record<(typeof MOBILE_PINNED_HREFS)[number], string> = {
  '/': 'Today',
  '/remembrall': 'Anki',
  '/tasks': 'Tasks',
  '/owlery': 'Letters',
};
