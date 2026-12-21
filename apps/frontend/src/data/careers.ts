import type { CareerFormId } from '@kennely-quest/shared';
import kennelyFallbackSprite from '../../assets/char/kennely.png';

export interface CareerMetadata {
  id: CareerFormId;
  formNumber: number;
  sprite: string;
  titleKey: `careers.${CareerFormId}.title`;
  roleKey: `careers.${CareerFormId}.role`;
  focusKey: `careers.${CareerFormId}.focus`;
  spriteAltKey: `careers.${CareerFormId}.spriteAlt`;
}

/**
 * Central registry for career form visuals and i18n keys.
 * Swap `sprite` per form once form-specific sprites are added to `assets/char/`.
 */
export const CAREER_REGISTRY: Record<CareerFormId, CareerMetadata> = {
  dev: {
    id: 'dev',
    formNumber: 1,
    sprite: kennelyFallbackSprite,
    titleKey: 'careers.dev.title',
    roleKey: 'careers.dev.role',
    focusKey: 'careers.dev.focus',
    spriteAltKey: 'careers.dev.spriteAlt',
  },
  lab: {
    id: 'lab',
    formNumber: 2,
    sprite: kennelyFallbackSprite,
    titleKey: 'careers.lab.title',
    roleKey: 'careers.lab.role',
    focusKey: 'careers.lab.focus',
    spriteAltKey: 'careers.lab.spriteAlt',
  },
  sleuth: {
    id: 'sleuth',
    formNumber: 3,
    sprite: kennelyFallbackSprite,
    titleKey: 'careers.sleuth.title',
    roleKey: 'careers.sleuth.role',
    focusKey: 'careers.sleuth.focus',
    spriteAltKey: 'careers.sleuth.spriteAlt',
  },
  artist: {
    id: 'artist',
    formNumber: 4,
    sprite: kennelyFallbackSprite,
    titleKey: 'careers.artist.title',
    roleKey: 'careers.artist.role',
    focusKey: 'careers.artist.focus',
    spriteAltKey: 'careers.artist.spriteAlt',
  },
  chef: {
    id: 'chef',
    formNumber: 5,
    sprite: kennelyFallbackSprite,
    titleKey: 'careers.chef.title',
    roleKey: 'careers.chef.role',
    focusKey: 'careers.chef.focus',
    spriteAltKey: 'careers.chef.spriteAlt',
  },
  sage: {
    id: 'sage',
    formNumber: 6,
    sprite: kennelyFallbackSprite,
    titleKey: 'careers.sage.title',
    roleKey: 'careers.sage.role',
    focusKey: 'careers.sage.focus',
    spriteAltKey: 'careers.sage.spriteAlt',
  },
};
