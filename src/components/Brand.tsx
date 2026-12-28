import Link from 'next/link';

export function PostboxMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M6 10a10 7 0 0 1 20 0v1H6z" fill="#c4161c" />
      <path d="M8 12h16v15H8z" fill="#c4161c" />
      <path d="M7 27h18v3H7z" fill="#13233f" />
      <path d="M11 14.5h10v2.5H11z" fill="#13233f" />
      <path d="M12 20h8v4h-8z" fill="#fff" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2 rounded-sm">
      <PostboxMark className="size-8" />
      <span className="display text-base">True Feedback</span>
    </Link>
  );
}
