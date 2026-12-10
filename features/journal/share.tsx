"use client";

import { Copy, Share2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const subscribeToShareSupport = () => () => {};
const browserCanShare = () => typeof navigator.share === "function";
const serverCanShare = () => false;

export function ArticleShare({ title, path }: { title: string; path: string }) {
  const canShare = useSyncExternalStore(subscribeToShareSupport, browserCanShare, serverCanShare);
  const [status, setStatus] = useState("");
  const [manualLink, setManualLink] = useState("");
  const manualInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (manualLink) {
      manualInput.current?.focus();
      manualInput.current?.select();
    }
  }, [manualLink]);

  function articleUrl() {
    return new URL(path, window.location.origin).href;
  }

  async function copy() {
    const url = articleUrl();
    try {
      await navigator.clipboard.writeText(url);
      setManualLink("");
      setStatus("پیوند مقاله کپی شد.");
    } catch {
      setManualLink(url);
      setStatus("کپی خودکار ممکن نبود. پیوند زیر را کپی کن.");
      manualInput.current?.focus();
      manualInput.current?.select();
    }
  }

  async function share() {
    try {
      await navigator.share({ title, url: articleUrl() });
      setStatus("پیوند مقاله به اشتراک گذاشته شد.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("اشتراک‌گذاری ممکن نبود. می‌توانی پیوند را کپی کنی.");
    }
  }

  return (
    <section className="border-y border-border py-4" aria-labelledby="article-share-title">
      <h2 id="article-share-title" className="text-lg">اشتراک‌گذاری مقاله</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="action border-control hover:border-accent" onClick={copy}><Copy size={17} aria-hidden="true" />کپی پیوند</button>
        {canShare && <button type="button" className="action border-control hover:border-accent" onClick={share}><Share2 size={17} aria-hidden="true" />اشتراک‌گذاری</button>}
      </div>
      {manualLink && <input className="mt-3 min-h-touch w-full rounded-lg border border-control bg-background px-3 text-label" ref={manualInput}
        aria-label="پیوند مقاله برای کپی" dir="ltr" readOnly value={manualLink} />}
      <p role="status" className="mt-2 min-h-[1.6em] text-label text-muted-foreground">{status}</p>
    </section>
  );
}
