"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskRegistry } from "@/lib/workflow/task/registry";
import { TaskType } from "@/types/task";

type TaskMenuGroup = {
  value: string;
  label: string;
  tasks: TaskType[];
};

// NOTE: the tutorial lists Launch Browser in the extraction group, but it is
// the entry-point task and entry-point tasks are hidden from the menu, so it
// is filtered out by TaskMenuButton below instead of being listed here.
const groups: TaskMenuGroup[] = [
  {
    value: "extraction",
    label: "Extraction",
    tasks: [TaskType.PAGE_TO_HTML, TaskType.EXTRACT_TEXT_FROM_ELEMENT],
  },
  {
    value: "user-interactions",
    label: "User Interactions",
    tasks: [
      TaskType.FILL_INPUT,
      TaskType.CLICK_ELEMENT,
      TaskType.WAIT_FOR_ELEMENT,
      TaskType.NAVIGATE_TO_URL,
      TaskType.SCROLL_TO_ELEMENT,
    ],
  },
  {
    value: "data-storage",
    label: "Data storage",
    tasks: [
      TaskType.READ_PROPERTY_FROM_JSON,
      TaskType.ADD_PROPERTY_TO_JSON,
      TaskType.EXTRACT_DATA_WITH_AI,
    ],
  },
  {
    value: "result-delivery",
    label: "Result delivery",
    tasks: [TaskType.DELIVER_VIA_WEBHOOK],
  },
];

function TaskMenuButton({
  taskType,
  onAddTask,
}: {
  taskType: TaskType;
  onAddTask: (taskType: TaskType) => void;
}) {
  const task = TaskRegistry[taskType];
  // Entry-point tasks are never offered in the menu.
  if (task.isEntryPoint) return null;
  const Icon = task.icon;

  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData("application/reactflow", taskType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <Button
      variant="secondary"
      title="Click to add or drag onto canvas"
      onClick={() => onAddTask(taskType)}
      className="group flex w-full items-center justify-between gap-2 rounded-card border border-border bg-card px-3 font-medium text-heading-charcoal surface-inset hover:bg-sand-surface hover:text-ink-black dark:text-foreground dark:hover:bg-accent dark:hover:text-foreground"
      draggable
      onDragStart={onDragStart}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Icon size={16} className="shrink-0" />
        <span className="truncate">{task.label}</span>
      </div>
      <Plus size={14} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-70" />
    </Button>
  );
}

export default function TaskMenu({
  onAddTask,
}: {
  onAddTask: (taskType: TaskType) => void;
}) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const filteredTasks = useMemo(() => {
    if (!trimmed) return [];
    return groups
      .flatMap((g) => g.tasks)
      .filter((type) => {
        const task = TaskRegistry[type];
        return !task.isEntryPoint && task.label.toLowerCase().includes(trimmed);
      });
  }, [trimmed]);

  return (
    <aside className="flex h-full w-[260px] min-w-[260px] shrink-0 flex-col overflow-hidden border-r border-border bg-stone-surface/50 dark:bg-card/40">
      <div className="border-b border-border p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks..."
            className="h-8 bg-card pl-8 text-xs"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Click to add or drag onto canvas
        </p>
      </div>
      <div className="flex-1 overflow-auto px-3 py-2">
        {trimmed ? (
          filteredTasks.length > 0 ? (
            <div className="flex flex-col gap-1.5 py-1">
              {filteredTasks.map((taskType) => (
                <TaskMenuButton
                  key={taskType}
                  taskType={taskType}
                  onAddTask={onAddTask}
                />
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No tasks match &ldquo;{query}&rdquo;
            </p>
          )
        ) : (
          <Accordion
            type="multiple"
            className="w-full"
            defaultValue={["extraction", "user-interactions"]}
          >
            {groups.map((group) => (
              <AccordionItem key={group.value} value={group.value} className="border-border">
                <AccordionTrigger className="py-2.5 text-[13px] font-medium text-heading-charcoal hover:no-underline dark:text-foreground">
                  {group.label}
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-1.5 pb-3">
                  {group.tasks.map((taskType) => (
                    <TaskMenuButton
                      key={taskType}
                      taskType={taskType}
                      onAddTask={onAddTask}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-sky-blue" /> Page
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-honey" /> Text
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-plum-violet" /> Key
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-coral-pink" /> Select
        </span>
      </div>
    </aside>
  );
}
