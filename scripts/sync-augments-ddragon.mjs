import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/set19/augments.generated.json');
const VERSION = '16.24.1';

const TRAIT_KEYWORDS = [
  ['kda', ['k/da', 'kda']],
  ['true_damage', ['true damage']],
  ['heartsteel', ['heartsteel']],
  ['pentakill', ['pentakill']],
  ['classical', ['classical', 'cổ điển', 'virtuoso']],
  ['beach_pop', ['beach pop', 'oceansong']],
  ['hyperpop', ['hyperpop', 'glitterbomb']],
  ['ionic_spark', ['ionic spark']],
  ['jazz', ['jazz']],
  ['illbeats', ['illbeats', 'illbeat']],
  ['edm', ['edm']],
  ['rock', ['rock', 'demonvision']],
  ['gu_feng', ['gu feng', 'cổ phong', 'heavenscale']],
  ['rnb', ['r&b', 'rnb']],
  ['bodyguard', ['bodyguard', 'vệ sĩ']],
  ['juggernaut', ['juggernaut', 'dũng sĩ']],
  ['frontman', ['frontman', 'hát chính']],
  ['choreographer', ['choreographer', 'biên đạo']],
  ['slayer', ['slayer', 'đồ tể', 'mosher']],
  ['swiftstriker', ['swiftstriker', 'tốc kích']],
  ['trickshot', ['trickshot', 'xạ thuật sư']],
  ['arcanist', ['arcanist', 'pháp sư']],
  ['prodigy', ['prodigy', 'phi thường']],
  ['hitmaker', ['hitmaker']],
  ['renegade', ['renegade', 'ngoại đạo']],
  ['encore', ['encore']],
  ['manager', ['manager', 'quản lý']],
  ['composer', ['composer', 'nhạc sĩ']],
];

function inferTier(id, name, desc, img) {
  const s = `${id} ${name} ${img}`.toLowerCase();
  const d = desc.toLowerCase();
  if (
    s.includes('prismatic') ||
    s.includes('crown') ||
    s.includes('circlet') ||
    s.includes(' iii') ||
    s.includes('_iii') ||
    s.includes('tier3') ||
    s.includes('radiant') ||
    s.includes('wanderingtrainerii') ||
    s.includes('levelup') ||
    s.includes('newrecruit') ||
    s.includes('tactician') ||
    d.includes('radiant item') ||
    d.includes('prismatic')
  ) {
    return 'prismatic';
  }
  if (
    s.includes('silver') ||
    s.includes(' i ') ||
    s.endsWith(' i') ||
    s.includes('_i.') ||
    s.includes('tier1') ||
    s.includes('branchingout') && !s.includes('plus')
  ) {
    return 'silver';
  }
  return 'gold';
}

function inferTraits(id, enName, enDesc, viName, viDesc) {
  const hay = `${id} ${enName} ${enDesc} ${viName} ${viDesc}`.toLowerCase();
  const matched = [];
  for (const [tid, kws] of TRAIT_KEYWORDS) {
    if (kws.some((kw) => hay.includes(kw))) {
      matched.push(tid);
    }
  }
  return matched;
}

function inferTags(enName, enDesc, associatedTraits) {
  const hay = `${enName} ${enDesc}`.toLowerCase();
  const tags = new Set();
  if (hay.includes('emblem') || hay.includes('crest') || hay.includes('crown') || hay.includes('spatula') || hay.includes('frying pan')) {
    tags.add('emblem');
  }
  if (associatedTraits.length > 0) tags.add('trait');
  if (hay.includes('gold') || hay.includes('interest') || hay.includes('xp') || hay.includes('level')) {
    tags.add('econ');
  }
  if (hay.includes('level 8') || hay.includes('level 9') || hay.includes('level 10') || hay.includes('xp') || hay.includes('5-cost') || hay.includes('4-cost')) {
    tags.add('fast8');
  }
  if (hay.includes('refresh') || hay.includes('reroll') || hay.includes('3-star') || hay.includes('1-cost') || hay.includes('2-cost')) {
    tags.add('reroll');
  }
  if (hay.includes('item') || hay.includes('component') || hay.includes('anvil') || hay.includes('artifact') || hay.includes('radiant')) {
    tags.add('item');
  }
  if (hay.includes('damage') || hay.includes('health') || hay.includes('attack speed') || hay.includes('armor') || hay.includes('shield') || hay.includes('crit') || hay.includes('omnivamp') || hay.includes('ability power')) {
    tags.add('combat');
  }
  return [...tags];
}

async function main() {
  const [enRes, viRes] = await Promise.all([
    fetch(`https://ddragon.leagueoflegends.com/cdn/${VERSION}/data/en_US/tft-augments.json`),
    fetch(`https://ddragon.leagueoflegends.com/cdn/${VERSION}/data/vi_VN/tft-augments.json`),
  ]);
  const [enJson, viJson] = await Promise.all([enRes.json(), viRes.json()]);

  const augments = [];
  const seenNames = new Set();

  for (const [key, item] of Object.entries(enJson.data)) {
    if (!item?.name) continue;
    const viItem = viJson.data[key];
    const enName = item.name.trim();
    const viName = (viItem?.name || enName).trim();
    const enDesc = (item.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const viDesc = (viItem?.description || enDesc).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    // Deduplicate identical augment names
    const dedupKey = `${enName}|${item.image?.full}`;
    if (seenNames.has(dedupKey)) continue;
    seenNames.add(dedupKey);

    const associatedTraits = inferTraits(item.id, enName, enDesc, viName, viDesc);
    const tier = inferTier(item.id, enName, enDesc, item.image?.full || '');
    const tags = inferTags(enName, enDesc, associatedTraits);

    augments.push({
      id: item.id,
      name: { en: enName, vi: viName },
      desc: { en: enDesc, vi: viDesc },
      tier,
      icon: `https://ddragon.leagueoflegends.com/cdn/${VERSION}/img/tft-augment/${item.image.full}`,
      associatedTraits,
      tags,
    });
  }

  augments.sort((a, b) => {
    const order = { silver: 0, gold: 1, prismatic: 2 };
    if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
    return a.name.vi.localeCompare(b.name.vi);
  });

  await fs.writeFile(OUT_FILE, JSON.stringify(augments, null, 2), 'utf8');
  console.log(`Generated ${augments.length} official Set 19 augments to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
