"use client";

import { MoreVertical, TrashIcon, Copy, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import TooltipWrapper from "@/components/TooltipWrapper";

export default function WorkflowActions({
  onDelete,
  onDuplicate,
  onSchedule,
}: {
  onDelete: () => void;
  onDuplicate: () => void;
  onSchedule: () => void;
}) {
  return (
    <DropdownMenu>
      <TooltipWrapper content="More actions">
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <MoreVertical size={18} />
          </Button>
        </DropdownMenuTrigger>
      </TooltipWrapper>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive flex items-center gap-2"
          onSelect={onDelete}
        >
          <TrashIcon size={16} />
          Delete
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex items-center gap-2"
          onSelect={onDuplicate}
        >
          <Copy size={16} />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex items-center gap-2"
          onSelect={onSchedule}
        >
          <Clock size={16} />
          Schedule
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
