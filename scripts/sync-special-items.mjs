/**
 * Syncs all official Set 19 Artifacts (31) and Radiant Items (37)
 * from Riot DataDragon 16.24.1 (EN + VI) into src/data/set19/specialItems.generated.json.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/set19/specialItems.generated.json');
const VERSION = '16.24.1';

function inferRoleAffinity(enName, enDesc) {
  const hay = `${enName} ${enDesc}`.toLowerCase();
  const roles = [];
  if (/\b(attack damage|attack speed|crit|infinity|guinsoo|kraken|last whisper|giant slayer|deathblade|red buff|gambler|flicker|sniper|fishbones|rapid|collector|manazane|wits)\b/i.test(hay)) {
    roles.push('ad');
  }
  if (/\b(ability power|mana|blue buff|rabadon|archangel|shojin|jeweled|morello|nashor|void staff|blighting|lich|ludens|zhonya|dawncore|horizon|cappa|seeking)\b/i.test(hay)) {
    roles.push('ap');
  }
  if (/\b(bloodthirster|titan|sterak|edge of night|hand of justice|quicksilver|hydra|death's defiance|silvermere|prowler|mittens|hullcrusher|trench)\b/i.test(hay)) {
    roles.push('fighter');
  }
  if (/\b(armor|magic resist|health|warmog|gargoyle|bramble|dragon's claw|sunfire|spirit visage|protector|crownguard|ionic spark|evenshroud|steadfast|aegis|anima|mogul|talisman|unending|indomitable|randuin)\b/i.test(hay)) {
    roles.push('tank');
  }
  if (roles.length === 0) roles.push('utility', 'ap', 'ad');
  return [...new Set(roles)];
}

async function main() {
  const [enR, viR] = await Promise.all([
    fetch(`https://ddragon.leagueoflegends.com/cdn/${VERSION}/data/en_US/tft-item.json`).then((r) => r.json()),
    fetch(`https://ddragon.leagueoflegends.com/cdn/${VERSION}/data/vi_VN/tft-item.json`).then((r) => r.json()),
  ]);

  const artifacts = [];
  const radiants = [];

  for (const [key, item] of Object.entries(enR.data)) {
    if (!item?.id || !item?.name) continue;
    const viItem = viR.data[key];
    const enName = item.name.trim();
    const viName = (viItem?.name || enName).trim();
    const enDesc = (item.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const viDesc = (viItem?.description || enDesc).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const icon = `https://ddragon.leagueoflegends.com/cdn/${VERSION}/img/tft-item/${item.image.full}`;

    if (item.id.startsWith('DA_Artifact_')) {
      artifacts.push({
        id: item.id,
        category: 'artifact',
        name: { en: enName, vi: viName },
        desc: { en: enDesc || `${enName} Artifact`, vi: viDesc || `Đồ Tạo Tác ${viName}` },
        icon,
        roleAffinity: inferRoleAffinity(enName, enDesc),
      });
    } else if (item.id.includes('Radiant') && !item.id.includes('Emblem')) {
      radiants.push({
        id: item.id,
        category: 'radiant',
        name: { en: enName, vi: viName },
        desc: { en: enDesc || `Radiant upgrade of ${enName}`, vi: viDesc || `Phiên bản Ánh Sáng của ${viName}` },
        icon,
        roleAffinity: inferRoleAffinity(enName, enDesc),
      });
    }
  }

  await fs.writeFile(
    OUT_FILE,
    JSON.stringify({ artifacts, radiants }, null, 2),
    'utf8'
  );
  console.log(`Synced ${artifacts.length} Artifacts and ${radiants.length} Radiant items!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
