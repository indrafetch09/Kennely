import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Check, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  CareerGoalIdSchema,
  STAT_AXES,
  createPreviewResult,
  type QuestEvaluationResult,
  type StatAxis,
} from '@kennely-quest/shared';
import { RadarChart } from '@/components/RadarChart';
import { Button } from '@/components/ui/button';
import { CAREER_SPRITES } from '@/data/careers';
import { exportResultToPng } from '@/lib/exportResultPng';

interface ResultLocationState {
  result?: QuestEvaluationResult;
  playerName?: string;
  isPreview?: boolean;
}

type ExportStatus = 'idle' | 'exporting' | 'saved';

export default function ResultPage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [exportStatus, setExportStatus] = useState<ExportStatus>('idle');
  const savedTimerRef = useRef<number | null>(null);
  const isIndonesian = i18n.language === 'id';

  const state = (location.state as ResultLocationState | null) ?? null;
  const playerName = state?.playerName?.trim() || undefined;
  const queryFormRaw = searchParams.get('form');
  const parsedQueryForm = queryFormRaw
    ? CareerGoalIdSchema.safeParse(queryFormRaw)
    : null;

  const isPreviewQuery = Boolean(parsedQueryForm?.success);
  const result: QuestEvaluationResult | null = parsedQueryForm?.success
    ? createPreviewResult(parsedQueryForm.data)
    : (state?.result ?? null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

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

  const spriteSrc = CAREER_SPRITES[result.spriteId];
  const paddedFormNumber = String(result.formNumber).padStart(2, '0');
  const primaryTitle = isIndonesian ? result.careerTitle : result.careerEn;
  const secondaryTitle = isIndonesian ? result.careerEn : result.careerTitle;
  const localizedDomain = t(`kb.domains.${result.careerId}` as never);
  const heroEyebrow = playerName
    ? t('result.eyebrowNamed', { name: playerName })
    : t('result.eyebrow');

  const handleExportPng = async () => {
    if (exportStatus === 'exporting') return;
    setExportStatus('exporting');
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
      savedTimerRef.current = null;
    }

    try {
      const axisNames = STAT_AXES.reduce(
        (acc, axis) => {
          acc[axis] = t(`axes.${axis}`);
          return acc;
        },
        {} as Record<StatAxis, string>
      );

      await exportResultToPng({
        result,
        playerName,
        isIndonesian,
        labels: {
          eyebrow: heroEyebrow,
          formBadge: t('result.formBadge', {
            number: paddedFormNumber,
            total: result.totalForms,
          }),
          statsTitle: t('result.statsTitle'),
          whyTitle: t('result.whyTitle'),
          domainLabel: t('result.domainLabel'),
          domainValue: localizedDomain,
          matchLabel: t('result.matchLabel'),
          archetypeLabel: t('result.archetypeLabel'),
          runnerUpsTitle: t('result.runnerUpsTitle'),
          footerCta: t('result.exportFooterCta'),
          axisNames,
          reasons: result.trace.winnerChain.map((item) => ({
            tag: t('result.levelTag', {
              level: item.level,
              code: item.code,
              cf: Math.round(item.cf * 100),
            }),
            text: t(`kb.rules.${item.code}` as never),
          })),
          fallbackReason: t('result.noChainFallback'),
          matchSuffix: (value) => t('result.matchSuffix', { value }),
        },
      });

      setExportStatus('saved');
      savedTimerRef.current = window.setTimeout(() => {
        setExportStatus('idle');
        savedTimerRef.current = null;
      }, 2200);
    } catch (error) {
      console.error('Failed to export result PNG:', error);
      setExportStatus('idle');
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center px-4 pt-16 pb-12 sm:px-6">
      <div className="w-full max-w-3xl flex flex-col gap-5">
        {/* Header bar */}
        <header className="flex items-center justify-between gap-4 border-b-2 border-ink/30 pb-3">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-xs sm:text-sm text-sage-text">
              {isPreviewQuery
                ? t('result.previewBadge')
                : t('result.readyBadge')}
            </span>
            {isPreviewQuery && state?.result && (
              <Link
                to="/result"
                state={state}
                className="border-2 border-gold px-2 py-0.5 font-pixel text-[9px] text-gold hover:bg-gold hover:text-ink-on-gold transition-colors"
              >
                {t('result.backToMyResult')}
              </Link>
            )}
          </div>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="cursor-pointer font-pixel text-xs"
          >
            <Link to="/quest" state={playerName ? { playerName } : undefined}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {t('result.retake')}
            </Link>
          </Button>
        </header>

        {/* Hero identity row */}
        <section className="border-4 border-ink bg-surface p-5 sm:p-6 flex flex-col-reverse sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-sage-text">
              {heroEyebrow} · {result.characterArchetype}
            </span>
            <h1 className="font-pixel text-xl sm:text-2xl text-gold leading-snug">
              {primaryTitle}
            </h1>
            <p className="font-mono text-sm text-muted-foreground">
              {secondaryTitle}
            </p>
            <span className="inline-block border-2 border-ink bg-badge-dark px-3 py-1 font-pixel text-[10px] text-ink mt-1">
              {t('result.formBadge', {
                number: paddedFormNumber,
                total: result.totalForms,
              })}
            </span>
          </div>

          <div className="shrink-0 border-4 border-ink bg-sprite-bg p-3">
            <img
              src={spriteSrc}
              alt={primaryTitle}
              className="size-28 sm:size-32 object-contain [image-rendering:pixelated]"
            />
          </div>
        </section>

        {/* Stats Radar + Real MYCIN Fired-Rule Reasoning */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border-4 border-ink bg-surface p-5 flex flex-col gap-3">
            <h2 className="font-pixel text-xs text-sage-text text-center">
              {t('result.statsTitle')}
            </h2>
            <RadarChart stats={result.stats} />
          </div>

          <div className="border-4 border-ink bg-sage-surface p-5 flex flex-col gap-3.5 justify-center">
            <h2 className="font-pixel text-xs text-ink">
              {t('result.whyTitle')}
            </h2>
            {result.usedFallback && (
              <p className="border-2 border-ink/40 bg-badge-dark/40 px-3 py-2 font-mono text-xs text-ink leading-relaxed">
                {t('result.fallbackNotice')}
              </p>
            )}
            {result.trace.winnerChain.length > 0 ? (
              <ul className="space-y-2.5">
                {result.trace.winnerChain.map((item) => (
                  <li key={item.id} className="space-y-0.5">
                    <span className="font-pixel text-[9px] text-gold block">
                      {t('result.levelTag', {
                        level: item.level,
                        code: item.code,
                        cf: Math.round(item.cf * 100),
                      })}
                    </span>
                    <p className="font-mono text-xs sm:text-sm leading-snug text-ink">
                      {t(`kb.rules.${item.code}` as never)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-mono text-sm leading-relaxed text-ink">
                {t('result.noChainFallback')}
              </p>
            )}
          </div>
        </section>

        {/* Metrics strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border-4 border-ink bg-surface p-4 text-center space-y-2">
            <p className="font-mono text-[11px] text-sage-text uppercase">
              {t('result.domainLabel')}
            </p>
            <p className="font-mono text-sm sm:text-base font-bold text-ink">
              {localizedDomain}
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
              {t('result.archetypeLabel')}
            </p>
            <p className="font-mono text-xs sm:text-sm font-bold text-ink">
              {result.characterArchetype}
            </p>
          </div>
        </section>

        {/* Runner-up careers */}
        {result.runnerUps.length > 0 && (
          <section className="border-4 border-ink bg-surface p-5 space-y-4">
            <h2 className="font-pixel text-xs text-sage-text text-center">
              {t('result.runnerUpsTitle')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {result.runnerUps.map((runnerUp) => {
                const runnerTitle = isIndonesian
                  ? runnerUp.careerTitle
                  : runnerUp.careerEn;
                return (
                  <Link
                    key={runnerUp.careerId}
                    to={`/result?form=${runnerUp.careerId}`}
                    state={state ?? undefined}
                    className="border-2 border-ink bg-surface-alt p-3 flex items-center gap-4 hover:border-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <div className="shrink-0 border-2 border-ink bg-sprite-bg p-1.5">
                      <img
                        src={CAREER_SPRITES[runnerUp.spriteId]}
                        alt={runnerTitle}
                        className="size-12 object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-ink truncate">
                        {runnerTitle}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground truncate">
                        {runnerUp.characterArchetype}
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

        {/* PNG Export CTA */}
        <Button
          type="button"
          onClick={handleExportPng}
          disabled={exportStatus === 'exporting'}
          className="w-full h-14 cursor-pointer bg-gold text-ink-on-gold font-pixel text-xs sm:text-sm hover:bg-gold/90 disabled:opacity-70"
        >
          {exportStatus === 'exporting' ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : exportStatus === 'saved' ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Download className="size-4" aria-hidden="true" />
          )}
          {exportStatus === 'exporting'
            ? t('result.exportingPng')
            : exportStatus === 'saved'
              ? t('result.savedPng')
              : t('result.savePng')}
        </Button>
      </div>
    </main>
  );
}
