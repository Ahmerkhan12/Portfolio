"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useEffect, useRef } from "react";

import { experiences } from "@/lib/experience";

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
            <article key={`${exp.company}-${exp.role}`} className="career-entry">
              <span className="career-milestone" aria-hidden="true" />
              <p className="career-period text-muted font-mono text-sm">{exp.period}</p>
              <div className="career-card glass p-8 rounded-3xl relative">
                <h3 className="text-2xl font-bold text-foreground mb-1">{exp.role}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-medium text-accent">{exp.company}</p>
                  {exp.employment && <span className="rounded-full border border-line bg-tint px-2.5 py-0.5 text-xs font-medium text-muted">{exp.employment}</span>}
                  {exp.location && <p className="text-sm text-muted">{exp.location}</p>}
                </div>
                {exp.description && <p className="mt-4 text-sm leading-relaxed text-muted">{exp.description}</p>}
                {exp.highlights && (
                  <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {exp.highlights.map((item) => <li key={item} className="flex items-start gap-2 text-xs text-muted"><span className="text-accent mt-1" aria-hidden="true">▹</span>{item}</li>)}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
