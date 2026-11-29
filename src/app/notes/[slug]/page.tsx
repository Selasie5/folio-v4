import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRightIcon } from "@heroicons/react/20/solid";
import PageTopBar from "@/components/layout/PageTopBar";
import SectionIndicator from "@/components/layout/SectionIndicator";
import { formatNoteDay, formatNoteTime, getNote, lastUpdated, notes } from "@/content/notes";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return notes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const note = getNote((await params).slug);
  if (!note) return { title: "Note not found | Selasie Sepenu" };
  return { title: `${note.title} | Notes | Selasie Sepenu`, description: note.summary };
}

export default async function NotePage({ params }: { params: Params }) {
  const note = getNote((await params).slug);
  if (!note) notFound();

  const updated = lastUpdated(note);

  return (
    <main className="flex w-full flex-col items-start">
      <SectionIndicator />
      <PageTopBar href="/notes" label="Notes" />

      {/* The whole note is set in Virgil, the Excalidraw hand. */}
      <article className="sketch mt-8 w-full">
        <header>
          <h1 className="text-[26px] leading-tight text-black dark:text-neutral-100">{note.title}</h1>
          <p className="mt-2 text-[15px] leading-7 text-gray-500 dark:text-neutral-400">{note.summary}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-gray-500 dark:text-neutral-400">
            <span>
              {note.entries.length} {note.entries.length === 1 ? "entry" : "entries"}
            </span>
            {updated && (
              <>
                <span aria-hidden>·</span>
                <span>
                  Last written <time dateTime={updated}>{formatNoteDay(updated)}</time>
                </span>
              </>
            )}
            {note.repo && (
              <>
                <span aria-hidden>·</span>
                <a
                  href={note.repo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-0.5 text-gray-600 transition-colors hover:text-black dark:text-neutral-300 dark:hover:text-white"
                >
                  {note.repo.label}
                  <ChevronRightIcon aria-hidden className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </a>
              </>
            )}
          </div>
        </header>

        <div>
          <section className="mt-10" aria-labelledby="background-heading">
            <h2 id="background-heading" className="text-xl text-black dark:text-neutral-100">Background</h2>
            <div className="mt-3 space-y-4 text-[15px] leading-7 text-gray-700 dark:text-neutral-300">
              {note.background.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <ol className="mt-12 space-y-12">
            {note.entries.map((entry) => (
              <li key={entry.at} className="relative border-l-2 border-dashed border-gray-300 pl-5 dark:border-neutral-700">
                <span aria-hidden className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-gray-400 bg-white dark:border-neutral-500 dark:bg-[#111111]" />
                <div className="flex flex-wrap items-center gap-x-2 text-[13px] leading-5 text-gray-500 dark:text-neutral-400">
                  <time dateTime={entry.at}>
                    {formatNoteDay(entry.at)} · {formatNoteTime(entry.at)}
                  </time>
                  {entry.stage && (
                    <>
                      <span aria-hidden>·</span>
                      <span>{entry.stage}</span>
                    </>
                  )}
                </div>
                <h2 className="mt-1 text-xl leading-snug text-black dark:text-neutral-100">{entry.title}</h2>

                <div className="mt-3 space-y-4 text-[15px] leading-7 text-gray-700 dark:text-neutral-300">
                  {entry.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                {entry.takeaways && entry.takeaways.length > 0 && (
                  <div className="mt-5 rounded-lg border-2 border-dashed border-gray-300 px-4 py-3 dark:border-neutral-700">
                    <p className="text-[13px] text-gray-500 dark:text-neutral-400">What I&apos;m keeping</p>
                    <ul className="mt-2 space-y-1.5">
                      {entry.takeaways.map((takeaway) => (
                        <li key={takeaway} className="flex gap-2 text-[15px] leading-6 text-black dark:text-white">
                          <span aria-hidden className="text-gray-400 dark:text-neutral-500">→</span>
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {entry.commits && entry.commits.length > 0 && (
                  <ul className="mt-4 space-y-1 text-[13px] leading-5">
                    {entry.commits.map((commit) => (
                      <li key={commit.sha}>
                        <a
                          href={commit.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-baseline gap-2 text-gray-500 transition-colors hover:text-black dark:text-neutral-400 dark:hover:text-white"
                        >
                          <code className="font-mono text-[12px] text-gray-600 dark:text-neutral-300">{commit.sha}</code>
                          <span className="bio-text-link">{commit.message}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </article>
    </main>
  );
}
