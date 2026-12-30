import { useEffect, useRef } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { format, parse, isValid } from "date-fns";
import { DayPicker, type Matcher } from "react-day-picker";

import "react-day-picker/style.css";

interface DatePickerProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  clearable?: boolean;
  align?: "left" | "right";
}

export function DatePicker({
  value,
  onChange,
  disabled = false,
  placeholder = "Select date",
  minDate,
  maxDate,
  ariaLabelledBy,
  ariaLabel,
  clearable = false,
  align = "left",
}: DatePickerProps) {
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const parsedDate = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined;
  const selectedDate =
    parsedDate && isValid(parsedDate) ? parsedDate : undefined;

  const disabledDates: Matcher[] = [];
  if (minDate) disabledDates.push({ before: minDate });
  if (maxDate) disabledDates.push({ after: maxDate });

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        detailsRef.current?.open &&
        event.target instanceof Node &&
        !detailsRef.current.contains(event.target)
      ) {
        detailsRef.current.open = false;
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && detailsRef.current?.open) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        detailsRef.current.open = false;
      }
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape, true);
    };
  }, []);

  const showClear = clearable && Boolean(selectedDate) && !disabled;

  return (
    <div className="relative w-full">
      <details ref={detailsRef} className="group">
        <summary
          aria-labelledby={ariaLabelledBy}
          aria-label={!ariaLabelledBy ? ariaLabel : undefined}
          className={[
            "flex min-h-11 w-full list-none items-center justify-between gap-2 rounded-xl border border-input",
            "bg-background px-3.5 text-sm outline-none transition-colors",
            showClear ? "pr-10" : "",
            "hover:border-primary/50 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15",
            disabled
              ? "pointer-events-none cursor-not-allowed opacity-60"
              : "cursor-pointer",
          ].join(" ")}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <CalendarDays
              className="h-4 w-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span
              className={
                selectedDate
                  ? "truncate font-medium text-foreground"
                  : "truncate text-muted-foreground"
              }
            >
              {selectedDate ? format(selectedDate, "dd MMM yyyy") : placeholder}
            </span>
          </span>
        </summary>

        <div
          className={[
            "hbt-datepicker mt-2 w-full max-w-full overflow-x-auto rounded-2xl border border-border bg-card p-1.5 shadow-dialog sm:absolute sm:top-full sm:z-[120] sm:w-fit sm:max-w-[calc(100vw-2rem)] sm:p-3",
            align === "right" ? "sm:right-0 sm:left-auto" : "sm:left-0 sm:right-auto",
          ].join(" ")}
        >
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={(date) => {
              if (!date) {
                onChange("");
                return;
              }
              onChange(format(date, "yyyy-MM-dd"));
              if (detailsRef.current) detailsRef.current.open = false;
            }}
            disabled={
              disabled
                ? true
                : disabledDates.length > 0
                  ? disabledDates
                  : undefined
            }
            showOutsideDays
            components={{
              Chevron: ({ orientation }) =>
                orientation === "left" ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                ),
            }}
          />
        </div>
      </details>

      {showClear && (
        <button
          type="button"
          aria-label="Clear selected date"
          onClick={() => {
            onChange("");
            if (detailsRef.current) detailsRef.current.open = false;
          }}
          className="absolute right-2 top-[0.625rem] flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
