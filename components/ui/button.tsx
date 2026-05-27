import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "primary" | "danger" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  default: "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700",
  primary: "bg-blue-600 hover:bg-blue-500 text-white border border-blue-500",
  danger: "bg-red-600 hover:bg-red-500 text-white border border-red-500",
  ghost: "bg-transparent hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200",
  outline: "bg-transparent border border-zinc-700 text-zinc-300 hover:bg-zinc-800",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-2.5 text-sm",
};

export function Button({
  children,
  variant = "default",
  size = "md",
  className,
  onClick,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </button>
  );
}
