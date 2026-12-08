import Image from 'next/image'

export type PhotoTileItem = { photo: string; title: string; line: string }

export function PhotoTiles({ items }: { items: readonly PhotoTileItem[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3 md:gap-5">
      {items.map((item) => (
        <li
          key={item.title}
          className="grid grid-cols-[44%_1fr] overflow-hidden rounded-[22px] border border-mk-hair bg-white shadow-card sm:grid-cols-1"
        >
          <span className="relative block aspect-square bg-mk-stage">
            <Image
              src={`/images/lp/${item.photo}.webp`}
              alt=""
              fill
              sizes="(min-width: 1152px) 370px, (min-width: 640px) 33vw, 44vw"
              className="object-cover"
            />
          </span>
          <span className="flex flex-col justify-center px-4 py-3 sm:p-5 md:p-6">
            <span className="block text-[17px] font-semibold tracking-[-0.01em] text-mk-ink sm:text-lg">{item.title}</span>
            <span className="mt-1 block text-[14px] leading-snug text-mk-muted sm:text-[15px] sm:leading-relaxed">{item.line}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
