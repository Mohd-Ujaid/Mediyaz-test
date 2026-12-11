import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent font-semibold whitespace-nowrap transition-all duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#285b63]/35 focus-visible:ring-offset-1 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#1d3840] text-white hover:bg-[#162d34] hover:shadow-[0_4px_14px_-4px_rgba(22,45,52,0.35)] active:bg-[#112328]",
        accent:
          "bg-[#c53b2c] hover:bg-[#a82f22] text-white hover:shadow-[0_4px_14px_-4px_rgba(197,59,44,0.35)] active:bg-[#91271c]",
        secondary:
          "bg-[#edf5f2] text-[#162d34] hover:bg-[#dcebe5] active:bg-[#cfe2db]",
        outline:
          "border-[#1d3840]/18 bg-white text-[#162d34] hover:bg-[#faf7f0] hover:border-[#285b63]/40 active:bg-[#edf5f2]",
        ghost:
          "text-[#41595f] hover:bg-[#edf5f2] hover:text-[#162d34] active:bg-[#dcebe5]",
        destructive:
          "bg-[#c53b2c] text-white hover:bg-[#a82f22] active:bg-[#91271c]",
        link: "text-[#285b63] hover:text-[#c53b2c] underline-offset-4 hover:underline font-semibold p-0 h-auto",
      },
      size: {
        default: "min-h-[40px] px-4 py-2 gap-2 text-[13px]",
        xs: "min-h-[32px] px-2.5 text-xs rounded-lg gap-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "min-h-[36px] px-3.5 text-xs rounded-xl gap-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-[46px] px-6 text-sm rounded-xl gap-2",
        icon: "size-10 rounded-xl",
        "icon-xs": "size-8 rounded-lg",
        "icon-sm": "size-9 rounded-xl",
        "icon-lg": "size-11 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
