"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { skipIntroNow } from "@/lib/blood-state";
import {
  MARKS,
  getMark,
  hydrateMark,
  subscribeMark,
  toggleMark,
} from "@/lib/mark-state";
import { scrollToId } from "@/lib/scroll-to";

type NavLink =
  | { kind: "hash"; hash: string; label: string }
  | { kind: "href"; href: string; label: string };

const links: NavLink[] = [
  { kind: "hash", hash: "now", label: "Now" },
  { kind: "hash", hash: "about", label: "About" },
  { kind: "hash", hash: "work", label: "Tools" },
  { kind: "hash", hash: "clones", label: "Clones" },
  {
    kind: "href",
    href: "https://ihelpmaybe.github.io/start/",
    label: "Start",
  },
  { kind: "hash", hash: "other", label: "Other things" },
  { kind: "hash", hash: "contact", label: "Contact" },
];

/** Soft macOS-dock falloff — near cursor grows, neighbors ease back. */
function bindNavDock(ul: HTMLUListElement) {
  const mq = window.matchMedia(
    "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
  );

  const reset = () => {
    ul.classList.remove("is-docking");
    ul.querySelectorAll<HTMLElement>("a").forEach((a) => {
      a.style.transform = "";
      a.style.opacity = "";
    });
  };

  const onMove = (e: PointerEvent) => {
    if (!mq.matches) {
      reset();
      return;
    }
    ul.classList.add("is-docking");
    const anchors = ul.querySelectorAll<HTMLElement>("a");
    const falloff = 130;
    anchors.forEach((a) => {
      const r = a.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const t = Math.max(0, 1 - Math.abs(e.clientX - cx) / falloff);
      const ease = t * t * (3 - 2 * t); // smoothstep
      const scale = 0.92 + ease * 0.26; // 0.92 → 1.18
      const opacity = 0.42 + ease * 0.58;
      a.style.transform = `scale(${scale})`;
      a.style.opacity = String(opacity);
    });
  };

  ul.addEventListener("pointermove", onMove);
  ul.addEventListener("pointerleave", reset);
  mq.addEventListener("change", reset);
  return () => {
    ul.removeEventListener("pointermove", onMove);
    ul.removeEventListener("pointerleave", reset);
    mq.removeEventListener("change", reset);
    reset();
  };
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const mark = useSyncExternalStore(subscribeMark, getMark, () => "brand");
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState(pathname);
  // Close the drawer when the route changes (adjust state during render).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const onHome = pathname === "/";
  const linksRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    hydrateMark();
  }, []);

  useEffect(() => {
    const ul = linksRef.current;
    if (!ul) return;
    return bindNavDock(ul);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    // Close as soon as a link is pressed (beats SmoothScroll capture on click)
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest("#site-nav-menu a")) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  /** Home-page hash jump — Tools/Clones/Other open Browse; else scroll. */
  const onHomeHashClick = (
    e: MouseEvent<HTMLAnchorElement>,
    hash: string,
  ) => {
    close();
    const browseMap: Record<string, string> = {
      work: "work",
      clones: "clones",
      other: "other",
    };
    const section = browseMap[hash];
    if (section) {
      e.preventDefault();
      const api = (
        window as Window & {
          IHMB_CHROME?: { openBrowse?: (section?: string) => void };
        }
      ).IHMB_CHROME;
      if (api?.openBrowse) {
        api.openBrowse(section);
        return;
      }
    }
    if (!document.getElementById(hash)) return;
    e.preventDefault();
    scrollToId(hash);
    history.pushState(null, "", `#${hash}`);
  };

  /**
   * Leaving Policy (etc.) for a home section — Next soft nav only.
   * Plain <a href="/#…"> would full-reload and replay the intro.
   */
  const onSoftHomeHash = () => {
    close();
    skipIntroNow();
  };

  /** Tap empty drawer closes — no X needed */
  const onDrawerClick = (e: MouseEvent<HTMLElement>) => {
    const t = e.target as Element | null;
    if (t?.closest("a")) return;
    close();
  };

  const onToggleMark = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMark();
  };

  const markKey = (mark in MARKS ? mark : "brand") as keyof typeof MARKS;
  const markMeta = MARKS[markKey];

  return (
    <header className={`site-nav${open ? " is-open" : ""}`}>
      <Link
        href="/"
        className="nav-brand"
        onClick={() => {
          close();
          if (!onHome) skipIntroNow();
        }}
      >
        <Image
          src={markMeta.src}
          alt=""
          width={36}
          height={36}
          className="nav-mark"
          title="Click to swap mark"
          priority
          unoptimized
          onClick={onToggleMark}
        />
        <span>ihelpmaybe</span>
      </Link>

      <nav
        id="site-nav-menu"
        aria-label="Primary"
        onClick={onDrawerClick}
      >
        <ul ref={linksRef} className="nav-links">
          {links.map((link) => (
            <li key={link.kind === "hash" ? link.hash : link.href}>
              {link.kind === "href" ? (
                <a
                  href={link.href}
                  rel="noopener"
                  onClick={close}
                >
                  {link.label}
                </a>
              ) : onHome ? (
                <a
                  href={`#${link.hash}`}
                  onClick={(e) => onHomeHashClick(e, link.hash)}
                >
                  {link.label}
                </a>
              ) : (
                <Link href={`/#${link.hash}`} onClick={onSoftHomeHash}>
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <Link
        href="/call-to-action"
        className={`nav-cta${pathname === "/call-to-action" ? " is-active" : ""}`}
        onClick={() => {
          close();
          if (!onHome) skipIntroNow();
        }}
      >
        Call to action
      </Link>

      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="nav-toggle-bars" aria-hidden />
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>
    </header>
  );
}
