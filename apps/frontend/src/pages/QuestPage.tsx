import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import {
  PLACEHOLDER_QUESTIONS,
  evaluateQuest,
  type OptionId,
} from '@kennely-quest/shared';
import kennelyIdleGif from '../../assets/char/kennely-animated.gif';
import { QuestProgressBar } from '@/components/QuestProgressBar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const AUTO_ADVANCE_MS = 180;

export default function QuestPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionId>>({});
  const advanceTimerRef = useRef<number | null>(null);

  const questions = PLACEHOLDER_QUESTIONS;
  const total = questions.length;
  const currentQuestion = questions[step];
  const selectedOption = answers[currentQuestion.id];
  const isLastQuestion = step === total - 1;

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingAdvance();
  }, []);

  const finishQuest = (nextAnswers: Record<string, OptionId>) => {
    const result = evaluateQuest(nextAnswers);
    navigate('/result', { state: { result, isPreview: false } });
  };

  const handleBack = () => {
    clearPendingAdvance();
    if (step === 0) {
      navigate('/');
      return;
    }
    setStep((prev) => prev - 1);
  };

  const handleSelectOption = (optionId: OptionId) => {
    clearPendingAdvance();
    const nextAnswers: Record<string, OptionId> = {
      ...answers,
      [currentQuestion.id]: optionId,
    };
    setAnswers(nextAnswers);

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      if (isLastQuestion) {
        finishQuest(nextAnswers);
      } else {
        setStep((prev) => Math.min(prev + 1, total - 1));
      }
    }, AUTO_ADVANCE_MS);
  };

  const handleNext = () => {
    clearPendingAdvance();
    if (!selectedOption) return;
    if (isLastQuestion) {
      finishQuest(answers);
      return;
    }
    setStep((prev) => Math.min(prev + 1, total - 1));
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center px-4 pt-16 pb-10 sm:px-6">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <QuestProgressBar
          current={step + 1}
          total={total}
          onBack={handleBack}
          backLabel={step === 0 ? t('quest.home') : t('quest.back')}
        />

        <div className="border-4 border-ink bg-sprite-bg px-4 py-3 flex items-center justify-center gap-4">
          <img
            src={kennelyIdleGif}
            alt={t('quest.spriteAlt')}
            className="size-20 sm:size-24 object-contain [image-rendering:pixelated]"
          />
        </div>

        <section
          aria-labelledby="quest-prompt"
          className="border-4 border-ink bg-surface p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-wider text-sage-text">
              {t(currentQuestion.categoryKey as never)}
            </p>
            <h1
              id="quest-prompt"
              className="font-mono text-lg sm:text-xl font-bold leading-snug text-ink"
            >
              {t(currentQuestion.promptKey as never)}
            </h1>
          </div>

          <div
            role="radiogroup"
            aria-labelledby="quest-prompt"
            className="flex flex-col gap-3"
          >
            {currentQuestion.options.map((option) => {
              const isSelected = selectedOption === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectOption(option.id)}
                  className={cn(
                    'w-full text-left border-2 p-3 sm:p-4 flex items-start gap-3 sm:gap-4 cursor-pointer transition-all outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    isSelected
                      ? 'bg-gold text-ink-on-gold border-ink shadow-[4px_4px_0_var(--color-badge-dark)] -translate-x-0.5 -translate-y-0.5'
                      : 'bg-surface-alt text-ink border-ink hover:border-gold hover:bg-surface-alt/90 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--color-badge-dark)]'
                  )}
                >
                  <span
                    className={cn(
                      'shrink-0 size-7 sm:size-8 border-2 flex items-center justify-center font-pixel text-xs',
                      isSelected
                        ? 'bg-ink-on-gold text-gold border-ink-on-gold'
                        : 'bg-canvas text-gold border-ink'
                    )}
                  >
                    {option.id}
                  </span>
                  <span className="font-mono text-sm sm:text-base leading-snug pt-0.5">
                    {t(option.labelKey as never)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t-2 border-ink/20">
            <span className="font-mono text-xs text-muted-foreground">
              {t('quest.selectHint')}
            </span>

            <Button
              type="button"
              disabled={!selectedOption}
              onClick={handleNext}
              className="cursor-pointer bg-gold text-ink-on-gold font-pixel text-xs hover:bg-gold/90 disabled:opacity-40"
            >
              {isLastQuestion ? t('quest.finish') : t('quest.next')}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </section>

        <p className="font-mono text-xs text-center text-muted-foreground">
          {t('quest.stubNotice')}
        </p>
      </div>
    </main>
  );
}
