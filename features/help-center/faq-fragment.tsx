"use client";

import { useEffect } from "react";

export function FaqFragment() {
  useEffect(() => {
    function revealQuestion() {
      const hash = window.location.hash.slice(1);
      const question = document.getElementById(hash);
      if (!(question instanceof HTMLDetailsElement)) return;
      question.open = true;
      question.scrollIntoView({ block: "start" });
      question.querySelector("summary")?.focus({ preventScroll: true });
    }
    revealQuestion();
    window.addEventListener("hashchange", revealQuestion);
    return () => window.removeEventListener("hashchange", revealQuestion);
  }, []);
  return null;
}
