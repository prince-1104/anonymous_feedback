import { Brand } from '@/components/Brand';
import { Postbox } from '@/components/motion/Postbox';

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <div className="relative flex flex-col lg:w-1/2">
        <div className="absolute left-4 top-3 z-10 sm:left-6">
          <Brand />
        </div>
        <Postbox className="mt-14 h-44 w-full sm:h-72 lg:sticky lg:mt-0 lg:top-0 lg:h-svh" />
      </div>

      <main className="flex flex-1 bg-card px-4 py-10 sm:px-6 lg:items-center lg:py-16">
        <div className="mx-auto w-full max-w-sm">
          <h1 className="display text-3xl sm:text-4xl">{title}</h1>
          <p className="mb-8 mt-3 text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
