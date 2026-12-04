// src/components/CopyEmailButton.jsx — copies SITE.email (the address shown on
// the page) to the clipboard and says "Copied" for two seconds. Used in the
// hero and beside the LinkedIn / GitHub links in the contact section.
import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useContent } from "../context/ContentContext";

// Older browsers and non-secure contexts have no navigator.clipboard.
function legacyCopy(text) {
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  el.remove();
  return ok;
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* permission denied — try the fallback */
    }
  }
  return legacyCopy(text);
}

export function CopyEmailButton({ className = "btn btn-secondary" }) {
  const { SITE = {} } = useContent();
  const email = SITE.email || "contact@anup-katuwal.com.np";
  const [state, setState] = useState("idle"); // idle | copied | failed

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(t);
  }, [state]);

  const onClick = async () => setState((await copyText(email)) ? "copied" : "failed");
  const Icon = state === "copied" ? Check : Copy;
  const label = state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy email";

  return (
    <>
      <button type="button" className={className} onClick={onClick}>
        <Icon size={18} strokeWidth={1.5} aria-hidden="true" /> {label}
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state === "copied" ? `Copied ${email} to the clipboard` : state === "failed" ? `Copy failed. The email is ${email}` : ""}
      </span>
    </>
  );
}
