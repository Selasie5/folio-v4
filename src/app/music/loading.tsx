import PageTopBar from "@/components/layout/PageTopBar";

// /music renders from Spotify on every visit. Showing this straight away means a click to it
// navigates at once, instead of waiting on Spotify before anything changes.
export default function MusicLoading() {
  return (
    <main className="flex w-full flex-col items-start" aria-busy="true">
      <PageTopBar href="/" label="Back home" />
      <header className="mt-8">
        <h1 className="text-2xl leading-tight text-black dark:text-neutral-100 mono">Liked Songs</h1>
        <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-neutral-400">Loading what I&apos;m listening to…</p>
      </header>
      <ol aria-hidden className="mt-8 w-full divide-y divide-dotted divide-gray-300 border-y border-dotted border-gray-300 dark:divide-neutral-700 dark:border-neutral-700">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index} className="flex items-center gap-3 py-3">
            <span className="h-10 w-10 shrink-0 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
            <span className="flex-1 space-y-2">
              <span className="block h-3 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
              <span className="block h-3 w-1/3 animate-pulse rounded bg-gray-100 dark:bg-neutral-800/60" />
            </span>
          </li>
        ))}
      </ol>
    </main>
  );
}
