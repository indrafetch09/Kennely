import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import {
  BASE_FACT_MAP,
  CAREER_KB,
  MYCIN_CERTAINTY_LEVELS,
  type UserFactValues,
} from '@kennely-quest/shared';
import kennelyIdleGif from '../../assets/char/kennely-animated.gif';
import { QuestProgressBar } from '@/components/QuestProgressBar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QuestLocationState {
  playerName?: string;
}

export default function QuestPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as QuestLocationState | null) ?? null;
  const playerName = state?.playerName?.trim() || undefined;
  const [stageIndex, setStageIndex] = useState(0);
  const [facts, setFacts] = useState<UserFactValues>({});

  const stages = CAREER_KB.stages10;
  const totalStages = stages.length;
  const currentStage = stages[stageIndex];
  const isLastStage = stageIndex === totalStages - 1;

  const activeInStage = currentStage.factIds.filter(
    (id) => (facts[id] ?? 0) > 0
  ).length;

  const handleBack = () => {
    if (stageIndex === 0) {
      navigate('/home', {
        state: playerName ? { playerName } : undefined,
      });
      return;
    }
    setStageIndex((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetFactCertainty = (factId: string, value: number) => {
    setFacts((prev) => ({
      ...prev,
      [factId]: value,
    }));
  };

  const handleNext = () => {
    if (isLastStage) {
      navigate('/inference', { state: { facts, playerName } });
      return;
    }
    setStageIndex((prev) => Math.min(prev + 1, totalStages - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center px-4 pt-16 pb-10 sm:px-6">
      <div className="w-full max-w-3xl flex flex-col gap-5">
        <QuestProgressBar
          current={stageIndex + 1}
          total={totalStages}
          onBack={handleBack}
          backLabel={stageIndex === 0 ? t('quest.home') : t('quest.back')}
        />

        {/* Stage header banner */}
        <section className="border-4 border-ink bg-surface p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="shrink-0 border-4 border-ink bg-sprite-bg p-2">
            <img
              src={kennelyIdleGif}
              alt={t('quest.spriteAlt')}
              className="size-16 sm:size-20 object-contain [image-rendering:pixelated]"
            />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-widest text-sage-text">
              {currentStage.code} ·{' '}
              {t('quest.activeInStage', {
                active: activeInStage,
                total: currentStage.factIds.length,
              })}
              {playerName
                ? ` · ${t('quest.playerTag', { name: playerName })}`
                : ''}
            </p>
            <h1 className="font-pixel text-lg sm:text-2xl text-gold leading-snug">
              {currentStage.title}
            </h1>
            <p className="font-mono text-sm text-ink">
              {t(`kb.stages.${currentStage.code}` as never)}
            </p>
          </div>
        </section>

        {/* Stage base facts list with MYCIN certainty selector */}
        <section className="border-4 border-ink bg-surface p-4 sm:p-5 space-y-4">
          <p className="font-mono text-xs text-muted-foreground">
            {t('quest.selectHint')}
          </p>

          <div className="flex flex-col gap-3">
            {currentStage.factIds.map((factId) => {
              const fact = BASE_FACT_MAP[factId];
              const currentValue = facts[factId] ?? 0;
              const isActive = currentValue > 0;

              return (
                <div
                  key={factId}
                  className={cn(
                    'border-2 p-3.5 sm:p-4 space-y-3 transition-colors',
                    isActive
                      ? 'border-gold bg-surface-alt'
                      : 'border-ink/60 bg-canvas/60'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'shrink-0 border-2 px-2 py-0.5 font-pixel text-[10px] tabular-nums',
                        isActive
                          ? 'bg-gold text-ink-on-gold border-ink'
                          : 'bg-badge-dark text-sage-text border-ink/60'
                      )}
                    >
                      {fact.id}
                    </span>
                    <p
                      id={`fact-label-${fact.id}`}
                      className="font-mono text-sm sm:text-base leading-snug text-ink"
                    >
                      {t(`kb.facts.${fact.id}` as never)}
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-labelledby={`fact-label-${fact.id}`}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                  >
                    {MYCIN_CERTAINTY_LEVELS.map(({ value, key }) => {
                      const selected = currentValue === value;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => handleSetFactCertainty(factId, value)}
                          className={cn(
                            'border-2 px-2.5 py-2 font-mono text-xs cursor-pointer transition-all flex items-center justify-between gap-2 outline-none focus-visible:ring-2 focus-visible:ring-gold',
                            selected && value > 0
                              ? 'bg-gold text-ink-on-gold border-ink font-bold shadow-[3px_3px_0_var(--color-badge-dark)] -translate-x-0.5 -translate-y-0.5'
                              : selected
                                ? 'bg-surface text-ink border-ink font-bold'
                                : 'bg-surface/60 text-muted-foreground border-ink/40 hover:border-ink hover:text-ink'
                          )}
                        >
                          <span>{t(`quest.certainty.${key}`)}</span>
                          <span className="font-pixel text-[9px] tabular-nums opacity-80">
                            {Math.round(value * 100)}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t-2 border-ink/20">
            <span className="font-mono text-xs text-sage-text">
              {t('quest.kbBadge')}
            </span>

            <Button
              type="button"
              onClick={handleNext}
              className="cursor-pointer bg-gold text-ink-on-gold font-pixel text-xs hover:bg-gold/90"
            >
              {isLastStage ? t('quest.finish') : t('quest.next')}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
