import { SimpleInfoPage } from "@/components/SimpleInfoPage";

export default function SupportPage() {
  return (
    <SimpleInfoPage
      eyebrow="Support"
      title="Wallet Court Support"
      intro="Wallet Court is a hackathon demo for read-only wallet inspection, agent identity exploration, and Uniswap quote preparation."
      sections={[
        {
          title: "Getting Help",
          body: "For demo issues, use the project README and docs/STATUS.md first. For live judging, keep the local server, tunnel, and required environment variables running.",
        },
        {
          title: "Data Or Wallet Problems",
          body: "Never share private keys, seed phrases, or signing secrets. Wallet Court only needs public ENS names or wallet addresses and sponsor API credentials configured on the server.",
        },
        {
          title: "Known Demo Limits",
          body: "Some evidence can be partial when RPC, Alchemy, BigQuery registry addresses, ENS names, or wallet approvals are not configured. The app labels these states instead of fabricating data.",
        },
      ]}
    />
  );
}
