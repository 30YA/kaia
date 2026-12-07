import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string };

export function IconButton({ label, className = "", children, ...props }: IconButtonProps) {
  return <button type="button" className={`relative inline-grid size-touch flex-none place-items-center rounded-lg hover:bg-hover motion-safe:transition-colors motion-safe:duration-180 ${className}`} aria-label={label} title={label} {...props}>{children}</button>;
}

export function ArrowLink({ href, children, className = "inline-flex min-h-touch shrink-0 items-center gap-2 text-label hover:underline underline-offset-[5px] max-wide:text-caption" }: { href: string; children: ReactNode; className?: string }) {
  const content = <>{children}<ArrowLeft aria-hidden="true" size={17} /></>;
  return href.startsWith("#")
    ? <a href={href} className={className}>{content}</a>
    : <Link href={href} className={className} prefetch={false}>{content}</Link>;
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <div className="grid justify-items-center gap-2 py-9 text-center [&>svg]:mb-1.5 [&>svg]:text-accent">{icon}<h3>{title}</h3><p className="text-muted-foreground">{children}</p></div>;
}
