/**
 * Temporary campaign + builder-network forms.
 * Source: surveys/campaign-free-richard-heart.md · ihelpmaybe.github.io/questionnaires/
 * Remove FREE RICHARD HEART when the campaign ends.
 */

export const OHRH_SITE = {
  id: "operation-help-richard-heart",
  name: "Operation Help Richard Heart",
  desc: "Case info, congressional contacts, and letter tools",
  href: "https://operationhelprichardheart.org/",
  badge: "Site",
  pulse: true,
} as const;

export const RICHARD_DOC = {
  id: "free-richard-heart",
  name: "FREE RICHARD HEART",
  desc: "Campaign kit: what to say, who to contact, letter templates",
  href: "https://docs.google.com/document/d/1RY5FGj8KCyX783s9WLq2aKIQ-C9rsLAo76nDOTpm8Ow/edit",
  badge: "Google Doc",
  pulse: true,
} as const;

/** Personal X unblock — surveys/unblock-request/FORM.md */
export const UNBLOCK_FORM = {
  id: "twitter-unblock",
  name: "Request Twitter unblock",
  desc: "Form to ask @StakeHEX5555 to unblock you on X",
  href: "https://docs.google.com/forms/d/e/1FAIpQLSdb80FeUK0y7hf57AStv90bM5dNjHxkuiiYbeG0Iv_KrzD_og/viewform",
  badge: "Google Form",
} as const;

export type SurveyDoor = {
  id: string;
  name: string;
  desc: string;
  href: string;
  /** Ranked order on the featured list; omit for optional. */
  rank?: number;
};

/** Featured — do in order. */
export const surveyRanked: SurveyDoor[] = [
  {
    id: "demand",
    name: "Demand",
    desc: "Spine — pay · ONE tool · revealed want",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSff-qybKWbKD43f5UrD3lo69XCHpebdV9qi_-3vcrO9mebssg/viewform",
    rank: 1,
  },
  {
    id: "talent",
    name: "Talent",
    desc: "Proof · hours · deal shapes · intro filters",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScYrXLa-fmQO6vULwF7I4q8hz3SvxgRrUND2L92Y8BtfuLu3w/viewform",
    rank: 2,
  },
  {
    id: "projects",
    name: "Projects",
    desc: "Last user · pay · ONE unblock · triage",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdK2a4TzXWuX5rDIFjuqWnHsN8fCrLmLWAJCVUlSc8-Z2nw4A/viewform",
    rank: 3,
  },
  {
    id: "content-media",
    name: "Content / Media",
    desc: "ONE explainer · finish / rage-quit · film slate",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScRnWQZ4PZNXfd70KinLIovigAqjjt-aq816EDnGpAgMddWLQ/viewform",
    rank: 4,
  },
  {
    id: "education",
    name: "Education",
    desc: "ONE class outcome · show-up · take or teach",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSez0Ds2rfBLhEByq397-59qRZ3_Xg8zwmtX4TBBfexNafFlGA/viewform",
    rank: 5,
  },
  {
    id: "onboarding-rails",
    name: "Onboarding / Rails",
    desc: "First 24h · broken step · pay for guided fix",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdfEMsaMNnG4ihuUEnsuoJtIaKC2OuTEVMx5QfEumIjGRMQCQ/viewform",
    rank: 6,
  },
  {
    id: "safety-scams",
    name: "Safety / Scams",
    desc: "Near-miss · ONE tool · pay · inverse",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScTI1nHq_OrG3H2Iv0m5dHG2W7zJ0nAxVKB4wZZmSegmqmR4A/viewform",
    rank: 7,
  },
  {
    id: "defi-yield",
    name: "DeFi / Yield",
    desc: "Last capital action · ONE pain · pay",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdHoK-6EUVpVAXruBxL6Yhm7pkeRkQ1_kf49mP__Q3HIikV0w/viewform",
    rank: 8,
  },
  {
    id: "pulse-products",
    name: "Pulse Products",
    desc: "Weekly open · abandon · pay for gap",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfgoRqYjg99KoY6Kc8lt0GEX6m9YpyE_l35MTnTEoYxXEObog/viewform",
    rank: 9,
  },
  {
    id: "pump-tires",
    name: "Pump.tires",
    desc: "Last open · ONE pain · pay for fix",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSeOl4HEefmbCU4Rzn_rP11eRqyHAI_S2in63Ax3KyrOL-7NLg/viewform",
    rank: 10,
  },
  {
    id: "nfts-art",
    name: "NFTs / Art",
    desc: "Last Pulse NFT action · ONE drop · intros",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSe53LGwEz8LpKynHCGOlqFsAhY5MgZgR-8PmCv3fh-5ISkqow/viewform",
    rank: 11,
  },
];

/** Optional / demoted — after 1–2 if that lane is you. */
export const surveyOptional: SurveyDoor[] = [
  {
    id: "referral",
    name: "Referral",
    desc: "Last share · ONE offer · ready to push",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSc0GuTmYtBk2HfMEYMSbcklbJq5BDUXWOy-6PqvsGyLPQxm8A/viewform",
  },
  {
    id: "data",
    name: "Data",
    desc: "Last open · ONE gap · pay for the view",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScSvLQke7hTvI-maW6XVHhNY3XdDS56eNRXB6SKG0Y8fQrppw/viewform",
  },
  {
    id: "creators-cam",
    name: "Creators / Cam",
    desc: "18+ tip rails · last tip · ONE rail change",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdj674TWuVKIZMB_QAwMycVIzYQyt-dZTemBoW4l3Ja5GA3VQ/viewform",
  },
  {
    id: "reach",
    name: "Reach",
    desc: "Cohort / contact (feeds Demand — unfeatured)",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfyAcxAw7epJHnbt4WLCL-GvGkAfJDsjWXN0AaQkFoL6lKCow/viewform",
  },
  {
    id: "heartbeat",
    name: "Heartbeat",
    desc: "Motion (feeds Demand — unfeatured)",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSc_OCaGaS-vVfR6CKtp4k_2VDgxV-d9DDgtVfpPVX2d7jNdLQ/viewform",
  },
  {
    id: "collaboration",
    name: "Collaboration",
    desc: "Feeds Talent — unfeatured",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSejXtHCBLu84ZMUfH346zhKY5U8tdTkCmzH-x58H-sTQVo-UA/viewform",
  },
  {
    id: "incentives",
    name: "Incentives",
    desc: "Feeds Talent — unfeatured",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdiJfhw2nVPF5Svjzvcx7RNR94KRPe06Y7Z4wdsQnnbi_feEw/viewform",
  },
  {
    id: "problems",
    name: "Problems",
    desc: "Feeds Demand — unfeatured",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSf5wfrBlfeniLzdfSH8NVap-CyTEAwZq_EpPa_LXa68b3LnVQ/viewform",
  },
  {
    id: "skills-detail",
    name: "Skills detail",
    desc: "Feeds Talent — unfeatured",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSerGX0t-RkC5SrSP9RdhU0sS0A_seAWjk1buf-FzoGjaI1viA/viewform",
  },
  {
    id: "balance-sheet",
    name: "Balance sheet",
    desc: "Heavy satellite — thin-merged; unfeatured",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScfdRBqfCZ8bQ12B16KdphcnH9_pzMQCoIYfmo7iTJwYW50-w/viewform",
  },
  {
    id: "hardware",
    name: "Hardware",
    desc: "Devices — deposit vs pallet fantasy (demoted)",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfPm01kY2ExGHJXWvmpoCbEpP3iI6wdWdDROWbwW_8ZuSe3Hg/viewform",
  },
  {
    id: "pulse-color",
    name: "Pulse color",
    desc: "Lore — archived",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSeIKu6664gIIcuaLQhlKSn4XLoMm4JD0hfAeXvU1mVa5RfXzg/viewform",
  },
  {
    id: "open-dump",
    name: "Open dump",
    desc: "Noise door — archived",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfMHegDjpJXn0Qa9g0UMqMnBKmRjcoDI0jtdoqLY7rT_GKY9Q/viewform",
  },
];
