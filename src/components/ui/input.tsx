import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs tracking-wider uppercase text-text-muted font-medium">
            {label}
          </label>
        )}
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-lg border bg-surface/50 px-3 py-2 text-sm text-text-primary",
            "placeholder:text-text-muted/60",
            "border-[rgba(0,229,255,0.1)] focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20",
            "transition-all duration-300",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }
