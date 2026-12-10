/**
 * Community homework for the Call to Action page.
 * #1 = Help the Richard Heart case. Then socials + surveys.
 */

import { CONTACT_HANDLE, CONTACT_URL } from "@/data/contact";
import { OHRH_SITE, RICHARD_DOC } from "@/data/campaign";

export type HomeworkItem = {
  id: string;
  title: string;
  why: string;
  href: string;
  /** Short verb on the card (Join · Fill · Open). */
  action: string;
  rank?: number;
  external?: boolean;
};

/** Do these first — case help is #1. */
export const homeworkPrimary: HomeworkItem[] = [
  {
    id: "ohrh",
    title: OHRH_SITE.name,
    why: "Most important right now — case info, congressional contacts, and letter tools.",
    href: OHRH_SITE.href,
    action: "Open site",
    rank: 1,
    external: true,
  },
  {
    id: "free-richard-doc",
    title: "Use the campaign kit",
    why: "What to say, who to contact, letter templates — share and send.",
    href: RICHARD_DOC.href,
    action: "Open kit",
    rank: 2,
    external: true,
  },
  {
    id: "join-socials",
    title: "Join the socials",
    why: "X groups, accounts, Telegram, Reddit — get in the rooms where the network talks.",
    href: "https://ihelpmaybe.github.io/socials/",
    action: "Open socials",
    rank: 3,
    external: true,
  },
  {
    id: "do-surveys",
    title: "Do the surveys",
    why: "Start with Demand, then Talent. Tell the network what you need and what you can ship.",
    href: "https://ihelpmaybe.github.io/surveys/",
    action: "Open surveys",
    rank: 4,
    external: true,
  },
];

/** Request new homework / CTA items via X DMs. */
export const homeworkRequestAdd: HomeworkItem = {
  id: "request-add-dm",
  title: "Want something added?",
  why: `Open X and DM ${CONTACT_HANDLE.replace("x.com/", "@")} with what you want on this list.`,
  href: CONTACT_URL,
  action: "Open X / DMs",
  external: true,
};

/** Extra asks after the primary list. */
export const homeworkLater: HomeworkItem[] = [
  {
    id: "questionnaires-order",
    title: "Finish surveys in order",
    why: "Same forms, ranked path on the hub — Demand → Talent first, then the rest.",
    href: "/questionnaires",
    action: "Open list",
  },
];
