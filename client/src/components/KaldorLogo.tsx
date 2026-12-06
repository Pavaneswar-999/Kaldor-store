import { cn } from '@/lib/utils';

interface KaldorLogoProps {
  variant?: 'mark' | 'wordmark' | 'label';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  className?: string;
  lotCode?: string;
  gsmSpec?: string;
}

export function KaldorMonogram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {/* Structural vertical stem with knit-rib center notch */}
      <path d="M4.5 3H7.5V10.75L6.5 12L7.5 13.25V21H4.5V3Z" fill="currentColor" />
      {/* Upper alpine chevron arm */}
      <path d="M16.2 3H19.7L11.2 12.1L8.9 10.1L16.2 3Z" fill="currentColor" />
      {/* Lower split structural leg */}
      <path d="M11.6 11.4L19.8 21H16.1L9.4 13.1L11.6 11.4Z" fill="currentColor" />
    </svg>
  );
}

export function KaldorLogo({
  variant = 'wordmark',
  size = 'md',
  tone = 'dark',
  className,
  lotCode = 'LOT 04',
  gsmSpec = '520 GSM',
}: KaldorLogoProps) {
  const toneColor = tone === 'light' ? 'text-[#F7F5F0]' : 'text-[#151413]';
  const subToneColor = tone === 'light' ? 'text-[#C6C0B6]' : 'text-[#66615B]';

  if (variant === 'mark') {
    const dim = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-9 w-9' : 'h-6 w-6';
    return <KaldorMonogram className={cn(dim, toneColor, className)} />;
  }

  if (variant === 'label') {
    return (
      <div
        className={cn(
          'relative inline-flex flex-col gap-1.5 border border-[#151413] bg-[#EFECE5] px-4 py-3 text-[#151413]',
          className
        )}
      >
        {/* Woven corner stitch ticks */}
        <span className="pointer-events-none absolute top-1 left-1 h-1.5 w-1.5 border-t border-l border-[#151413]" />
        <span className="pointer-events-none absolute top-1 right-1 h-1.5 w-1.5 border-t border-r border-[#151413]" />
        <span className="pointer-events-none absolute bottom-1 left-1 h-1.5 w-1.5 border-b border-l border-[#151413]" />
        <span className="pointer-events-none absolute right-1 bottom-1 h-1.5 w-1.5 border-r border-b border-[#151413]" />

        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <KaldorMonogram className="h-4 w-4 text-[#151413]" />
            <span className="font-display-wide text-xs font-bold tracking-[0.24em]">
              KALDOR
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase tabular-nums">
            {lotCode}
          </span>
        </div>

        <div className="h-px w-full bg-[#DFDAD0]" />

        <div className="flex items-center justify-between gap-6 font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase tabular-nums">
          <span>{gsmSpec}</span>
          <span>ALPINE ARCHIVE</span>
        </div>
      </div>
    );
  }

  const markSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
  const wordSize =
    size === 'sm'
      ? 'text-[13px] tracking-[0.22em]'
      : size === 'lg'
        ? 'text-xl tracking-[0.24em]'
        : 'text-[15px] tracking-[0.22em]';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', toneColor, className)}>
      <KaldorMonogram className={markSize} />
      <span className="flex flex-col leading-none">
        <span className={cn('font-display-wide font-bold uppercase', wordSize)}>
          KALDOR
        </span>
        <span
          className={cn(
            'mt-0.5 font-mono text-[8px] tracking-[0.28em] uppercase',
            subToneColor
          )}
        >
          ATELIER
        </span>
      </span>
    </span>
  );
}
