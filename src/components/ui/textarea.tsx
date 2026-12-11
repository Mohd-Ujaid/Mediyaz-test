import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[96px] w-full rounded-xl border border-[#1d3840]/18 bg-[#faf7f0]/35 px-3.5 py-2.5 text-sm text-[#162d34] placeholder:text-[#536c72] transition-all duration-150 hover:border-[#285b63]/45 focus-visible:bg-white focus-visible:outline-none focus-visible:border-[#285b63] focus-visible:ring-2 focus-visible:ring-[#285b63]/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
