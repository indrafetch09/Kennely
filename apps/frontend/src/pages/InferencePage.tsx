import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router';
import {
  CAREER_FORM_IDS,
  createPreviewResult,
  evaluateQuest,
  type OptionId,
  type QuestEvaluationResult,
} from '@kennely-quest/shared';
// Replace with your dedicated Ken loading animation GIF when ready
import kennelyInferenceGif from '../../assets/char/kennely-animated.gif';

interface InferenceLocationState {
  answers?: Record<string, OptionId>;
  result?: QuestEvaluationResult;
}

interface LogStage {
  id: 'horizon' | 'scoring' | 'matching' | 'rendering';
  startAt: number;
  completeAt: number;
}

const LOG_STAGES: readonly LogStage[] = [
  { id: 'horizon', startAt: 0, completeAt: 25 },
  { id: 'scoring', startAt: 25, completeAt: 55 },
  { id: 'matching', startAt: 55, completeAt: 80 },
  { id: 'rendering', startAt: 80, completeAt: 100 },
];

const ANIMATION_DURATION_MS = 2600;
const REDUCED_DURATION_MS = 250;
const COMPLETE_HOLD_MS = 280;

/**
 * Staged progress curve (0..1 -> 0..100) with brief hesitations at rule-check
 * checkpoints so processing feels like real inference work.
 */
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
  const isPreviewMode = searchParams.get('preview') === '1';
  const hasInput = Boolean(state?.answers || state?.result || isPreviewMode);

  const [progress, setProgress] = useState(0);

  const answeredCount = state?.answers ? Object.keys(state.answers).length : 12;

  useEffect(() => {
    if (!hasInput) return;

    let cancelled = false;
    let rafId: number | null = null;
    let holdTimer: number | null = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion
      ? REDUCED_DURATION_MS
      : ANIMATION_DURATION_MS;

    // Async-ready wrapper: swap with `fetch('/api/quest/evaluate', ...)` later
    const evaluateAsync: Promise<QuestEvaluationResult> = Promise.resolve(
      state?.result ??
        (state?.answers
          ? evaluateQuest(state.answers)
          : createPreviewResult('dev'))
    );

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
          state: { result, isPreview: isPreviewMode },
          replace: true,
        });
      }, COMPLETE_HOLD_MS);
    });

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
    };
  }, [hasInput, isPreviewMode, navigate, state]);

  if (!hasInput) {
    return <Navigate to="/quest" replace />;
  }

  return (
    <main className="min-h-dvh bg-background text-foreground flex flex-col items-center justify-center px-4 pt-16 pb-10 sm:px-6">
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        {/* Top eyebrow */}
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-sage-text text-center">
          {t('inference.eyebrow')}
        </p>

        {/* Ken animation card + Inference Engine status bar */}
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

        {/* Headline */}
        <h1 className="font-pixel text-base sm:text-xl text-ink text-center leading-relaxed">
          {t('inference.headline')}
        </h1>

        {/* Sequential inference log console */}
        <section
          aria-live="polite"
          className="w-full border-4 border-ink bg-surface p-4 sm:p-5 space-y-2.5 min-h-[132px]"
        >
          {LOG_STAGES.map((stage) => {
            if (progress < stage.startAt) return null;
            const isDone = progress >= stage.completeAt;

            const message =
              stage.id === 'scoring'
                ? t('inference.logs.scoring', { answered: answeredCount })
                : stage.id === 'matching'
                  ? t('inference.logs.matching', {
                      forms: CAREER_FORM_IDS.length,
                    })
                  : t(`inference.logs.${stage.id}`);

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

        {/* Animated progress bar */}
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

        {/* Footer note */}
        <p className="font-mono text-xs text-sage-text text-center max-w-xs leading-relaxed">
          {t('inference.footerNote')}
        </p>
      </div>
    </main>
  );
}
