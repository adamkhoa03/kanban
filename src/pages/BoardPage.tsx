import { useParams } from 'react-router';

export function Component() {
  const { boardId } = useParams<'boardId'>();

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Board {boardId}</h1>
    </main>
  );
}
