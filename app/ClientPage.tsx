"use client";

import { useState, useCallback } from "react";
import Loader from "@/components/Loader";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Experience from "@/components/Experience";
import TechStack from "@/components/TechStack";
import Connect from "@/components/Connect";
import PageMotion from "@/components/PageMotion";

export default function ClientPage({ portraitSrc }: { portraitSrc?: string }) {
  const [loading, setLoading] = useState(true);
  const [introReady, setIntroReady] = useState(false);
  const handleIntroReveal = useCallback(() => setIntroReady(true), []);
  const handleIntroComplete = useCallback(() => setLoading(false), []);

  return (
    <main className="relative min-h-screen bg-background">
      {loading && <Loader onReveal={handleIntroReveal} onComplete={handleIntroComplete} />}
      <PageMotion enabled={introReady} />
      <Navbar />
      <Hero portraitSrc={portraitSrc} />
      <Work />
      <Experience />
      <TechStack />
      <Connect />
    </main>
  );
}
