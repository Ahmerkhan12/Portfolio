"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Send } from "lucide-react";
import { experiences } from "@/lib/experience";
import { projects, projectHref } from "@/lib/projects";

const linkedIn = "https://www.linkedin.com/in/ahmer-khan-8b895a230/";
const github = "https://github.com/Ahmerkhan12";
const prompts = ["What has Ahmer built?", "Where has he worked?", "What’s on his GitHub?"];

type Answer = {
  text: string;
  links?: { label: string; url: string }[];
};
type Repository = { name: string; description: string | null; language: string | null; fork: boolean; url: string };
type Exchange = { question: string; answer?: Answer };

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

async function githubAnswer(question: string): Promise<Answer> {
  const profile = { label: "GitHub profile", url: github };
  try {
    const response = await fetch("/api/portfolio-repositories", { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error("Repository lookup failed");
    const repositories: Repository[] = await response.json();
    const query = normalize(question);
    const matching = repositories.filter((repo) => {
      const name = normalize(repo.name);
      const language = normalize(repo.language ?? "");
      return (name.length > 2 && ` ${query} `.includes(` ${name} `))
        || (language.length > 2 && ` ${query} `.includes(` ${language} `));
    });
    const featured = (matching.length ? matching : repositories.filter((repo) => !repo.fork)).slice(0, 4);
    if (!featured.length) return { text: "I couldn’t find any public repositories to list.", links: [profile] };
    return {
      text: [matching.length ? "Here are the matching public repositories:" : "Here are some recently updated public repositories:",
        ...featured.map((repo) => `${repo.name}${repo.language ? ` (${repo.language})` : ""}${repo.description ? ` — ${repo.description}` : ""}`),
      ].join("\n"),
      links: [...featured.map((repo) => ({ label: repo.name, url: repo.url })), profile],
    };
  } catch {
    return { text: "I couldn’t load GitHub’s public repository list right now.", links: [profile] };
  }
}

async function answerQuestion(question: string): Promise<Answer> {
  const query = normalize(question);
  if (/\b(github|repos?|repositor(?:y|ies)|open source)\b/.test(query)) return githubAnswer(question);
  if (/\b(linked\s?in)\b/.test(query)) return {
    text: "Here’s Ahmer’s LinkedIn profile. I can answer career questions from the portfolio’s published timeline.",
    links: [{ label: "LinkedIn profile", url: linkedIn }, { label: "Career timeline", url: "/#experience" }],
  };
  const project = projects.find((item) => query.includes(normalize(item.title)));
  if (project) return {
    text: `${project.description}\nBuilt with ${project.tools}.`,
    links: [{ label: project.title, url: projectHref(project.id) }],
  };
  if (/\b(educat\w*|degree|study|studied|university|college|student)\b/.test(query)) {
    const education = experiences[1];
    return { text: `${education.role}, ${education.period}. ${education.description}`, links: [{ label: "Career timeline", url: "/#experience" }] };
  }
  if (/\b(contact|email|hire|freelanc\w*|availab\w*|reach|book)\b/.test(query)) return {
    text: "Ahmer is available for freelance projects and full-time opportunities. You can reach him through the contact form or LinkedIn.",
    links: [{ label: "Contact Ahmer", url: "/#connect" }, { label: "LinkedIn profile", url: linkedIn }],
  };
  if (/\b(experience|employer|work(?:ed|ing)?|career|solvevare|role)\b/.test(query)) {
    const job = experiences[0];
    return {
      text: `${job.role} at ${job.company}, ${job.period}. ${job.description}\n${job.highlights.join(". ")}.`,
      links: [{ label: "Career timeline", url: "/#experience" }],
    };
  }
  if (/\b(projects?|built|build|portfolio|erp|crm|mobile|rag|voice|ai)\b/.test(query)) {
    const terms = new Set(query.split(" "));
    const ranked = projects.map((item) => ({
      item,
      score: normalize(item.title + " " + item.category).split(" ").filter((word) => word.length > 1 && terms.has(word)).length,
    })).sort((first, second) => second.score - first.score);
    const featured = ranked.slice(0, 3).map(({ item }) => item);
    return {
      text: featured.map((item) => `${item.title} — ${item.description}`).join("\n"),
      links: featured.map((item) => ({ label: item.title, url: projectHref(item.id) })),
    };
  }
  if (/\b(stack|skills?|languages?|tech|frameworks?|tools?)\b/.test(query)) return {
    text: "Ahmer works with React, Next.js, Node.js, PHP and Python for full-stack development, React Native and Expo for mobile, and LangChain, RAG, CLIP and DINOv2 for applied AI.",
    links: [{ label: "Technical stack", url: "/#tech" }],
  };
  if (/\b(who|about|bio|ahmer)\b/.test(query) && query.split(" ").length < 6 && /\b(who|about|bio)\b/.test(query)) return {
    text: "Ahmer Khan is a full-stack engineer who builds web platforms, mobile apps and applied AI tools.",
    links: [{ label: "About Ahmer", url: "/about" }],
  };
  return { text: "I don’t have a verified answer to that in the portfolio. Try asking about Ahmer’s projects, technical stack, work experience, education, or public GitHub repositories." };
}

export default function PortfolioChat() {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<Exchange[]>([]);
  const pending = useRef(false);
  const conversation = useRef<HTMLDivElement>(null);
  const busy = history.at(-1)?.answer === undefined && history.length > 0;

  useEffect(() => {
    if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [history]);

  async function ask(text: string) {
    const query = text.trim();
    if (!query || pending.current) return;
    pending.current = true;
    setQuestion("");
    setHistory((previous) => [...previous.slice(-19), { question: query }]);
    try {
      const answer = await answerQuestion(query);
      setHistory((previous) => [...previous.slice(0, -1), { question: query, answer }]);
    } finally {
      pending.current = false;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  return (
    <section className="glass flex min-w-0 flex-col rounded-3xl p-5 sm:p-8" aria-labelledby="chat-title">
      <h2 id="chat-title" className="mb-2 text-2xl font-bold">Ask about Ahmer</h2>
      <p className="mb-4 text-sm text-muted">Answers draw from this portfolio and Ahmer’s public GitHub repositories.</p>
      <div ref={conversation} role="log" aria-label="Conversation" className="h-80 space-y-4 overflow-y-auto rounded-xl border border-line bg-background p-4 [overflow-wrap:anywhere]">
        {history.length === 0 && <p className="text-sm text-muted">Ask about a project, work experience, or the tools Ahmer uses.</p>}
        {history.map(({ question, answer }, index) => (
          <div key={index} className="space-y-2 text-sm">
            <p className="ml-auto w-fit max-w-[90%] rounded-xl bg-action px-3 py-2 text-white"><span className="sr-only">You: </span>{question}</p>
            <div className="mr-auto max-w-[95%] rounded-xl border border-line bg-surface px-3 py-2">
              <p className="whitespace-pre-line leading-relaxed"><span className="sr-only">Assistant: </span>{answer?.text ?? "Looking that up…"}</p>
              {answer?.links && <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {answer.links.map(({ label, url }) => <li key={url}><a className="inline-flex items-center gap-1 text-accent underline underline-offset-2" href={url}>{label}<ArrowUpRight size={13} aria-hidden="true" /></a></li>)}
              </ul>}
            </div>
          </div>
        ))}
      </div>
      <div className="my-3 flex flex-wrap gap-2">
        {prompts.map((prompt) => <button key={prompt} type="button" disabled={busy} className="rounded-full border border-line px-3 py-1.5 text-xs hover:bg-tint disabled:opacity-50" onClick={() => void ask(prompt)}>{prompt}</button>)}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input aria-label="Question about Ahmer" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={300} placeholder="Ask a question" className="min-w-0 flex-1 rounded-xl border border-line bg-background px-3 py-2.5 text-sm placeholder:text-muted" />
        <button type="submit" aria-label="Send question" disabled={busy || !question.trim()} className="rounded-xl bg-action px-4 text-white hover:bg-action-hover disabled:opacity-50"><Send size={18} aria-hidden="true" /></button>
      </form>
    </section>
  );
}
