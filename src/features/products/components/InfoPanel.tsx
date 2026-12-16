"use client";

import {
  createContext,
  type ComponentProps,
  type ReactNode,
  use,
  useId,
  useRef,
  useState,
} from "react";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/icons";

type PanelName = "producer" | "quality" | "origin" | "prepare";

type PanelContent = {
  title: string;
  text: string;
  details?: { label: string; value: string }[];
};

type InfoPanelState = {
  openPanel: PanelName | null;
  panelId: string;
  toggle: (panel: PanelName, opener: HTMLButtonElement) => void;
  close: () => void;
};

const InfoPanelContext = createContext<InfoPanelState | null>(null);

function useInfoPanel(): InfoPanelState {
  const state = use(InfoPanelContext);
  if (!state) throw new Error("Info panel parts must be inside InfoPanelProvider");
  return state;
}

/** Knows which panel is open. Wraps the card content, so Escape works from anywhere in the card. */
export function InfoPanelProvider({ children }: { children: ReactNode }) {
  const [openPanel, setOpenPanel] = useState<PanelName | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  function toggle(panel: PanelName, opener: HTMLButtonElement) {
    openerRef.current = opener;
    // Safari does not focus a button when it is clicked, and Escape needs focus inside the card.
    opener.focus();
    setOpenPanel(openPanel === panel ? null : panel);
  }

  function close() {
    setOpenPanel(null);
    openerRef.current?.focus();
  }

  return (
    <InfoPanelContext value={{ openPanel, panelId, toggle, close }}>
      <div
        className="flex flex-col gap-2"
        onKeyDown={(event) => {
          if (event.key === "Escape" && openPanel) close();
        }}
      >
        {children}
      </div>
    </InfoPanelContext>
  );
}

function usePanelButton(panel: PanelName) {
  const { openPanel, panelId, toggle } = useInfoPanel();
  const open = openPanel === panel;
  return {
    "aria-expanded": open,
    "aria-controls": open ? panelId : undefined,
    onClick: (event: { currentTarget: HTMLButtonElement }) => toggle(panel, event.currentTarget),
  } satisfies ComponentProps<"button">;
}

type InfoPanelButtonProps = { panel: PanelName; children: ReactNode };

/** A tab below the image. */
export function InfoPanelButton({ panel, children }: InfoPanelButtonProps) {
  return (
    <button
      type="button"
      {...usePanelButton(panel)}
      className="relative flex min-h-[34px] items-center justify-center gap-[5px] rounded-button bg-surface px-1 text-[15px] font-semibold before:absolute before:inset-x-0 before:-inset-y-[5px] not-aria-expanded:hover:bg-soft not-aria-expanded:active:bg-soft-active aria-expanded:bg-ink aria-expanded:text-surface aria-expanded:hover:bg-leaf-pressed aria-expanded:active:bg-leaf-hover"
    >
      {children}
    </button>
  );
}

export function InfoPanelIconButton({
  panel,
  label,
  children,
}: InfoPanelButtonProps & { label: string }) {
  return (
    <IconButton
      size="md"
      label={label}
      className="bg-surface text-leaf hover:bg-soft active:bg-soft-active"
      {...usePanelButton(panel)}
    >
      {children}
    </IconButton>
  );
}

type InfoPanelStageProps = {
  panels: Record<PanelName, PanelContent>;
  /** The controls that an open panel covers. */
  viewer: ReactNode;
  children: ReactNode;
};

/** The image area, with the open panel on top of the viewer. */
export function InfoPanelStage({ panels, viewer, children }: InfoPanelStageProps) {
  const { openPanel, panelId, close } = useInfoPanel();
  const panel = openPanel && panels[openPanel];

  return (
    <div className="relative h-60 overflow-hidden rounded-box bg-surface">
      <div inert={panel !== null}>{viewer}</div>
      {children}
      {panel && (
        <section
          id={panelId}
          aria-label={panel.title}
          className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto rounded-box bg-ink pt-1 pr-1 pb-3.5 pl-4 text-[15px] text-surface"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg leading-[1.45] font-bold">{panel.title}</h3>
            <IconButton
              size="lg"
              label="Close"
              onClick={close}
              className="hover:bg-leaf-pressed focus-visible:-outline-offset-4 focus-visible:outline-surface active:bg-leaf-hover"
            >
              <CloseIcon />
            </IconButton>
          </div>
          <p className="mr-3 text-[#e4eedc]">{panel.text}</p>
          {panel.details && (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
              {panel.details.map(({ label, value }) => (
                <div key={label} className="contents">
                  <dt className="text-[#c9dabf]">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}
    </div>
  );
}
