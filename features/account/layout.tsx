"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Menu, Store } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { BrandMark } from "@/components/ui/brand";
import { formatNumber } from "@/lib/format";
import { useAuthSession } from "../auth/session-provider";
import { LogoutAction } from "../auth/account-actions";
import { safeReturnUrl } from "../auth/redirect";
import { getUnreadCount } from "../notifications/service";
import { accountNavigation } from "./navigation";
import { AccountData, useAccountData } from "./data";
import { accountButton, AccountSkeleton } from "./ui";

function AccountNavigation({ close }: { close?: () => void }) {
  const pathname = usePathname();
  const { notifications } = useAccountData();
  const unread = getUnreadCount(notifications);
  return <nav aria-label="مسیرهای حساب کاربری" className="grid gap-1">
    {accountNavigation.map(({ href, label, icon: Icon }) => {
      const current = href === pathname;
      const active = current || href !== "/account" && pathname.startsWith(`${href}/`);
      return <Link key={href} href={href} prefetch={false} aria-current={current ? "page" : active ? "location" : undefined} onNavigate={close}
        className={`flex min-h-touch items-center gap-2.5 rounded-lg border-s-2 px-2.5 text-label hover:bg-hover ${active ? "border-accent bg-muted font-bold text-accent" : "border-transparent text-secondary"}`}>
        <Icon size={18} aria-hidden="true" />{label}
        {href === "/account/notifications" && unread > 0 && <span className="ms-auto rounded-full border border-control px-1.5 text-caption text-accent" aria-label={`${formatNumber(unread)} خوانده‌نشده`}>{formatNumber(unread)}</span>}
      </Link>;
    })}
    <div className="mt-2 grid gap-1 border-t border-border pt-2">
      <Link href="/products" onNavigate={close} className="flex min-h-touch items-center gap-2.5 rounded-lg px-3 text-label hover:bg-hover"><Store size={18} aria-hidden="true" />بازگشت به فروشگاه</Link>
      <LogoutAction onLogout={close} className="flex min-h-touch items-center gap-2.5 rounded-lg px-3 text-start text-label hover:bg-hover" />
    </div>
  </nav>;
}

function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const active = accountNavigation.find(({ href }) => href !== "/account" && (pathname === href || pathname.startsWith(`${href}/`))) ?? accountNavigation[0];
  const [openedFor, setOpenedFor] = useState<string>();
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    setOpenedFor(undefined);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  return <div className="shell grid gap-4 pt-3 pb-section lg:grid-cols-[228px_minmax(0,1fr)] lg:gap-5 lg:pt-5 xl:grid-cols-[244px_minmax(0,1fr)]">
    <aside aria-labelledby="account-sidebar-title" className="hidden self-start rounded-panel border border-border bg-surface p-3 lg:block lg:max-h-[calc(100dvh-120px)] lg:overflow-auto lg:sticky lg:top-24">
      <p id="account-sidebar-title" className="flex items-center gap-2 px-2 pt-2 pb-4 font-bold"><BrandMark className="w-9 text-accent" />حساب کاربری</p>
      <AccountNavigation />
      <BrandMark className="mx-auto mt-8 mb-2 w-10 text-accent opacity-65" />
    </aside>
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 lg:hidden">
        {pathname !== "/account" ? <Link href={pathname.startsWith(`${active.href}/`) ? active.href : "/account"} className="flex min-h-touch items-center gap-1 text-label text-muted-foreground"><ChevronRight size={17} aria-hidden="true" />{active.label}</Link>
          : <Link href="/products" className="flex min-h-touch items-center gap-1 text-label text-muted-foreground">فروشگاه<ArrowLeft size={16} aria-hidden="true" /></Link>}
        <button ref={trigger} type="button" className={accountButton} aria-haspopup="dialog" aria-expanded={openedFor === pathname} onClick={() => setOpenedFor(pathname)}><Menu size={18} aria-hidden="true" />منوی حساب</button>
      </div>
      {openedFor === pathname && <Modal title="منوی حساب" mode="sheet" viewKey="account-menu" onClose={close}><AccountNavigation close={close} /></Modal>}
      {children}
    </div>
  </div>;
}

function AccountRedirect() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const target = safeReturnUrl(pathname + window.location.search + window.location.hash);
    router.replace(`/auth?returnTo=${encodeURIComponent(target)}`);
  }, [pathname, router]);

  return null;
}

export function ProtectedAccount({ children }: { children: ReactNode }) {
  const { auth } = useAuthSession();
  if (auth.status !== "authenticated") return <>
    <AccountSkeleton shell />
    {auth.status !== "initializing" && <AccountRedirect />}
  </>;
  return <AccountData userId={auth.user.id} sessionId={auth.session.sessionId} key={auth.session.sessionId}><AccountShell>{children}</AccountShell></AccountData>;
}
