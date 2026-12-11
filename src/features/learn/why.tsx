"use client";

import { useId, useState, type ReactNode } from "react";
import { CONCEPTS, type Concept } from "@/content/concepts";

/**
 * A readout with a “Why?” beside it that opens a short card on the idea
 * behind it, under the readout. `children` gets the button, to put wherever
 * it reads best, usually after the readout's label.
 */
export function Why({ concept, children }: { concept: Concept; children: (button: ReactNode) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { title, body } = CONCEPTS[concept];

  const button = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      aria-label={`Why? ${title}`}
      onClick={() => setOpen((o) => !o)}
      className="ml-1.5 rounded-full px-1.5 text-xs font-medium text-muted underline decoration-neutral-300 underline-offset-2 hover:text-neutral-900 dark:decoration-neutral-600 dark:hover:text-white"
    >
      Why?
    </button>
  );

  return (
    <>
      {children(button)}
      {open && (
        <div id={id} className="rounded-lg bg-black/[0.03] p-3 leading-relaxed dark:bg-white/5">
          <p className="mb-1 font-medium text-neutral-900 dark:text-white">{title}</p>
          <p>{body}</p>
        </div>
      )}
    </>
  );
}
