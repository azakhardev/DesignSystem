import { CheckIcon, ChevronRightIcon, CircleDotIcon } from "lucide-react";
import { createContext, use, useEffect, useId, useRef, useState } from "react";

import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useOnClickOutside } from "../../hooks/useOnClickOutside";
import Slot from "../../lib/Slot";
import { cn } from "../../lib/utils";
import styles from "./Dropdown.module.css";

type DropdownContextType = {
  anchorName: string;
  id: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  triggerAction: "click" | "hover";
};

const DropdownContextType = createContext<DropdownContextType | null>(null);

function useDropdown() {
  const context = use(DropdownContextType);
  if (!context)
    throw new Error(
      "Components like DropdownTrigger, DropdownItem and DropdownMenu must be used within <Dropdown> component.",
    );
  return context;
}

interface DropdownProps extends React.ComponentProps<"div"> {
  onOpenChange?: (v: boolean) => void;
  open?: boolean;
  triggerAction?: "click" | "hover";
}

function Dropdown({
  children,
  className,
  onOpenChange,
  open,
  style,
  triggerAction = "click",
  ...props
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState<boolean>(open ?? false);
  const id = useId();
  const anchorName = `--dropdown-${id.replace(/\W/g, "")}`;

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isControlled = open !== undefined;

  function handleOpen(v: boolean) {
    if (!isControlled) {
      setIsOpen(v);
    }
    onOpenChange?.(v);
  }

  const dropdownIsOpen = isControlled ? open : isOpen;

  function handleMouseEnter() {
    if (triggerAction !== "hover") return;
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    handleOpen(true);
  }

  function handleMouseLeave() {
    if (triggerAction !== "hover") return;
    hoverTimeoutRef.current = setTimeout(() => {
      handleOpen(false);
    }, 250);
  }

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  return (
    <DropdownContextType.Provider
      value={{
        anchorName,
        id,
        onOpenChange: handleOpen,
        open: dropdownIsOpen,
        triggerAction,
      }}
    >
      <div
        className={cn("relative flex flex-col gap-1", className)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ anchorName, ...style } as React.CSSProperties}
        {...props}
      >
        {children}
      </div>
    </DropdownContextType.Provider>
  );
}

interface DropdownTriggerProps extends React.ComponentProps<"button"> {
  /**
   * Uses React composition capabilities to merge components
   */
  asChild?: boolean;
}

function DropdownTrigger({
  asChild,
  children,
  className,
  onClick,
  ...props
}: DropdownTriggerProps) {
  const { id, onOpenChange, open, triggerAction } = useDropdown();

  const Comp = asChild ? Slot : "button";

  function handleClick(ev: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(ev);

    if (triggerAction === "click") {
      onOpenChange(!open);
    }
  }

  return (
    <Comp
      aria-expanded={open}
      aria-haspopup="menu"
      className={cn(
        "p-2 bg-surface hover:bg-surface-secondary rounded-md border transition-all border-border-strong",
        className,
      )}
      data-dropdown-trigger={id}
      onClick={handleClick}
      type="button"
      {...props}
    >
      {children}
    </Comp>
  );
}

type DropdownItemProps<T extends React.ElementType> = {
  active?: boolean;
  as?: T;
  showIcon?: boolean;
  icon?: React.ReactNode;
  variant?: "button" | "link" | "checkbox" | "radio";
} & React.ComponentProps<T>;

function DropdownItem<T extends React.ElementType = "button">({
  active,
  as,
  children,
  className,
  icon,
  showIcon,
  variant = "button",
  ...props
}: DropdownItemProps<T>) {
  const Component = as ?? "button";

  const role =
    variant === "checkbox"
      ? "menuitemcheckbox"
      : variant === "radio"
        ? "menuitemradio"
        : "menuitem";

  const isButton = Component === "button";

  return (
    <Component
      aria-checked={
        variant === "checkbox" || variant === "radio" ? active : undefined
      }
      className={cn(
        "px-2 py-1 gap-2 flex flex-row items-center justify-between text-nowrap group hover:bg-surface-secondary focus:bg-surface-secondary outline-hidden",
        active && "font-bold",
        props.disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
      role={role}
      type={isButton ? "button" : undefined}
      {...props}
    >
      {children}

      {showIcon && (
        <div className="flex items-center justify-center w-5 h-5">
          {icon ? (
            icon
          ) : (
            <>
              {variant === "link" && <ChevronRightIcon className="w-4 h-4" />}
              {(variant === "button" || variant === "checkbox") && active && (
                <CheckIcon className="w-4 h-4" />
              )}
              {variant === "radio" && active && (
                <CircleDotIcon className="w-4 h-4" />
              )}
            </>
          )}
        </div>
      )}
    </Component>
  );
}

interface DropdownMenuProps extends React.ComponentProps<"div"> {
  /**
   * Side of the trigger and alignment with it. Flips to the other side when there is no room.
   */
  position?: `${"bottom" | "left" | "right" | "top"}-${"center" | "end" | "start"}`;
}

function DropdownMenu({
  children,
  className,
  position = "bottom-start",
  style,
  ...props
}: DropdownMenuProps) {
  const { anchorName, id, onOpenChange, open } = useDropdown();
  const ref = useRef<HTMLDivElement>(null);

  useOnClickOutside(ref, (ev) => {
    // The trigger closes the menu itself; closing it here would make the click reopen it
    const isTrigger = (ev.target as Element).closest(
      `[data-dropdown-trigger="${id}"]`,
    );
    if (!isTrigger) onOpenChange(false);
  });
  useEscapeKey(() => onOpenChange(false));

  useEffect(() => {
    if (!open) return;

    function handleArrowKey(ev: KeyboardEvent) {
      if (!ref.current) return;

      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();

        const items = Array.from(
          ref.current.querySelectorAll('[role^="menuitem"]'),
        ) as HTMLElement[];

        if (!items.length) return;

        const currentIndex = items.indexOf(
          document.activeElement as HTMLElement,
        );
        let nextIndex = 0;

        if (ev.key === "ArrowDown") {
          nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        } else if (ev.key === "ArrowUp") {
          nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        }

        items[nextIndex]?.focus();
      }
    }

    document.body.addEventListener("keydown", handleArrowKey);

    return () => {
      document.body.removeEventListener("keydown", handleArrowKey);
    };
  }, [open]);

  if (!open) return null;

  const [side, align] = position.split("-");

  return (
    <div
      aria-orientation="vertical"
      className={cn(
        "flex flex-col p-1 gap-1 bg-surface rounded-sm border border-border shadow-sm z-20 min-w-max",
        styles.menu,
        className,
      )}
      data-align={align}
      data-side={side}
      ref={ref}
      role="menu"
      style={{ positionAnchor: anchorName, ...style } as React.CSSProperties}
      tabIndex={-1}
      {...props}
    >
      {children}
    </div>
  );
}

export { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger };
export type { DropdownItemProps, DropdownProps, DropdownTriggerProps };
