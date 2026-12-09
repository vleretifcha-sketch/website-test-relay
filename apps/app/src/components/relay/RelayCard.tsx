import { cn } from "@/lib/utils";

export function RelayCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-card rounded-2xl p-4 shadow-card border border-border/70", className)}>
      {children}
    </div>
  );
}
