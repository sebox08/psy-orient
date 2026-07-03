"use client";

import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface Option<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: LucideIcon;
}

interface OptionGridProps<T extends string> {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  columns?: 1 | 2 | 3;
  className?: string;
}

// Grille de cartes sélectionnables, accessible au clavier (role=radiogroup/radio),
// réutilisée par chaque étape du questionnaire.
export function OptionGrid<T extends string>({
  options,
  value,
  onChange,
  columns = 2,
  className,
}: OptionGridProps<T>) {
  return (
    <div
      role="radiogroup"
      className={cn(
        "grid gap-3",
        columns === 1 && "grid-cols-1",
        columns === 2 && "grid-cols-1 sm:grid-cols-2",
        columns === 3 && "grid-cols-1 sm:grid-cols-3",
        className
      )}
    >
      {options.map((option) => {
        const selected = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all",
              selected
                ? "border-primary-500 bg-primary-50 shadow-soft dark:bg-primary-900/30"
                : "border-border bg-card hover:border-primary-200 hover:bg-muted"
            )}
          >
            {Icon && (
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  selected ? "bg-primary-500 text-white" : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
            )}
            <span className="flex-1">
              <span className="block text-sm font-semibold text-foreground">{option.label}</span>
              {option.description && (
                <span className="block text-xs text-muted-foreground">{option.description}</span>
              )}
            </span>
            {selected && <Check className="h-5 w-5 shrink-0 text-primary-500" />}
          </button>
        );
      })}
    </div>
  );
}
