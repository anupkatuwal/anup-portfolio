// src/lib/contact.js — one place that builds the site's mailto: link.
// SITE.emails lists every inbox that should receive mail from the site;
// SITE.email (the address shown on the page) is the fallback, so an older
// SITE object saved through /admin without `emails` still works.

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function siteEmails(site = {}) {
  const list = Array.isArray(site.emails) && site.emails.length ? site.emails : [site.email];
  return [...new Set(list.map((e) => (typeof e === "string" ? e.trim() : "")).filter((e) => EMAIL_RE.test(e)))];
}

// "mailto:a@x.com?cc=b@y.com" — avoids comma-separated To parsing issues in Outlook/mobile clients.
export function mailtoHref(site) {
  const [primary, ...cc] = siteEmails(site);
  if (!primary) return "mailto:";
  return cc.length ? `mailto:${primary}?cc=${cc.join(",")}` : `mailto:${primary}`;
}
