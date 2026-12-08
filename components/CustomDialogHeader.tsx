import type { LucideIcon } from "lucide-react";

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
    <div className="flex items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
        <Icon size={24} className="stroke-primary" />
      </div>
      <div>
        <p className="text-lg font-semibold">{title}</p>
        {subTitle && <p className="text-sm text-muted-foreground">{subTitle}</p>}
      </div>
    </div>
  );
}

export default CustomDialogHeader;
