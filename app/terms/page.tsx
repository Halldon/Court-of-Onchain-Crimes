import { SimpleInfoPage } from "@/components/SimpleInfoPage";

export default function TermsPage() {
  return (
    <SimpleInfoPage
      eyebrow="Terms"
      title="Terms of Service"
      intro="Wallet Court is a playful hackathon prototype. It is not financial, legal, tax, or investment advice."
      sections={[
        {
          title: "Demo Use",
          body: "The courtroom verdicts are comedic and may include mock-mode evidence when clearly labeled. Do not rely on the roast as a real audit or trading recommendation.",
        },
        {
          title: "Onchain Actions",
          body: "Uniswap redemption swaps require a connected wallet and user approval. The app prepares transaction data but does not hold private keys or execute transactions without the wallet owner.",
        },
        {
          title: "Accuracy",
          body: "Blockchain, ENS, BigQuery, and Uniswap integrations can be unavailable or incomplete. Wallet Court should show setup-required states rather than inventing sponsor-critical results.",
        },
        {
          title: "User Responsibility",
          body: "Users are responsible for verifying addresses, quotes, gas costs, approvals, and any wallet action before signing.",
        },
      ]}
    />
  );
}
