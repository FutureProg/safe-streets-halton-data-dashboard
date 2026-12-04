import type { ReactNode, Ref } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "cn";

/**
 * One button in a row that switches between modes: icon above label. Only the
 * active mode is marked (green border, ring and text, never a green fill, so
 * it doesn't read as a confirm button). Pressing the active one does nothing.
 */
export function ModeButton({
  icon,
  label,
  active,
  onSelect,
  onKeyDown,
  buttonRef,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  onSelect: () => void;
  onKeyDown?: (event: { key: string; preventDefault: () => void }) => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <Button
      ref={buttonRef}
      variant="outline"
      aria-pressed={active}
      // Roving focus: Tab lands on the active mode, arrows move between them.
      excludeFromTabOrder={!active}
      onPress={() => {
        if (!active) onSelect();
      }}
      onKeyDown={onKeyDown}
      className={cn(
        "h-auto min-h-14 min-w-21 shrink-0 flex-col gap-1 bg-card px-3 py-2 text-xs text-foreground shadow-xs hover:bg-muted",
        active &&
          "border-primary text-primary shadow-[0_0_0_1px_var(--primary)]",
      )}
    >
      <span className="size-4 [&_svg]:size-4">{icon}</span>
      {label}
    </Button>
  );
}

export default ModeButton;
