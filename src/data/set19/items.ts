import type { CompletedItem, ComponentItem, EmblemItem } from '../../types/tft';

const DD_ITEM = (file: string) =>
  `https://ddragon.leagueoflegends.com/cdn/16.24.1/img/tft-item/${file}.png`;

export const COMPONENTS: ComponentItem[] = [
  { id: 'bf_sword', name: { en: 'B.F. Sword', vi: 'Kiếm B.F.' }, desc: { en: '+10% Attack Damage', vi: '+10% SMCK' }, icon: DD_ITEM('DA_Component_BFSword') },
  { id: 'recurve_bow', name: { en: 'Recurve Bow', vi: 'Cung Gỗ' }, desc: { en: '+10% Attack Speed', vi: '+10% Tốc Đánh' }, icon: DD_ITEM('DA_Component_RecurveBow') },
  { id: 'rod', name: { en: 'Needlessly Large Rod', vi: 'Gậy Quá Khổ' }, desc: { en: '+10 Ability Power', vi: '+10 SMPT' }, icon: DD_ITEM('DA_Component_NeedlesslyLargeRod') },
  { id: 'tear', name: { en: 'Tear of the Goddess', vi: 'Nước Mắt Nữ Thần' }, desc: { en: '+15 Starting Mana', vi: '+15 Năng Lượng' }, icon: DD_ITEM('DA_Component_TearOfTheGoddess') },
  { id: 'vest', name: { en: 'Chain Vest', vi: 'Giáp Lưới' }, desc: { en: '+20 Armor', vi: '+20 Giáp' }, icon: DD_ITEM('DA_Component_ChainVest') },
  { id: 'cloak', name: { en: 'Negatron Cloak', vi: 'Áo Choàng Bạc' }, desc: { en: '+20 Magic Resist', vi: '+20 Kháng Phép' }, icon: DD_ITEM('DA_Component_NegatronCloak') },
  { id: 'belt', name: { en: "Giant's Belt", vi: 'Đai Khổng Lồ' }, desc: { en: '+150 Health', vi: '+150 Máu' }, icon: DD_ITEM('DA_Component_GiantsBelt') },
  { id: 'gloves', name: { en: 'Sparring Gloves', vi: 'Găng Đấu Tập' }, desc: { en: '+20% Crit Chance', vi: '+20% Chí Mạng' }, icon: DD_ITEM('DA_Component_SparringGloves') },
  { id: 'spatula', name: { en: 'Spatula', vi: 'Xẻng Vàng' }, desc: { en: 'Crafts Origin Emblems', vi: 'Ghép Ấn Tộc (Bands)' }, icon: DD_ITEM('DA_Component_Spatula') },
  { id: 'pan', name: { en: 'Frying Pan', vi: 'Chảo Vàng' }, desc: { en: 'Crafts Class Emblems', vi: 'Ghép Ấn Hệ (Classes)' }, icon: DD_ITEM('DA_Component_FryingPan') },
];

export const COMPLETED_ITEMS: CompletedItem[] = [
  { id: 'deathblade', name: { en: 'Deathblade', vi: 'Kiếm Tử Thần' }, desc: { en: 'High AD + Damage Amp.', vi: 'SMCK cao + Khuếch Đại Sát Thương.' }, icon: DD_ITEM('DA_Deathblade'), composition: ['bf_sword', 'bf_sword'] },
  { id: 'giant_slayer', name: { en: 'Giant Slayer', vi: 'Diệt Khổng Lồ' }, desc: { en: 'Bonus damage vs high-HP targets.', vi: 'Gây thêm sát thương lên mục tiêu nhiều máu.' }, icon: DD_ITEM('DA_GiantSlayer'), composition: ['bf_sword', 'recurve_bow'] },
  { id: 'gunblade', name: { en: 'Hextech Gunblade', vi: 'Kiếm Súng Hextech' }, desc: { en: 'Omnivamp + heals lowest HP ally.', vi: 'Hút máu toàn phần + hồi máu cho đồng minh thấp máu nhất.' }, icon: DD_ITEM('DA_HextechGunblade'), composition: ['bf_sword', 'rod'] },
  { id: 'shojin', name: { en: 'Spear of Shojin', vi: 'Ngọn Giáo Shojin' }, desc: { en: 'Attacks grant bonus Mana.', vi: 'Đòn đánh thường cho thêm Năng Lượng.' }, icon: DD_ITEM('DA_SpearOfShojin'), composition: ['bf_sword', 'tear'] },
  { id: 'edge_of_night', name: { en: 'Edge of Night', vi: 'Áo Choàng Bóng Tối' }, desc: { en: 'Stealth & shed aggro at 60% HP.', vi: 'Tàng hình và ngắt mục tiêu khi còn 60% máu.' }, icon: DD_ITEM('DA_EdgeOfNight'), composition: ['bf_sword', 'vest'] },
  { id: 'bloodthirster', name: { en: 'Bloodthirster', vi: 'Huyết Kiếm' }, desc: { en: 'Omnivamp + 25% Max HP shield at 40% HP.', vi: 'Hút máu toàn phần + lá chắn 25% máu khi xuống 40%.' }, icon: DD_ITEM('DA_Bloodthirster'), composition: ['bf_sword', 'cloak'] },
  { id: 'steraks', name: { en: "Sterak's Gage", vi: 'Móng Vuốt Sterak' }, desc: { en: 'Gain Max HP & AD when dropping to 60% HP.', vi: 'Tăng Máu tối đa & SMCK khi xuống 60% máu.' }, icon: DD_ITEM('DA_SteraksGage'), composition: ['bf_sword', 'belt'] },
  { id: 'infinity_edge', name: { en: 'Infinity Edge', vi: 'Vô Cực Kiếm' }, desc: { en: 'Abilities can critically strike + high AD/Crit.', vi: 'Kỹ năng có thể chí mạng + nhiều SMCK/Chí mạng.' }, icon: DD_ITEM('DA_InfinityEdge'), composition: ['bf_sword', 'gloves'] },

  { id: 'red_buff', name: { en: 'Red Buff', vi: 'Bùa Đỏ' }, desc: { en: 'High Attack Speed + Burn & Wound.', vi: 'Tốc Đánh cao + Thiêu Đốt & Giảm Hồi Máu.' }, icon: DD_ITEM('DA_RedBuff'), composition: ['recurve_bow', 'recurve_bow'] },
  { id: 'guinsoo', name: { en: "Guinsoo's Rageblade", vi: 'Cuồng Đao Guinsoo' }, desc: { en: 'Stacking Attack Speed every second.', vi: 'Cộng dồn Tốc Độ Đánh liên tục trong giao tranh.' }, icon: DD_ITEM('DA_GuinsoosRageblade'), composition: ['recurve_bow', 'rod'] },
  { id: 'statikk', name: { en: 'Void Staff', vi: 'Trượng Hư Vô' }, desc: { en: 'Shreds enemy Magic Resist + AP & Attack Speed.', vi: 'Giảm Kháng Phép kẻ địch + SMPT & Tốc Độ Đánh.' }, icon: DD_ITEM('DA_VoidStaff'), composition: ['recurve_bow', 'tear'] },
  { id: 'titans', name: { en: "Titan's Resolve", vi: 'Quyền Năng Khổng Lồ' }, desc: { en: 'Stacking AD/AP + Armor/MR at 25 stacks.', vi: 'Cộng dồn SMCK/SMPT + Giáp/Kháng Phép ở 25 cộng dồn.' }, icon: DD_ITEM('DA_TitansResolve'), composition: ['recurve_bow', 'vest'] },
  { id: 'runaan', name: { en: "Kraken's Fury", vi: 'Thịnh Nộ Thủy Quái' }, desc: { en: 'Stacking Attack Damage on attacks + high AS.', vi: 'Cộng dồn SMCK theo mỗi đòn đánh + Tốc Đánh cao.' }, icon: DD_ITEM('DA_KrakensFury'), composition: ['recurve_bow', 'cloak'] },
  { id: 'nashors', name: { en: "Nashor's Tooth", vi: 'Nanh Nashor' }, desc: { en: 'Gain huge Attack Speed after casting.', vi: 'Tăng mạnh Tốc Độ Đánh sau khi tung chiêu.' }, icon: DD_ITEM('DA_NashorsTooth'), composition: ['recurve_bow', 'belt'] },
  { id: 'last_whisper', name: { en: 'Last Whisper', vi: 'Cung Xanh' }, desc: { en: 'Physical damage Sunders enemy Armor.', vi: 'Sát thương vật lý làm giảm Giáp kẻ địch.' }, icon: DD_ITEM('DA_LastWhisper'), composition: ['recurve_bow', 'gloves'] },

  { id: 'rabadon', name: { en: "Rabadon's Deathcap", vi: 'Mũ Phù Thủy Rabadon' }, desc: { en: 'Massive Ability Power + Damage Amp.', vi: 'SMPT cực lớn + Khuếch Đại Sát Thương.' }, icon: DD_ITEM('DA_RabadonsDeathcap'), composition: ['rod', 'rod'] },
  { id: 'archangel', name: { en: "Archangel's Staff", vi: 'Quyền Trượng Thiên Thần' }, desc: { en: 'Gain stacking AP every 5 seconds.', vi: 'Tăng SMPT cộng dồn mỗi 5 giây giao tranh.' }, icon: DD_ITEM('DA_ArchangelsStaff'), composition: ['rod', 'tear'] },
  { id: 'crownguard', name: { en: 'Crownguard', vi: 'Vương Miện Hoàng Gia' }, desc: { en: 'Combat start Shield; converts to AP when broken.', vi: 'Lá chắn đầu giao tranh; vỡ chắn chuyển hóa thành SMPT.' }, icon: DD_ITEM('DA_Crownguard'), composition: ['rod', 'vest'] },
  { id: 'ionic_spark_item', name: { en: 'Ionic Spark', vi: 'Nỏ Sét' }, desc: { en: 'Shreds nearby enemy MR & zaps casters.', vi: 'Giảm Kháng Phép kẻ địch xung quanh & giật sét khi chúng tung chiêu.' }, icon: DD_ITEM('DA_IonicSpark'), composition: ['rod', 'cloak'] },
  { id: 'morello', name: { en: 'Morellonomicon', vi: 'Quỷ Thư Morello' }, desc: { en: 'Abilities apply Burn & Wound.', vi: 'Kỹ năng gây Thiêu Đốt & Giảm Hồi Máu.' }, icon: DD_ITEM('DA_Morellonomicon'), composition: ['rod', 'belt'] },
  { id: 'jeweled_gauntlet', name: { en: 'Jeweled Gauntlet', vi: 'Găng Bảo Thạch' }, desc: { en: 'Abilities can critically strike + AP/Crit.', vi: 'Kỹ năng có thể chí mạng + SMPT/Chí mạng.' }, icon: DD_ITEM('DA_JeweledGauntlet'), composition: ['rod', 'gloves'] },

  { id: 'blue_buff', name: { en: 'Blue Buff', vi: 'Bùa Xanh' }, desc: { en: 'Reduces Max Mana by 10 + Damage Amp on takedown.', vi: 'Giảm 10 Năng Lượng tối đa + tăng sát thương sau hạ gục.' }, icon: DD_ITEM('DA_BlueBuff'), composition: ['tear', 'tear'] },
  { id: 'protectors_vow', name: { en: "Protector's Vow", vi: 'Lời Thề Hộ Vệ' }, desc: { en: 'Shield + Armor/MR when dropping to 40% HP.', vi: 'Lá chắn + Giáp/Kháng Phép khi xuống 40% máu.' }, icon: DD_ITEM('DA_ProtectorsVow'), composition: ['tear', 'vest'] },
  { id: 'adaptive_helm', name: { en: 'Adaptive Helm', vi: 'Mũ Thích Nghi' }, desc: { en: 'Frontline Armor/MR or Backline AP/Mana.', vi: 'Hàng trước nhận Giáp/KP; hàng sau nhận SMPT/Năng lượng.' }, icon: DD_ITEM('DA_AdaptiveHelm'), composition: ['tear', 'cloak'] },
  { id: 'redemption', name: { en: 'Spirit Visage', vi: 'Giáp Tâm Linh' }, desc: { en: 'Continuously restores missing Health + Durability.', vi: 'Hồi máu liên tục theo máu đã mất + Chống chịu.' }, icon: DD_ITEM('DA_SpiritVisage'), composition: ['tear', 'belt'] },
  { id: 'hoj', name: { en: 'Hand of Justice', vi: 'Bàn Tay Công Lý' }, desc: { en: 'Grants AD/AP and Omnivamp.', vi: 'Ban SMCK/SMPT và Hút Máu Toàn Phần.' }, icon: DD_ITEM('DA_HandOfJustice'), composition: ['tear', 'gloves'] },

  { id: 'bramble', name: { en: 'Bramble Vest', vi: 'Áo Choàng Gai' }, desc: { en: 'High Armor, reduces crit damage, reflects AoE.', vi: 'Giáp cao, giảm sát thương chí mạng, phản sát thương diện rộng.' }, icon: DD_ITEM('DA_BrambleVest'), composition: ['vest', 'vest'] },
  { id: 'gargoyle', name: { en: 'Gargoyle Stoneplate', vi: 'Thú Tượng Thạch Giáp' }, desc: { en: 'Gain Armor & MR per enemy targeting holder.', vi: 'Tăng Giáp & Kháng Phép với mỗi kẻ địch nhắm vào.' }, icon: DD_ITEM('DA_GargoyleStoneplate'), composition: ['vest', 'cloak'] },
  { id: 'sunfire', name: { en: 'Sunfire Cape', vi: 'Áo Choàng Lửa' }, desc: { en: 'Burns and Wounds nearby enemies.', vi: 'Thiêu Đốt và Giảm Hồi Máu kẻ địch xung quanh.' }, icon: DD_ITEM('DA_SunfireCape'), composition: ['vest', 'belt'] },
  { id: 'steadfast', name: { en: 'Steadfast Heart', vi: 'Trái Tim Kiên Định' }, desc: { en: 'Grants Durability, increased above 50% HP.', vi: 'Tăng Chống Chịu, mạnh hơn khi trên 50% máu.' }, icon: DD_ITEM('DA_SteadfastHeart'), composition: ['vest', 'gloves'] },

  { id: 'dragons_claw', name: { en: "Dragon's Claw", vi: 'Vuốt Rồng' }, desc: { en: 'High Magic Resist + Max HP regen every 2s.', vi: 'Kháng Phép cao + hồi phần trăm Máu mỗi 2 giây.' }, icon: DD_ITEM('DA_DragonsClaw'), composition: ['cloak', 'cloak'] },
  { id: 'evenshroud', name: { en: 'Evenshroud', vi: 'Giáp Vai Nguyệt Thần' }, desc: { en: 'Sunders nearby enemy Armor.', vi: 'Giảm Giáp kẻ địch đứng gần.' }, icon: DD_ITEM('DA_Evenshroud'), composition: ['cloak', 'belt'] },
  { id: 'quicksilver', name: { en: 'Quicksilver', vi: 'Áo Choàng Thủy Ngân' }, desc: { en: 'Crowd control immunity + stacking Attack Speed.', vi: 'Miễn nhiễm khống chế + cộng dồn Tốc Độ Đánh.' }, icon: DD_ITEM('DA_Quicksilver'), composition: ['cloak', 'gloves'] },

  { id: 'warmogs', name: { en: "Warmog's Armor", vi: 'Giáp Máu Warmog' }, desc: { en: 'Massive Max Health bonus.', vi: 'Tăng cực nhiều Máu tối đa.' }, icon: DD_ITEM('DA_WarmogsArmor'), composition: ['belt', 'belt'] },
  { id: 'guardbreaker', name: { en: "Striker's Flail", vi: 'Chùy Xuyên Phá (Striker\'s Flail)' }, desc: { en: 'Bonus Damage Amp on crits + Crit Chance & HP.', vi: 'Tăng Khuếch Đại Sát Thương khi chí mạng + Chí mạng & Máu.' }, icon: DD_ITEM('DA_StrikersFlail'), composition: ['belt', 'gloves'] },
  { id: 'thiefs_gloves', name: { en: "Thief's Gloves", vi: 'Găng Đạo Tặc' }, desc: { en: 'Equips 2 random completed items each round.', vi: 'Tự trang bị 2 món đồ hoàn chỉnh ngẫu nhiên mỗi vòng.' }, icon: DD_ITEM('DA_ThiefsGloves'), composition: ['gloves', 'gloves'] },
];

// Official 20 Set 19 Emblems from Riot DataDragon 16.24.1
export const EMBLEMS: EmblemItem[] = [
  { id: 'emblem_kda', traitId: 'kda', name: { en: 'K/DA Emblem', vi: 'Ấn K/DA' }, desc: { en: 'Holder gains the K/DA trait.', vi: 'Chủ sở hữu có thêm tộc K/DA.' }, icon: DD_ITEM('DA_KDA19_Emblem'), composition: ['spatula', 'rod'], craftable: true },
  { id: 'emblem_true_damage', traitId: 'true_damage', name: { en: 'True Damage Emblem', vi: 'Ấn True Damage' }, desc: { en: 'Holder gains the True Damage trait.', vi: 'Chủ sở hữu có thêm tộc True Damage.' }, icon: DD_ITEM('DA_TrueDamage19_Emblem'), composition: ['spatula', 'bf_sword'], craftable: true },
  { id: 'emblem_pentakill', traitId: 'pentakill', name: { en: 'Pentakill Emblem', vi: 'Ấn Pentakill' }, desc: { en: 'Holder gains the Pentakill trait.', vi: 'Chủ sở hữu có thêm tộc Pentakill.' }, icon: DD_ITEM('DA_Pentakill19_Emblem'), composition: ['spatula', 'vest'], craftable: true },
  { id: 'emblem_heartsteel', traitId: 'heartsteel', name: { en: 'Heartsteel Emblem', vi: 'Ấn Heartsteel' }, desc: { en: 'Holder gains the Heartsteel trait.', vi: 'Chủ sở hữu có thêm tộc Heartsteel.' }, icon: DD_ITEM('DA_Heartsteel19_Emblem'), composition: ['spatula', 'belt'], craftable: true },
  { id: 'emblem_classical', traitId: 'classical', name: { en: 'Classical Emblem', vi: 'Ấn Cổ Điển' }, desc: { en: 'Holder gains the Classical trait.', vi: 'Chủ sở hữu có thêm tộc Cổ Điển.' }, icon: DD_ITEM('DA_Virtuosos19_Emblem'), composition: ['spatula', 'tear'], craftable: true },
  { id: 'emblem_beach_pop', traitId: 'beach_pop', name: { en: 'Beach Pop Emblem', vi: 'Ấn Beach Pop' }, desc: { en: 'Holder gains the Beach Pop trait.', vi: 'Chủ sở hữu có thêm tộc Beach Pop.' }, icon: DD_ITEM('DA_Oceansong19_Emblem'), composition: ['spatula', 'cloak'], craftable: true },
  { id: 'emblem_ionic_spark', traitId: 'ionic_spark', name: { en: 'Ionic Spark Emblem', vi: 'Ấn Ionic Spark' }, desc: { en: 'Holder gains the Ionic Spark trait.', vi: 'Chủ sở hữu có thêm tộc Ionic Spark.' }, icon: DD_ITEM('DA_IonicSpark19_Emblem'), composition: ['spatula', 'recurve_bow'], craftable: true },
  { id: 'emblem_jazz', traitId: 'jazz', name: { en: 'Jazz Emblem', vi: 'Ấn Jazz' }, desc: { en: 'Holder gains the Jazz trait.', vi: 'Chủ sở hữu có thêm tộc Jazz.' }, icon: DD_ITEM('DA_Jazz19_Emblem'), composition: ['spatula', 'gloves'], craftable: true },

  { id: 'emblem_slayer', traitId: 'slayer', name: { en: 'Slayer Emblem', vi: 'Ấn Đồ Tể' }, desc: { en: 'Holder gains the Slayer trait.', vi: 'Chủ sở hữu có thêm hệ Đồ Tể.' }, icon: DD_ITEM('DA_Mosher19_Emblem'), composition: ['pan', 'bf_sword'], craftable: true },
  { id: 'emblem_swiftstriker', traitId: 'swiftstriker', name: { en: 'Swiftstriker Emblem', vi: 'Ấn Tốc Kích' }, desc: { en: 'Holder gains the Swiftstriker trait.', vi: 'Chủ sở hữu có thêm hệ Tốc Kích.' }, icon: DD_ITEM('DA_Swiftstriker19_Emblem'), composition: ['pan', 'recurve_bow'], craftable: true },
  { id: 'emblem_arcanist', traitId: 'arcanist', name: { en: 'Arcanist Emblem', vi: 'Ấn Pháp Sư' }, desc: { en: 'Holder gains the Arcanist trait.', vi: 'Chủ sở hữu có thêm hệ Pháp Sư.' }, icon: DD_ITEM('DA_Arcanist19_Emblem'), composition: ['pan', 'rod'], craftable: true },
  { id: 'emblem_choreographer', traitId: 'choreographer', name: { en: 'Choreographer Emblem', vi: 'Ấn Biên Đạo' }, desc: { en: 'Holder gains the Choreographer trait.', vi: 'Chủ sở hữu có thêm hệ Biên Đạo.' }, icon: DD_ITEM('DA_Choreographer19_Emblem'), composition: ['pan', 'tear'], craftable: true },
  { id: 'emblem_bodyguard', traitId: 'bodyguard', name: { en: 'Bodyguard Emblem', vi: 'Ấn Vệ Sĩ' }, desc: { en: 'Holder gains the Bodyguard trait.', vi: 'Chủ sở hữu có thêm hệ Vệ Sĩ.' }, icon: DD_ITEM('DA_Bodyguard19_Emblem'), composition: ['pan', 'vest'], craftable: true },
  { id: 'emblem_juggernaut', traitId: 'juggernaut', name: { en: 'Juggernaut Emblem', vi: 'Ấn Dũng Sĩ' }, desc: { en: 'Holder gains the Juggernaut trait.', vi: 'Chủ sở hữu có thêm hệ Dũng Sĩ.' }, icon: DD_ITEM('DA_Juggernaut19_Emblem'), composition: ['pan', 'cloak'], craftable: true },
  { id: 'emblem_frontman', traitId: 'frontman', name: { en: 'Frontman Emblem', vi: 'Ấn Hát Chính' }, desc: { en: 'Holder gains the Frontman trait.', vi: 'Chủ sở hữu có thêm hệ Hát Chính.' }, icon: DD_ITEM('DA_Frontman19_Emblem'), composition: ['pan', 'belt'], craftable: true },
  { id: 'emblem_renegade', traitId: 'renegade', name: { en: 'Renegade Emblem', vi: 'Ấn Ngoại Đạo' }, desc: { en: 'Holder gains the Renegade trait.', vi: 'Chủ sở hữu có thêm hệ Ngoại Đạo.' }, icon: DD_ITEM('DA_Renegade19_Emblem'), composition: ['pan', 'gloves'], craftable: true },

  { id: 'emblem_rock', traitId: 'rock', name: { en: 'Rock Emblem', vi: 'Ấn Rock' }, desc: { en: 'Holder gains the Rock trait.', vi: 'Chủ sở hữu có thêm tộc Rock.' }, icon: DD_ITEM('DA_DemonVision19_Emblem'), composition: [], craftable: false },
  { id: 'emblem_illbeats', traitId: 'illbeats', name: { en: 'Illbeats Emblem', vi: 'Ấn Illbeats' }, desc: { en: 'Holder gains the Illbeats trait.', vi: 'Chủ sở hữu có thêm tộc Illbeats.' }, icon: DD_ITEM('DA_IllBeats19_Emblem'), composition: [], craftable: false },
  { id: 'emblem_hitmaker', traitId: 'hitmaker', name: { en: 'Hitmaker Emblem', vi: 'Ấn Hitmaker' }, desc: { en: 'Holder gains the Hitmaker trait.', vi: 'Chủ sở hữu có thêm hệ Hitmaker.' }, icon: DD_ITEM('DA_Hitmaker19_Emblem'), composition: [], craftable: false },
  { id: 'emblem_manager', traitId: 'manager', name: { en: 'Manager Emblem', vi: 'Ấn Quản Lý' }, desc: { en: 'Holder gains the Manager trait.', vi: 'Chủ sở hữu có thêm hệ Quản Lý.' }, icon: DD_ITEM('DA_Manager19_Emblem'), composition: [], craftable: false },
];
