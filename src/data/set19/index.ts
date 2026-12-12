import { SET19_TRAITS } from './traits';
import { SET19_CHAMPIONS } from './champions';
import { COMPONENTS, COMPLETED_ITEMS, EMBLEMS } from './items';
import { SET19_AUGMENTS } from './augments';
import { SET19_META_COMPS } from './comps';
import { ROLL_ODDS, BAG_SIZES } from './rollOdds';
import type { Champion, CompletedItem, ComponentItem, EmblemItem, Trait } from '../../types/tft';

export const SET19_PATCH = '19.1c';

export const TRAITS = SET19_TRAITS;
export const CHAMPIONS = SET19_CHAMPIONS;
export const ITEM_COMPONENTS = COMPONENTS;
export const ITEMS = COMPLETED_ITEMS;
export const ITEM_EMBLEMS = EMBLEMS;
export const AUGMENTS = SET19_AUGMENTS;
export const META_COMPS = SET19_META_COMPS;
export { ROLL_ODDS, BAG_SIZES };

export const TRAIT_MAP = new Map<string, Trait>(TRAITS.map((t) => [t.id, t]));
export const CHAMPION_MAP = new Map<string, Champion>(CHAMPIONS.map((c) => [c.id, c]));
export const COMPONENT_MAP = new Map<string, ComponentItem>(ITEM_COMPONENTS.map((c) => [c.id, c]));
export const ITEM_MAP = new Map<string, CompletedItem>(ITEMS.map((i) => [i.id, i]));
export const EMBLEM_BY_ID_MAP = new Map<string, EmblemItem>(ITEM_EMBLEMS.map((e) => [e.id, e]));
export const EMBLEM_BY_TRAIT_MAP = new Map<string, EmblemItem>(ITEM_EMBLEMS.map((e) => [e.traitId, e]));

export const UNLOCKABLE_CHAMPIONS = CHAMPIONS.filter((c) => c.isUnlockable);

export function getAnyItemById(id: string): { id: string; name: { en: string; vi: string }; icon: string; isEmblem: boolean; traitId?: string } | null {
  const emb = EMBLEM_BY_ID_MAP.get(id);
  if (emb) return { id: emb.id, name: emb.name, icon: emb.icon, isEmblem: true, traitId: emb.traitId };
  const item = ITEM_MAP.get(id);
  if (item) return { id: item.id, name: item.name, icon: item.icon, isEmblem: false };
  const comp = COMPONENT_MAP.get(id);
  if (comp) return { id: comp.id, name: comp.name, icon: comp.icon, isEmblem: false };
  return null;
}
