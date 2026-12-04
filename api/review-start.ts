import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * The short review link of the test site. vercel.json rewrites /review on
 * 2027.eclectik.co to this function, which sends the browser on to
 * /#review=<code>: the fragment the review layer already reads and then
 * removes from the address bar (client/src/site2027/review/toegang.ts).
 *
 * Deliberate trade-off (Olivier, 4 December 2026): whoever knows the short
 * link gets in. The test site is noindex and only the three reviewers visit
 * it, and a link that can be typed and forwarded matters more than a secret
 * one. To require the long link again, remove the two /review rewrites from
 * vercel.json and delete this file.
 *
 * The function also exists at /api/review-start on every domain of the
 * project, so it checks the host itself and never answers outside the test site.
 */
export const REVIEW_HOSTS = ["2027.eclectik.co", "www.2027.eclectik.co"] as const;

// Same shape as codeUitHash in toegang.ts accepts.
const CODE_SHAPE = /^[A-Za-z0-9_-]{1,100}$/;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

// The public host of the request: the proxy header when there is one, else Host.
function requestHost(req: VercelRequest): string {
  const raw = first(req.headers["x-forwarded-host"]) || first(req.headers.host);
  return raw.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!(REVIEW_HOSTS as readonly string[]).includes(requestHost(req))) {
    return res.status(404).json({ error: "Not found" });
  }

  const code = process.env.REVIEW_CODE;
  if (!code || !CODE_SHAPE.test(code)) {
    // The code itself is never logged.
    console.error("REVIEW_CODE is missing or has a shape the review link cannot carry");
    return res.status(500).json({ error: "Server configuration error" });
  }

  res.setHeader("Location", `/#review=${code}`);
  return res.status(302).end();
}
