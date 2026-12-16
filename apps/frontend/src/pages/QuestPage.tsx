import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { CardTitle } from '@/components/ui/card';

export default function QuestPage() {
  return (
    <main className="flex min-h-screen bg-background text-foreground items-center justify-center p-6">
      <div className="flex flex-col items-center justify-center text-center gap-8 max-w-2xl w-full">
        <CardTitle className="font-pixel text-4xl">Kennely Quest</CardTitle>
        <p className="text-xl text-muted-foreground">
          Quest questions will go here.
        </p>
        <Button asChild variant="outline" className="cursor-pointer">
          <Link to="/">Back to Home</Link>
        </Button>
      </div>
    </main>
  );
}
