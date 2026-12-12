import { ArrowRight, BookOpen, Grid2x2, Sparkles, Wand2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import { CHAMPIONS, ITEM_EMBLEMS, TRAITS, UNLOCKABLE_CHAMPIONS } from '../data/set19';
import type { AppTab } from '../types/tft';

export function HomePage() {
  const { lang, setActiveTab } = useAppStore();

  const stats = [
    { label: UI_STRINGS.home.quickStats.champions, value: CHAMPIONS.length, accent: 'text-sky-400' },
    { label: UI_STRINGS.home.quickStats.unlockables, value: UNLOCKABLE_CHAMPIONS.length, accent: 'text-fuchsia-400' },
    { label: UI_STRINGS.home.quickStats.traits, value: TRAITS.length, accent: 'text-amber-400' },
    { label: UI_STRINGS.home.quickStats.emblems, value: ITEM_EMBLEMS.length, accent: 'text-emerald-400' },
  ];

  const featureCards: {
    tab: AppTab;
    icon: typeof Wand2;
    title: { vi: string; en: string };
    desc: { vi: string; en: string };
    badge: { vi: string; en: string };
    gradient: string;
  }[] = [
    {
      tab: 'flexible',
      icon: Wand2,
      title: { vi: 'Flexible — Xoay bài theo Ấn', en: 'Flexible — Emblem Solver' },
      desc: {
        vi: 'Chọn 1, 2, 3+ Ấn bất kỳ (lắp tướng hoặc Bù Nhìn) → Thuật toán lai 2 tầng tự tìm khung bài Lv8/9 tối ưu và gắn nhãn mở khóa tướng.',
        en: 'Pick 1, 2, or 3+ Emblems (unit or Golem) → 2-tier Hybrid Solver computes the strongest Lv8/9 board & Unlock synergies.',
      },
      badge: { vi: 'Nổi bật', en: 'Flagship' },
      gradient: 'from-fuchsia-600/20 to-sky-600/10 border-fuchsia-500/40',
    },
    {
      tab: 'builder',
      icon: Grid2x2,
      title: { vi: 'Team Builder (Bàn cờ 4×7)', en: 'Hex Team Builder' },
      desc: {
        vi: 'Kéo thả hoặc chạm xếp tướng, gắn trang bị & Ấn, tính mốc tộc/hệ tức thì, lưu đội hình và chia sẻ bằng link.',
        en: 'Drag or tap champions onto the 4×7 hex board, equip items/emblems, compute live synergies, save & share via URL.',
      },
      badge: { vi: 'Đa nền tảng', en: 'Cross-Platform' },
      gradient: 'from-sky-600/20 to-indigo-600/10 border-sky-500/30',
    },
    {
      tab: 'reference',
      icon: BookOpen,
      title: { vi: 'Unlock Tracker & Tra cứu Nhanh', en: 'Unlock Tracker & Reference' },
      desc: {
        vi: 'Theo dõi checklist mở khóa tướng trong trận, đội hình Meta, bảng ghép đồ tương tác, tộc/hệ và tỷ lệ Roll.',
        en: 'In-game unlockable checklist, Meta Comps, interactive Item Recipes, Traits, and Roll Odds + Bag Sizes.',
      },
      badge: { vi: 'Offline 100%', en: '100% Offline' },
      gradient: 'from-emerald-600/20 to-teal-600/10 border-emerald-500/30',
    },
    {
      tab: 'augments',
      icon: Sparkles,
      title: { vi: 'Augment Advisor (Chọn Nâng Cấp)', en: 'Augment Advisor' },
      desc: {
        vi: 'Chọn 1–3 lõi nâng cấp (Bạc / Vàng / Kim Cương) để nhận gợi ý đội hình phù hợp nhất cùng điểm tương thích.',
        en: 'Pick 1–3 Silver, Gold, or Prismatic augments to score and discover the best matching compositions.',
      },
      badge: { vi: 'Thông minh', en: 'Smart Match' },
      gradient: 'from-amber-600/20 to-orange-600/10 border-amber-500/30',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#121629] to-slate-950 p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-fuchsia-600/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-600/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-bold">
            <span>🎵</span>
            <span>TFT Set 19 • Prismatic Tour</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            {tText(UI_STRINGS.home.heroTitle, lang)}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {tText(UI_STRINGS.home.heroDesc, lang)}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => setActiveTab('flexible')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-sky-600 hover:from-fuchsia-500 hover:to-sky-500 text-white font-bold text-sm shadow-lg shadow-fuchsia-600/25 transition cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              <span>{tText(UI_STRINGS.home.openFlexible, lang)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('builder')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-sm transition cursor-pointer"
            >
              <Grid2x2 className="w-4 h-4 text-sky-400" />
              <span>{tText(UI_STRINGS.home.openBuilder, lang)}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div
            key={s.label.en}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between"
          >
            <span className="text-xs text-slate-400 font-medium">{tText(s.label, lang)}</span>
            <span className={`text-2xl sm:text-3xl font-black mt-1 ${s.accent}`}>{s.value}</span>
          </div>
        ))}
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {featureCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.tab}
              onClick={() => setActiveTab(card.tab)}
              className={`group text-left rounded-2xl border bg-gradient-to-br p-5 transition hover:scale-[1.01] cursor-pointer ${card.gradient}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/10">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                  {tText(card.badge, lang)}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-white group-hover:text-sky-300 transition-colors">
                {tText(card.title, lang)}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {tText(card.desc, lang)}
              </p>
            </button>
          );
        })}
      </section>
    </div>
  );
}
