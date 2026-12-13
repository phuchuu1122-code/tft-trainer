import { memo, useState } from 'react';
import type { Trait } from '../types/tft';

interface TraitIconProps {
  trait?: Trait;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export const TraitIcon = memo(function TraitIcon({ trait, size = 'sm', className = '' }: TraitIconProps) {
  const [failed, setFailed] = useState(false);

  if (!trait) return null;

  const isUrl = trait.icon.startsWith('http');
  if (isUrl && !failed) {
    return (
      <img
        src={trait.icon}
        alt={trait.name.en}
        title={`${trait.name.vi} (${trait.name.en})`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`inline-block object-contain shrink-0 brightness-110 ${SIZE_MAP[size]} ${className}`}
      />
    );
  }

  return (
    <span
      title={`${trait.name.vi} (${trait.name.en})`}
      className={`inline-flex items-center justify-center rounded bg-slate-800 text-[9px] font-bold text-slate-200 shrink-0 ${SIZE_MAP[size]} ${className}`}
    >
      {trait.name.en.slice(0, 2).toUpperCase()}
    </span>
  );
});
