/**
 * Notes: running logs of things I'm learning by building, rendered by /notes in the Excalidraw hand.
 *
 * Each note is one topic. Entries are added to it over time, oldest first, each stamped with when it
 * was written and linked to the commits that hold the work behind it.
 */

export interface NoteCommit {
  sha: string;
  message: string;
  href: string;
}

export interface NoteEntry {
  /** ISO timestamp with offset, e.g. "2026-11-29T17:47:00Z". */
  at: string;
  /** Short label for where in the build this sits, e.g. "Stage 1 · The local store". */
  stage?: string;
  title: string;
  paragraphs: string[];
  takeaways?: string[];
  commits?: NoteCommit[];
}

export interface Note {
  slug: string;
  title: string;
  summary: string;
  repo?: { label: string; href: string };
  background: string[];
  entries: NoteEntry[];
}

const SYNC_ENGINE_REPO = "https://github.com/Selasie5/sync-engine-poc";
const syncCommit = (sha: string, message: string): NoteCommit => ({ sha, message, href: `${SYNC_ENGINE_REPO}/commit/${sha}` });

export const notes: Note[] = [
  {
    slug: "learning-from-building-a-sync-engine-poc",
    title: "Learning from building a sync engine POC",
    summary: "What I'm learning building a local-first sync engine from scratch, before we bring one into our product.",
    repo: { label: "sync-engine-poc on GitHub", href: SYNC_ENGINE_REPO },
    background: [
      "I'm the CTO at Forge Studios. Our flagship product is in private beta, and after some real use it started to feel slow. Almost every page reload needed a network request that went to the server cache or the database.",
      "For a restaurant that's the wrong trade-off. From an engineering point of view, speed of operation is the product: an order taken, a bill split, a table closed, all while the place is busy.",
      "That same day I came across Linear's sync engine and watched a video on how it works. The idea clicked: the UI reads and writes a local database, and syncing with the server happens in the background.",
      "Before tailoring that idea to our product, I wanted to understand the concept and its implementation properly. So I'm building a proof of concept from scratch, one stage at a time, and breaking it on purpose. These are my notes from that build.",
    ],
    entries: [
      {
        at: "2026-11-29T16:15:00Z",
        stage: "Stage 0 · Why local-first",
        title: "Deciding who the referee is",
        paragraphs: [
          "Before writing any engine code I wanted the shape of the thing on paper. The repo is a small monorepo: a core package with pure logic and no I/O, a client package for what runs on the terminal, a server package for the referee, and a demo app that simulates a shop with several terminals.",
          "The biggest decision came before any code: who decides? There are roughly three options. An offline cache with retries, server-authoritative sync like Linear and Replicache, or peer-to-peer CRDTs. For us it's server-authoritative. Money and stock need one referee, so terminals propose changes and the server decides.",
          "I also wrote down the non-negotiables, in order: never lose a completed sale, never apply money twice, never block the person at the till on the network, and make sure every device agrees once it's back online.",
        ],
        takeaways: [
          "Local-first isn't a faster database. It's taking the network out of the critical path.",
          "Throughput isn't the hard part. Even hundreds of busy locations come to tens of sales a second. Correctness under failure is.",
          "Stock being briefly wrong across devices is acceptable. Losing a sale isn't.",
        ],
        commits: [syncCommit("1cfdad1", "Scaffold sync engine learning project")],
      },
      {
        at: "2026-11-29T17:47:00Z",
        stage: "Stage 1 · The local store",
        title: "A transaction is a durability boundary",
        paragraphs: [
          "Stage 1 was the local store: the database on the device that the UI reads and writes. I used SQLite through Node's built-in node:sqlite and ran two experiments.",
          "Speed first. Inserting 500 products one at a time took about 1.6 ms each. Inserting 9,500 inside a single transaction took about 3.3 µs each, roughly 490 times faster. Without BEGIN and COMMIT, every insert becomes its own transaction, and every transaction waits for the disk flush that makes it survive a power cut.",
          "Reads made the case for local-first in one number. A barcode lookup on an indexed column took 7 µs locally. The same lookup over a simulated ok network took about 155 ms. Twenty items is 0.14 ms locally against three seconds of waiting, and that's before the Wi-Fi drops.",
          "Then crashes. I recorded a sale as four writes (the sale, two lines, the stock update) and killed the process after the second. Without a transaction, the database kept a sale that said 1500 with lines adding up to 1000, and stock that never moved. Nothing errored. It just looked like a real sale. With one transaction, the same crash left nothing behind, because SQLite ignores writes that never reached COMMIT.",
          "The two experiments are one mechanism seen from both sides: the flush I pay for at commit is exactly what makes the commit survive.",
        ],
        takeaways: [
          "The cost is in how many commits you do, not how many rows.",
          "A sale is one transaction. Always.",
          "A clean failure is easy to recover from. A half-success isn't.",
          "Index the queries the UI actually runs. A LIKE '%milo%' search can't use an index and scans every row.",
          "Store money as integer minor units, never floats.",
        ],
        commits: [syncCommit("718fdc9", "Add Stage 1 local store labs: speed and crash experiments")],
      },
    ],
  },
];

export function getNote(slug: string): Note | undefined {
  return notes.find((note) => note.slug === slug);
}

/** When the note was last written to: its newest entry. */
export function lastUpdated(note: Note): string | undefined {
  return note.entries.map(({ at }) => at).sort().at(-1);
}

// Times are shown in Accra time (GMT), where the notes are written.
const TIME_ZONE = "Africa/Accra";

/** "29 Nov 2026", the same date style as the site's other lists. */
export function formatNoteDate(at: string) {
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE });
}

/** "Sun 29 Nov 2026" */
export function formatNoteDay(at: string) {
  return new Date(at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE });
}

/** "17:47 GMT" */
export function formatNoteTime(at: string) {
  const time = new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TIME_ZONE });
  return `${time} GMT`;
}
