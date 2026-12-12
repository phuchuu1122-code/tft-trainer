import type { Trait } from '../../types/tft';

const DD_TRAIT = (file: string) =>
  `https://ddragon.leagueoflegends.com/cdn/16.24.1/img/tft-trait/${file}.png`;

export const SET19_TRAITS: Trait[] = [
  // === BANDS / ORIGINS ===
  {
    id: 'kda',
    name: { en: 'K/DA', vi: 'K/DA' },
    description: {
      en: 'Light up the stage hexes. Allies standing in K/DA hexes gain Max Health, AP, and AD (doubled for K/DA champions).',
      vi: 'Thắp sáng các ô sân khấu. Đồng minh đứng trên ô K/DA nhận Máu tối đa, SMPT và SMCK (gấp đôi với tướng K/DA).',
    },
    icon: DD_TRAIT('DA_KDA19'),
    breakpoints: [
      { minUnits: 3, style: 1 },
      { minUnits: 5, style: 3 },
      { minUnits: 7, style: 4 },
      { minUnits: 10, style: 5 },
    ],
  },
  {
    id: 'true_damage',
    name: { en: 'True Damage', vi: 'True Damage' },
    description: {
      en: 'Flip between A-Side (win-streak) and B-Side (loss-streak Bling) to deal bonus True Damage and trigger Bling effects.',
      vi: 'Chuyển đổi giữa Mặt A (chuỗi thắng) và Mặt B (chuỗi thua tích Bling) để gây thêm Sát Thương Chuẩn và kích hiệu ứng Bling.',
    },
    icon: DD_TRAIT('DA_TrueDamage19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
      { minUnits: 9, style: 5 },
    ],
  },
  {
    id: 'heartsteel',
    name: { en: 'Heartsteel', vi: 'Heartsteel' },
    description: {
      en: 'Accumulate Fan Excitement by defeating enemies and losing combats. Choose a Bias to cash out massive rewards.',
      vi: 'Tích lũy Nhiệt Huyết Fan khi hạ gục địch và thua giao tranh. Chọn Bias để nổ hũ nhận thưởng lớn.',
    },
    icon: DD_TRAIT('DA_Heartsteel19'),
    breakpoints: [
      { minUnits: 3, style: 1 },
      { minUnits: 5, style: 4 },
      { minUnits: 7, style: 4 },
      { minUnits: 10, style: 5 },
    ],
  },
  {
    id: 'pentakill',
    name: { en: 'Pentakill', vi: 'Pentakill' },
    description: {
      en: 'Pentakill champions deal bonus damage and take reduced damage. Takedowns amp their attack speed and damage.',
      vi: 'Tướng Pentakill gây thêm sát thương và giảm sát thương nhận vào. Tham gia hạ gục giúp tăng mạnh Tốc Độ Đánh và sát thương.',
    },
    icon: DD_TRAIT('DA_Pentakill19'),
    breakpoints: [
      { minUnits: 3, style: 1 },
      { minUnits: 5, style: 3 },
      { minUnits: 7, style: 4 },
      { minUnits: 10, style: 5 },
    ],
  },
  {
    id: 'classical',
    name: { en: 'Classical', vi: 'Cổ Điển' },
    description: {
      en: 'Captivate enemies during combat. Your team gains ramping Damage Amp for every second enemies remain captivated.',
      vi: 'Mê hoặc kẻ địch trong giao tranh. Đội hình nhận Khuếch Đại Sát Thương tăng dần theo từng giây kẻ địch bị mê hoặc.',
    },
    icon: DD_TRAIT('DA_Virtuosos19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
      { minUnits: 8, style: 5 },
    ],
  },
  {
    id: 'beach_pop',
    name: { en: 'Beach Pop', vi: 'Beach Pop' },
    description: {
      en: 'Spawns placeable instruments on the board granting Health Regen, Attack Speed, and Mana to adjacent allies.',
      vi: 'Tạo nhạc cụ có thể đặt lên bàn cờ, ban Hồi Máu, Tốc Độ Đánh và Năng Lượng cho đồng minh xung quanh.',
    },
    icon: DD_TRAIT('DA_OceanSong19'),
    breakpoints: [
      { minUnits: 3, style: 1 },
      { minUnits: 5, style: 4 },
      { minUnits: 7, style: 5 },
    ],
  },
  {
    id: 'hyperpop',
    name: { en: 'Hyperpop', vi: 'Hyperpop' },
    description: {
      en: 'Generates Hype from star levels and spell casts to grant Mana and Attack Speed bursts plus global rewards.',
      vi: 'Tạo Hype từ cấp sao và số lần tung chiêu để bùng nổ Năng Lượng, Tốc Độ Đánh và nhận thưởng mốc.',
    },
    icon: DD_TRAIT('DA_GlitterBomb19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
      { minUnits: 6, style: 5 },
    ],
  },
  {
    id: 'ionic_spark',
    name: { en: 'Ionic Spark', vi: 'Ionic Spark' },
    description: {
      en: 'Electrifies enemies when they cast spells, shredding Magic Resist and dealing chain lightning damage.',
      vi: 'Giật sét kẻ địch mỗi khi chúng tung chiêu, giảm Kháng Phép và gây sát thương sét lan.',
    },
    icon: DD_TRAIT('DA_IonicSpark19'),
    breakpoints: [
      { minUnits: 3, style: 1 },
      { minUnits: 5, style: 3 },
      { minUnits: 7, style: 4 },
      { minUnits: 9, style: 5 },
    ],
  },
  {
    id: 'jazz',
    name: { en: 'Jazz', vi: 'Jazz' },
    description: {
      en: 'For each active non-unique trait, your team gains bonus Max Health and Damage Amp.',
      vi: 'Với mỗi tộc/hệ không phải độc nhất đang kích hoạt, toàn đội nhận thêm Máu tối đa và Khuếch Đại Sát Thương.',
    },
    icon: DD_TRAIT('DA_Jazz19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 3, style: 3 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'illbeats',
    name: { en: 'Illbeats', vi: 'Illbeats' },
    description: {
      en: 'Summons rhythmic bass drops that shield Illbeats allies and slam nearby enemies.',
      vi: 'Tạo sóng âm nhịp điệu ban Lá Chắn cho tướng Illbeats và dậm sát thương kẻ địch xung quanh.',
    },
    icon: DD_TRAIT('DA_Illbeats19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
      { minUnits: 6, style: 5 },
    ],
  },
  {
    id: 'edm',
    name: { en: 'EDM', vi: 'EDM' },
    description: {
      en: 'Sample an EDM champion; periodically all EDM units pulse and cast the sampled ability at boosted tempo.',
      vi: 'Chọn 1 tướng EDM làm mẫu; định kỳ tất cả tướng EDM đồng loạt tung chiêu mẫu với cường độ tăng tiến.',
    },
    icon: DD_TRAIT('DA_EDM19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'rock',
    name: { en: 'Rock', vi: 'Rock' },
    description: {
      en: 'Rock units gain Omnivamp and stacking Attack Damage as combat intensifies.',
      vi: 'Tướng Rock nhận Hút Máu Toàn Phần và SMCK cộng dồn khi giao tranh kéo dài.',
    },
    icon: DD_TRAIT('DA_DemonVision19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'gu_feng',
    name: { en: 'Gu Feng', vi: 'Cổ Phong' },
    description: {
      en: 'Embark on a harmonic quest; completing milestones empowers Gu Feng units with wind strikes and bonus loot.',
      vi: 'Thực hiện chuỗi nhiệm vụ cổ phong; hoàn thành các mốc để cường hóa đòn gió và nhận kho báu.',
    },
    icon: DD_TRAIT('DA_Heavenscale19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'rnb',
    name: { en: 'R&B', vi: 'R&B' },
    description: {
      en: 'Smooth groove grants ramping Shields and Mana regeneration every 4 seconds.',
      vi: 'Giai điệu êm ái ban Lá Chắn và hồi Năng Lượng tăng dần mỗi 4 giây.',
    },
    icon: DD_TRAIT('DA_RnB19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },

  // === CLASSES ===
  {
    id: 'bodyguard',
    name: { en: 'Bodyguard', vi: 'Vệ Sĩ' },
    description: {
      en: 'Bodyguards gain Armor and taunt nearby enemies at combat start, granting a shield when low.',
      vi: 'Vệ Sĩ nhận Giáp, khiêu khích kẻ địch đầu giao tranh và tạo lá chắn khi thấp máu.',
    },
    icon: DD_TRAIT('DA_Bodyguard19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'juggernaut',
    name: { en: 'Juggernaut', vi: 'Dũng Sĩ' },
    description: {
      en: 'Juggernauts gain Durability that increases as their Health drops.',
      vi: 'Dũng Sĩ nhận Chống Chịu tăng mạnh khi lượng máu giảm xuống.',
    },
    icon: DD_TRAIT('DA_Juggernaut19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'frontman',
    name: { en: 'Frontman', vi: 'Hát Chính' },
    description: {
      en: 'Frontmen gain bonus Max Health and empower allies behind them with bonus stats.',
      vi: 'Hát Chính nhận thêm Máu tối đa và cường hóa chỉ số cho đồng minh đứng ngay phía sau.',
    },
    icon: DD_TRAIT('DA_Frontman19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'choreographer',
    name: { en: 'Choreographer', vi: 'Biên Đạo' },
    description: {
      en: 'Choreographers gain Ability Power and bonus spell crit on cast.',
      vi: 'Biên Đạo nhận SMPT và tăng tỷ lệ chí mạng phép mỗi khi tung chiêu.',
    },
    icon: DD_TRAIT('DA_Choreographer19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'slayer',
    name: { en: 'Slayer', vi: 'Đồ Tể' },
    description: {
      en: 'Slayers gain Omnivamp and deal bonus damage to enemies below 60% Health.',
      vi: 'Đồ Tể nhận Hút Máu Toàn Phần và gây thêm sát thương lên kẻ địch dưới 60% Máu.',
    },
    icon: DD_TRAIT('DA_Mosher19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'swiftstriker',
    name: { en: 'Swiftstriker', vi: 'Tốc Kích' },
    description: {
      en: 'Swiftstrikers gain stacking Attack Speed on every attack.',
      vi: 'Tốc Kích nhận Tốc Độ Đánh cộng dồn sau mỗi đòn đánh thường.',
    },
    icon: DD_TRAIT('DA_Swiftstriker19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'trickshot',
    name: { en: 'Trickshot', vi: 'Xạ Thuật Sư' },
    description: {
      en: 'Abilities and empowered attacks ricochet to additional enemies.',
      vi: 'Kỹ năng và đòn đánh cường hóa nảy sang thêm nhiều mục tiêu khác.',
    },
    icon: DD_TRAIT('DA_Trickshot19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'arcanist',
    name: { en: 'Arcanist', vi: 'Pháp Sư' },
    description: {
      en: 'Your team gains Ability Power, with Arcanists gaining even more.',
      vi: 'Toàn đội nhận SMPT, tướng Pháp Sư nhận thêm nhiều hơn.',
    },
    icon: DD_TRAIT('DA_Arcanist19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 3 },
      { minUnits: 6, style: 4 },
    ],
  },
  {
    id: 'prodigy',
    name: { en: 'Prodigy', vi: 'Phi Thường' },
    description: {
      en: 'Prodigies gain Mana per second and empower their casts with bonus magic damage.',
      vi: 'Phi Thường hồi Năng Lượng mỗi giây và cường hóa sát thương phép của kỹ năng.',
    },
    icon: DD_TRAIT('DA_Prodigy19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'hitmaker',
    name: { en: 'Hitmaker', vi: 'Hitmaker' },
    description: {
      en: 'Every 3rd attack or spell cast triggers an explosive AoE chord.',
      vi: 'Mỗi đòn đánh hoặc lần tung chiêu thứ 3 tạo sóng nổ sát thương diện rộng.',
    },
    icon: DD_TRAIT('DA_Hitmaker19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'renegade',
    name: { en: 'Renegade', vi: 'Ngoại Đạo' },
    description: {
      en: 'Renegades deal bonus damage, further increased for the last surviving Renegade.',
      vi: 'Ngoại Đạo gây thêm sát thương, tăng mạnh hơn nữa cho tướng Ngoại Đạo sống sót cuối cùng.',
    },
    icon: DD_TRAIT('DA_Renegade19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'encore',
    name: { en: 'Encore', vi: 'Encore' },
    description: {
      en: 'The first time an Encore unit casts, they echo a second reduced-power cast.',
      vi: 'Lần đầu tướng Encore tung chiêu, họ vang vọng thêm 1 lần tung chiêu phụ.',
    },
    icon: DD_TRAIT('DA_Encore19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },
  {
    id: 'manager',
    name: { en: 'Manager', vi: 'Quản Lý' },
    description: {
      en: 'Managers buff allied stars and generate bonus gold/utility contracts.',
      vi: 'Quản Lý cường hóa các ngôi sao đồng minh và mang lại lợi ích hợp đồng.',
    },
    icon: DD_TRAIT('DA_Manager19'),
    breakpoints: [
      { minUnits: 2, style: 1 },
      { minUnits: 4, style: 4 },
    ],
  },

  // === UNIQUE / SOLO TRAITS ===
  {
    id: 'composer',
    name: { en: 'Composer', vi: 'Nhạc Sĩ' },
    description: {
      en: 'Collect 5 Mystical Instruments in your shop to buff team AP and unlock Baron Nashor.',
      vi: 'Thu thập 5 Nhạc Cụ trong cửa hàng để tăng SMPT toàn đội và mở khóa Baron Nashor.',
    },
    icon: DD_TRAIT('DA_Malzahar19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'boy_band',
    name: { en: 'Boy Band', vi: 'Boy Band' },
    description: {
      en: 'Rakan deploys placeable clones that copy a portion of his Health, Damage, and items.',
      vi: 'Rakan triệu hồi các bản sao đặt được lên bàn cờ, sao chép Máu, Sát Thương và trang bị của hắn.',
    },
    icon: DD_TRAIT('DA_Rakan19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'one_monster_band',
    name: { en: 'One Monster Band', vi: 'Quái Vật Solo' },
    description: {
      en: 'Baron Nashor takes 2 team slots and unleashes devastating symphony slams across the board.',
      vi: 'Baron Nashor chiếm 2 ô đội hình và tung loạt kỹ năng giao hưởng hủy diệt toàn bàn cờ.',
    },
    icon: DD_TRAIT('DA_BaronNashor19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'the_producer',
    name: { en: 'Producer', vi: 'Nhà Sản Xuất' },
    description: {
      en: 'Sona harmonizes with your entire board, amplifying all active musical genres.',
      vi: 'Sona hòa âm toàn bộ bàn cờ, khuếch đại sức mạnh tất cả các tộc âm nhạc đang kích hoạt.',
    },
    icon: DD_TRAIT('DA_Sona19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'eight_bit',
    name: { en: '8-Bit', vi: '8-Bit' },
    description: {
      en: 'Tracks a high-score ledger of damage dealt (Miss Fortune counts triple) to unlock arcade prizes.',
      vi: 'Ghi nhận bảng điểm sát thương (Miss Fortune tính gấp 3) để nhận thưởng khi phá kỷ lục.',
    },
    icon: DD_TRAIT('DA_MissFortune19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'indie',
    name: { en: 'Indie', vi: 'Indie' },
    description: {
      en: 'Seraphine evolves from Indie to Rising Star and Superstar across the match.',
      vi: 'Seraphine tiến hóa từ Indie lên Tân Binh và Siêu Sao xuyên suốt trận đấu.',
    },
    icon: DD_TRAIT('DA_Seraphine19_IndieTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'emo',
    name: { en: 'Emo', vi: 'Emo' },
    description: {
      en: 'Reduces Max Mana and grants bonus Mana whenever an ally dies.',
      vi: 'Giảm Năng Lượng tối đa và nhận thêm Năng Lượng mỗi khi đồng minh bị hạ gục.',
    },
    icon: DD_TRAIT('DA_Amumu19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'country',
    name: { en: 'Country', vi: 'Đồng Quê' },
    description: {
      en: 'Alistar summons a stampede aura empowering nearby frontline allies.',
      vi: 'Alistar triệu hồi hào quang Đồng Quê cường hóa đồng minh tuyến trước.',
    },
    icon: DD_TRAIT('DA_Alistar19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'synthwave',
    name: { en: 'Synthwave', vi: 'Synthwave' },
    description: {
      en: 'Garen pulses neon synth waves that boost Attack Speed and Armor.',
      vi: 'Garen phát sóng Synthwave tăng Tốc Độ Đánh và Giáp.',
    },
    icon: DD_TRAIT('DA_Garen19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'freestyle',
    name: { en: 'Freestyle', vi: 'Freestyle' },
    description: {
      en: 'True Damage Akali adapts her strikes dynamically to lowest-HP or farthest enemies.',
      vi: 'Akali True Damage tự do biến hóa đòn đánh nhắm vào mục tiêu yếu máu nhất hoặc xa nhất.',
    },
    icon: DD_TRAIT('DA_Akali_TrueDamage19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'record_mogul',
    name: { en: 'Record Mogul', vi: 'Hãng Đĩa' },
    description: {
      en: 'Dr. Mundo signs Record Contracts that grant combat stats and permanent Health scaling.',
      vi: 'Dr. Mundo ký Hợp Đồng Thu Âm tăng chỉ số giao tranh và Máu vĩnh viễn.',
    },
    icon: DD_TRAIT('DA_DrMundo19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'melodic_heart',
    name: { en: 'Melodic Heart', vi: 'Du Dương' },
    description: {
      en: 'Gwen weaves harmonic snips that shred defenses and heal.',
      vi: 'Gwen tung nhát cắt Du Dương xuyên kháng và hồi phục.',
    },
    icon: DD_TRAIT('DA_Gwen19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'windblessed',
    name: { en: 'Windblessed', vi: 'Ân Phong' },
    description: {
      en: 'Janna shields and accelerates allies with celestial monsoon winds.',
      vi: 'Janna tạo lá chắn và tăng tốc đồng minh bằng gió Ân Phong.',
    },
    icon: DD_TRAIT('DA_Janna19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'mariachi',
    name: { en: 'Mariachi', vi: 'Mariachi' },
    description: {
      en: 'Nidalee leaps between targets with festive rhythmic crits.',
      vi: 'Nidalee nhảy giữa các mục tiêu với nhịp điệu chí mạng Mariachi.',
    },
    icon: DD_TRAIT('DA_Nidalee19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'disco',
    name: { en: 'Disco', vi: 'Disco' },
    description: {
      en: 'Nunu & Willump deploy a Disco Ball granting Attack Speed and healing pulses.',
      vi: 'Nunu & Willump thả Quả Cầu Disco tăng Tốc Độ Đánh và hồi máu theo nhịp.',
    },
    icon: DD_TRAIT('DA_Nunu19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'beat_master',
    name: { en: 'Beat Master', vi: 'Phối Nhịp' },
    description: {
      en: 'Rell drops heavy tempo slams that stun and shield her squad.',
      vi: 'Rell thả nhịp nặng làm choáng địch và tạo lá chắn cho đồng đội.',
    },
    icon: DD_TRAIT('DA_Rell19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'hype_man',
    name: { en: 'Hype Man', vi: 'Khuấy Động' },
    description: {
      en: 'Teemo supercharges Hyperpop Hype generation and tosses musical shrooms.',
      vi: 'Teemo khuếch đại tốc độ tích Hype và tung nấm âm nhạc.',
    },
    icon: DD_TRAIT('DA_Teemo19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'tango',
    name: { en: 'Tango', vi: 'Tango' },
    description: {
      en: 'Twisted Fate deals rhythmic card spreads with bonus Magic Damage.',
      vi: 'Twisted Fate tung bài theo điệu Tango gây sát thương phép diện rộng.',
    },
    icon: DD_TRAIT('DA_TwistedFate19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
  {
    id: 'goth',
    name: { en: 'Goth', vi: 'Goth' },
    description: {
      en: 'Zeri channels dark voltage, gaining explosive Attack Speed on takedowns.',
      vi: 'Zeri dẫn dòng điện Goth, bùng nổ Tốc Độ Đánh mỗi khi hạ gục.',
    },
    icon: DD_TRAIT('DA_Zeri19_UniqueTrait'),
    breakpoints: [{ minUnits: 1, style: 6 }],
  },
];
