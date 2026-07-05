import * as React from "react"
import { cn } from "@/lib/utils"

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
  placeholder?: string
  error?: string
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, placeholder, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs tracking-wider uppercase text-text-muted font-medium">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={cn(
            "flex h-10 w-full rounded-lg border bg-surface/50 px-3 py-2 text-sm text-text-primary",
            "border-[rgba(0,229,255,0.1)] focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20",
            "transition-all duration-300 appearance-none cursor-pointer",
            "bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22 fill=%22%23667799%22%3e%3cpath d=%22M4.5 6.5L8 10l3.5-3.5%22/%3e%3c/svg%3e')] bg-[length:16px] bg-[right_10px_center] bg-no-repeat",
            error && "border-red-500",
            className
          )}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-surface-deep">
              {opt.label}
            </option>
          ))}
        </select>
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>
    )
  }
)
Select.displayName = "Select"

export { Select }
