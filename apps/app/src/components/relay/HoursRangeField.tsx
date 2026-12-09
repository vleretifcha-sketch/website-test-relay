import { cn } from "@/lib/utils";

export function HoursRangeField({
  startId,
  endId,
  startLabel,
  endLabel,
  start,
  end,
  onStartChange,
  onEndChange,
  className,
}: {
  startId: string;
  endId: string;
  startLabel: string;
  endLabel: string;
  start: string;
  end: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-9 max-h-9 min-w-0 flex-1 items-center overflow-hidden rounded-md border border-input bg-background px-2",
        className
      )}
    >
      <label htmlFor={startId} className="sr-only">
        {startLabel}
      </label>
      <input
        id={startId}
        type="time"
        value={start}
        onChange={(e) => onStartChange(e.target.value)}
        className="h-7 max-h-7 min-w-0 flex-1 border-0 bg-transparent px-1.5 text-sm leading-none outline-none focus-visible:ring-0"
      />
      <span className="text-muted-foreground text-xs px-1 shrink-0" aria-hidden>
        –
      </span>
      <label htmlFor={endId} className="sr-only">
        {endLabel}
      </label>
      <input
        id={endId}
        type="time"
        value={end}
        onChange={(e) => onEndChange(e.target.value)}
        className="h-7 max-h-7 min-w-0 flex-1 border-0 bg-transparent px-1.5 text-sm leading-none outline-none focus-visible:ring-0"
      />
    </div>
  );
}
