import type { ReactNode } from "react";

type StatusCardProps = {
  title: string;
  message: string;
  /** The button or link that gets the visitor moving again. */
  action: ReactNode;
};

export function StatusCard({ title, message, action }: StatusCardProps) {
  return (
    <main className="grid flex-1 place-items-center px-4 pt-4 pb-12">
      <div className="w-full max-w-[400px] rounded-card border-2 border-leaf bg-frame p-2">
        <div className="rounded-box bg-surface p-6">
          <h1 className="mb-1 text-[30px] leading-[1.1] font-bold tracking-[-0.02em]">{title}</h1>
          <p className="mb-[22px] text-muted">{message}</p>
          {action}
        </div>
      </div>
    </main>
  );
}
