/**
 * Donation destinations — edit carefully; a wrong paste sends money to the wrong wallet.
 *
 * Footer tip jar is the live surface (see AUDIT.md).
 * Address validated at module load (dev + build).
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
