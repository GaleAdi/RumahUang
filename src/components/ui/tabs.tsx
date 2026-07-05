"use client";

// ============================================================
// Tabs — Simple accessible tab component
// Reference: docs/COMPONENTS.md — shadcn Tabs
// ============================================================

import * as React from "react";
import { cn } from "@/utils/cn";

const TabsContext = React.createContext<{ value: string; onChange: (v: string) => void } | null>(null);

const Tabs = ({ value, onValueChange, children, className }: {
  value: string;
  onValueChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) => (
  <TabsContext.Provider value={{ value, onChange: onValueChange }}>
    <div className={className}>{children}</div>
  </TabsContext.Provider>
);

const TabsList = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div
    role="tablist"
    className={cn("inline-flex items-center gap-1", className)}
  >
    {children}
  </div>
);

const TabsTrigger = ({ value, children, className }: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("TabsTrigger must be used within Tabs");
  const isActive = ctx.value === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => ctx.onChange(value)}
      className={cn(
        "px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isActive
          ? "bg-primary text-white shadow-sm"
          : "text-text-secondary hover:text-text hover:bg-surface-hover",
        className
      )}
    >
      {children}
    </button>
  );
};

const TabsContent = ({ value, children, className }: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const ctx = React.useContext(TabsContext);
  if (!ctx || ctx.value !== value) return null;

  return (
    <div role="tabpanel" className={cn("mt-4", className)}>
      {children}
    </div>
  );
};

export { Tabs, TabsList, TabsTrigger, TabsContent };
