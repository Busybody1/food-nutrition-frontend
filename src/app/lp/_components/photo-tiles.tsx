import Image from 'next/image'

export type PhotoTileItem = { photo: string; title: string; line: string }

export function PhotoTiles({ items }: { items: readonly PhotoTileItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-3 md:gap-5">
      {items.map((item) => (
        <li key={item.title} className="marketing-preview-card !flex-row sm:!flex-col">
          <span className="flex w-32 shrink-0 items-center justify-center border-r border-mk-hair bg-mk-stage p-4 sm:h-44 sm:w-auto sm:border-b sm:border-r-0 sm:p-6 md:h-52">
            <Image
              src={`/images/lp/${item.photo}.webp`}
              alt=""
              width={220}
              height={220}
              sizes="160px"
              className="h-24 w-auto max-w-full object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.14)] sm:h-full"
            />
          </span>
          <span className="flex flex-col justify-center p-5">
            <span className="block text-lg font-semibold tracking-[-0.01em] text-mk-ink">{item.title}</span>
            <span className="mt-1 block text-[15px] leading-relaxed text-mk-muted">{item.line}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
