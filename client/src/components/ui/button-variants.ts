import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-center font-semibold sm:whitespace-nowrap transition-all duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-tertiary",
        brand:
          "bg-tertiary text-brand-foreground shadow-sm hover:bg-primary",
        outline:
          "border-primary/50 bg-card text-primary shadow-xs hover:border-primary hover:bg-primary-soft",
        secondary:
          "border-gold/55 bg-gold-soft text-neutral hover:bg-gold/30",
        ghost:
          "text-foreground/85 hover:bg-muted hover:text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        "destructive-soft":
          "border-rose-300/70 bg-destructive-soft text-[#9F1239] hover:bg-rose-100",
        link: "text-primary underline-offset-4 hover:text-tertiary hover:underline",
      },
      size: {
        default: "min-h-11 gap-2 px-4.5 py-2.5 text-sm",
        sm: "min-h-10 gap-1.5 px-3.5 py-1.5 text-sm font-medium sm:min-h-9",
        lg: "min-h-12 gap-2.5 px-6 py-3 text-[15px]",
        icon: "h-11 w-11 sm:h-10 sm:w-10",
        "icon-sm": "h-10 w-10 rounded-lg sm:h-9 sm:w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
