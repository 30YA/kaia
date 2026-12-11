import type { ReactNode } from "react";

export const formControl = "min-h-12 w-full min-w-0 rounded-panel border border-control bg-background px-3 py-2 text-foreground aria-invalid:border-error";

export function FormField({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return <div className="grid min-w-0 gap-1">
    <label htmlFor={id} className="text-label font-bold">{label}</label>
    {children}
    {error && <p id={`${id}-error`} className="text-label text-error" role="alert">{error}</p>}
  </div>;
}

export function fieldProps(id: string, error?: string) {
  return { id, name: id, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined };
}

export function focusField(form: HTMLFormElement, name: string) {
  const field = form.elements.namedItem(name);
  if (field instanceof HTMLElement) field.focus();
}
