"use client";

import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { ShareIcon } from "@/components/ui/icons";

const COPIED_MESSAGE_MS = 2500;

type ShareButtonProps = {
  productId: string;
  productName: string;
};

/** Resolves to true when the link was copied, so the visitor needs to be told. */
async function shareLink(title: string, url: string): Promise<boolean> {
  // Typed as always present, but many desktop browsers do not have it.
  if ("share" in navigator) {
    try {
      await navigator.share({ title, url });
      return false;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return false;
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    // Blocked by the visitor, or missing because the page is not on https.
    return false;
  }
}

export function ShareButton({ productId, productName }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  async function handleClick() {
    const { origin, pathname } = window.location;
    if (!(await shareLink(productName, `${origin}${pathname}#${productId}`))) return;

    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
  }

  return (
    <>
      {/* Always present, because screen readers only announce changes inside an existing status. */}
      <span role="status" className="absolute top-[9px] right-12">
        {copied && (
          <span className="block rounded-lg bg-ink px-2.5 py-0.5 text-sm leading-[1.45] font-semibold text-surface">
            Link copied
          </span>
        )}
      </span>
      <IconButton
        size="lg"
        label={`Share ${productName}`}
        onClick={handleClick}
        className="absolute top-0 right-0.5 hover:bg-soft focus-visible:-outline-offset-4 active:bg-soft-active"
      >
        <ShareIcon />
      </IconButton>
    </>
  );
}
