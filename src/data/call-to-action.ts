/**
 * Community homework for the Call to Action page.
 * Helm: Richard Heart family → Operation Help Richard Heart.
 * Do what they ask (campaign kit) — not our old socials/surveys agenda.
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
  /** Featured eyebrow when rank is omitted (e.g. Site · X · DMs). */
  badge?: string;
};

/** Do this first — their asks via the campaign kit. */
export const homeworkPrimary: HomeworkItem[] = [
  {
    id: "campaign-kit",
    title: "Use the campaign kit",
    why: "Operation Help Richard Heart — the Richard Heart family is at the helm. Do what they ask: what to say, who to contact, letter templates.",
    href: RICHARD_DOC.href,
    action: "Open kit",
    rank: 1,
    external: true,
  },
  {
    id: "ohrh",
    title: OHRH_SITE.name,
    why: "Official operation site — case info and tools from the people running the ask.",
    href: OHRH_SITE.href,
    action: "Open site",
    badge: "Site",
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
  badge: "X · DMs",
  external: true,
};

/** Optional extras — not the main ask. */
export const homeworkLater: HomeworkItem[] = [
  {
    id: "join-socials",
    title: "Join the socials",
    why: "X groups, accounts, Telegram, Reddit — rooms where the network talks.",
    href: "https://ihelpmaybe.github.io/socials/",
    action: "Open socials",
    external: true,
  },
  {
    id: "do-surveys",
    title: "Do the surveys",
    why: "Optional network forms — Demand, then Talent, if you want to fill them.",
    href: "https://ihelpmaybe.github.io/surveys/",
    action: "Open surveys",
    external: true,
  },
  {
    id: "questionnaires-order",
    title: "Finish surveys in order",
    why: "Same forms, ranked path on the hub — Demand → Talent first, then the rest.",
    href: "/questionnaires",
    action: "Open list",
  },
];
