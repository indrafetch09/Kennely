import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import kennelyIdleGif from '../../assets/char/kennely-animated.gif';
import { Button } from '@/components/ui/button';
import { CardTitle } from '@/components/ui/card';

interface HomeLocationState {
  playerName?: string;
}

export default function HomePage() {
  const { t } = useTranslation();
  const location = useLocation();
  const state = (location.state as HomeLocationState | null) ?? null;
  const playerName = state?.playerName?.trim() || undefined;

  return (
    <main className="flex min-h-dvh bg-background text-foreground items-center justify-center px-4 pt-16 pb-8 sm:p-6">
      <div className="flex w-full max-w-2xl flex-col items-center justify-center text-center gap-5 sm:gap-8">
        {playerName && (
          <div className="flex items-center gap-3">
            <span className="font-pixel text-[10px] sm:text-xs text-sage-text">
              {t('home.greeting', { name: playerName.toUpperCase() })}
            </span>
            <Link
              to="/"
              state={{ playerName }}
              className="font-mono text-xs text-muted-foreground underline underline-offset-4 hover:text-ink"
            >
              {t('home.changeName')}
            </Link>
          </div>
        )}

        <div className="border-4 border-ink p-3 sm:p-4 flex flex-col items-center gap-2">
          <img
            src={kennelyIdleGif}
            alt={t('home.spriteAlt')}
            className="size-36 sm:size-48 md:size-56 object-contain [image-rendering:pixelated]"
          />
          <span className="font-bold text-sm sm:text-base">
            {t('home.spriteCaption')}
          </span>
        </div>

        <CardTitle className="font-pixel font-extrabold text-xl sm:text-3xl md:text-4xl leading-snug px-2 sm:px-6 pt-1 sm:pt-4">
          {t('home.title')}
        </CardTitle>

        <div className="flex flex-col items-center gap-5 sm:gap-8 w-full">
          <p className="text-sm sm:text-base md:text-lg leading-relaxed px-1">
            {t('home.description')}
          </p>
          <Button
            asChild
            className="w-full h-14 sm:h-18 md:h-20 cursor-pointer flex px-4"
            variant="default"
          >
            <Link to="/quest" state={playerName ? { playerName } : undefined}>
              <span className="text-sm sm:text-xl md:text-2xl font-pixel whitespace-normal text-center leading-snug">
                {t('home.cta')}
              </span>
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
