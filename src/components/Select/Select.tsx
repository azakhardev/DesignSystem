import { ChevronDown } from "lucide-react";
import {
  createContext,
  type Ref,
  use,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { useIsMobile } from "../../hooks/useIsMobile";
import { useOnClickOutside } from "../../hooks/useOnClickOutside";
import { renderSlotContent } from "../../lib/renderSlotContent";
import Slot from "../../lib/Slot";
import { cn } from "../../lib/utils";
import styles from "./Select.module.css";

type SelectContextType = {
  anchorName: string;
  value: string | string[];
  onSelect: (v: string) => void;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  mode: "single" | "multiple";
};

const SelectContext = createContext<SelectContextType | null>(null);

function useSelectContext() {
  const context = use(SelectContext);

  if (!context) {
    throw new Error(
      "Select Components like SelectTrigger, SelectContent and SelectItem must be used inside the Select component ",
    );
  }

  return context;
}

interface SelectProps extends Omit<
  React.ComponentProps<"div">,
  "onSelect" | "value" | "ref"
> {
  mode?: "single" | "multiple";
  name?: string;
  onSelect?: (value: string | string[]) => void;
  ref?: Ref<HTMLInputElement>;
  value?: string | string[];
}

function Select({
  children,
  className,
  mode = "single",
  name,
  onSelect,
  ref,
  style,
  value,
  ...props
}: SelectProps) {
  const [internalValue, setInternalValue] = useState<string | string[]>(
    mode === "multiple" ? [] : "",
  );
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const anchorName = `--select-${useId().replace(/\W/g, "")}`;

  // Includes the trigger, which closes the list itself
  useOnClickOutside(wrapperRef, () => setIsOpen(false));

  const selectValue = value !== undefined ? value : internalValue;

  function handleValueSelect(v: string) {
    let newValue: string | string[];

    if (mode === "multiple") {
      const arr = Array.isArray(selectValue) ? selectValue : [];

      if (arr.includes(v)) {
        newValue = arr.filter((item) => item !== v);
      } else {
        newValue = [...arr, v];
      }
    } else {
      newValue = v;
    }

    setInternalValue(newValue);
    if (onSelect) onSelect(newValue);
  }

  return (
    <SelectContext.Provider
      value={{
        anchorName,
        mode: mode,
        onOpenChange: setIsOpen,
        onSelect: handleValueSelect,
        open: isOpen,
        value: selectValue,
      }}
    >
      <div
        className={cn("relative flex flex-col", className)}
        ref={wrapperRef}
        style={{ anchorName, ...style } as React.CSSProperties}
        {...props}
      >
        {children}
      </div>

      {mode === "multiple" && Array.isArray(selectValue) ? (
        selectValue.map((val, index) => (
          <input
            key={val}
            name={name}
            ref={index === 0 ? ref : undefined}
            type="hidden"
            value={val}
          />
        ))
      ) : (
        <input
          name={name}
          ref={ref}
          type="hidden"
          value={selectValue as string}
        />
      )}
    </SelectContext.Provider>
  );
}

interface SelectTriggerProps extends React.ComponentProps<"button"> {
  /**
   * Uses React composition capabilities to merge components
   */
  asChild?: boolean;
  /**
   * The text displayed inside the trigger when no options are currently selected.
   */
  placeholder?: string;

  /**
   * A custom callback function to format how the selected value is displayed inside the trigger.
   * If the select is in `multiple` mode, this function is called individually for each selected item.
   */
  valueFormatter?: (value: string) => React.ReactNode;
}

function SelectTrigger({
  asChild,
  children,
  className,
  placeholder = "Select option",
  valueFormatter,
  ...props
}: SelectTriggerProps) {
  const { onOpenChange, open, value } = useSelectContext();

  const Comp = asChild ? Slot : "button";

  function handleClick() {
    onOpenChange(!open);
  }

  const isArray = Array.isArray(value);
  const hasValue = isArray ? value.length > 0 : Boolean(value);

  let displayedContent: React.ReactNode = placeholder;

  if (hasValue) {
    if (valueFormatter) {
      if (isArray) {
        const formattedNodes = value.map((v) => valueFormatter(v));
        displayedContent = formattedNodes.map((node, i) => (
          <span key={value[i]}>
            {node}
            {i < value.length - 1 ? ", " : ""}
          </span>
        ));
      } else {
        displayedContent = valueFormatter(value);
      }
    } else {
      displayedContent = isArray ? value.join(", ") : value;
    }
  }
  return (
    <Comp
      aria-expanded={open}
      aria-haspopup="listbox"
      className={cn(
        "flex min-w-37.5 items-center justify-between p-2 border-border border bg-input-background cursor-pointer rounded-sm focus:outline-hidden focus:ring-2 focus:ring-input-focus hover:bg-input-hover transition-colors",
        !hasValue && "text-text-secondary",
        className,
      )}
      onClick={handleClick}
      type="button"
      {...props}
    >
      {renderSlotContent(asChild, children, (label) => (
        <>
          <span className="truncate">{label ?? displayedContent}</span>

          <ChevronDown className="ml-2 opacity-50 text-xs" />
        </>
      ))}
    </Comp>
  );
}

function SelectContent({
  children,
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  const { anchorName, onOpenChange, open } = useSelectContext();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(ev: KeyboardEvent) {
      if (!ref.current) return;

      if (ev.key === "Escape") {
        onOpenChange(false);
        return;
      }

      // Arrow navigation
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();

        // Fins every SelectItem pased on role
        const items = Array.from(
          ref.current.querySelectorAll('[role="option"]'),
        ) as HTMLElement[];

        if (!items.length) return;

        //Gets the index of current active element
        const currentIndex = items.indexOf(
          document.activeElement as HTMLElement,
        );
        let nextIndex = 0;

        if (ev.key === "ArrowDown") {
          nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        } else if (ev.key === "ArrowUp") {
          nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        }

        // Sets the focus on next element
        items[nextIndex]?.focus();
      }
    }

    document.body.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  const positionClass = isMobile
    ? "fixed bottom-0 left-0 w-full max-h-[30vh] rounded-b-none border-b-0"
    : cn(styles.list, "max-h-[250px] shadow-md");

  return (
    <div
      className={cn(
        "bg-input-background border rounded-md border-border overflow-y-auto z-50",
        "focus:outline-hidden",
        positionClass,
        className,
      )}
      ref={ref}
      role="listbox"
      style={{ positionAnchor: anchorName, ...style } as React.CSSProperties}
      tabIndex={-1}
      {...props}
    >
      {children}
    </div>
  );
}

interface SelectGroupProps extends React.ComponentProps<"div"> {
  title: string;
}

function SelectGroup({
  children,
  className,
  title,
  ...props
}: SelectGroupProps) {
  return (
    <>
      <div className="font-bold p-2 pb-1">{title}</div>
      <div className={cn("pl-2 pr-1", className)} {...props}>
        {children}
      </div>
    </>
  );
}

interface SelectItemProps extends React.ComponentProps<"div"> {
  /**
   * Determines, if the select item is disabled.
   */
  disabled?: boolean;
  /**
   * Value of the SelectItem that will be passed to the select value handler
   */
  value: string;
}

function SelectItem({
  children,
  className,
  disabled,
  value,
  ...props
}: SelectItemProps) {
  const {
    mode,
    onOpenChange,
    onSelect,
    value: contextValue,
  } = useSelectContext();

  function handleSelect() {
    if (disabled) return;
    onSelect(value);

    if (mode === "single") {
      onOpenChange(false);
    }
  }

  function handleKeyDown(ev: React.KeyboardEvent<HTMLDivElement>) {
    if (ev.key === "Enter" || ev.key === " ") {
      if (disabled) return;
      ev.preventDefault();
      handleSelect();
    }
  }

  const isSelected = Array.isArray(contextValue)
    ? contextValue.includes(value)
    : contextValue === value;

  return (
    <div
      aria-disabled={disabled}
      aria-selected={isSelected}
      className={cn(
        "cursor-pointer p-1 ",
        "hover:bg-input-hover focus:bg-input-hover",
        "focus:outline-hidden focus:ring-2 ring-input-focus",
        isSelected && "font-bold text-primary",
        disabled &&
          "bg-disabled-surface text-disabled-text hover:bg-disabled-surface cursor-not-allowed",
        className,
      )}
      data-value={value}
      onClick={handleSelect}
      onKeyDown={handleKeyDown}
      role="option"
      tabIndex={-1} //Allows div to be focused
      {...props}
    >
      {children}
    </div>
  );
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger };
export type {
  SelectGroupProps,
  SelectItemProps,
  SelectProps,
  SelectTriggerProps,
};
