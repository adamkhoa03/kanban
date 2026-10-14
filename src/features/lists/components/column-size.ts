// 272, then 256 under 1024, then the screen minus 40 on phones, where the
// board scroll snaps to each column (DESIGN 9)
export const columnSize =
  'w-68 shrink-0 max-lg:w-64 max-md:w-[calc(100vw-40px)] max-md:snap-start';
