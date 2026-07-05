import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'cyan' | 'unstyled'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 disabled:pointer-events-none disabled:opacity-50",
          {
            'bg-cyan-400 text-[#0a192f] hover:bg-cyan-300 hover:shadow-[0_0_30px_rgba(0,229,255,0.3)]': variant === 'default',
            'border border-cyan-400/30 bg-transparent text-cyan-400 hover:bg-cyan-400/10 hover:border-cyan-400/50': variant === 'outline',
            'bg-transparent text-text-secondary hover:text-cyan-400 hover:bg-white/5': variant === 'ghost',
            'bg-cyan-400/20 text-cyan-400 border border-cyan-400/30 hover:bg-cyan-400/30 hover:shadow-[0_0_25px_rgba(0,229,255,0.2)]': variant === 'cyan',
            'bg-transparent border-none outline-none hover:bg-transparent': variant === 'unstyled',
          },
          {
            'h-8 px-3 text-xs': size === 'sm',
            'h-10 px-5 text-sm': size === 'md',
            'h-12 px-8 text-base': size === 'lg',
            'h-10 w-10 p-0': size === 'icon',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
