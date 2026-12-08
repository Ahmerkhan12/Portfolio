"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useEffect, useRef } from "react";

const experiences = [
  {
    company: "solvevare",
    role: "Full Stack Developer",
    period: "2024 - Present",
    description: "Leading the development of scalable MERN applications and AI-powered systems. Specialized in high-performance backend architecture and production-ready deployments.",
    highlights: [
      "Integrated secure payment systems (Stripe & Authorize.Net)",
      "Built real-time calling systems using Twilio VoIP APIs",
      "Managed cloud infrastructure and storage using AWS S3",
      "Deployed and managed production environments on Hostinger VPS"
    ]
  },
  {
    company: "Education",
    role: "Software Engineering Student",
    period: "2021 - 2025",
    description: "Pursuing a degree in Software Engineering with a focus on AI, Web Technologies, and Cloud Computing.",
    highlights: [
      "Leader in local tech communities (GDG Cloud Islamabad)",
      "Focused on MERN Stack and Mobile App Development"
    ]
  }
];

export default function Experience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    const head = headRef.current;
    if (!track || !fill || !head) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(head, { top: 0 });
      const timeline = gsap.timeline({
        scrollTrigger: {
          id: "career-progress",
          trigger: track,
          start: "top 65%",
          end: "bottom 65%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      timeline
        .fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: 1, ease: "none" }, 0)
        .fromTo(head, { y: 0 }, { y: () => track.clientHeight, duration: 1, ease: "none" }, 0);
    });
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(refreshFrame);
      media.revert();
    };
  }, []);

  return (
    <section id="experience" className="career-section py-32 px-8 bg-background border-y border-line" aria-labelledby="career-title">
      <div className="max-w-7xl mx-auto">
        <div className="mb-20 text-center">
          <h2 id="career-title" className="text-5xl font-black mb-4">Professional <span className="text-muted">Journey</span></h2>
          <div className="h-1 w-20 bg-accent mx-auto" />
        </div>
        <div className="career-timeline">
          <div className="career-track" ref={trackRef} aria-hidden="true">
            <div className="career-fill" ref={fillRef} />
            <div className="career-head" ref={headRef} />
          </div>
          {experiences.map((exp) => (
            <article key={exp.company} className="career-entry">
              <span className="career-milestone" aria-hidden="true" />
              <p className="career-period text-muted font-mono text-sm">{exp.period}</p>
              <div className="career-card glass p-8 rounded-3xl relative">
                <h3 className="text-2xl font-bold text-foreground mb-1">{exp.role}</h3>
                <h4 className="text-accent font-medium mb-4">{exp.company}</h4>
                <p className="text-muted text-sm leading-relaxed mb-6">{exp.description}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {exp.highlights.map((item) => <li key={item} className="flex items-start gap-2 text-xs text-muted"><span className="text-accent mt-1" aria-hidden="true">▹</span>{item}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
