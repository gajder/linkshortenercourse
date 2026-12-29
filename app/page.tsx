import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import {
  ArrowRight,
  BarChart3,
  Check,
  Link2,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

const features = [
  {
    icon: Link2,
    title: "Shorter, clearer links",
    description:
      "Turn long, hard-to-share URLs into concise links that are easier to pass along.",
  },
  {
    icon: MousePointerClick,
    title: "Easy to keep track of",
    description:
      "Keep the links you create together, so they're easy to find when it's time to share.",
  },
  {
    icon: ShieldCheck,
    title: "Ready wherever you share",
    description:
      "Short links are easier to add to posts, messages, and the places you connect.",
  },
];

const steps = [
  {
    number: "01",
    title: "Add your link",
    description: "Paste in the long URL you want to share.",
  },
  {
    number: "02",
    title: "Create your short link",
    description: "Turn your long URL into a link that's easier to share.",
  },
  {
    number: "03",
    title: "Share it anywhere",
    description: "Copy your link and share it with the world.",
  },
];

function AuthButtons() {
  return (
    <Suspense fallback={<div aria-hidden="true" className="h-9 w-28" />}>
      <Show when="signed-out">
        <div className="flex items-center gap-2">
          <SignInButton mode="modal">
            <Button variant="ghost">Log in</Button>
          </SignInButton>
          <SignUpButton mode="modal">
            <Button>
              Get started
              <ArrowRight data-icon="inline-end" />
            </Button>
          </SignUpButton>
        </div>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </Suspense>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <header className="border-b border-border/70">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8"
        >
          <Link aria-label="linkshort home" className="flex items-center gap-2.5" href="/">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Link2 aria-hidden="true" className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">linkshort</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a className="transition-colors hover:text-foreground" href="#features">
              Features
            </a>
            <a className="transition-colors hover:text-foreground" href="#how-it-works">
              How it works
            </a>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <AuthButtons />
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-2 lg:gap-20 lg:pb-32 lg:pt-28">
          <div className="flex flex-col items-start">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground shadow-sm">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
              Your links, ready for the spotlight
            </div>
            <h1 className="max-w-xl text-5xl font-semibold leading-[1.06] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Make every
              <br />
              link <span className="underline decoration-primary decoration-8 underline-offset-8">count.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-muted-foreground">
              Long URLs are a thing of the past. Create clean, memorable links and
              share what matters without the clutter.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <SignUpButton mode="modal">
                <Button size="lg">
                  Start shortening
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </SignUpButton>
              <a
                className="px-2 py-2 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                href="#how-it-works"
              >
                See how it works
              </a>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
              <Check aria-hidden="true" className="size-4 text-foreground" />
              A simpler way to share what matters.
            </div>
          </div>

          <div aria-label="Preview of a shortened link" className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-8 rounded-[3rem] bg-secondary/70 blur-2xl" />
            <div className="relative rounded-3xl border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-8">
              <div className="flex items-center justify-between border-b border-border pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary">
                    <Link2 aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Your links</p>
                    <p className="text-xs text-muted-foreground">A little link management</p>
                  </div>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  Link preview
                </span>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">A little inspiration for today</p>
                    <p className="mt-2 truncate text-sm text-muted-foreground">
                      example.com/stories/a-little-inspiration
                    </p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <MousePointerClick aria-hidden="true" className="size-4" />
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="text-sm font-semibold">linkshort.example/hello</span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-2 rounded-full bg-primary" />
                    Ready to share
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-secondary/60 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Zap aria-hidden="true" className="size-4" />
                    Short & sweet
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    Cleaner links for every channel.
                  </p>
                </div>
                <div className="rounded-2xl bg-secondary/60 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <BarChart3 aria-hidden="true" className="size-4" />
                    All in one place
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    Your links, neatly together.
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 -top-5 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-lg sm:block">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles aria-hidden="true" className="size-4" />
                Looking good
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-border/70 bg-card/60" id="features">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Less link. More you.
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                The little details make a big difference.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Everything you need to make links easier to share and simpler to
                manage.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <article
                  className="rounded-2xl border border-border bg-background p-6 sm:p-7"
                  key={title}
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24" id="how-it-works">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Three steps. One less-long link.
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                From too long to just right.
              </h2>
            </div>
            <SignUpButton mode="modal">
              <Button variant="outline">
                Make your first link
                <ArrowRight data-icon="inline-end" />
              </Button>
            </SignUpButton>
          </div>
          <div className="mt-12 grid gap-8 border-t border-border pt-8 md:grid-cols-3 md:gap-10">
            {steps.map(({ number, title, description }) => (
              <article key={number}>
                <p className="text-sm font-medium text-muted-foreground">{number}</p>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-medium opacity-75">Your next great share starts here</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Give your links a little more love.
              </h2>
            </div>
            <SignUpButton mode="modal">
              <Button className="shrink-0" variant="secondary">
                Get started
                <ArrowRight data-icon="inline-end" />
              </Button>
            </SignUpButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link aria-label="linkshort home" className="flex items-center gap-2 font-semibold text-foreground" href="/">
            <Link2 aria-hidden="true" className="size-4" />
            linkshort
          </Link>
          <p>Shorter links. Simpler sharing.</p>
          <p>© linkshort</p>
        </div>
      </footer>
    </div>
  );
}
