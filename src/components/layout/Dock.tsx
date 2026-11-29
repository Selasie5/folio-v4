"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";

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

/** Which item the tooltip is over, and where its centre sits relative to the dock. */
interface Tip {
  label: string;
  x: number;
}

/**
 * Floating navigation pill, pinned to the bottom of the screen on every page and screen size.
 * The current section shows its icon and name on a raised pill; the rest are icons only, and
 * name themselves in a tooltip on hover or keyboard focus.
 * On narrow screens the sections scroll sideways, and the current one is kept in view.
 */
export default function Dock({ mailHref }: { mailHref: string }) {
  const pathname = usePathname() ?? "/";
  const reduceMotion = useReducedMotion();
  const nav = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLUListElement>(null);
  const activeLink = useRef<HTMLAnchorElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  // Centre the current section in the strip. scrollTo on the strip itself, so the page never moves.
  useEffect(() => {
    const strip = scroller.current;
    const link = activeLink.current;
    if (!strip || !link) return;
    const left = link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }, [pathname, reduceMotion]);

  // A tap on a phone counts as hover; drop the tooltip once the page changes.
  useEffect(() => setTip(null), [pathname]);

  // The strip clips anything that overflows it, so the tooltip lives on the dock and is
  // positioned over the item instead of inside it.
  const showTip = (label: string) => (event: { currentTarget: HTMLElement }) => {
    const dock = nav.current?.getBoundingClientRect();
    const item = event.currentTarget.getBoundingClientRect();
    if (dock) setTip({ label, x: item.left + item.width / 2 - dock.left });
  };
  const hideTip = () => setTip(null);
  const tipHandlers = (label: string) => ({
    onPointerEnter: showTip(label),
    onPointerLeave: hideTip,
    onFocus: showTip(label),
    onBlur: hideTip,
  });

  return (
    <nav
      ref={nav}
      aria-label="Site"
      className="site-dock fixed left-1/2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2"
      style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
    >
      <AnimatePresence>
        {tip && (
          <motion.span
            key="dock-tip"
            role="tooltip"
            aria-hidden
            // framer-motion owns the transform, so the centring (x: -50%) has to live here, not in a class.
            initial={reduceMotion ? false : { opacity: 0, x: "-50%", y: 4 }}
            animate={{ opacity: 1, x: "-50%", y: 0 }}
            exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: "-50%", y: 4 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute bottom-full mb-2 whitespace-nowrap rounded-md bg-black px-2 py-1 text-xs font-medium text-white shadow-md dark:bg-white dark:text-black"
            style={{ left: tip.x }}
          >
            {tip.label}
          </motion.span>
        )}
      </AnimatePresence>

      <div className="flex items-center rounded-full border border-gray-200 bg-white/85 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#161616]/85 dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
        <ul ref={scroller} onScroll={hideTip} className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto rounded-full">
          {ITEMS.map(({ href, label, icon: ItemIcon }) => {
            const active = isActive(href, pathname);
            return (
              <li key={href} className="shrink-0">
                <Link
                  ref={active ? activeLink : undefined}
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  // The current item already shows its name, so it gets no tooltip.
                  {...(active ? {} : tipHandlers(label))}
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
                  {active && <span className="relative whitespace-nowrap text-[13px] font-medium sm:text-sm">{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-gray-200 dark:bg-white/15" />

        <a href={mailHref} aria-label="Email me" {...tipHandlers("Email me")} className={`${ITEM_BASE} ${ICON_ONLY}`}>
          <AtSymbolIcon aria-hidden className="h-[18px] w-[18px]" />
        </a>
      </div>
    </nav>
  );
}
