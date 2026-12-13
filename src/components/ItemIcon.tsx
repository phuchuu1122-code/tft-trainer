import { memo, useState } from 'react';

interface ItemIconProps {
  icon?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isEmblem?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
};

export const ItemIcon = memo(function ItemIcon({
  icon,
  name = '',
  size = 'sm',
  isEmblem = false,
  className = '',
}: ItemIconProps) {
  const [failed, setFailed] = useState(false);

  if (icon && icon.startsWith('http') && !failed) {
    return (
      <img
        src={icon}
        alt={name}
        title={name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`inline-block rounded object-cover shrink-0 border ${
          isEmblem ? 'border-fuchsia-400/70' : 'border-amber-400/40'
        } ${SIZE_MAP[size]} ${className}`}
      />
    );
  }

  return (
    <span
      title={name}
      className={`inline-flex items-center justify-center rounded bg-slate-800 border border-slate-700 text-[9px] font-bold text-slate-200 shrink-0 ${SIZE_MAP[size]} ${className}`}
    >
      {icon && !icon.startsWith('http') ? icon : name.slice(0, 2).toUpperCase()}
    </span>
  );
});
