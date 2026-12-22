import { EmailMessage } from "cloudflare:email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY_BYTES = 32_768;

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "script-src 'self' https://static.cloudflareinsights.com",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self' https://cloudflareinsights.com",
  ].join("; "),
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function json(data, status = 200) {
  return withSecurityHeaders(
    new Response(JSON.stringify(data), {
      status,
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        "Cache-Control": "no-store",
      },
    }),
  );
}

function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function sanitizeHeader(value) {
  return trim(value).replace(/[\r\n]+/g, " ").slice(0, 200);
}

function isValidEmail(value) {
  return EMAIL_RE.test(value);
}

function rfc5322Date(date = new Date()) {
  return date.toUTCString().replace("GMT", "+0000");
}

function messageId() {
  const id = crypto.randomUUID();
  return `<${id}@briocommerce.com>`;
}

function encodeBody(text) {
  return text.replace(/\r?\n/g, "\r\n");
}

function buildMime({ from, to, replyTo, subject, body }) {
  const headers = [
    `From: ${from}`,
    `To: ${to}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${subject}`,
    `Date: ${rfc5322Date()}`,
    `Message-ID: ${messageId()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
  ];
  return `${headers.join("\r\n")}\r\n\r\n${encodeBody(body)}\r\n`;
}

async function readJson(request) {
  const length = Number(request.headers.get("content-length") || "0");
  if (length > MAX_BODY_BYTES) {
    return { error: json({ ok: false, error: "Request is too large." }, 413) };
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return { error: json({ ok: false, error: "Send a JSON body." }, 400) };
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { error: json({ ok: false, error: "Send a JSON object." }, 400) };
  }

  return { payload };
}

async function sendInquiry(env, { replyTo, subject, body }) {
  const from = trim(env.BRIO_FROM) || "inquiries@briocommerce.com";
  const to = trim(env.BRIO_TO) || "questions@briocommerce.com";

  if (!env.BRIO_EMAIL || typeof env.BRIO_EMAIL.send !== "function") {
    return json({ ok: false, error: "delivery_failed" }, 502);
  }

  try {
    const raw = buildMime({ from, to, replyTo, subject, body });
    const message = new EmailMessage(from, to, raw);
    await env.BRIO_EMAIL.send(message);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: "delivery_failed" }, 502);
  }
}

async function handleContact(request, env) {
  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;

  const name = trim(parsed.payload.name);
  const email = trim(parsed.payload.email);
  const appUrl = trim(parsed.payload.appUrl);
  const message = trim(parsed.payload.message);
  const website = trim(parsed.payload.website);

  if (website) return json({ ok: true });

  if (!name) return json({ ok: false, error: "Enter your name." }, 400);
  if (!isValidEmail(email)) {
    return json({ ok: false, error: "Enter a valid work email." }, 400);
  }
  if (!appUrl && !message) {
    return json(
      { ok: false, error: "Share your Shopify app name or URL, or a short message." },
      400,
    );
  }

  const safeName = sanitizeHeader(name);
  const body = [
    "Confidential acquisition inquiry",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Shopify app: ${appUrl || "Not specified"}`,
    `Message: ${message || "Not specified"}`,
  ].join("\n");

  return sendInquiry(env, {
    replyTo: email,
    subject: `Confidential acquisition inquiry — ${safeName}`,
    body,
  });
}

async function handleInvest(request, env) {
  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;

  const name = trim(parsed.payload.name);
  const email = trim(parsed.payload.email);
  const preference = trim(parsed.payload.preference);
  const minInvestment = trim(parsed.payload.minInvestment);
  const maxInvestment = trim(parsed.payload.maxInvestment);
  const experience = trim(parsed.payload.experience);
  const website = trim(parsed.payload.website);

  if (website) return json({ ok: true });

  if (!name) return json({ ok: false, error: "Enter your name." }, 400);
  if (!isValidEmail(email)) {
    return json({ ok: false, error: "Enter a valid email address." }, 400);
  }

  const safeName = sanitizeHeader(name);
  const body = [
    "Investor inquiry",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Investment preference: ${preference || "Not specified"}`,
    `Minimum investment interest: ${minInvestment || "Not specified"}`,
    `Maximum investment interest: ${maxInvestment || "Not specified"}`,
    `Investment experience: ${experience || "Not specified"}`,
  ].join("\n");

  return sendInquiry(env, {
    replyTo: email,
    subject: `Investor inquiry — ${safeName}`,
    body,
  });
}

async function handleApi(request, env, pathname) {
  if (request.method === "OPTIONS") {
    return withSecurityHeaders(new Response(null, { status: 204 }));
  }

  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed." }, 405);
  }

  if (pathname === "/api/contact") return handleContact(request, env);
  if (pathname === "/api/invest") return handleInvest(request, env);
  return json({ ok: false, error: "Not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact" || url.pathname === "/api/invest" || url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url.pathname);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResponse);
  },
};
