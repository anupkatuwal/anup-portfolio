// src/components/ScreenshotModal.jsx — a "View dashboard" button that opens a
// project screenshot in a native <dialog>. showModal() gives a real modal:
// focus moves inside, Tab stays inside, Esc closes, and the page behind is
// inert. Focus goes back to the button on close. Clicking the backdrop closes.
import React, { useId, useRef } from "react";
import { X } from "lucide-react";

export function ScreenshotModal({ src, alt, title, label = "View dashboard" }) {
  const dialogRef = useRef(null);
  const buttonRef = useRef(null);
  const headingId = useId();

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();
  const onDialogClick = (e) => {
    if (e.target === dialogRef.current) close(); // backdrop, not the content
  };

  return (
    <>
      <button ref={buttonRef} type="button" className="link shot-trigger" onClick={open}>
        {label}<span className="visually-hidden"> — {title}</span>
      </button>
      <dialog
        ref={dialogRef}
        className="shot-modal"
        aria-labelledby={headingId}
        onClick={onDialogClick}
        onClose={() => buttonRef.current?.focus()}
      >
        <div className="shot-modal-inner">
          <div className="shot-modal-head">
            <h3 id={headingId} className="shot-modal-title">{title}</h3>
            <button type="button" className="icon-btn" onClick={close} aria-label="Close dashboard screenshot" autoFocus>
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <img src={src} alt={alt} loading="lazy" decoding="async" />
        </div>
      </dialog>
    </>
  );
}
