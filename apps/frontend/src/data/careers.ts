import type { SpriteArchetype } from '@kennely-quest/shared';
import artistSprite from '../../assets/char/kennely_artist.svg';
import chefSprite from '../../assets/char/kennely_chef.svg';
import detectiveSprite from '../../assets/char/kennely_detective.svg';
import programmerSprite from '../../assets/char/kennely_programmer.svg';
import scientistSprite from '../../assets/char/kennely_scientist.svg';
import wizardSprite from '../../assets/char/kennely_wizard.svg';

/**
 * Maps the 6 Kennely visual sprite archetypes to their SVG assets.
 * All 20 KB career goals (`R-01..R-20`) resolve to one of these sprites via `result.spriteId`.
 */
export const CAREER_SPRITES: Record<SpriteArchetype, string> = {
  dev: programmerSprite,
  lab: scientistSprite,
  sleuth: detectiveSprite,
  artist: artistSprite,
  chef: chefSprite,
  sage: wizardSprite,
};
