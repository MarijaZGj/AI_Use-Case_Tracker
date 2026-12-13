import Card from './Card.jsx'
import Footer from './Footer.jsx'
import Logo from './Logo.jsx'

export default function AuthLayout({ title, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-5xl px-4 pt-6">
        <Logo />
      </header>
      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-4 pt-10 md:grid-cols-2">
        <div>
          <p className="text-4xl leading-tight font-bold font-heading sm:text-5xl">
            See how much time{' '}
            <em className="inline-block rounded-full border-2 border-ink px-4 font-accent font-normal">
              AI saves
            </em>{' '}
            your team
          </p>
          <p className="mt-5 max-w-md text-lg text-ink/70">
            Log the ways you use AI at work, and see the hours it saves every week.
          </p>
        </div>
        <Card>
          <h1 className="mb-6 text-2xl font-bold">{title}</h1>
          {children}
        </Card>
      </main>
      <Footer />
    </div>
  )
}
