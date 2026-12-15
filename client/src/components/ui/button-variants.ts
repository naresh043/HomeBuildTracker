import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-tertiary",
        brand:
          "bg-tertiary text-brand-foreground shadow-sm hover:bg-primary",
        outline:
          "border-primary/40 bg-card text-primary shadow-xs hover:border-primary/70 hover:bg-primary-soft",
        secondary:
          "border-gold/35 bg-gold-soft text-secondary-foreground hover:bg-gold/25",
        ghost:
          "text-muted-foreground hover:bg-muted hover:text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        "destructive-soft":
          "border-destructive/20 bg-destructive-soft text-destructive hover:bg-destructive/15",
        link: "text-primary underline-offset-4 hover:text-tertiary hover:underline",
      },
      size: {
        default: "min-h-10 gap-2 px-4 py-2",
        sm: "min-h-9 gap-1.5 px-3 text-xs",
        lg: "min-h-11 gap-2 px-5 text-sm",
        icon: "h-10 w-10",
        "icon-sm": "h-9 w-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
