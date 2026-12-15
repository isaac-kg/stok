"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  mode?: "date" | "month";
  onBlur?: () => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function toDatePickerValue(
  date: Date,
  mode: "date" | "month" = "date",
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return mode === "month" ? `${year}-${month}` : `${year}-${month}-${day}`;
}

function parseDateValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function parseMonthValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return null;
  return new Date(year, month, 1);
}

function parsePickerValue(value: string, mode: "date" | "month"): Date | null {
  return mode === "month" ? parseMonthValue(value) : parseDateValue(value);
}

function isSameDay(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function formatSelectedDate(date: Date): string {
  return date.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatSelectedValue(date: Date, mode: "date" | "month"): string {
  return mode === "month"
    ? date.toLocaleDateString("en", { month: "long", year: "numeric" })
    : formatSelectedDate(date);
}

export default function DatePicker({
  id,
  value,
  onChange,
  mode = "date",
  onBlur,
  placeholder = "Select a date",
  minDate,
  maxDate,
  disabled = false,
  required = false,
  invalid = false,
  describedBy,
  className,
}: DatePickerProps): React.ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusDateRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonth(parsePickerValue(value, mode) ?? new Date()),
  );
  const [opensAbove, setOpensAbove] = useState(false);
  const [focusDateValue, setFocusDateValue] = useState("");
  const selectedDate = parsePickerValue(value, mode);
  const today = new Date();
  const focusedDate = parsePickerValue(focusDateValue, mode);
  const focusDate =
    focusedDate &&
    focusedDate.getFullYear() === viewMonth.getFullYear() &&
    focusedDate.getMonth() === viewMonth.getMonth()
      ? focusedDate
      : selectedDate &&
          selectedDate.getFullYear() === viewMonth.getFullYear() &&
          selectedDate.getMonth() === viewMonth.getMonth()
        ? selectedDate
        : today.getFullYear() === viewMonth.getFullYear() &&
            today.getMonth() === viewMonth.getMonth()
          ? today
          : viewMonth;
  const firstDay = startOfMonth(viewMonth);
  const firstVisibleDay = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - firstDay.getDay(),
  );
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      firstVisibleDay.getFullYear(),
      firstVisibleDay.getMonth(),
      firstVisibleDay.getDate() + index,
    );
    return date;
  });
  const displayMonth = viewMonth.toLocaleDateString("en", {
    month: "short",
    year: "numeric",
  });
  const displayHeader =
    mode === "month" ? String(viewMonth.getFullYear()) : displayMonth;
  const selectedValue = selectedDate
    ? formatSelectedValue(selectedDate, mode)
    : "";

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent): void {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
        onBlur?.();
      }
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setIsOpen(false);
        onBlur?.();
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onBlur]);

  useEffect(() => {
    if (isOpen) focusDateRef.current?.focus();
  }, [focusDateValue, isOpen]);

  function openCalendar(): void {
    if (disabled) return;
    const initialFocusDate = selectedDate ?? new Date();
    setViewMonth(startOfMonth(initialFocusDate));
    setFocusDateValue(toDatePickerValue(initialFocusDate, mode));
    const triggerBounds = triggerRef.current?.getBoundingClientRect();
    setOpensAbove(
      Boolean(
        triggerBounds &&
          triggerBounds.bottom +
            (mode === "month" ? 350 : 430) >
            window.innerHeight - 12,
      ),
    );
    setIsOpen(true);
  }

  function closeCalendar(restoreFocus: boolean): void {
    setIsOpen(false);
    onBlur?.();
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }

  function isValueDisabled(date: Date): boolean {
    const dateValue = toDatePickerValue(date, mode);
    return Boolean(
      (minDate && dateValue < minDate) || (maxDate && dateValue > maxDate),
    );
  }

  function selectValue(date: Date): void {
    if (isValueDisabled(date)) return;
    onChange(toDatePickerValue(date, mode));
    setViewMonth(startOfMonth(date));
    closeCalendar(true);
  }

  function changeMonth(amount: number): void {
    setViewMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  }

  function changeYear(amount: number): void {
    setViewMonth(
      (current) => new Date(current.getFullYear() + amount, current.getMonth(), 1),
    );
  }

  function handleDayKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, date: Date): void {
    let offset: number | null = null;
    if (event.key === "ArrowLeft") offset = -1;
    if (event.key === "ArrowRight") offset = 1;
    if (event.key === "ArrowUp") offset = -7;
    if (event.key === "ArrowDown") offset = 7;
    if (event.key === "Home") offset = -date.getDay();
    if (event.key === "End") offset = 6 - date.getDay();

    if (offset !== null) {
      event.preventDefault();
      const target = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() + offset,
      );
      setFocusDateValue(toDatePickerValue(target, "date"));
      setViewMonth(startOfMonth(target));
      return;
    }

    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      const monthOffset = event.key === "PageUp" ? -1 : 1;
      const targetMonth = new Date(
        date.getFullYear(),
        date.getMonth() + monthOffset,
        1,
      );
      const lastDay = new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth() + 1,
        0,
      ).getDate();
      const target = new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth(),
        Math.min(date.getDate(), lastDay),
      );
      setFocusDateValue(toDatePickerValue(target, "date"));
      setViewMonth(startOfMonth(target));
    }
  }

  function handleMonthKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    date: Date,
  ): void {
    let monthOffset: number | null = null;
    if (event.key === "ArrowLeft") monthOffset = -1;
    if (event.key === "ArrowRight") monthOffset = 1;
    if (event.key === "ArrowUp") monthOffset = -3;
    if (event.key === "ArrowDown") monthOffset = 3;
    if (event.key === "Home") monthOffset = -date.getMonth();
    if (event.key === "End") monthOffset = 11 - date.getMonth();
    if (event.key === "PageUp") monthOffset = -12;
    if (event.key === "PageDown") monthOffset = 12;

    if (monthOffset === null) return;
    event.preventDefault();
    const target = new Date(
      date.getFullYear(),
      date.getMonth() + monthOffset,
      1,
    );
    setFocusDateValue(toDatePickerValue(target, "month"));
    setViewMonth(startOfMonth(target));
  }
  function handleBlurCapture(event: React.FocusEvent<HTMLDivElement>): void {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !rootRef.current?.contains(nextTarget)) {
      setIsOpen(false);
      onBlur?.();
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative w-full"
      onBlurCapture={handleBlurCapture}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={`${id}-calendar`}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (isOpen ? closeCalendar(false) : openCalendar())}
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-md border bg-background px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50",
          invalid
            ? "border-destructive focus-visible:ring-destructive/20"
            : "border-input hover:border-slate-300 focus-visible:border-primary",
          className,
        )}
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
        <span className={cn("truncate", !selectedValue && "text-slate-400")}>
          {selectedValue || placeholder}
        </span>
      </button>

      {isOpen && (
        <div
          id={`${id}-calendar`}
          role="dialog"
          aria-label={mode === "month" ? "Choose a month" : "Choose a date"}
          className={cn(
            "absolute left-0 z-[60] max-h-[85vh] w-[min(22rem,calc(100vw-2rem))] overflow-x-hidden overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl",
            opensAbove ? "bottom-full mb-2" : "top-full mt-2",
          )}
        >
          <div className="flex h-12 items-center gap-1 border-b border-slate-100 px-2">
            <button
              type="button"
              aria-label={mode === "month" ? "Previous decade" : "Previous year"}
              onClick={() => changeYear(mode === "month" ? -10 : -1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={mode === "month" ? "Previous year" : "Previous month"}
              onClick={() =>
                mode === "month" ? changeYear(-1) : changeMonth(-1)
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="flex-1 text-center text-base font-semibold text-slate-800">
              {displayHeader}
            </p>
            <button
              type="button"
              aria-label={mode === "month" ? "Next year" : "Next month"}
              onClick={() =>
                mode === "month" ? changeYear(1) : changeMonth(1)
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={mode === "month" ? "Next decade" : "Next year"}
              onClick={() => changeYear(mode === "month" ? 10 : 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>

          {mode === "date" ? (
            <>
              <div className="grid grid-cols-7 border-b border-slate-100 px-2 py-1.5">
                {WEEKDAYS.map((weekday) => (
                  <span
                    key={weekday}
                    aria-hidden="true"
                    className="py-1 text-center text-xs font-medium text-slate-500"
                  >
                    {weekday}
                  </span>
                ))}
              </div>

              <div role="grid" aria-label={displayMonth} className="px-2 py-1">
                {Array.from({ length: 6 }, (_, weekIndex) => (
                  <div key={weekIndex} role="row" className="grid grid-cols-7">
                    {calendarDays
                      .slice(weekIndex * 7, weekIndex * 7 + 7)
                      .map((date) => {
                        const dateValue = toDatePickerValue(date, "date");
                        const isSelected = selectedDate
                          ? isSameDay(date, selectedDate)
                          : false;
                        const isToday = isSameDay(date, today);
                        const isCurrentMonth =
                          date.getMonth() === viewMonth.getMonth();
                        const isFocusDate = isSameDay(date, focusDate);
                        const isDisabled = isValueDisabled(date);

                        return (
                          <button
                            key={dateValue}
                            ref={isFocusDate ? focusDateRef : undefined}
                            type="button"
                            role="gridcell"
                            aria-label={date.toLocaleDateString("en-ZA", {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                            aria-selected={isSelected}
                            aria-current={isToday ? "date" : undefined}
                            tabIndex={isFocusDate ? 0 : -1}
                            disabled={isDisabled}
                            onKeyDown={(event) =>
                              handleDayKeyDown(event, date)
                            }
                            onClick={() => selectValue(date)}
                            className={cn(
                              "m-0.5 flex aspect-square items-center justify-center rounded-md text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-30",
                              !isCurrentMonth && "text-slate-300",
                              isCurrentMonth && !isSelected && "text-slate-700",
                              isToday &&
                                !isSelected &&
                                "font-semibold text-blue-600",
                              isSelected
                                ? "bg-white font-semibold text-blue-700 ring-1 ring-blue-500"
                                : "hover:bg-slate-100",
                            )}
                          >
                            {date.getDate()}
                          </button>
                        );
                      })}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div
              role="grid"
              aria-label={displayHeader}
              className="grid grid-cols-3 gap-1 p-3"
            >
              {MONTHS.map((month, monthIndex) => {
                const date = new Date(viewMonth.getFullYear(), monthIndex, 1);
                const isSelected = Boolean(
                  selectedDate &&
                    selectedDate.getFullYear() === date.getFullYear() &&
                    selectedDate.getMonth() === date.getMonth(),
                );
                const isCurrentMonth =
                  today.getFullYear() === date.getFullYear() &&
                  today.getMonth() === date.getMonth();
                const isFocusDate =
                  focusDate.getFullYear() === date.getFullYear() &&
                  focusDate.getMonth() === date.getMonth();
                const isDisabled = isValueDisabled(date);

                return (
                  <button
                    key={month}
                    ref={isFocusDate ? focusDateRef : undefined}
                    type="button"
                    role="gridcell"
                    aria-label={`${month} ${date.getFullYear()}`}
                    aria-selected={isSelected}
                    tabIndex={isFocusDate ? 0 : -1}
                    disabled={isDisabled}
                    onKeyDown={(event) => handleMonthKeyDown(event, date)}
                    onClick={() => selectValue(date)}
                    className={cn(
                      "min-h-12 rounded-md px-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-30",
                      isSelected
                        ? "bg-white font-semibold text-blue-700 ring-1 ring-blue-500"
                        : isCurrentMonth
                          ? "font-semibold text-blue-600 hover:bg-slate-100"
                          : "text-slate-700 hover:bg-slate-100",
                    )}
                  >
                    {month}
                  </button>
                );
              })}
            </div>
          )}

          <div className="border-t border-slate-100 px-3 py-2">
            <button
              type="button"
              disabled={isValueDisabled(today)}
              onClick={() => selectValue(today)}
              className="w-full rounded-md py-1.5 text-center text-sm font-medium text-blue-600 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {mode === "month" ? "This month" : "Today"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
