"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function RouteAnnouncer() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const trans = useTranslations("Accessibility");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const didChangePage = previousPathname.current !== pathname;
    previousPathname.current = pathname;

    if (didChangePage && !window.location.hash) {
      // The header persists across client navigations. Start again before its links.
      window.scrollTo(0, 0);
      document.getElementById("skip-to-content")?.focus({ preventScroll: true });
    }

    setMessage(trans("page_changed", { title: document.title }));
  }, [pathname, trans]);

  return <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{message}</div>;
}
