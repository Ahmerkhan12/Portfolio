"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Send } from "lucide-react";
import { education, solvevareExperience, workExperiences } from "@/lib/experience";
import { projects, projectHref } from "@/lib/projects";

const linkedIn = "https://www.linkedin.com/in/ahmer-khan-8b895a230/";
const github = "https://github.com/Ahmerkhan12";
const prompts = ["Tell me about Ahmer", "What has Ahmer built?", "What’s on his GitHub?"];

type Answer = {
  text: string;
  links?: { label: string; url: string }[];
  repository?: Repository;
};
type Repository = { name: string; description: string | null; language: string | null; fork: boolean; url: string };
type Exchange = { question: string; answer?: Answer };

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function readmeExcerpt(markdown: string, question: string, repository: Repository) {
  const topic = /\b(install\w*|setup|set up|build locally|run|start|deploy\w*|prerequisites?)\b/i.test(question)
    ? /install|set.?up|prerequisite|getting started|quickstart|run|build|deploy|usage/i
    : /\b(technolog\w*|language|libraries|stack|dependencies|framework)\b/i.test(question)
      ? /stack|technolog|dependenc|framework|built with|language/i
      : /\b(features?|capabilit\w*)\b/i.test(question)
        ? /features?|capabilit/i
        : undefined;
  const sections = markdown.replace(/<!--[\s\S]*?-->/g, "").split(/(?=^#{1,6}\s)/m).map((section) => {
    const lines = section.trim().split(/\r?\n/);
    const heading = lines[0]?.match(/^#{1,6}\s+(.+)/)?.[1] ?? "";
    const body = (heading ? lines.slice(1) : lines).join("\n")
      .replace(/!?\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)|!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/^```[^\n]*$/gm, "")
      .trim();
    return { heading, body };
  }).filter(({ body }) => body.length > 15);

  const projectTerms = new Set(normalize(repository.name).split(" "));
  const stop = new Set("what which about tell please project repository github ahmer does how works show this that with from could would it its me".split(" "));
  const terms = normalize(question).split(" ").filter((word) => word.length > 2 && !stop.has(word) && !projectTerms.has(word));
  const ranked = sections.map((section) => {
    const heading = normalize(section.heading);
    const body = normalize(section.body);
    const score = topic
      ? (topic.test(heading) ? 5 : 0)
      : terms.reduce((total, word) => total + (heading.includes(word) ? 3 : body.includes(word) ? 1 : 0), 0);
    return { ...section, score };
  }).sort((first, second) => second.score - first.score);
  const asksForOverview = !topic && /\b(?:what is|tell me about|overview|describe)\b/i.test(question);
  const section = asksForOverview ? sections[0] && { ...sections[0], score: 1 } : ranked[0];
  if (!section || (topic && !section.score)) return undefined;
  if (terms.length && !section.score && !/\b(what is|about|overview|does.*do|explain|describe)\b/i.test(question)) return undefined;
  const excerpt = section.body.length > 700 ? `${section.body.slice(0, 700).trimEnd()}…` : section.body;
  return section.heading && normalize(section.heading) !== normalize(repository.name) ? `${section.heading}\n${excerpt}` : excerpt;
}

async function answerRepository(question: string, repository: Repository): Promise<Answer> {
  const links = [{ label: repository.name, url: repository.url }];
  const details = [repository.description, repository.language ? `GitHub lists ${repository.language} as its primary language.` : null].filter(Boolean).join(" ");
  try {
    const response = await fetch(`/api/portfolio-repositories?repo=${encodeURIComponent(repository.name)}`, { signal: AbortSignal.timeout(7000) });
    if (response.ok) {
      const { markdown, source }: { markdown: string; source: string } = await response.json();
      const excerpt = readmeExcerpt(markdown, question, repository);
      links.push({ label: "Repository README", url: source });
      if (excerpt) return { text: `${repository.name}\n${excerpt}`, links, repository };
    }
  } catch {
    // Repository metadata is available even when the README request fails.
  }
  return { text: [repository.name, details, "I couldn’t verify more about that from the public repository documentation."].filter(Boolean).join("\n"), links, repository };
}

async function githubAnswer(question: string, explicit: boolean): Promise<Answer | undefined> {
  const profile = { label: "GitHub profile", url: github };
  try {
    const response = await fetch("/api/portfolio-repositories", { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error("Repository lookup failed");
    const repositories: Repository[] = await response.json();
    const query = normalize(question);
    const named = repositories.filter((repo) => {
      const name = normalize(repo.name);
      const compactName = name.replaceAll(" ", "");
      const terms = ` ${query} `;
      return name.length > 2 && (name !== "portfolio" || explicit) && (terms.includes(` ${name} `) || terms.includes(` ${compactName} `));
    });
    if (named.length === 1) return answerRepository(question, named[0]);
    const matching = named.length ? named : explicit ? repositories.filter((repo) => {
      const language = normalize(repo.language ?? "");
      return language.length > 2 && ` ${query} `.includes(` ${language} `);
    }) : [];
    if (!explicit && !matching.length) return undefined;
    const featured = (matching.length ? matching : repositories.filter((repo) => !repo.fork)).slice(0, 4);
    if (!featured.length) return { text: "I couldn’t find any public repositories to list.", links: [profile] };
    return {
      text: [matching.length ? "Here are the matching public repositories:" : "Here are some recently updated public repositories:",
        ...featured.map((repo) => `${repo.name}${repo.language ? ` (${repo.language})` : ""}${repo.description ? ` — ${repo.description}` : ""}`),
      ].join("\n"),
      links: [...featured.map((repo) => ({ label: repo.name, url: repo.url })), profile],
    };
  } catch {
    return explicit ? { text: "I couldn’t load GitHub’s public repository list right now.", links: [profile] } : undefined;
  }
}

async function answerQuestion(question: string, previousRepository?: Repository): Promise<Answer> {
  const query = normalize(question);
  const noAnswer = { text: "I don’t have a verified answer to that in the portfolio or the public GitHub repository details I can access." };
  const job = solvevareExperience;
  if (/\b(github|repos?|repositor(?:y|ies)|open source)\b/.test(query)) return (await githubAnswer(question, true)) ?? noAnswer;
  if (previousRepository && /\b(it|this project|that project)\b/.test(query)) return answerRepository(question, previousRepository);
  if (/\b(?:how (?:old|tall)|age|birthday|birth date|family|salary|married|religion|home address|date of birth)\b/.test(query)) return noAnswer;
  const project = projects.find((item) => query.includes(normalize(item.title)));
  if (project) return {
    text: `${project.description}\nBuilt with ${project.tools}.`,
    links: [{ label: project.title, url: projectHref(project.id) }],
  };
  const mayNameProject = /\b(install\w*|set up|setup|run|features?|stack|built with|written in|projects?)\b/.test(query);
  const asksForProjectList = /\bwhat (?:has|did) (?:ahmer|he) (?:built|build)\b|\b(?:his|ahmer s|your) projects\b|\b(?:list|show me) (?:some |the )?projects\b/.test(query);
  if (mayNameProject && !asksForProjectList) {
    const repositoryAnswer = await githubAnswer(question, false);
    if (repositoryAnswer) return repositoryAnswer;
    if (/\b(?:tell me about|what is|describe) (?!the (?:projects|portfolio)\b).+\bproject$/.test(query)) return noAnswer;
  }
  if (/\b(educat\w*|degree|study|studied|university|college|student|school|academic)\b/.test(query)) {
    const school = /\b(where|which|name|what)\b.*\b(university|college|school)\b|\bwhere\b.*\b(study|studied)\b/.test(query);
    return {
      text: `${school ? "The portfolio doesn’t name the institution. " : ""}${education.role}, ${education.period}. ${education.description}`,
      links: [{ label: "Career timeline", url: "/#experience" }, { label: "LinkedIn profile", url: linkedIn }],
    };
  }
  if (/\b(contact|email|hire|freelanc\w*|availab\w*|reach|book)\b/.test(query)) return {
    text: "Ahmer is available for freelance projects and full-time opportunities. You can reach him through the contact form or LinkedIn.",
    links: [{ label: "Contact Ahmer", url: "/#connect" }, { label: "LinkedIn profile", url: linkedIn }],
  };
  const namedCompany = workExperiences.filter(({ company }) => query.includes(normalize(company)));
  const matchingRoles = (namedCompany.length ? namedCompany : workExperiences).filter(({ role }) =>
    query.includes(normalize(role)) || (/\bdesign(?:er|ing)?\b/.test(query) && role.includes("Designer")),
  );
  const specificRoles = matchingRoles.length ? matchingRoles : namedCompany;
  if (specificRoles.length || (/\b(experience|employer|work(?:ed|ing|s)?|career|role|company|job|freelanc\w*)\b/.test(query) && !/\b(projects?|portfolio)\b/.test(query))) {
    const roles = specificRoles.length ? specificRoles : workExperiences;
    return {
      text: roles.map(({ role, company, period, employment, location, description, highlights }) => [
        `${role} · ${company} · ${period}`,
        [employment, location].filter(Boolean).join(" · "),
        description,
        roles.length === 1 && highlights?.join(". ").concat("."),
      ].filter(Boolean).join("\n")).join("\n\n"),
      links: [{ label: "Career timeline", url: "/#experience" }],
    };
  }
  if (/\b(stack|skills?|languages?|tech|frameworks?|tools?|technologies|programming)\b/.test(query) && !/\b(projects?|built|build)\b/.test(query)) return {
    text: "Ahmer uses Python, JavaScript, TypeScript, PHP, and SQL. His work includes React, Next.js, Node.js, React Native, and Expo, plus LangChain, RAG, CLIP, and DINOv2 for applied AI.",
    links: [{ label: "Technical stack", url: "/#tech" }],
  };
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
  if (/\b(linked\s?in)\b/.test(query)) return {
    text: "Here’s Ahmer’s LinkedIn profile. The portfolio’s career timeline is available here for work and education questions.",
    links: [{ label: "LinkedIn profile", url: linkedIn }, { label: "Career timeline", url: "/#experience" }],
  };
  if (/\b(?:tell me (?:a (?:bit|little) |more )?about (?:ahmer(?: khan)?|him)|who (?:is|s) (?:ahmer(?: khan)?|he)|(?:about|introduce) ahmer(?: khan)?|(?:bio|biography|overview) (?:of |for )?ahmer(?: khan)?)\b/.test(query)) return {
    text: `Ahmer Khan is a full-stack engineer who builds web platforms, mobile apps, and applied AI tools. His portfolio lists him as a ${job.role} at ${job.company} and describes work ranging from ERP and CRM systems to visual search and real-time voice applications.`,
    links: [{ label: "About Ahmer", url: "/about" }, { label: "Projects", url: "/portfolio" }, { label: "LinkedIn profile", url: linkedIn }],
  };
  if (/^(hi|hey|hello)( there)?$/.test(query)) return { text: "Hi! What would you like to know about Ahmer? You can ask about his background, projects, or technical skills." };
  return (mayNameProject ? undefined : await githubAnswer(question, false)) ?? noAnswer;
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
      const answer = await answerQuestion(query, history.at(-1)?.answer?.repository);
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
