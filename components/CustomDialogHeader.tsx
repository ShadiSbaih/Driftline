import type { LucideIcon } from "lucide-react";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function CustomDialogHeader({
  icon: Icon,
  title,
  subTitle,
}: {
  icon: LucideIcon;
  title: string;
  subTitle?: string;
}) {
  return (
    <DialogHeader className="flex flex-row items-center gap-3 space-y-0 border-b border-border px-6 py-5 pr-12 text-left">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-stone-border bg-sand-surface dark:border-border dark:bg-secondary">
        <Icon size={18} className="stroke-ink-black dark:stroke-foreground" />
      </div>
      <div className="space-y-1">
        <DialogTitle className="text-[19px] font-medium leading-tight tracking-[-0.016em]">
          {title}
        </DialogTitle>
        {subTitle && (
          <DialogDescription className="text-sm text-muted-foreground">
            {subTitle}
          </DialogDescription>
        )}
      </div>
    </DialogHeader>
  );
}

export default CustomDialogHeader;
