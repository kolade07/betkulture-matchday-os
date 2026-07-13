import "server-only";

const robotsCache = new Map<string, { fetchedAt: number; text: string }>();
const userAgent = "BetKultureMatchdayOS/1.0 (+https://betkulture-matchday-os.vercel.app)";

function originFor(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function pathFor(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/";
  }
}

function parseDisallowRules(robotsText: string) {
  const lines = robotsText.split(/\r?\n/);
  const rules: string[] = [];
  let applies = false;

  for (const raw of lines) {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) continue;
    const [key, ...rest] = line.split(":");
    const value = rest.join(":").trim();
    if (/^user-agent$/i.test(key)) {
      applies = value === "*" || /betkulture/i.test(value);
      continue;
    }
    if (applies && /^disallow$/i.test(key) && value) {
      rules.push(value);
    }
  }

  return rules;
}

async function getRobotsText(origin: string) {
  const cached = robotsCache.get(origin);
  if (cached && Date.now() - cached.fetchedAt < 24 * 36e5) return cached.text;

  const response = await fetch(`${origin}/robots.txt`, {
    headers: { "User-Agent": userAgent },
    next: { revalidate: 86400 },
  });
  if (!response.ok) return "";
  const text = await response.text();
  robotsCache.set(origin, { fetchedAt: Date.now(), text });
  return text;
}

export async function checkRobotsPolicy(url: string): Promise<"allowed" | "disallowed" | "unknown"> {
  if (url.startsWith("internal://")) return "allowed";
  const origin = originFor(url);
  if (!origin) return "unknown";

  try {
    const text = await getRobotsText(origin);
    if (!text) return "unknown";
    const targetPath = pathFor(url);
    const blocked = parseDisallowRules(text).some((rule) => rule === "/" || targetPath.startsWith(rule));
    return blocked ? "disallowed" : "allowed";
  } catch {
    return "unknown";
  }
}

export const robotsPolicyService = {
  checkRobotsPolicy,
  userAgent,
};
