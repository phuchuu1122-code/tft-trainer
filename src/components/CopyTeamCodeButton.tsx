import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { BoardUnit, Lang } from '../types/tft';
import { encodeTftTeamCode } from '../utils/tftTeamCode';

interface CopyTeamCodeButtonProps {
  units: BoardUnit[];
  lang: Lang;
  size?: 'sm' | 'md';
  className?: string;
}

export function CopyTeamCodeButton({
  units,
  lang,
  size = 'md',
  className = '',
}: CopyTeamCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (units.length === 0) return;
    const code = encodeTftTeamCode(units);
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-1.5 text-xs rounded-lg' : 'px-3 py-2 text-xs rounded-xl';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={units.length === 0}
      title={
        lang === 'vi'
          ? 'Copy mã Team Planner để dán trực tiếp vào game TFT'
          : 'Copy Team Planner code to paste directly in-game'
      }
      className={`inline-flex items-center gap-1.5 font-bold border transition cursor-pointer disabled:opacity-40 ${
        copied
          ? 'bg-emerald-600/25 border-emerald-400/70 text-emerald-200'
          : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
      } ${sizeClasses} ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-sky-400" />}
      <span>
        {copied
          ? lang === 'vi'
            ? 'Đã copy mã!'
            : 'Code copied!'
          : lang === 'vi'
            ? 'Copy mã'
            : 'Copy Code'}
      </span>
    </button>
  );
}
