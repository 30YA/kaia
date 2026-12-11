"use client";

import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { IconButton } from "@/components/ui/primitives";
import { formatDigits } from "@/lib/format";
import { accountNavigation } from "../account/navigation";
import type { AuthUser } from "./model";
import { authMessages } from "./model";
import { useAuthSession } from "./session-provider";

export function LogoutAction({ onLogout, className = "" }: { onLogout?: () => void; className?: string }) {
  const { signOut } = useAuthSession();
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  function cancel() {
    setConfirming(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  return (
    <>
      <button ref={trigger} type="button" className={className} aria-haspopup="dialog" onClick={() => { setFailed(false); setConfirming(true); }}>
        <LogOut size={17} aria-hidden="true" />خروج از حساب
      </button>
      {confirming && <Modal title="از حساب کاربریت خارج می‌شی؟" mode="dialog" viewKey="account-logout" onClose={cancel}
        footer={<div className="flex flex-wrap gap-2">
          <button type="button" className="action action-primary flex-1" onClick={() => {
            if (!signOut()) { setFailed(true); return; }
            setConfirming(false);
            onLogout?.();
          }}>خروج از حساب</button>
          <button type="button" data-initial-focus className="action border-control hover:bg-hover" onClick={cancel}>انصراف</button>
        </div>}>
        <p>محصولات سبد خرید و علاقه‌مندی‌هات حفظ می‌شن.</p>
        {failed && <p className="mt-3 text-label text-error" role="alert">{authMessages.storage}</p>}
      </Modal>}
    </>
  );
}

const headerPaths = new Set(["/account", "/account/orders", "/account/wishlist", "/account/addresses", "/account/support", "/account/settings"]);
const headerLinks = accountNavigation.filter(({ href }) => headerPaths.has(href));

const menuActionClass = "flex min-h-touch items-center gap-2 rounded-[calc(var(--radius)-3px)] px-2.5 text-start text-label hover:bg-hover";

function AccountIdentity({ user, divider = false }: { user: AuthUser; divider?: boolean }) {
  return <div className={`grid justify-items-start gap-0.5 px-2.5 py-2 text-label ${divider ? "border-b border-border" : ""}`}><strong>{user.displayName}</strong><bdi dir="ltr" className="text-caption text-muted-foreground">{formatDigits(user.maskedPhone)}</bdi></div>;
}

export function HeaderAccount() {
  const { auth } = useAuthSession();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const authenticated = auth.status === "authenticated";

  useEffect(() => {
    if (!open || !authenticated) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, authenticated]);

  if (auth.status === "initializing") return <span aria-hidden="true" className="hidden size-touch flex-none lg:block" />;
  if (!authenticated) return (
    <Link href="/auth" aria-label="حساب کاربری" data-account-entry className="hidden size-touch flex-none place-items-center rounded-lg hover:bg-hover lg:grid">
      <UserRound size={21} aria-hidden="true" />
    </Link>
  );

  return (
    <div ref={root} className="relative hidden lg:block" onBlur={(event) => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={(event) => {
      if (event.key === "Escape" && open && !(event.target instanceof HTMLElement && event.target.closest("dialog[open]"))) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <IconButton ref={trigger} label="حساب کاربری" aria-expanded={open} aria-controls={open ? "auth-account-dropdown" : undefined} onClick={() => setOpen(!open)}>
        <UserRound size={21} aria-hidden="true" /><span className="absolute end-2 top-2 size-[7px] rounded-full bg-accent" aria-hidden="true" />
      </IconButton>
      {open && <div id="auth-account-dropdown" className="absolute end-0 top-[calc(100%+6px)] z-1 grid max-h-[calc(100dvh-100px)] w-[230px] overflow-auto gap-0.5 rounded-panel border border-border bg-surface p-1.5 shadow-panel motion-safe:transition-[opacity,transform] motion-safe:duration-180 motion-safe:starting:translate-y-[3px] motion-safe:starting:opacity-[.72]" role="group" aria-label="حساب آزمایشی">
        <AccountIdentity user={auth.user} divider />
        {headerLinks.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={menuActionClass} onNavigate={() => setOpen(false)}>
          <Icon size={17} aria-hidden="true" />{label}
        </Link>)}
        <LogoutAction className={menuActionClass} onLogout={() => {
          setOpen(false);
          requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-account-entry]")?.focus({ preventScroll: true }));
        }} />
      </div>}
    </div>
  );
}

export function MobileAccount({ close }: { close: () => void }) {
  const { auth } = useAuthSession();
  if (auth.status === "initializing") return <span aria-hidden="true" className="flex min-h-[52px]" />;
  if (auth.status !== "authenticated") {
    return <Link href="/auth" onNavigate={close}><span className="flex items-center gap-2"><UserRound size={20} aria-hidden="true" />حساب کاربری</span></Link>;
  }

  return (
    <div className="flex-col py-[5px] [&>*]:self-stretch">
      <AccountIdentity user={auth.user} />
      {headerLinks.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={menuActionClass} onNavigate={close}>
        <Icon size={17} aria-hidden="true" />{label}
      </Link>)}
      <LogoutAction className={menuActionClass} onLogout={close} />
    </div>
  );
}
