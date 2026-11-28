/**
 * Donation destinations — edit carefully; a wrong paste sends money to the wrong wallet.
 *
 * Runtime source of truth for all apps:
 *   https://ihelpmaybe.github.io/donate.json  (from public/donate.json)
 * This module is the **fallback** if that file cannot be fetched.
 * Keep FOOTER_DONATION.address in lockstep with public/donate.json.
 *
 * Print for review: `npm run audit:wallets`
 */

function assertPulseAddress(address: string, name: string) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    throw new Error(
      `[wallets] Invalid ${name} (pulsechain) address — fix src/data/wallets.ts before shipping.`,
    );
  }
}

/**
 * Hub footer tip jar — same Pulse address as Just The Tip.
 * Do not invent a second tip wallet for the site chrome.
 */
export const FOOTER_DONATION = {
  label: "Donate (PLS / PulseChain)",
  address: "0x64fB4919D9336a059cbD5F4428E319d0F232F64d",
} as const;

assertPulseAddress(FOOTER_DONATION.address, "Footer donation");
