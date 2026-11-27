import Link from "next/link";

export function AboutCrypto() {
  return (
    <section className="section section-support page-about-crypto">
      <div className="section-inner" data-reveal>
        <p className="eyebrow">Support</p>
        <h2>About cryptocurrency</h2>
        <p className="donate-date">December 31, 2024</p>

        <div className="about-crypto-body">
          <p>
            To donate cryptocurrency, you will first need some cryptocurrency.
          </p>
          <p>
            Using a privacy-focused cryptocurrency, such as Monero (XMR) will
            protect the identity of the donor.
          </p>
          <p>
            Fiat currency can be transformed to crypto at exchanges such as{" "}
            <a
              href="https://kraken.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Kraken
            </a>{" "}
            and then transferred to a self-custodial wallet like{" "}
            <a
              href="https://cakewallet.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Cake Wallet
            </a>{" "}
            for holding and subsequent transfer. It would not be wise to donate
            directly from an exchange.
          </p>
        </div>

        <p className="about-crypto-back">
          <Link href="/#support">← Back to Support</Link>
        </p>
      </div>
    </section>
  );
}
