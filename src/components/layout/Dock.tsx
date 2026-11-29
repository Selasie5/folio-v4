"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AtSymbolIcon,
  BookOpenIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  FireIcon,
  FilmIcon,
  HomeIcon,
  MusicalNoteIcon,
  PencilIcon,
  Square3Stack3DIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useRef, type ComponentType, type SVGProps } from "react";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

interface DockItem {
  href: string;
  label: string;
  icon: Icon;
}

// Same order as the sections on the home page.
const ITEMS: DockItem[] = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/experience", label: "Experience", icon: BriefcaseIcon },
  { href: "/writing", label: "Writing", icon: PencilIcon },
  { href: "/incidents", label: "Incidents", icon: FireIcon },
  { href: "/notes", label: "Notes", icon: DocumentTextIcon },
  { href: "/sidequests", label: "Side Quests", icon: Square3Stack3DIcon },
  { href: "/videos", label: "Videos", icon: FilmIcon },
  { href: "/books", label: "Books", icon: BookOpenIcon },
  { href: "/music", label: "Music", icon: MusicalNoteIcon },
];

const isActive = (href: string, pathname: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

const ITEM_BASE =
  "relative flex h-10 shrink-0 items-center justify-center rounded-full text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-400 dark:focus-visible:ring-neutral-500";
const ICON_ONLY = "w-10 text-gray-500 hover:text-black dark:text-neutral-400 dark:hover:text-white";

/**
 * Floating navigation pill, pinned to the bottom of the screen on every page and screen size.
 * The current section shows its icon and name on a raised pill; the rest are icons only.
 * On narrow screens the sections scroll sideways, and the current one is kept in view.
 */
export default function Dock({ mailHref }: { mailHref: string }) {
  const pathname = usePathname() ?? "/";
  const reduceMotion = useReducedMotion();
  const scroller = useRef<HTMLUListElement>(null);
  const activeLink = useRef<HTMLAnchorElement>(null);

  // Centre the current section in the strip. scrollTo on the strip itself, so the page never moves.
  useEffect(() => {
    const strip = scroller.current;
    const link = activeLink.current;
    if (!strip || !link) return;
    const left = link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }, [pathname, reduceMotion]);

  return (
    <nav
      aria-label="Site"
      className="fixed left-1/2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2"
      style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center rounded-full border border-gray-200 bg-white/85 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#161616]/85 dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
        <ul ref={scroller} className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto rounded-full">
          {ITEMS.map(({ href, label, icon: ItemIcon }) => {
            const active = isActive(href, pathname);
            return (
              <li key={href} className="shrink-0">
                <Link
                  ref={active ? activeLink : undefined}
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  title={label}
                  className={`${ITEM_BASE} ${active ? "gap-2 px-4 text-black dark:text-white" : ICON_ONLY}`}
                >
                  {active && (
                    <motion.span
                      layoutId="dock-active"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-gray-100 dark:bg-white/10"
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <ItemIcon aria-hidden className="relative h-[18px] w-[18px]" />
                  {active && <span className="relative whitespace-nowrap font-medium">{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-gray-200 dark:bg-white/15" />

        <a href={mailHref} aria-label="Email me" title="Email me" className={`${ITEM_BASE} ${ICON_ONLY}`}>
          <AtSymbolIcon aria-hidden className="h-[18px] w-[18px]" />
        </a>
      </div>
    </nav>
  );
}
