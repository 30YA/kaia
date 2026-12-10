"use client";

import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { toastRegion } from "./toast";
import { BrandMark } from "./brand";
import { IconButton } from "./primitives";

const modalPlacement = {
  drawer: "inset-y-0 end-0 start-auto m-0 h-dvh max-h-none w-full max-w-[440px] border-y-0 border-e-0 motion-safe:open:animate-drawer-in",
  dialog: "inset-0 m-auto max-h-[min(86dvh,760px)] w-[calc(100%-32px)] max-w-[720px] rounded-panel motion-safe:open:animate-dialog-in",
  viewer: "inset-0 m-auto max-h-[94dvh] w-[calc(100%-24px)] max-w-[1080px] rounded-panel motion-safe:open:animate-dialog-in",
  sheet: "inset-x-0 top-auto bottom-0 mx-auto mt-auto mb-0 max-h-[min(88dvh,780px)] w-full max-w-xl rounded-t-xl border-b-0 motion-safe:open:animate-dialog-in",
};

export function Modal({ title, mode, viewKey, onClose, feedback, footer, children }: {
  title: string;
  mode: keyof typeof modalPlacement;
  viewKey: string;
  onClose: () => void;
  feedback?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const initialFocus = dialog?.querySelector<HTMLElement>("[data-initial-focus]")
      ?? dialog?.querySelector<HTMLElement>("[data-modal-close]");
    initialFocus?.focus({ preventScroll: true });
    const body = dialog?.querySelector("[data-modal-body]");
    if (body) body.scrollTop = 0;
  }, [viewKey]);

  return (
    <dialog
      className={`modal fixed overflow-hidden border border-border bg-surface p-0 text-foreground shadow-panel backdrop:bg-[var(--backdrop)] open:flex ${modalPlacement[mode]}`}
      ref={ref}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing ||
            event.target instanceof Element && event.target.closest("dialog") !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="flex w-full min-w-0 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-border bg-muted px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 wide:px-5">
          <h2 id={titleId} className="flex items-center gap-2.5 text-[clamp(1.25rem,3.5vw,1.65rem)]"><BrandMark className="w-8 shrink-0 text-accent" />{title}</h2>
          <IconButton label="بستن" data-modal-close onClick={onClose}><X aria-hidden="true" size={22} /></IconButton>
        </header>
        <div data-modal-body className="flex min-h-0 flex-auto flex-col overflow-auto overscroll-contain px-4 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] wide:ps-[max(20px,env(safe-area-inset-right))] wide:pe-[max(20px,env(safe-area-inset-left))]" key={viewKey}>{children}</div>
        {footer && <footer className="shrink-0 border-t border-border bg-muted px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">{footer}</footer>}
        <div className={toastRegion} role="status">{feedback}</div>
      </div>
    </dialog>
  );
}
