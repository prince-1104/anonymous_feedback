'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { Brand } from './Brand';
import { Button } from './ui/button';

function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand />

        <nav className="flex items-center gap-1 sm:gap-3">
          {session ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">Inbox</Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                <LogOut className="size-4" />
                <span className="sr-only sm:not-sr-only">Log out</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/sign-up">Get your link</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
