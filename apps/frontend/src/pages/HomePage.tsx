import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import kennelyIdleGif from '../../assets/char/kennely-animated.gif';
import { Button } from '@/components/ui/button';
import { CardTitle } from '@/components/ui/card';

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-screen bg-background text-foreground items-center justify-center p-6">
      <div className="flex flex-col items-center justify-center text-center gap-8">
        <div className="border-4 border-ink p-4">
          <img
            src={kennelyIdleGif}
            alt={t('home.spriteAlt')}
            className="size-58 object-contain [image-rendering:pixelated]"
          />
          <span className="font-bold">{t('home.spriteCaption')}</span>
        </div>
        <CardTitle className="font-pixel font-extrabold text-4xl mx-auto px-20 pt-5">
          {t('home.title')}
        </CardTitle>
        <div className="flex flex-col items-center gap-8 w-full max-w-2xl">
          <span className="text-lg pt-2 pb-3">{t('home.description')}</span>
          <Button
            asChild
            className="w-full h-20 cursor-pointer flex"
            variant="default"
          >
            <Link to="/quest">
              <span className="text-2xl font-pixel">{t('home.cta')}</span>
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
