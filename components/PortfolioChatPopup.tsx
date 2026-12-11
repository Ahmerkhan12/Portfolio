"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import PortfolioChat from "./PortfolioChat";

export default function PortfolioChatPopup() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60] flex flex-col items-end gap-3 sm:right-6">
      <div
        id="portfolio-chat-panel"
        ref={panel}
        tabIndex={-1}
        hidden={!open}
        className="w-[min(calc(100vw-2rem),27rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-3xl shadow-xl outline-none"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            close();
          }
        }}
      >
        {started && <PortfolioChat />}
      </div>
      <button
        ref={button}
        type="button"
        aria-label={open ? "Close chat" : "Ask about Ahmer"}
        aria-expanded={open}
        aria-controls="portfolio-chat-panel"
        className="grid size-12 place-items-center rounded-full bg-action text-white shadow-lg hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        onClick={() => {
          if (open) close();
          else {
            setStarted(true);
            setOpen(true);
          }
        }}
      >
        {open ? <X size={21} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
      </button>
    </div>
  );
}
