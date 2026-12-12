/**
 * Syncs official TFT Set 19 (Prismatic Tour) bilingual data (VI & EN)
 * from CommunityDragon into src/data/set19/generated/.
 *
 * Usage: npm run sync:data
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../src/data/set19/generated');

const BASE_CHANNELS = [
  'https://raw.communitydragon.org/latest',
  'https://raw.communitydragon.org/pbe',
];

let ACTIVE_CHANNEL = BASE_CHANNELS[0];

function toCdragonAssetUrl(rawPath) {
  if (!rawPath) return '';
  let clean = rawPath.toLowerCase().replace(/^assets\//, '');
  clean = clean.replace(/\.(tex|dds)$/i, '.png');
  return `${ACTIVE_CHANNEL}/game/assets/${clean}`;
}

function cleanDesc(desc = '') {
  return desc
    .replace(/<[^>]+>/g, ' ')
    .replace(/@[^@]+@/g, '?')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findSet19(data) {
  // CDragon stores sets in data.setData (array) and data.sets (object keyed by number)
  if (Array.isArray(data.setData)) {
    const match =
      data.setData.find((s) => s.mutator === 'TFTSet19') ||
      data.setData.find((s) => s.number === 19 && String(s.mutator).includes('19')) ||
      data.setData.find((s) => s.number === 19);
    if (match) return match;
  }
  if (data.sets && data.sets['19']) return data.sets['19'];
  return null;
}

function inferRole(champ) {
  const roleStr = String(champ.role || '').toLowerCase();
  if (roleStr.includes('tank')) return 'tank';
  if (roleStr.includes('caster') || roleStr.includes('magic')) return 'ap';
  if (roleStr.includes('carry') || roleStr.includes('attack') || roleStr.includes('marksman')) return 'ad';
  if (roleStr.includes('fighter') || roleStr.includes('reaper') || roleStr.includes('assassin')) return 'fighter';
  const range = champ.stats?.range ?? 1;
  if (range <= 1) return 'tank';
  const ad = champ.stats?.damage ?? 50;
  return ad >= 55 ? 'ad' : 'ap';
}

function inferAugmentTier(item) {
  const icon = String(item.icon || '').toLowerCase();
  const api = String(item.apiName || '').toLowerCase();
  if (icon.includes('_iii') || icon.includes('prismatic') || api.includes('prismatic') || icon.includes('tier3')) {
    return 'prismatic';
  }
  if (icon.includes('_ii') || icon.includes('gold') || api.includes('gold') || icon.includes('tier2')) {
    return 'gold';
  }
  return 'silver';
}

async function main() {
  let enData = null;
  let viData = null;
  let enSet = null;
  let viSet = null;

  for (const base of BASE_CHANNELS) {
    console.log(`Checking CommunityDragon channel: ${base} ...`);
    const [enRes, viRes] = await Promise.all([
      fetch(`${base}/cdragon/tft/en_us.json`),
      fetch(`${base}/cdragon/tft/vi_vn.json`),
    ]);
    if (!enRes.ok || !viRes.ok) continue;
    const [ed, vd] = await Promise.all([enRes.json(), viRes.json()]);
    const es = findSet19(ed);
    const vs = findSet19(vd);
    if (es && vs) {
      ACTIVE_CHANNEL = base;
      enData = ed;
      viData = vd;
      enSet = es;
      viSet = vs;
      break;
    }
    console.log(
      `Set 19 not in ${base}. Latest sets:`,
      [...new Set((ed.setData || []).map((s) => s.number))].sort((a, b) => b - a).slice(0, 5).join(', ')
    );
  }

  if (!enSet || !viSet) {
    throw new Error('Could not locate TFT Set 19 in CommunityDragon latest or pbe channels.');
  }

  console.log(`Found Set ${enSet.number} (${enSet.mutator}): ${enSet.champions?.length} champions, ${enSet.traits?.length} traits`);

  // Index VI champions & traits by apiName
  const viChampMap = new Map((viSet.champions || []).map((c) => [c.apiName, c]));
  const viTraitMap = new Map((viSet.traits || []).map((t) => [t.apiName, t]));
  const enTraitNameToId = new Map();
  const traits = [];

  for (const t of enSet.traits || []) {
    if (!t.apiName || !t.name) continue;
    const viT = viTraitMap.get(t.apiName);
    const breakpoints = (t.effects || [])
      .map((e) => ({
        minUnits: e.minUnits,
        maxUnits: e.maxUnits,
        style: e.style ?? 1, // 1=bronze, 3=silver, 4=gold, 5=chromatic, 6=unique
      }))
      .sort((a, b) => a.minUnits - b.minUnits);

    if (breakpoints.length === 0) continue;

    enTraitNameToId.set(t.name, t.apiName);
    traits.push({
      id: t.apiName,
      name: {
        en: t.name,
        vi: viT?.name || t.name,
      },
      description: {
        en: cleanDesc(t.desc),
        vi: cleanDesc(viT?.desc || t.desc),
      },
      icon: toCdragonAssetUrl(t.icon),
      breakpoints,
    });
  }

  // Champions (filter real playable champions with cost 1..7 and at least 1 trait)
  const champions = [];
  for (const c of enSet.champions || []) {
    if (!c.apiName || !c.name) continue;
    if (!c.traits || c.traits.length === 0) continue;
    if (c.cost < 1 || c.cost > 10) continue;
    if (String(c.apiName).includes('Dummy') || String(c.apiName).includes('Mercenary') || String(c.apiName).includes('Clone')) continue;

    const viC = viChampMap.get(c.apiName);
    const traitIds = c.traits
      .map((tName) => enTraitNameToId.get(tName))
      .filter(Boolean);

    if (traitIds.length === 0) continue;

    // Check if unlockable metadata exists in CDragon
    const unlockDescEn = c.unlockCondition || c.unlockText || '';
    const unlockDescVi = viC?.unlockCondition || viC?.unlockText || '';

    champions.push({
      id: c.apiName,
      name: {
        en: c.name,
        vi: viC?.name || c.name,
      },
      cost: c.cost,
      traits: traitIds,
      role: inferRole(c),
      icon: toCdragonAssetUrl(c.tileIcon || c.squareIcon || c.icon),
      ability: {
        name: {
          en: c.ability?.name || '',
          vi: viC?.ability?.name || c.ability?.name || '',
        },
        desc: {
          en: cleanDesc(c.ability?.desc || ''),
          vi: cleanDesc(viC?.ability?.desc || c.ability?.desc || ''),
        },
      },
      isUnlockable: Boolean(c.isUnlockable || unlockDescEn),
      unlockCondition: unlockDescEn
        ? { en: cleanDesc(unlockDescEn), vi: cleanDesc(unlockDescVi || unlockDescEn) }
        : undefined,
    });
  }

  // Items, Emblems & Augments
  const viItemMap = new Map((viData.items || []).map((i) => [i.apiName, i]));
  const set19TraitIds = new Set(traits.map((t) => t.id));
  const set19AugmentSet = new Set(enSet.augments || []);

  const components = [];
  const completedItems = [];
  const emblems = [];
  const augments = [];

  const seenItems = new Set();

  for (const item of enData.items || []) {
    if (!item.apiName || !item.name || seenItems.has(item.apiName)) continue;
    const viI = viItemMap.get(item.apiName);
    const api = item.apiName;

    // Augments
    const isSetAugment =
      set19AugmentSet.has(api) ||
      (api.includes('TFT19_Augment_') && !api.includes('Debug'));

    if (isSetAugment) {
      seenItems.add(api);
      const assocTraits = (item.associatedTraits || []).filter((tid) => set19TraitIds.has(tid));
      augments.push({
        id: api,
        name: { en: item.name, vi: viI?.name || item.name },
        desc: { en: cleanDesc(item.desc), vi: cleanDesc(viI?.desc || item.desc) },
        tier: inferAugmentTier(item),
        icon: toCdragonAssetUrl(item.icon),
        associatedTraits: assocTraits,
      });
      continue;
    }

    // Set 19 Emblems
    if (
      (api.includes('TFT19_Item_') || api.includes('Emblem')) &&
      item.associatedTraits?.length > 0 &&
      item.associatedTraits.some((tid) => set19TraitIds.has(tid)) &&
      !api.includes('Debug') &&
      !api.includes('Radiant')
    ) {
      const traitId = item.associatedTraits.find((tid) => set19TraitIds.has(tid));
      if (traitId && !emblems.some((e) => e.traitId === traitId)) {
        seenItems.add(api);
        emblems.push({
          id: api,
          traitId,
          name: { en: item.name, vi: viI?.name || item.name },
          desc: { en: cleanDesc(item.desc), vi: cleanDesc(viI?.desc || item.desc) },
          icon: toCdragonAssetUrl(item.icon),
          composition: item.composition || [],
          craftable: Array.isArray(item.composition) && item.composition.length === 2,
        });
      }
      continue;
    }

    // Core Components
    const coreComponents = [
      'TFT_Item_BFSword',
      'TFT_Item_RecurveBow',
      'TFT_Item_NeedlesslyLargeRod',
      'TFT_Item_TearOfTheGoddess',
      'TFT_Item_ChainVest',
      'TFT_Item_NegatronCloak',
      'TFT_Item_GiantsBelt',
      'TFT_Item_SparringGloves',
      'TFT_Item_Spatula',
      'TFT_Item_FryingPan',
    ];
    if (coreComponents.includes(api)) {
      seenItems.add(api);
      components.push({
        id: api,
        name: { en: item.name, vi: viI?.name || item.name },
        desc: { en: cleanDesc(item.desc), vi: cleanDesc(viI?.desc || item.desc) },
        icon: toCdragonAssetUrl(item.icon),
      });
      continue;
    }

    // Standard Completed Items (composed of 2 core components, not emblem)
    if (
      api.startsWith('TFT_Item_') &&
      Array.isArray(item.composition) &&
      item.composition.length === 2 &&
      item.composition.every((c) => coreComponents.includes(c)) &&
      !item.unique?.toString().includes('Debug') &&
      !api.includes('Emblem') &&
      !api.includes('Tactician')
    ) {
      seenItems.add(api);
      completedItems.push({
        id: api,
        name: { en: item.name, vi: viI?.name || item.name },
        desc: { en: cleanDesc(item.desc), vi: cleanDesc(viI?.desc || item.desc) },
        icon: toCdragonAssetUrl(item.icon),
        composition: item.composition,
      });
    }
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  const payload = {
    patch: '19.1',
    syncedAt: new Date().toISOString(),
    setNumber: enSet.number,
    setName: { en: 'Prismatic Tour', vi: 'Chuyến Lưu Diễn Kim Cương (Prismatic Tour)' },
    traits,
    champions: champions.sort((a, b) => a.cost - b.cost || a.name.en.localeCompare(b.name.en)),
    components,
    completedItems,
    emblems,
    augments,
  };

  await fs.writeFile(path.join(OUT_DIR, 'set19-cdragon.json'), JSON.stringify(payload, null, 2), 'utf8');
  console.log(
    `Synced successfully! Traits: ${traits.length}, Champions: ${champions.length}, Emblems: ${emblems.length}, Components: ${components.length}, CompletedItems: ${completedItems.length}, Augments: ${augments.length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
