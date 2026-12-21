import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QuestProgressBarProps {
  current: number;
  total: number;
  onBack: () => void;
  backLabel: string;
}

export function QuestProgressBar({
  current,
  total,
  onBack,
  backLabel,
}: QuestProgressBarProps) {
  const { t } = useTranslation();
  const safeTotal = Math.max(total, 1);
  const clampedCurrent = Math.max(0, Math.min(current, safeTotal));
  const percent = Math.round((clampedCurrent / safeTotal) * 100);
  const paddedCurrent = String(clampedCurrent).padStart(2, '0');
  const paddedTotal = String(safeTotal).padStart(2, '0');

  return (
    <header className="w-full space-y-3">
      <div className="flex items-center justify-between gap-4">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="cursor-pointer font-pixel text-xs"
          onClick={onBack}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {backLabel}
        </Button>

        <span className="font-pixel text-xs sm:text-sm text-sage-text tabular-nums">
          {t('quest.stepCounter', {
            current: paddedCurrent,
            total: paddedTotal,
          })}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={t('quest.progressLabel')}
        aria-valuenow={clampedCurrent}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        className="relative h-5 w-full border-2 border-ink bg-surface overflow-hidden"
      >
        <div
          className="h-full bg-gold transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid"
          style={{
            gridTemplateColumns: `repeat(${safeTotal}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: safeTotal }).map((_, idx) => (
            <div
              key={idx}
              className={idx === 0 ? '' : 'border-l border-ink/25'}
            />
          ))}
        </div>
      </div>
    </header>
  );
}
