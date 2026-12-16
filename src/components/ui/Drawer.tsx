"use client";

import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/icons";

type DrawerProps = {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
};

/** Stops the page from scrolling, and fills the space of its scrollbar so nothing moves sideways. */
function lockPageScroll() {
  const { style, clientWidth } = document.documentElement;
  const scrollbarWidth = window.innerWidth - clientWidth;
  style.overflow = "hidden";
  style.paddingRight = `${scrollbarWidth}px`;

  return () => {
    style.overflow = "";
    style.paddingRight = "";
  };
}

/**
 * A modal panel on the right, open for as long as it is mounted. The native dialog keeps focus inside
 * and gives it back to the button that had it before.
 */
export function Drawer({ title, closeLabel, onClose, children }: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();

  // A layout effect, because its cleanup runs while the dialog is still on the page. Removing an open
  // dialog without closing it would lose the focus.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const unlockPageScroll = lockPageScroll();
    dialog?.showModal();

    return () => {
      dialog?.close();
      unlockPageScroll();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Escape, or the back gesture on Android.
      onCancel={onClose}
      // The content fills the dialog, so only the backdrop has the dialog itself as the target. The
      // press has to start there too, or selecting text and letting go outside would close it.
      onPointerDown={(event) => {
        pressedOutsideRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutsideRef.current && event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[400px] translate-x-0 overflow-hidden bg-surface text-ink transition-transform duration-200 ease-out backdrop:bg-ink/55 backdrop:transition-opacity backdrop:duration-200 starting:translate-x-full starting:backdrop:opacity-0"
    >
      <div className="flex h-full flex-col overflow-y-auto overscroll-contain px-[22px] pt-[18px] pb-6">
        <div className="flex flex-none items-center justify-between">
          <h2 id={titleId} className="text-2xl leading-[1.45] font-bold tracking-[-0.01em]">
            {title}
          </h2>
          <IconButton
            size="lg"
            label={closeLabel}
            onClick={onClose}
            className="hover:bg-soft active:bg-soft-active"
          >
            <CloseIcon size={24} />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
