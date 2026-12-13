export default function PageTitle({ sticker, children }) {
  return (
    <header className="mb-8">
      <span className="inline-block -rotate-3 rounded-full bg-yellow px-3 py-1 text-sm">{sticker}</span>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{children}</h1>
    </header>
  )
}
