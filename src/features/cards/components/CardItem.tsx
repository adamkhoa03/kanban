import type { Card } from '../types';

type CardItemProps = {
  card: Card;
};

export function CardItem({ card }: CardItemProps) {
  return (
    <article className="rounded-md border bg-gray-3 px-2.5 py-2 text-base transition-colors duration-120 ease-out hover:bg-gray-4 hover:shadow-sm">
      <p className="line-clamp-3">{card.title}</p>
    </article>
  );
}
