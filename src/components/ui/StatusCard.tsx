import type { ReactNode } from "react";

type StatusCardProps = {
  icon?: ReactNode;
  title: string;
  message: string;
  /** A highlighted remark below the message. */
  note?: string;
  /** The button or link that gets the visitor moving again. */
  action: ReactNode;
};

export function StatusCard({ icon, title, message, note, action }: StatusCardProps) {
  return (
    <main className="grid flex-1 place-items-center px-4 pt-4 pb-12">
      <div className="w-full max-w-[400px] rounded-card border-2 border-leaf bg-frame p-2">
        <div className="rounded-box bg-surface p-6">
          {icon && <div className="mb-[19px]">{icon}</div>}
          <h1 className="mb-1 text-[30px] leading-[1.1] font-bold tracking-[-0.02em]">{title}</h1>
          <p className="text-muted">{message}</p>
          {note && <p className="mt-[18px] rounded-xl bg-note px-4 py-3">{note}</p>}
          <div className="mt-[22px]">{action}</div>
        </div>
      </div>
    </main>
  );
}
