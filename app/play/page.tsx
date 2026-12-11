import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import PortfolioChess from "@/components/PortfolioChess";

export const metadata: Metadata = {
  title: "Play Chess | Ahmer Khan",
  description: "Play chess against the computer on Ahmer Khan’s portfolio.",
};

export default function PlayPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-28 sm:px-8 sm:pt-36">
        <PortfolioChess />
      </div>
    </main>
  );
}
