"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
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

function TaskMenuButton({ taskType }: { taskType: TaskType }) {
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
      className="flex w-full items-center justify-between gap-2 rounded-card border border-border bg-card font-medium text-heading-charcoal surface-inset hover:bg-sand-surface dark:text-foreground"
      draggable
      onDragStart={onDragStart}
    >
      <div className="flex items-center gap-2">
        <Icon size={16} />
        {task.label}
      </div>
    </Button>
  );
}

export default function TaskMenu() {
  return (
    <aside className="h-full w-[320px] min-w-[320px] overflow-auto border-r border-border bg-stone-surface/50 px-4 py-3 dark:bg-card/40">
      <Accordion type="multiple" className="w-full" defaultValue={["extraction"]}>
        {groups.map((group) => (
          <AccordionItem key={group.value} value={group.value} className="border-border">
            <AccordionTrigger className="text-[14px] font-medium text-heading-charcoal hover:no-underline dark:text-foreground">
              {group.label}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-1.5">
              {group.tasks.map((taskType) => (
                <TaskMenuButton key={taskType} taskType={taskType} />
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </aside>
  );
}
