import { FileCheck2 } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
}

export default function Logo({ size = 'md', dark = false }: LogoProps) {
  const iconSize = size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  return (
    <div className="flex items-center gap-2">
      <span
        className={`${iconSize} rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm`}
      >
        <FileCheck2 className="h-3/5 w-3/5" />
      </span>
      <span className={`${textSize} font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
        Resume<span className="text-blue-600">Fit</span>
      </span>
    </div>
  );
}
