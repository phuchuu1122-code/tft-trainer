export type Lang = 'vi' | 'en';

export interface LocalizedText {
  vi: string;
  en: string;
}

export type ChampionRole = 'tank' | 'ad' | 'ap' | 'fighter' | 'utility';

export interface TraitBreakpoint {
  minUnits: number;
  maxUnits?: number;
  style: number; // 1=bronze, 3=silver, 4=gold, 5=chromatic/prismatic, 6=unique
}

export interface Trait {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: string;
  breakpoints: TraitBreakpoint[];
}

export interface Champion {
  id: string;
  name: LocalizedText;
  cost: number;
  traits: string[];
  role: ChampionRole;
  icon: string;
  ability?: {
    name: LocalizedText;
    desc: LocalizedText;
  };
  isUnlockable: boolean;
  unlockCondition?: LocalizedText;
  unlockCategory?: 'flexible' | 'capstone' | 'chase';
}

export interface ComponentItem {
  id: string;
  name: LocalizedText;
  desc: LocalizedText;
  icon: string;
}

export interface CompletedItem {
  id: string;
  name: LocalizedText;
  desc: LocalizedText;
  icon: string;
  composition: string[];
}

export interface EmblemItem {
  id: string;
  traitId: string;
  name: LocalizedText;
  desc: LocalizedText;
  icon: string;
  composition: string[];
  craftable: boolean;
}

export type AugmentTier = 'silver' | 'gold' | 'prismatic';

export interface AugmentSynergyProfile {
  mentionedChampions: string[];
  damageFocus: 'ad' | 'ap' | 'tank' | 'hybrid' | 'none';
  tempoFocus: 'reroll_low' | 'reroll_mid' | 'fast8' | 'fast9' | 'winstreak' | 'lossstreak' | 'flex';
  isHeroAugment: boolean;
  grantsEmblem: boolean;
  grantsItems: boolean;
  grantsEcon: boolean;
}

export type AugmentMetaTier = 'S' | 'A' | 'B' | 'C' | 'D';

export interface Augment {
  id: string;
  name: LocalizedText;
  desc: LocalizedText;
  tier: AugmentTier;
  metaTier?: AugmentMetaTier;
  icon: string;
  associatedTraits: string[];
  tags?: ('econ' | 'combat' | 'emblem' | 'reroll' | 'fast8' | 'trait' | 'item')[];
  profile?: AugmentSynergyProfile;
}

export interface BoardUnit {
  championId: string;
  row: number; // 0..3 (0 = front, 3 = back)
  col: number; // 0..6
  stars: 1 | 2 | 3 | 4;
  items: string[]; // item or emblem IDs (max 3)
}

export interface SavedBoard {
  id: string;
  name: string;
  notes?: string;
  units: BoardUnit[];
  golemEmblems?: string[]; // traitIds from Golem / Dummy
  updatedAt: number;
}

export interface MetaComp {
  id: string;
  name: LocalizedText;
  tier: 'S' | 'A' | 'B';
  playstyle: 'reroll' | 'fast8' | 'fast9' | 'flex';
  damageType?: 'ad' | 'ap' | 'hybrid' | 'tank';
  rerollCost?: 1 | 2 | 3;
  streakPref?: 'winstreak' | 'lossstreak' | 'any';
  difficulty: 'easy' | 'medium' | 'hard';
  description: LocalizedText;
  coreTraits: string[];
  units: BoardUnit[];
  carryIds: string[];
  recommendedAugmentTags: ('econ' | 'combat' | 'emblem' | 'reroll' | 'fast8' | 'trait' | 'item')[];
  preferredEmblems: string[]; // traitIds
  earlyTips: LocalizedText;
}

export interface ActiveSynergy {
  trait: Trait;
  count: number;
  activeBreakpoint: TraitBreakpoint | null;
  nextBreakpoint: TraitBreakpoint | null;
  style: number; // 0 = inactive, 1=bronze, 3=silver, 4=gold, 5=chromatic, 6=unique
  fromEmblems: number;
}

export type AppTab = 'home' | 'meta' | 'builder' | 'reference' | 'augments' | 'flexible';
