/**
 * Community homework for the Call to Action page.
 * Primary job: join socials + do surveys. Edit this list as asks change.
 */

import { CONTACT_HANDLE, CONTACT_URL } from "@/data/contact";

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

/** The two things every community member should do. */
export const homeworkPrimary: HomeworkItem[] = [
  {
    id: "join-socials",
    title: "Join the socials",
    why: "X groups, accounts, Telegram, Reddit — get in the rooms where the network talks.",
    href: "https://ihelpmaybe.github.io/socials/",
    action: "Open socials",
    rank: 1,
    external: true,
  },
  {
    id: "do-surveys",
    title: "Do the surveys",
    why: "Start with Demand, then Talent. Tell the network what you need and what you can ship.",
    href: "https://ihelpmaybe.github.io/surveys/",
    action: "Open surveys",
    rank: 2,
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

/** Extra asks after socials + surveys are done. */
export const homeworkLater: HomeworkItem[] = [
  {
    id: "questionnaires-order",
    title: "Finish surveys in order",
    why: "Same forms, ranked path on the hub — Demand → Talent first, then the rest.",
    href: "/questionnaires",
    action: "Open list",
  },
  {
    id: "ohrh",
    title: "Help the Richard Heart case",
    why: "Case info, contacts, and letter tools when you have bandwidth.",
    href: "https://operationhelprichardheart.org/",
    action: "Visit site",
    external: true,
  },
  {
    id: "free-richard-doc",
    title: "Use the campaign kit",
    why: "What to say and who to contact — share and send.",
    href: "https://docs.google.com/document/d/1RY5FGj8KCyX783s9WLq2aKIQ-C9rsLAo76nDOTpm8Ow/edit",
    action: "Open kit",
    external: true,
  },
];
