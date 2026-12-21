import { useTranslation } from 'react-i18next';
import { Link, useLocation, useSearchParams } from 'react-router';
import { RotateCcw } from 'lucide-react';
import {
  CAREER_FORM_IDS,
  CareerFormIdSchema,
  createPreviewResult,
  type QuestEvaluationResult,
} from '@kennely-quest/shared';
import { RadarChart } from '@/components/RadarChart';
import { Button } from '@/components/ui/button';
import { CAREER_REGISTRY } from '@/data/careers';
import { cn } from '@/lib/utils';

interface ResultLocationState {
  result?: QuestEvaluationResult;
  isPreview?: boolean;
}

export default function ResultPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const state = (location.state as ResultLocationState | null) ?? null;
  const queryFormRaw = searchParams.get('form');
  const parsedQueryForm = queryFormRaw
    ? CareerFormIdSchema.safeParse(queryFormRaw)
    : null;

  const result: QuestEvaluationResult | null = parsedQueryForm?.success
    ? createPreviewResult(parsedQueryForm.data)
    : (state?.result ?? null);

  if (!result) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="border-4 border-ink bg-surface p-8 max-w-md w-full text-center space-y-5">
          <h1 className="font-pixel text-xl text-ink">
            {t('result.missingTitle')}
          </h1>
          <p className="font-mono text-sm text-muted-foreground">
            {t('result.missingDescription')}
          </p>
          <Button
            asChild
            className="w-full cursor-pointer bg-gold text-ink-on-gold font-pixel text-xs hover:bg-gold/90"
          >
            <Link to="/quest">{t('result.startQuest')}</Link>
          </Button>
        </div>
      </main>
    );
  }

  const career = CAREER_REGISTRY[result.careerId];
  const paddedFormNumber = String(result.formNumber).padStart(2, '0');

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center px-4 pt-16 pb-12 sm:px-6">
      <div className="w-full max-w-3xl flex flex-col gap-5">
        {/* Header bar */}
        <header className="flex items-center justify-between gap-4 border-b-2 border-ink/30 pb-3">
          <span className="font-pixel text-xs sm:text-sm text-sage-text">
            {t('result.readyBadge')}
          </span>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="cursor-pointer font-pixel text-xs"
          >
            <Link to="/quest">
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {t('result.retake')}
            </Link>
          </Button>
        </header>

        {/* Hero identity row */}
        <section className="border-4 border-ink bg-surface p-5 sm:p-6 flex flex-col-reverse sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-3">
            <span className="font-mono text-sm text-muted-foreground">
              {t('result.eyebrow')}
            </span>
            <h1 className="font-pixel text-3xl sm:text-4xl text-gold leading-tight">
              {t(career.titleKey)}
            </h1>
            <span className="inline-block border-2 border-ink bg-badge-dark px-3 py-1 font-pixel text-[10px] text-ink">
              {t('result.formBadge', {
                number: paddedFormNumber,
                total: result.totalForms,
              })}
            </span>
          </div>

          <div className="shrink-0 border-4 border-ink bg-sprite-bg p-3">
            <img
              src={career.sprite}
              alt={t(career.spriteAltKey)}
              className="size-28 sm:size-32 object-contain [image-rendering:pixelated]"
            />
          </div>
        </section>

        {/* Stats Radar + Why This Career */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border-4 border-ink bg-surface p-5 flex flex-col gap-3">
            <h2 className="font-pixel text-xs text-sage-text text-center">
              {t('result.statsTitle')}
            </h2>
            <RadarChart stats={result.stats} />
          </div>

          <div className="border-4 border-ink bg-sage-surface p-5 flex flex-col gap-4 justify-center">
            <h2 className="font-pixel text-xs text-ink">
              {t('result.whyTitle')}
            </h2>
            <div className="space-y-3">
              {result.reasoningKeys.map((key) => (
                <p
                  key={key}
                  className="font-mono text-sm leading-relaxed text-ink"
                >
                  {t(key as never)}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Metrics strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border-4 border-ink bg-surface p-4 text-center space-y-2">
            <p className="font-mono text-[11px] text-sage-text uppercase">
              {t('result.roleLabel')}
            </p>
            <p className="font-mono text-sm sm:text-base font-bold text-ink">
              {t(career.roleKey)}
            </p>
          </div>

          <div className="border-4 border-ink bg-surface p-4 text-center space-y-2">
            <p className="font-mono text-[11px] text-sage-text uppercase">
              {t('result.matchLabel')}
            </p>
            <p className="font-pixel text-2xl text-gold tabular-nums">
              {result.confidence}%
            </p>
          </div>

          <div className="border-4 border-ink bg-surface p-4 text-center space-y-2">
            <p className="font-mono text-[11px] text-sage-text uppercase">
              {t('result.focusLabel')}
            </p>
            <p className="font-mono text-sm sm:text-base font-bold text-ink">
              {t(career.focusKey)}
            </p>
          </div>
        </section>

        {/* Runner-up forms */}
        {result.runnerUps.length > 0 && (
          <section className="border-4 border-ink bg-surface p-5 space-y-4">
            <h2 className="font-pixel text-xs text-sage-text text-center">
              {t('result.runnerUpsTitle')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {result.runnerUps.map((runnerUp) => {
                const runnerMeta = CAREER_REGISTRY[runnerUp.careerId];
                return (
                  <Link
                    key={runnerUp.careerId}
                    to={`/result?form=${runnerUp.careerId}`}
                    className="border-2 border-ink bg-surface-alt p-3 flex items-center gap-4 hover:border-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <div className="shrink-0 border-2 border-ink bg-sprite-bg p-1.5">
                      <img
                        src={runnerMeta.sprite}
                        alt={t(runnerMeta.spriteAltKey)}
                        className="size-12 object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-pixel text-xs text-ink truncate">
                        {t(runnerMeta.titleKey)}
                      </p>
                      <p className="font-mono text-xs text-sage-text mt-1 tabular-nums">
                        {t('result.matchSuffix', {
                          value: runnerUp.confidence,
                        })}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Preview switcher while expert-system rules are not yet authored */}
        <footer className="border-2 border-ink/40 bg-badge-dark p-4 space-y-3">
          <p className="font-mono text-xs text-muted-foreground text-center">
            {t('result.previewBanner')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-pixel text-[10px] text-sage-text mr-1">
              {t('result.switchPreviewLabel')}:
            </span>
            {CAREER_FORM_IDS.map((formId) => {
              const active = result.careerId === formId;
              return (
                <Link
                  key={formId}
                  to={`/result?form=${formId}`}
                  className={cn(
                    'border-2 px-2.5 py-1 font-pixel text-[10px] uppercase transition-colors',
                    active
                      ? 'bg-gold text-ink-on-gold border-gold'
                      : 'bg-surface text-ink border-ink hover:border-gold'
                  )}
                >
                  {formId}
                </Link>
              );
            })}
          </div>
        </footer>
      </div>
    </main>
  );
}
