/**
 * Donation destinations — edit carefully; a wrong paste sends money to the wrong wallet.
 *
 * Live tip jar is the shared hub footer (`donate.json` via footer.js).
 * Keep this address aligned with https://ihelpmaybe.github.io/donate.json.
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
 * Shared tip jar — same Pulse address as donate.json / universal footer.
 * Do not invent a second tip wallet for site chrome.
 */
export const FOOTER_DONATION = {
  label: "Donate (PLS / PulseChain)",
  address: "0x64fB4919D9336a059cbD5F4428E319d0F232F64d",
} as const;

assertPulseAddress(FOOTER_DONATION.address, "Footer donation");
