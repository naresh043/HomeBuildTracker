import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  NAV_COMMANDS,
  QUICK_ADD_ACTIONS,
  type CommandItem,
} from "./command-actions";

interface CommandPaletteProps {
  open: boolean;
  isGuest: boolean;
  onClose: () => void;
}

function CommandPaletteBody({
  isGuest,
  onClose,
}: Omit<CommandPaletteProps, "open">) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, []);

  const items = useMemo(() => {
    const visibleNav = isGuest
      ? NAV_COMMANDS.filter((item) => item.id !== "nav-settings")
      : NAV_COMMANDS;
    const pool = isGuest ? visibleNav : [...QUICK_ADD_ACTIONS, ...visibleNav];
    const needle = query.trim().toLowerCase();
    if (!needle) return pool;
    return pool.filter((item) =>
      `${item.label} ${item.description} ${item.keywords ?? ""}`
        .toLowerCase()
        .includes(needle),
    );
  }, [isGuest, query]);

  const safeIndex =
    items.length === 0 ? 0 : Math.min(activeIndex, items.length - 1);

  const runItem = (item: CommandItem | undefined) => {
    if (!item) return;
    onClose();
    navigate(item.path);
  };

  const quickActions = items.filter((i) => i.group === "Quick actions");
  const navItems = items.filter((i) => i.group === "Navigate");

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((idx) =>
                items.length ? (idx + 1) % items.length : 0,
              );
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((idx) =>
                items.length ? (idx - 1 + items.length) % items.length : 0,
              );
            } else if (event.key === "Enter") {
              event.preventDefault();
              runItem(items[safeIndex]);
            }
          }}
          placeholder="Search pages or actions…"
          aria-label="Search pages or quick actions"
          className="min-h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
          No matching pages or actions for &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
          {quickActions.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick actions
              </p>
              {quickActions.map((item) => {
                const index = items.indexOf(item);
                const Icon = item.icon;
                const active = index === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => runItem(item)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors",
                      active
                        ? "bg-brand-soft text-brand"
                        : "text-foreground hover:bg-muted/70",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    </span>
                    {active && (
                      <CornerDownLeft
                        className="h-3.5 w-3.5 shrink-0 opacity-70"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {navItems.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Navigate
              </p>
              {navItems.map((item) => {
                const index = items.indexOf(item);
                const Icon = item.icon;
                const active = index === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => runItem(item)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors",
                      active
                        ? "bg-brand-soft text-brand"
                        : "text-foreground hover:bg-muted/70",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    </span>
                    {active && (
                      <CornerDownLeft
                        className="h-3.5 w-3.5 shrink-0 opacity-70"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CommandPalette({ open, isGuest, onClose }: CommandPaletteProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Quick jump"
      description="Jump to any module or start a new entry."
      titleId="command-palette-title"
      size="lg"
    >
      {open && <CommandPaletteBody isGuest={isGuest} onClose={onClose} />}
    </Dialog>
  );
}
