import en from './i18n/en.json';
import it from './i18n/it.json';
import fr from './i18n/fr.json';
import playersRaw from './players.json';
import staffRaw from './staff.json';

export type Lang = 'en' | 'it' | 'fr';
export type Dict = typeof en;
export const LANGS: Lang[] = ['en', 'it', 'fr'];
export const DEFAULT_LANG: Lang = 'en';
export const dicts: Record<Lang, Dict> = { en, it: it as Dict, fr: fr as Dict };

/** Only published players appear anywhere on the site: set "published": false to remove a sticker at once. */
export const players = playersRaw.filter((p) => p.published).map((p, i) => ({ ...p, number: i + 1 }));
export type Player = (typeof players)[number];
export const staff = staffRaw;

export const SECTIONS = ['players', 'story', 'about', 'social'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Every spread of the album, in reading order. `kind` decides the entrance animation. */
export const VIEWS = [
  { id: 'players', section: 'players', kind: 'opener' },
  { id: 'players/album', section: 'players', kind: 'sub' },
  { id: 'players/special', section: 'players', kind: 'sub' },
  { id: 'story', section: 'story', kind: 'gatefold' },
  { id: 'about', section: 'about', kind: 'opener' },
  { id: 'about/identity', section: 'about', kind: 'sub' },
  { id: 'about/services', section: 'about', kind: 'sub' },
  { id: 'about/markets', section: 'about', kind: 'sub' },
  { id: 'about/milestones', section: 'about', kind: 'sub' },
  { id: 'about/staff', section: 'about', kind: 'sub' },
  { id: 'about/contacts', section: 'about', kind: 'sub' },
  { id: 'social', section: 'social', kind: 'gatefold' },
] as const;
export type ViewId = (typeof VIEWS)[number]['id'];

export const ARTIFACT = import.meta.env.PUBLIC_ARTIFACT === '1';

/** Real URL of a view ('' = cover). English lives at the root, IT/FR under their prefix. */
export function pathFor(lang: Lang, view: ViewId | ''): string {
  const slug = view ? (dicts[lang].slugs as Record<string, string>)[view] : '';
  const parts = [lang === DEFAULT_LANG ? '' : lang, slug].filter(Boolean);
  return '/' + parts.join('/') + (parts.length ? '/' : '');
}
/** Hash name used by the single-file preview (plain ASCII, letters/digits/hyphens). */
export function hashFor(lang: Lang, view: ViewId | ''): string {
  const v = view.replace('/', '-');
  return '#' + (lang === DEFAULT_LANG ? v || 'cover' : v ? `${lang}-${v}` : lang);
}
export function hrefFor(lang: Lang, view: ViewId | ''): string {
  return ARTIFACT ? hashFor(lang, view) : pathFor(lang, view);
}
export const IMG_BASE = ARTIFACT ? './img/' : '/img/';
export const INSTAGRAM = 'https://www.instagram.com/ambitiongroupsportmanagement/';
export const LINKEDIN = 'https://www.linkedin.com/company/ambition-group-sport-management/';
export const EMAIL = 'info@ambitiongroup.it';
export const ADDRESS = 'Via Santo Stefano, 40 · 40125 Bologna, Italy';
const COUNTRIES: Record<string, Record<Lang, string>> = {
  CI: { en: "Côte d'Ivoire", it: "Costa d'Avorio", fr: "Côte d'Ivoire" },
  SI: { en: 'Slovenia', it: 'Slovenia', fr: 'Slovénie' },
};
export const countryName = (lang: Lang, code: string | null) => (code ? COUNTRIES[code]?.[lang] ?? code : null);
