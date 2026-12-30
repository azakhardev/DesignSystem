/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Check, CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "../../lib/utils";

type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastData {
  description: string;
  duration?: number;
  /**
   * Replaces the default icon of the variant; `null` hides it.
   */
  icon?: React.ReactNode;
  id: string;
  style?: React.CSSProperties;
  title?: string;
  variant: ToastVariant;
}

let toastCount = 0;
const observers: Array<(toast: ToastData) => void> = [];

const toast = (data: Omit<ToastData, "id">) => {
  const newToast = { ...data, id: `tost-item-${++toastCount}` };
  observers.forEach((clbck) => clbck(newToast));
};

interface ToasterProps {
  offset?: number;
  position?:
    | "top-right"
    | "bottom-right"
    | "top-left"
    | "bottom-left"
    | "top-center"
    | "bottom-center";
  toastsLimit?: number;
}

function Toaster({
  offset = 20,
  position = "bottom-right",
  toastsLimit = 5,
}: ToasterProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [shownToasts, setShownToasts] = useState<ToastData[]>([]);

  useEffect(() => {
    const addToast = (t: ToastData) => setToasts((prev) => [...prev, t]);
    observers.push(addToast);

    return () => {
      observers.splice(observers.indexOf(addToast), 1);
    };
  }, []);

  useEffect(() => {
    setShownToasts(toasts.slice(0, toastsLimit));
  }, [toasts, toastsLimit]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const positionClasses = {
    "bottom-center": "bottom-0 flex-col-reverse items-center w-full",
    "bottom-left": "bottom-0 left-0 flex-col-reverse",
    "bottom-right": "bottom-0 right-0 flex-col-reverse",
    "top-center": "top-0 flex-col items-center w-full",
    "top-left": "top-0 left-0 flex-col w-full",
    "top-right": "top-0 right-0 flex-col",
  };

  return createPortal(
    <div
      aria-label="Notifications"
      className={cn(
        "fixed z-100 p-4 flex gap-2 pointer-events-none ",
        positionClasses[position],
      )}
      role="region"
      style={{ padding: offset + "px" }}
    >
      <AnimatePresence>
        {shownToasts.map((t) => (
          <ToastItem data={t} key={t.id} onRemove={() => removeToast(t.id)} />
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

interface ToastItemProps extends React.ComponentProps<"div"> {
  data: ToastData;
  onRemove: () => void;
}

const VARIANTS: Record<
  ToastVariant,
  { bar: string; icon: LucideIcon; iconColor: string }
> = {
  error: { bar: "bg-error", icon: CircleAlert, iconColor: "text-error" },
  info: { bar: "bg-info", icon: Info, iconColor: "text-info" },
  success: { bar: "bg-success", icon: Check, iconColor: "text-success" },
  warning: { bar: "bg-warning", icon: TriangleAlert, iconColor: "text-warning" },
};

function ToastItem({ data, onRemove }: ToastItemProps) {
  const [isTimerActive, setIsTimerActive] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onRemove();
    }, data.duration || 5000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (isTimerActive) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setIsTimerActive(false);
    }
  };

  const { bar, icon: DefaultIcon, iconColor } = VARIANTS[data.variant];
  const icon = data.icon === undefined ? <DefaultIcon size={20} /> : data.icon;

  const a11yRole =
    data.variant === "error" || data.variant === "warning" ? "alert" : "status";

  return (
    <motion.div
      animate={{ opacity: 1, scale: 1, y: 0 }}
      aria-atomic="true"
      aria-live={a11yRole === "alert" ? "assertive" : "polite"}
      className={cn(
        "w-72 sm:w-80 md:w-96 p-4 pr-10 rounded-md border border-border shadow-lg bg-surface text-text",
        "relative overflow-hidden flex flex-row items-start gap-3 pointer-events-auto",
      )}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      onFocus={handleMouseEnter}
      onMouseEnter={handleMouseEnter}
      role={a11yRole}
      style={data.style}
    >
      {icon && <span className={cn("shrink-0", iconColor)}>{icon}</span>}
      <div className="flex min-w-0 flex-col gap-1 text-sm">
        {data.title && <p className="font-bold">{data.title}</p>}
        <p className={cn("wrap-break-word", data.title && "text-text-secondary")}>
          {data.description}
        </p>
      </div>

      <button
        aria-label="Close toast"
        className="absolute top-3 right-3 cursor-pointer rounded-sm p-1 text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-input-focus"
        onClick={onRemove}
        type="button"
      >
        <X size={16} />
      </button>

      <AnimatePresence>
        {isTimerActive && (
          <motion.div
            animate={{ width: 0 }}
            className={cn("absolute bottom-0 left-0 h-0.5", bar)}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            initial={{ width: "100%" }}
            transition={{
              duration: (data.duration || 5000) / 1000,
              ease: "linear",
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export { toast, Toaster, ToastItem };
export type { ToastData, ToasterProps, ToastItemProps };
