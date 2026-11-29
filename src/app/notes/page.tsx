import type { Metadata } from "next";
import PageTopBar from "@/components/layout/PageTopBar";
import { NoteList } from "@/components/notes/NoteList";
import { notes } from "@/content/notes";

export const metadata: Metadata = {
  title: "Notes | Selasie Sepenu",
  description: "Running notes from things I'm learning by building them, written as I go.",
};

export default function NotesPage() {
  return (
    <main className="flex w-full flex-col items-start">
      <PageTopBar href="/" label="Back home" />
      <header className="mt-8">
        <h1 className="text-2xl leading-tight text-black dark:text-neutral-100 mono">Notes</h1>
        <p className="sketch mt-3 max-w-[52ch] text-[15px] leading-7 text-gray-500 dark:text-neutral-400">
          Running notes from things I&apos;m learning by building them. Each one grows an entry at a time, with the commits behind it.
        </p>
      </header>
      <div className="mt-8 w-full">
        <NoteList notes={notes} />
      </div>
    </main>
  );
}
