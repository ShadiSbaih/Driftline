import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

export function StatsCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <Card className="p-2">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[15px] font-medium text-body-brown dark:text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex size-9 items-center justify-center rounded-full bg-sand-surface dark:bg-secondary">
          <Icon className="size-4 text-heading-charcoal dark:text-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-[44px] font-medium leading-[1.1] tracking-[-0.02em] text-ink-black dark:text-foreground">
          {value}
        </div>
      </CardContent>
    </Card>
  );
}
