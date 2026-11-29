import Link from "next/link";
import MoreLink from "@/components/core/MoreLink";
import { formatNoteDay, lastUpdated, type Note } from "@/content/notes";

/** Notes as a list: the same dotted, focus-fading rows as the site's other lists, in the Excalidraw hand. */
export function NoteList({ notes }: { notes: Note[] }) {
  return (
    <ul className="focus-list sketch w-full divide-y divide-dotted divide-gray-300 border-y border-dotted border-gray-300 dark:divide-neutral-700 dark:border-neutral-700">
      {notes.map((note) => {
        const updated = lastUpdated(note);
        return (
          <li key={note.slug}>
            <Link href={`/notes/${note.slug}`} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-6">
              <div className="min-w-0">
                <h3 className="text-[15px] leading-6 text-black dark:text-white">{note.title}</h3>
                <p className="mt-1 text-[13px] leading-5 text-gray-600 dark:text-neutral-400">{note.summary}</p>
              </div>
              <div className="whitespace-nowrap text-xs leading-6 text-gray-500 dark:text-neutral-400 sm:text-right">
                {note.entries.length} {note.entries.length === 1 ? "entry" : "entries"}
                {updated && (
                  <>
                    <span aria-hidden> · </span>
                    <time dateTime={updated}>{formatNoteDay(updated)}</time>
                  </>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Home-page section. */
export default function Notes({ notes }: { notes: Note[] }) {
  if (notes.length === 0) return null;

  return (
    <section className="mt-14 w-full sm:mt-16" aria-labelledby="notes-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="notes-heading" className="text-lg text-black dark:text-neutral-100 mono">Notes</h2>
        {notes.length > 3 && <MoreLink href="/notes" label="All notes" />}
      </div>
      <div className="mt-5"><NoteList notes={notes.slice(0, 3)} /></div>
    </section>
  );
}
