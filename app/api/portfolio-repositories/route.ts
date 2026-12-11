type PublicRepository = {
  name: string;
  description: string | null;
  language: string | null;
  fork: boolean;
};

async function getReadme(repository: string) {
  if (!/^[a-z0-9_.-]{1,100}$/i.test(repository) || repository === "." || repository === "..") {
    return Response.json({ error: "Invalid repository." }, { status: 400 });
  }
  const response = await fetch(`https://api.github.com/repos/Ahmerkhan12/${encodeURIComponent(repository)}/readme`, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(5000),
    redirect: "error",
  });
  if (!response.ok) return Response.json({ error: "README unavailable." }, { status: response.status === 404 ? 404 : 502 });
  const file: { encoding?: string; size?: number; content?: string; html_url?: string } = await response.json();
  if (file.encoding !== "base64" || !file.content || !file.size || file.size > 256_000) {
    return Response.json({ error: "README unavailable." }, { status: 404 });
  }
  const url = new URL(file.html_url ?? `https://github.com/Ahmerkhan12/${encodeURIComponent(repository)}#readme`);
  const source = url.origin === "https://github.com" ? url.href : `https://github.com/Ahmerkhan12/${encodeURIComponent(repository)}#readme`;
  return Response.json({ markdown: Buffer.from(file.content, "base64").toString("utf8"), source });
}

export async function GET(request: Request) {
  try {
    const repository = new URL(request.url).searchParams.get("repo");
    if (repository !== null) return await getReadme(repository);
    const response = await fetch("https://api.github.com/users/Ahmerkhan12/repos?type=owner&sort=pushed&per_page=100", {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return Response.json({ error: "GitHub is unavailable." }, { status: 502 });

    const repos: PublicRepository[] = await response.json();
    return Response.json(repos.map(({ name, description, language, fork }) => ({
      name,
      description,
      language,
      fork,
      url: `https://github.com/Ahmerkhan12/${encodeURIComponent(name)}`,
    })));
  } catch {
    return Response.json({ error: "GitHub is unavailable." }, { status: 502 });
  }
}
