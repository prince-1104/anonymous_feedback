'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { FoldingLetter } from '@/components/motion/FoldingLetter';
import { Postbox } from '@/components/motion/Postbox';
import { Tilt } from '@/components/motion/Tilt';
import { cn } from '@/lib/utils';
import messages from '@/messages.json';

const steps = [
  {
    title: 'Share your link',
    description: 'You get one address. Put it in a bio, a story or the team chat.',
  },
  {
    title: 'They write, unsigned',
    description: 'No account and no name. All they see is a blank page and a send button.',
  },
  {
    title: 'You read it',
    description: 'Letters wait in your inbox. Keep them, delete them, or close the slot for a while.',
  },
];

const pile = [
  'md:-rotate-3 md:translate-y-4',
  'md:rotate-2 md:-translate-y-3',
  'md:-rotate-1 md:translate-y-8',
];

function Step({ title, description }: (typeof steps)[number]) {
  return (
    <>
      <h3 className="display text-xl">{title}</h3>
      <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>
    </>
  );
}

export default function Home() {
  const { data: session } = useSession();

  return (
    <>
      <section className="relative overflow-hidden lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center">
        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 lg:py-16">
          <h1 className="display max-w-[8.5ch] text-[clamp(2.75rem,6.6vw,5.75rem)]">
            Get the letters nobody would sign
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Share one link. Anyone can write to you, and nobody has to say who they are.
          </p>
          <div className="pointer-events-auto mt-8 flex w-fit flex-wrap gap-3">
            {session ? (
              <Button size="lg" asChild>
                <Link href="/dashboard">Open your inbox</Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/sign-up">Get your link</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/sign-in">Sign in</Link>
                </Button>
              </>
            )}
          </div>
        </div>
        <Postbox
          shift={0.23}
          className="h-[min(110vw,30rem)] w-full lg:absolute lg:inset-0 lg:h-full"
        />
      </section>

      <section className="overflow-hidden py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="display mb-10 text-3xl sm:text-5xl">How a letter reaches you</h2>
          <FoldingLetter
            panels={[
              <Step key="share" {...steps[0]} />,
              <Step key="write" {...steps[1]} />,
              <Step key="read" {...steps[2]} />,
            ]}
          />
        </div>
      </section>

      <section className="overflow-hidden bg-primary py-20 text-primary-foreground sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="display text-3xl sm:text-5xl">The kind of thing that turns up</h2>
          <p className="mt-4">Three examples of what people write.</p>
          <ul className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6 md:pb-10">
            {messages.map((message, index) => (
              <li key={message.title} className={cn(pile[index % pile.length])}>
                <Tilt className="h-full">
                  <figure className="paper flex h-full flex-col md:min-h-56 p-6 text-card-foreground">
                    <blockquote className="font-typed text-lg leading-relaxed">
                      {message.content}
                    </blockquote>
                    <figcaption className="mt-auto pt-6 text-sm text-muted-foreground">
                      {message.title}
                    </figcaption>
                  </figure>
                </Tilt>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap px-4 sm:px-6 gap-x-8 gap-y-2 text-sm font-medium">
          <a
            href="https://feedback.doptonin.online/u/Prince"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 underline-offset-4 hover:underline"
          >
            Send feedback to admin
          </a>
          <a
            href="https://www.linkedin.com/in/prince1104/"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 underline-offset-4 hover:underline"
          >
            LinkedIn
          </a>
        </div>
      </footer>
    </>
  );
}
