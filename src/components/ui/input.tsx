import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex min-h-[42px] w-full rounded-xl border border-[#1d3840]/18 bg-[#faf7f0]/35 px-3.5 py-2 text-sm text-[#162d34] transition-all duration-150 placeholder:text-[#536c72] hover:border-[#285b63]/45 focus-visible:bg-white focus-visible:outline-none focus-visible:border-[#285b63] focus-visible:ring-2 focus-visible:ring-[#285b63]/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-[#c53b2c] aria-invalid:ring-2 aria-invalid:ring-[#c53b2c]/20",
        className
      )}
      {...props}
    />
  );
}

export { Input };
