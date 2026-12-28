import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router';
import {
  createPreviewResult,
  evaluateCareerQuest,
  type QuestEvaluationResult,
  type UserFactValues,
} from '@kennely-quest/shared';
// Replace with your dedicated Ken loading animation GIF when ready
import kennelyInferenceGif from '../../assets/char/kennely-animated.gif';

interface InferenceLocationState {
  facts?: UserFactValues;
  result?: QuestEvaluationResult;
  playerName?: string;
}

interface LogStage {
  id: 'facts' | 'level1' | 'level2' | 'level3';
  startAt: number;
  completeAt: number;
}

const LOG_STAGES: readonly LogStage[] = [
  { id: 'facts', startAt: 0, completeAt: 25 },
  { id: 'level1', startAt: 25, completeAt: 55 },
  { id: 'level2', startAt: 55, completeAt: 80 },
  { id: 'level3', startAt: 80, completeAt: 100 },
];

const ANIMATION_DURATION_MS = 2600;
const REDUCED_DURATION_MS = 250;
const COMPLETE_HOLD_MS = 280;

function getStagedProgress(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped < 0.22) {
    return Math.round((clamped / 0.22) * 25);
  }
  if (clamped < 0.28) {
    return 25;
  }
  if (clamped < 0.52) {
    return Math.round(25 + ((clamped - 0.28) / 0.24) * 30);
  }
  if (clamped < 0.58) {
    return 55;
  }
  if (clamped < 0.8) {
    return Math.round(55 + ((clamped - 0.58) / 0.22) * 28);
  }
  if (clamped < 0.88) {
    return Math.round(83 + ((clamped - 0.8) / 0.08) * 5);
  }
  return Math.round(88 + ((clamped - 0.88) / 0.12) * 12);
}

export default function InferencePage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const state = (location.state as InferenceLocationState | null) ?? null;
  const playerName = state?.playerName?.trim() || undefined;
  const isPreviewMode = searchParams.get('preview') === '1';
  const hasInput = Boolean(state?.facts || state?.result || isPreviewMode);

  const [progress, setProgress] = useState(0);

  // Compute synchronously for real telemetry in logs; still awaits Promise.all for async backend drop-in
  const evaluatedResult = useMemo<QuestEvaluationResult | null>(() => {
    if (!hasInput) return null;
    if (state?.result) return state.result;
    if (state?.facts) return evaluateCareerQuest(state.facts);
    return createPreviewResult('R-06');
  }, [hasInput, state]);

  useEffect(() => {
    if (!hasInput || !evaluatedResult) return;

    let cancelled = false;
    let rafId: number | null = null;
    let holdTimer: number | null = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion
      ? REDUCED_DURATION_MS
      : ANIMATION_DURATION_MS;

    const evaluateAsync: Promise<QuestEvaluationResult> =
      Promise.resolve(evaluatedResult);

    const animationDone = new Promise<void>((resolve) => {
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const ratio = Math.min(elapsed / duration, 1);
        setProgress(getStagedProgress(ratio));

        if (ratio < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setProgress(100);
          resolve();
        }
      };

      rafId = window.requestAnimationFrame(tick);
    });

    Promise.all([animationDone, evaluateAsync]).then(([, result]) => {
      if (cancelled) return;
      holdTimer = window.setTimeout(() => {
        if (cancelled) return;
        navigate('/result', {
          state: { result, playerName, isPreview: isPreviewMode },
          replace: true,
        });
      }, COMPLETE_HOLD_MS);
    });

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
    };
  }, [evaluatedResult, hasInput, isPreviewMode, navigate, playerName]);

  if (!hasInput || !evaluatedResult) {
    return <Navigate to="/quest" replace />;
  }

  const { trace } = evaluatedResult;

  return (
    <main className="min-h-dvh bg-background text-foreground flex flex-col items-center justify-center px-4 pt-16 pb-10 sm:px-6">
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage-text text-center">
          {t('inference.eyebrow')}
        </p>

        <section className="w-full border-4 border-ink bg-surface">
          <div className="bg-sprite-bg p-6 flex items-center justify-center min-h-[210px] sm:min-h-[240px]">
            <img
              src={kennelyInferenceGif}
              alt={t('inference.spriteAlt')}
              className="size-40 sm:size-48 object-contain [image-rendering:pixelated]"
            />
          </div>
          <div className="border-t-4 border-ink bg-badge-dark px-4 py-2.5 flex items-center justify-between gap-4">
            <span className="font-pixel text-[11px] sm:text-xs text-gold">
              {t('inference.engineLabel')}
            </span>
            <span className="font-pixel text-[11px] sm:text-xs text-ink tabular-nums">
              {progress}%
            </span>
          </div>
        </section>

        <h1 className="font-pixel text-base sm:text-xl text-ink text-center leading-relaxed">
          {playerName
            ? t('inference.headlineNamed', { name: playerName.toUpperCase() })
            : t('inference.headline')}
        </h1>

        <section
          aria-live="polite"
          className="w-full border-4 border-ink bg-surface p-4 sm:p-5 space-y-2.5 min-h-[132px]"
        >
          {LOG_STAGES.map((stage) => {
            if (progress < stage.startAt) return null;
            const isDone = progress >= stage.completeAt;

            const message =
              stage.id === 'facts'
                ? t('inference.logs.facts', {
                    active: trace.activeBaseFactCount,
                    total: trace.totalBaseFacts,
                  })
                : stage.id === 'level1'
                  ? t('inference.logs.level1', {
                      count: trace.l1Fired.length,
                    })
                  : stage.id === 'level2'
                    ? t('inference.logs.level2', {
                        count: trace.l2Fired.length,
                      })
                    : t('inference.logs.level3', {
                        count: trace.l3Fired.length,
                      });

            return (
              <p
                key={stage.id}
                className="font-mono text-xs sm:text-sm leading-snug flex items-start gap-2.5"
              >
                <span
                  className={
                    isDone
                      ? 'shrink-0 font-bold text-sage-text'
                      : 'shrink-0 font-bold text-alert animate-pulse motion-reduce:animate-none'
                  }
                >
                  {isDone ? '[OK]' : '[..]'}
                </span>
                <span className="text-ink">{message}</span>
              </p>
            );
          })}
        </section>

        <div
          role="progressbar"
          aria-label={t('inference.progressLabel')}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full border-4 border-ink bg-surface p-1"
        >
          <div className="h-5 w-full bg-surface overflow-hidden">
            <div
              className="h-full bg-gold transition-[width] duration-100 ease-linear"
              style={{
                width: `${progress}%`,
                borderRight:
                  progress > 0 && progress < 100
                    ? '2px solid var(--color-ink)'
                    : 'none',
              }}
            />
          </div>
        </div>

        <p className="font-mono text-xs text-sage-text text-center max-w-xs leading-relaxed">
          {t('inference.footerNote')}
        </p>
      </div>
    </main>
  );
}
