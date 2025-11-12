import clsx from "clsx";

interface Props {
  status: "idle" | "loading" | "ready" | "error";
  label?: string;
}

const map: Record<Props["status"], { text: string; className: string }> = {
  idle: { text: "Idle", className: "bg-gray-600" },
  loading: { text: "Loading model", className: "bg-amber-600" },
  ready: { text: "Model ready", className: "bg-emerald-600" },
  error: { text: "Model error", className: "bg-rose-600" }
};

export function StatusPill({ status, label }: Props) {
  const item = map[status];
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-white",
        item.className
      )}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-50" />
        <span className="relative inline-flex size-2 rounded-full bg-white" />
      </span>
      {label ?? item.text}
    </span>
  );
}
