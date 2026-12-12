import type { ActiveSynergy, Lang } from '../types/tft';
import { getStyleBadgeClasses } from '../engine/synergyCalc';
import { tText } from '../i18n/translations';
import { TraitIcon } from './TraitIcon';

interface SynergyBadgeProps {
  synergy: ActiveSynergy;
  lang: Lang;
  compact?: boolean;
}

export function SynergyBadge({ synergy, lang, compact = false }: SynergyBadgeProps) {
  const { trait, count, activeBreakpoint, nextBreakpoint, style, fromEmblems } = synergy;
  const badgeClasses = getStyleBadgeClasses(style);

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium ${badgeClasses}`}
      >
        <TraitIcon trait={trait} size="xs" />
        <span className="font-bold">{count}</span>
        <span className="truncate max-w-[110px]">{tText(trait.name, lang)}</span>
        {fromEmblems > 0 && (
          <span className="text-[10px] px-1 rounded bg-black/30 text-fuchsia-300">+{fromEmblems}</span>
        )}
      </span>
    );
  }

  return (
    <div
      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border transition-colors ${badgeClasses}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-6 h-6 rounded-md bg-black/30 flex items-center justify-center shrink-0">
          <TraitIcon trait={trait} size="sm" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate flex items-center gap-1">
            <span>{tText(trait.name, lang)}</span>
            {fromEmblems > 0 && (
              <span className="text-[10px] px-1 py-0.2 rounded bg-fuchsia-500/30 text-fuchsia-200 font-bold">
                +{fromEmblems}
              </span>
            )}
          </div>
          <div className="text-[10px] opacity-80 flex items-center gap-1">
            {trait.breakpoints.map((bp, idx) => {
              const reached = count >= bp.minUnits;
              const isCurrent = activeBreakpoint?.minUnits === bp.minUnits;
              return (
                <span key={bp.minUnits} className="inline-flex items-center">
                  {idx > 0 && <span className="mx-0.5 opacity-40">/</span>}
                  <span className={isCurrent ? 'font-extrabold underline' : reached ? 'opacity-90' : 'opacity-45'}>
                    {bp.minUnits}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <div className="text-right shrink-0">
        <span className="text-sm font-extrabold">{count}</span>
        {!activeBreakpoint && nextBreakpoint && (
          <span className="text-[10px] opacity-60">/{nextBreakpoint.minUnits}</span>
        )}
      </div>
    </div>
  );
}
