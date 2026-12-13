import { Sparkle } from 'lucide-react'

export default function Logo() {
  return (
    <span className="flex items-center gap-2 font-heading text-lg font-bold whitespace-nowrap">
      <span className="grid size-9 place-items-center rounded-xl bg-lime">
        <Sparkle aria-hidden="true" className="size-5 fill-ink" />
      </span>
      AI Use-Case Tracker
    </span>
  )
}
