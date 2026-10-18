import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold " +
  "transition-[background-color,color,box-shadow,transform] duration-300 ease-groove " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 select-none";

const variants: Record<Variant, string> = {
  // Texte noir sur orange : contraste 4,6:1 (AA)
  primary:
    "bg-orange text-ink shadow-[0_4px_0_0_var(--tgl-ink-3)] hover:bg-orange-hot hover:-translate-y-0.5 hover:shadow-[0_6px_0_0_var(--tgl-ink-3)]",
  secondary:
    "bg-transparent text-cream ring-2 ring-inset ring-cream hover:bg-cream hover:text-ink",
  ghost:
    "text-cream underline decoration-mustard decoration-2 underline-offset-[6px] hover:decoration-orange hover:text-mustard px-0!",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-14 px-7 text-lg",
};

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: Common & ComponentProps<"button">) {
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: Common & ComponentProps<typeof Link>) {
  return <Link className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
