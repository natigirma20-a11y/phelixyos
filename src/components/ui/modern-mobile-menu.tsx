import React, { useRef, useEffect } from 'react'
import { type LucideIcon } from 'lucide-react'

export interface InteractiveMenuItem {
  label: string
  icon: LucideIcon | string
}

interface InteractiveMenuProps {
  items: InteractiveMenuItem[]
  accentColor?: string
  activeIndex: number
  onItemClick: (index: number) => void
}

export function InteractiveMenu({
  items,
  accentColor = 'var(--cyan-400)',
  activeIndex,
  onItemClick,
}: InteractiveMenuProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    // Update the --lineWidth CSS variable for the active item's underline
    items.forEach((_, index) => {
      const el = itemRefs.current[index]
      if (el && index === activeIndex) {
        const width = el.offsetWidth
        el.style.setProperty('--lineWidth', `${width * 0.4}px`)
      }
    })
  }, [activeIndex, items])

  return (
    <div className="menu" role="navigation" aria-label="Mobile navigation">
      {items.map((item, index) => {
        const Icon = item.icon
        const isActive = index === activeIndex

        return (
          <button
            key={item.label}
            ref={(el) => { itemRefs.current[index] = el }}
            onClick={() => onItemClick(index)}
            className={`menu__item ${isActive ? 'active' : ''}`}
            style={{
              ['--component-active-color' as string]: accentColor,
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="menu__icon">
              {typeof item.icon === 'string' ? (
                <img src={item.icon} alt={item.label} className="w-7 h-7 object-contain" />
              ) : (
                <Icon size={20} />
              )}
            </span>
            <span className={`menu__text ${isActive ? 'active' : ''}`}>
              {item.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
