import { memo, useState } from 'react';
import type { Champion, Lang } from '../types/tft';
import { getCostBgClass, getCostBorderClass } from '../engine/synergyCalc';
import { useAppStore } from '../store/useAppStore';

interface ChampAvatarProps {
  champion: Champion;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showCost?: boolean;
  showUnlockBadge?: boolean;
  lang?: Lang;
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-10 h-10 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
};

export const ChampAvatar = memo(function ChampAvatar({
  champion,
  size = 'md',
  showCost = false,
  showUnlockBadge = false,
  lang: propLang,
  className = '',
}: ChampAvatarProps) {
  const storeLang = useAppStore((s) => s.lang);
  const lang = propLang ?? storeLang;
  const [imgFailed, setImgFailed] = useState(false);
  const initials = champion.name.en
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const hasUnlockTooltip = Boolean(showUnlockBadge && champion.isUnlockable && champion.unlockCondition);
  const unlockText = champion.unlockCondition ? champion.unlockCondition[lang] : '';

  return (
    <div className={`relative inline-flex shrink-0 group/unlock ${SIZE_CLASSES[size]} ${className}`}>
      <div
        className={`relative w-full h-full inline-flex items-center justify-center rounded-lg border-2 overflow-hidden bg-slate-800 select-none ${getCostBorderClass(
          champion.cost
        )}`}
      >
        {champion.icon && !imgFailed ? (
          <img
            src={champion.icon}
            alt={champion.name.en}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-bold tracking-tight text-slate-100">{initials}</span>
        )}

        {showCost && (
          <span
            className={`absolute bottom-0 right-0 px-1 text-[9px] leading-tight font-bold text-white rounded-tl ${getCostBgClass(
              champion.cost
            )}`}
          >
            {champion.cost}
          </span>
        )}

        {showUnlockBadge && champion.isUnlockable && (
          <span
            title={unlockText || 'Unlockable'}
            className="absolute top-0 left-0 px-0.5 text-[9px] leading-tight bg-fuchsia-600/90 text-white rounded-br"
          >
            🔓
          </span>
        )}
      </div>

      {hasUnlockTooltip && (
        <div
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover/unlock:opacity-100 transition-opacity duration-150 absolute bottom-full left-0 mb-2 z-50 w-52 rounded-xl border border-fuchsia-500/60 bg-slate-950/95 px-2.5 py-2 shadow-xl shadow-black/60 backdrop-blur-sm text-left"
        >
          <div className="text-[10px] font-extrabold text-fuchsia-300 flex items-center gap-1 mb-0.5">
            <span>🔓</span>
            <span>
              {lang === 'vi'
                ? `Cách mở khóa ${champion.name.vi}`
                : `Unlock ${champion.name.en}`}
            </span>
          </div>
          <p className="text-[11px] leading-snug text-slate-200 font-medium">{unlockText}</p>
          <div className="absolute top-full left-5 -mt-px border-4 border-transparent border-t-fuchsia-500/60" />
        </div>
      )}
    </div>
  );
});
