import { X } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "./icon-button";

/**
 * A floating card over the diagram, with a header (a colour swatch, a title
 * and a subtitle, and a close button when `onClose` is given), its content,
 * and an optional footer. Position it from outside.
 */
export function Panel({
  label,
  title,
  subtitle,
  swatch,
  onClose,
  footer,
  compact = false,
  appear = true,
  className = "",
  children,
}: {
  /** What screen readers call the panel. */
  label: string;
  title: ReactNode;
  subtitle?: ReactNode;
  swatch?: string;
  onClose?: () => void;
  footer?: ReactNode;
  /** Less padding, for a panel that's a list. */
  compact?: boolean;
  /** Fades in as it opens, for a panel that comes and goes, such as the inspector for what's selected. */
  appear?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={`pointer-events-auto ${appear ? "animate-appear" : ""} rounded-2xl border border-black/10 bg-white/95 text-sm ${compact ? "p-2" : "p-4"} text-neutral-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-neutral-900/95 dark:text-neutral-200 ${className}`}
    >
      <header className={`flex items-center gap-2.5 ${compact ? "mb-1 px-2 pt-1" : "mb-4"}`}>
        {swatch && <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: swatch }} />}
        <h2
          title={typeof title === "string" ? title : undefined}
          className="min-w-0 truncate font-medium text-neutral-900 dark:text-white"
        >
          {title}
        </h2>
        {subtitle && <span className="shrink-0 text-muted">{subtitle}</span>}
        {onClose && (
          <IconButton label="Close" onClick={onClose} className="-mr-1 ml-auto">
            <X className="size-4" aria-hidden />
          </IconButton>
        )}
      </header>
      {children}
      {footer && <div className="mt-4">{footer}</div>}
    </section>
  );
}
