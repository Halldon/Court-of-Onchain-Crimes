import { SimpleInfoPage } from "@/components/SimpleInfoPage";

export default function PrivacyPage() {
  return (
    <SimpleInfoPage
      eyebrow="Privacy"
      title="Privacy Policy"
      intro="Wallet Court processes public blockchain data for an ENS name or wallet address the user supplies. This draft policy is for hackathon demo and developer-mode testing."
      sections={[
        {
          title: "Data Used",
          body: "The app may process wallet addresses, public token balances, transaction-derived evidence, ENS names and text records, ERC-8004 reputation query results, and Uniswap quote or transaction-preparation responses.",
        },
        {
          title: "Secrets",
          body: "The app does not ask users for private keys, seed phrases, passwords, or wallet recovery material. Sponsor API keys are server-side environment variables and must not be pasted into chat.",
        },
        {
          title: "Storage",
          body: "The current demo does not add a persistent user database. Case receipts and mock fixtures are used for local demonstration unless a deployment later adds explicit storage.",
        },
        {
          title: "Third Parties",
          body: "Wallet Court can call Ethereum RPC providers, ENS infrastructure, Google BigQuery, Uniswap APIs, and ChatGPT Apps tooling to provide the requested demo functionality.",
        },
      ]}
    />
  );
}
