import { ArrowUpRight } from 'lucide-react'

export const REPOSITORY_URL = 'https://github.com/MarijaZGj/AI_Use-Case_Tracker'

export default function Footer() {
  return (
    <footer className="mt-16 overflow-hidden rounded-t-3xl bg-ink px-6 pt-10 pb-6 text-center text-white">
      <a
        href={REPOSITORY_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
      >
        View the project on GitHub
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </a>
      <p aria-hidden="true" className="mt-6 font-heading text-[8vw] leading-none font-bold text-purple">
        AI Use-Case Tracker
      </p>
    </footer>
  )
}
