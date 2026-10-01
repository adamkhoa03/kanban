import type { Meta, StoryObj } from '@storybook/react-vite';

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const SCALES = [
  'gray',
  'accent',
  'red',
  'amber',
  'grass',
  'blue',
  'tomato',
  'orange',
  'teal',
  'violet',
  'pink',
];

const TYPE_SCALE = [
  { className: 'text-2xs', label: 'text-2xs 9/12 (avatar only)' },
  { className: 'text-xs', label: 'text-xs 11/16' },
  { className: 'text-sm', label: 'text-sm 12/16' },
  { className: 'text-base', label: 'text-base 13/20' },
  { className: 'text-md', label: 'text-md 14/20' },
  { className: 'text-lg', label: 'text-lg 16/24' },
  { className: 'text-xl', label: 'text-xl 20/28' },
];

function Tokens() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Color scales</h2>
        <div className="grid grid-cols-[64px_repeat(12,40px)] gap-1 text-xs text-text-muted">
          <span />
          {STEPS.map((step) => (
            <span key={step} className="text-center tabular-nums">
              {step}
            </span>
          ))}
          {SCALES.map((scale) => (
            <div key={scale} className="contents">
              <span className="self-center">{scale}</span>
              {STEPS.map((step) => (
                <span
                  key={step}
                  className="h-8 rounded-sm"
                  style={{ backgroundColor: `var(--${scale}-${step})` }}
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Semantic</h2>
        <div className="flex gap-3">
          <div className="flex h-16 w-32 items-end rounded-md border bg-bg p-2 text-sm">
            bg
          </div>
          <div className="flex h-16 w-32 items-end rounded-md border bg-surface p-2 text-sm">
            surface
          </div>
          <div className="flex h-16 w-32 flex-col justify-end rounded-md border p-2 text-sm">
            <span className="text-text">text</span>
            <span className="text-text-muted">text-muted</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Type scale</h2>
        {TYPE_SCALE.map(({ className, label }) => (
          <p key={className} className={className}>
            {label} · Move card to Doing
          </p>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Radius and shadow</h2>
        <div className="flex gap-3">
          <div className="size-16 rounded-sm border bg-gray-3" />
          <div className="size-16 rounded-md border bg-gray-3 shadow-sm" />
          <div className="size-16 rounded-lg border bg-gray-3 shadow-lg" />
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Tokens',
  component: Tokens,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Tokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
