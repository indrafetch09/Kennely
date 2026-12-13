import { useEffect, useState } from 'react';
import type { UserDTO } from '@career-expert-system/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type BackendStatus = 'checking' | 'online' | 'offline';

export default function App() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [status, setStatus] = useState<BackendStatus>('checking');

  const loadData = () => {
    setStatus('checking');
    fetch('/health')
      .then((res) => res.json())
      .then(() => setStatus('online'))
      .catch(() => setStatus('offline'));

    fetch('/api/users')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) setUsers(resData.data);
      })
      .catch(console.error);
  };

  useEffect(loadData, []);

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-2xl">career-expert-system</CardTitle>
            <Badge variant={status === 'offline' ? 'destructive' : 'secondary'}>
              {status}
            </Badge>
          </div>
          <CardDescription>Backend status and user list</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2">
            {users.map((u) => (
              <li key={u.id} className="rounded-md border px-4 py-3 text-sm">
                <span className="font-medium">{u.name}</span>{' '}
                <span className="text-muted-foreground">{u.email}</span>
              </li>
            ))}
          </ul>
          <Button variant="outline" onClick={loadData}>
            Refresh
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
