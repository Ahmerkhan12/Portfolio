type PublicRepository = {
  name: string;
  description: string | null;
  language: string | null;
  fork: boolean;
};

export async function GET() {
  try {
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
