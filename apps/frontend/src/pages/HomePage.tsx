import { Link } from 'react-router';
import kennelyIdleGif from '../../assets/char/kennely-animated.gif';
import { Button } from '@/components/ui/button';
import { CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <main className="flex min-h-screen bg-background text-foreground items-center justify-center p-6">
      <div className="flex flex-col items-center justify-center text-center gap-8">
        <div className="border-4 border-ink p-4">
          <img
            src={kennelyIdleGif}
            alt="Kennely the Forest Mage Owl idle animation"
            className="size-58 object-contain [image-rendering:pixelated]"
          />
          <span className="font-bold">This is Kennely</span>
        </div>
        <CardTitle className="font-pixel font-extrabold text-6xl px-10 pt-5">
          What Career Fits Kennely?
        </CardTitle>
        <div className="flex flex-col items-center gap-8 w-full max-w-2xl">
          <span className="text-xl pt-2 pb-3">
            At his years to be prodigy forest sage, Ken is bored for guarding a
            forest. Pick his lifelong career.
          </span>
          <Button
            asChild
            className="w-full h-20 cursor-pointer"
            variant="default"
          >
            <Link to="/quest">
              <span className="text-3xl font-pixel">Start the Quest</span>
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
