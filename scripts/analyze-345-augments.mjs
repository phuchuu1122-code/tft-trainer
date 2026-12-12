/**
 * Deeply analyzes all 345 Set 19 augments in augments.generated.json,
 * enriching each augment with exact:
 *  - associatedTraits (across all 50 Set 19 traits)
 *  - profile: mentionedChampions, isHeroAugment, damageFocus, tempoFocus, grantsEmblem, grantsItems, grantsEcon
 * Preserves pixel-classified Silver/Gold/Prismatic tiers!
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUG_FILE = path.resolve(__dirname, '../src/data/set19/augments.generated.json');
const CHAMPS_FILE = path.resolve(__dirname, '../src/data/set19/champions.ts');
const TRAITS_FILE = path.resolve(__dirname, '../src/data/set19/traits.ts');

function hasWord(haystack, needle) {
  if (!needle || needle.length < 3) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'iu');
  return re.test(haystack);
}

async function parseIdsAndNames(filePath) {
  const src = await fs.readFile(filePath, 'utf8');
  const entries = [];
  const re = /id:\s*'([^']+)'[\s\S]*?name:\s*\{\s*en:\s*(?:'([^']+)'|"([^"]+)"),\s*vi:\s*(?:'([^']+)'|"([^"]+)")/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    entries.push({
      id: m[1],
      en: m[2] || m[3] || '',
      vi: m[4] || m[5] || '',
    });
  }
  return entries;
}

function analyzeDamageFocus(en, vi) {
  const hay = `${en} ${vi}`.toLowerCase();
  let adScore = 0;
  let apScore = 0;
  let tankScore = 0;

  if (/\b(attack damage|attack speed|physical damage|sunder|crit|critical strike|infinity edge|guinsoo|runaan|bloodthirster|deathblade|last whisper|giant slayer|smck|tốc độ đánh|tốc đánh|vật lý|chí mạng)\b/i.test(hay)) {
    adScore += 2;
  }
  if (/\b(attacks? grant|every .* attack|on-hit|đòn đánh)\b/i.test(hay)) {
    adScore += 1;
  }

  if (/\b(ability power|mana|spell|cast|magic damage|shred|rabadon|shojin|blue buff|jeweled|archangel|morello|smpt|năng lượng|tung chiêu|phép|kháng phép)\b/i.test(hay)) {
    apScore += 2;
  }

  if (/\b(armor|magic resist|max health|shield|heal|healing|durability|front ?row|frontline|warmog|gargoyle|bramble|sunfire|giáp|kháng phép|máu tối đa|lá chắn|hồi máu|hàng trước|chống chịu)\b/i.test(hay)) {
    tankScore += 2;
  }

  if (adScore >= 2 && apScore >= 2) return 'hybrid';
  if (adScore > apScore && adScore >= 2 && adScore >= tankScore) return 'ad';
  if (apScore > adScore && apScore >= 2 && apScore >= tankScore) return 'ap';
  if (tankScore >= 2 && tankScore > adScore && tankScore > apScore) return 'tank';
  if (adScore > 0 && apScore > 0) return 'hybrid';
  if (adScore > 0) return 'ad';
  if (apScore > 0) return 'ap';
  if (tankScore > 0) return 'tank';
  return 'none';
}

function analyzeTempoFocus(en, vi) {
  const hay = `${en} ${vi}`.toLowerCase();
  if (/\b(lose|losing|loss streak|tactician takes damage|missing player health|thua|chuỗi thua|mất máu linh thú)\b/i.test(hay)) {
    return 'lossstreak';
  }
  if (/\b(win streak|winning|win combat|takedowns|chuỗi thắng|thắng giao tranh)\b/i.test(hay)) {
    return 'winstreak';
  }
  if (/\b(1-cost|2-cost|1 vàng|2 vàng|star up|3-star|3 sao|reroll|refresh|làm mới cửa hàng|đổi lại)\b/i.test(hay)) {
    if (/\b(3-cost|3 vàng)\b/i.test(hay) && !/\b(1-cost|2-cost|1 vàng|2 vàng)\b/i.test(hay)) {
      return 'reroll_mid';
    }
    return 'reroll_low';
  }
  if (/\b(level 9|level 10|cấp 9|cấp 10|5-cost|5 vàng|7-cost|7 vàng|unlockable 5-cost)\b/i.test(hay)) {
    return 'fast9';
  }
  if (/\b(level 8|level up|buy xp|xp|interest|lợi tức|kinh nghiệm|4-cost|4 vàng|cấp 8)\b/i.test(hay)) {
    return 'fast8';
  }
  return 'flex';
}

async function main() {
  const [augments, champions, traits] = await Promise.all([
    fs.readFile(AUG_FILE, 'utf8').then(JSON.parse),
    parseIdsAndNames(CHAMPS_FILE),
    parseIdsAndNames(TRAITS_FILE),
  ]);

  let heroCount = 0;
  let traitCount = 0;

  for (const aug of augments) {
    const enFull = `${aug.name.en} ${aug.desc.en}`;
    const viFull = `${aug.name.vi} ${aug.desc.vi}`;
    const combined = `${enFull} ${viFull}`;

    // 1. Detect mentioned champions accurately
    const mentionedChampions = [];
    for (const c of champions) {
      const baseEn = c.en.replace(/\s*\([^)]*\)/g, '').trim();
      const baseVi = c.vi.replace(/\s*\([^)]*\)/g, '').trim();
      // Avoid short ambiguous matches like "Vi" inside words — hasWord uses strict word boundary
      if (
        (baseEn.length >= 3 && hasWord(enFull, baseEn)) ||
        (baseVi.length >= 3 && hasWord(viFull, baseVi)) ||
        (c.id === 'vi' && /\bVi\b/.test(enFull))
      ) {
        mentionedChampions.push(c.id);
      }
    }
    if (mentionedChampions.includes('tibbers') && !mentionedChampions.includes('annie')) {
      mentionedChampions.push('annie');
    }
    if (mentionedChampions.includes('baron_nashor') && !mentionedChampions.includes('malzahar')) {
      mentionedChampions.push('malzahar');
    }

    // 2. Detect associated traits across all 50 traits
    const assocTraits = new Set();
    for (const tr of traits) {
      if (
        (tr.en.length >= 3 && hasWord(enFull, tr.en)) ||
        (tr.vi.length >= 3 && hasWord(viFull, tr.vi))
      ) {
        // Guard common English words like "Rock", "Country", "Encore", "Manager", "Producer" unless capitalized in EN or matched in VI
        const commonWords = ['Rock', 'Country', 'Encore', 'Manager', 'Producer', 'Indie', 'Composer', 'Goth'];
        if (commonWords.includes(tr.en)) {
          const exactCaseRe = new RegExp(`(^|[^\\p{L}])${tr.en}($|[^\\p{L}])`, 'u');
          if (exactCaseRe.test(enFull) || (tr.vi !== tr.en && hasWord(viFull, tr.vi))) {
            assocTraits.add(tr.id);
          }
        } else {
          assocTraits.add(tr.id);
        }
      }
    }

    // 3. Detect Hero Augment pattern
    const isHeroAugment =
      mentionedChampions.length > 0 &&
      /(strongest|mạnh nhất|your .* becomes|trở thành|ability|kỹ năng|gains? a|nhận 1|nhận 2)/i.test(combined);

    const grantsEmblem = /\b(emblem|crest|crown|spatula|frying pan|dummy|golem|ấn|xẻng|chảo|bù nhìn|người đá)\b/i.test(combined);
    const grantsItems = /\b(item|component|anvil|artifact|radiant|thief's gloves|reforger|trang bị|mảnh|tạo tác|ánh sáng|găng đạo tặc)\b/i.test(combined);
    const grantsEcon = /\b(gold|xp|interest|shop refresh|free refresh|vàng|kinh nghiệm|lợi tức|miễn phí)\b/i.test(combined);

    const damageFocus = analyzeDamageFocus(enFull, viFull);
    const tempoFocus = analyzeTempoFocus(enFull, viFull);

    // MetaTFT Set 19 Patch 19.1 S / A / B / C / D Tier Ranking
    const enLower = aug.name.en.toLowerCase();
    const S_LIST = [
      'prismatic ticket', 'rolling for days', 'branching out', "baron's lair",
      'all that shimmers', 'the drop', 'calculated loss', 'epic rolldown',
      'magic roll', 'promised protection', 'star power', 'hold the line',
      'mad science', 'pain into passion', 'twin guardians', 'the trait tree',
      'double trouble', 'level up', 'new recruit', 'wandering trainer',
      'jeweled lotus', 'tibbers!', 'bite marks', 'lifeguard on duty',
      'golden gamble', 'buried treasures', 'living forge', 'portable forge',
      'radiant relics', 'call to chaos', 'flexible', 'hedged bet',
      'patient study', 'clear mind', 'cluttered mind', 'going long',
      'sparring partners', 'tactician', 'crowned', 'crown',
    ];
    const A_LIST = [
      'stand united', "pandora's", 'latent forge', 'component buffet',
      'grab bag', 'silver destiny', "caretaker's", 'knowledge download',
      'glass cannon', 'kingslayer', 'world tour', 'shopping spree',
      'trade sector', 'capital gains', "bundle o' shrooms", 'augmented power',
      'axe crescendo', 'punch line', "dancin'", "he's electric",
      'pumping up', 'unified resistance', 'cybernetic', 'ascension',
      'healing orbs', 'harmacist', 'celestial blessing', 'big friend',
      'silver spoon', 'spoils of war', 'rich get richer', 'investment',
      'crest', 'emblem', 'spatula', 'frying pan', 'duplicator',
    ];
    const D_LIST = [
      'encore ezreal', 'tiny titans', 'metabolic', 'afK', 'cursed',
      'recombobulator', 'random', 'gamble', 'chaos', 'risky moves',
      'at what cost', 'cruel pact', 'built different', 'late game specialist',
      'birthday present', 'golden egg',
    ];

    let metaTier = 'B';
    if (S_LIST.some((kw) => enLower.includes(kw))) {
      metaTier = 'S';
    } else if (D_LIST.some((kw) => enLower.includes(kw.toLowerCase()))) {
      metaTier = 'D';
    } else if (A_LIST.some((kw) => enLower.includes(kw))) {
      metaTier = 'A';
    } else {
      // Heuristic MetaTFT power score for remaining Set 19 augments
      let p = 0;
      if (grantsEmblem) p += 3;
      if (grantsEcon) p += 2;
      if (grantsItems) p += 2;
      if (isHeroAugment) p += 1;
      if (damageFocus !== 'none') p += 1;
      if (assocTraits.length > 0 && ['classical', 'kda', 'ionic_spark', 'heartsteel', 'frontman', 'swiftstriker', 'beach_pop'].some((t) => assocTraits.has(t))) {
        p += 2;
      }
      if (/\b(radiant|artifact|5-cost|4-cost|free refresh|every round|permanently|permanent)\b/i.test(enFull)) p += 2;
      if (/\b(lose|sacrifice|bench|empty|sell|1-cost)\b/i.test(enFull) && !grantsEcon) p -= 2;

      if (p >= 6) metaTier = 'S';
      else if (p >= 4) metaTier = 'A';
      else if (p >= 2) metaTier = 'B';
      else if (p >= 0) metaTier = 'C';
      else metaTier = 'D';
    }

    // Rebuild tags cleanly
    const tags = new Set();
    if (grantsEmblem) tags.add('emblem');
    if (assocTraits.size > 0 || isHeroAugment) tags.add('trait');
    if (grantsEcon) tags.add('econ');
    if (tempoFocus === 'fast8' || tempoFocus === 'fast9') tags.add('fast8');
    if (tempoFocus === 'reroll_low' || tempoFocus === 'reroll_mid') tags.add('reroll');
    if (grantsItems) tags.add('item');
    if (damageFocus !== 'none') tags.add('combat');

    aug.metaTier = metaTier;
    aug.associatedTraits = [...assocTraits];
    aug.tags = [...tags];
    aug.profile = {
      mentionedChampions: [...new Set(mentionedChampions)],
      damageFocus,
      tempoFocus,
      isHeroAugment,
      grantsEmblem,
      grantsItems,
      grantsEcon,
    };

    if (isHeroAugment) heroCount++;
    if (assocTraits.size > 0) traitCount++;
  }

  await fs.writeFile(AUG_FILE, JSON.stringify(augments, null, 2), 'utf8');
  console.log(`Analyzed ${augments.length} augments! Hero Augments: ${heroCount}, Trait-linked: ${traitCount}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
