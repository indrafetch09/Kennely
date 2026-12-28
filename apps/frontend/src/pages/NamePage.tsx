import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import kennelyIdleGif from '../../assets/char/kennely-animated.gif';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface NameLocationState {
  playerName?: string;
}

export default function NamePage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as NameLocationState | null) ?? null;
  const [name, setName] = useState(state?.playerName ?? '');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const playerName = name.trim();
    navigate('/home', {
      state: playerName ? { playerName } : undefined,
    });
  };

  const handleSkip = () => {
    navigate('/home');
  };

  return (
    <main className="flex min-h-dvh bg-background text-foreground items-center justify-center px-4 pt-16 pb-8 sm:p-6">
      <div className="w-full max-w-lg border-4 border-ink bg-surface p-5 sm:p-7 flex flex-col items-center text-center gap-5">
        <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-sage-text">
          {t('welcome.eyebrow')}
        </p>

        <div className="border-4 border-ink bg-sprite-bg p-3">
          <img
            src={kennelyIdleGif}
            alt={t('home.spriteAlt')}
            className="size-24 sm:size-28 object-contain [image-rendering:pixelated]"
          />
        </div>

        <h1 className="font-pixel text-base sm:text-xl text-gold leading-snug">
          {t('welcome.title')}
        </h1>

        {/* RPG dialogue panel spoken by Kennely */}
        <div className="w-full border-2 border-ink bg-canvas p-4 text-left space-y-2">
          <span className="inline-block bg-gold text-ink-on-gold px-2 py-0.5 font-pixel text-[9px]">
            {t('welcome.speaker')}
          </span>
          <p className="font-mono text-xs sm:text-sm text-ink leading-relaxed">
            {t('welcome.dialogue')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div className="w-full space-y-2 text-left">
            <Input
              id="session-player-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('welcome.placeholder')}
              maxLength={32}
              autoComplete="off"
              autoFocus
              className="h-12 sm:h-14 w-full rounded-none border-4 border-ink bg-canvas px-4 text-center font-mono text-sm sm:text-base text-ink placeholder:text-muted-foreground focus-visible:border-gold"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-14 sm:h-16 cursor-pointer bg-gold text-ink-on-gold font-pixel text-xs sm:text-sm hover:bg-gold/90 px-4"
          >
            <span className="whitespace-normal text-center leading-snug">
              {t('welcome.cta')}
            </span>
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Button>

          <button
            type="button"
            onClick={handleSkip}
            className="font-mono text-xs text-muted-foreground underline underline-offset-4 hover:text-ink cursor-pointer py-1"
          >
            {t('welcome.skip')}
          </button>
        </form>
      </div>
    </main>
  );
}
