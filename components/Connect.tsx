"use client";

import { motion } from "framer-motion";
import { useState } from "react";

export default function Connect() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setStatus(res.ok ? "success" : "error");
    if (res.ok) setForm({ name: "", email: "", message: "" });
  };

  return (
    <section id="connect" className="pt-32 pb-8 px-8 bg-background relative overflow-hidden contain-render">

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass p-12 md:p-20 rounded-[3rem] border border-line gpu-layer"
        >
          <div className="grid md:grid-cols-2 gap-16 items-start">
            {/* Left */}
            <div>
              <h2 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
                Ready to build <br />
                <span className="text-gradient">the next big thing?</span>
              </h2>
              <p className="text-muted mb-10 font-light">
                I'm available for freelance projects and full-time opportunities. Let's create something extraordinary together.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="mailto:khanahmer526@gmail.com"
                  className="px-8 py-4 bg-accent text-white font-bold rounded-full hover:bg-accent-hover transition-all active:scale-95 text-sm text-center"
                >
                  SAY HELLO
                </a>
                <a
                  href="https://linkedin.com/in/ahmer-khan-8b895a230"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-8 py-4 glass text-foreground font-bold rounded-full hover:bg-tint transition-all active:scale-95 text-sm text-center"
                >
                  LINKEDIN
                </a>
              </div>
            </div>

            {/* Right — Contact Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="bg-surface border border-line rounded-2xl px-5 py-4 text-foreground placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              />
              <input
                type="email"
                placeholder="Your Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="bg-surface border border-line rounded-2xl px-5 py-4 text-foreground placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              />
              <textarea
                placeholder="Your Message"
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
                className="bg-surface border border-line rounded-2xl px-5 py-4 text-foreground placeholder:text-muted focus:outline-none focus:border-accent transition-colors resize-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="px-8 py-4 bg-accent text-white font-bold rounded-full hover:bg-accent-hover transition-all active:scale-95 disabled:opacity-50"
              >
                {status === "loading" ? "Sending..." : "SEND MESSAGE"}
              </button>
              {status === "success" && (
                <p className="text-green-400 text-sm text-center">Message sent successfully!</p>
              )}
              {status === "error" && (
                <p className="text-red-400 text-sm text-center">Something went wrong. Please try again.</p>
              )}
            </form>
          </div>
        </motion.div>

        <footer className="mt-10 pt-6 border-t border-line flex flex-col md:flex-row justify-between items-center gap-4 text-center">
          <p className="text-muted text-sm font-mono">
            © 2026 AHMER KHAN • ALL RIGHTS RESERVED
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-muted text-xs font-mono tracking-widest uppercase">
            <a href="#work" className="hover:text-accent transition-colors">Work</a>
            <a href="#experience" className="hover:text-accent transition-colors">Experience</a>
            <a href="#tech" className="hover:text-accent transition-colors">Stack</a>
          </div>
        </footer>
      </div>
    </section>
  );
}
