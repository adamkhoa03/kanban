import { useParams } from 'react-router';

export function Component() {
  const { token } = useParams<'token'>();

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Invite {token}</h1>
    </main>
  );
}
