import React, { useState } from "react"

const accordionItems = [
  {
    id: 1,
    title: 'Zuret Sessions',
    subtitle: 'Live at Zuret Lounge',
    imageUrl: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg',
    category: 'Live Performance',
  },
  {
    id: 2,
    title: 'Stage Takeover',
    subtitle: 'Peak energy crowd control',
    imageUrl: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg',
    category: 'Performance',
  },
  {
    id: 3,
    title: 'Studio Flow',
    subtitle: 'Beat making sessions',
    imageUrl: '/assets/images/gallery/studio/3073639290335428172.mp4',
    category: 'Production',
  },
  {
    id: 4,
    title: 'Sunday Vibes',
    subtitle: 'Freestyle Sunday sessions',
    imageUrl: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg',
    category: 'Freestyle',
  },
  {
    id: 5,
    title: 'Night Drive',
    subtitle: 'Visual journey through Addis',
    imageUrl: '/assets/images/gallery/zuret/3642623034989622830.jpg',
    category: 'Visual',
  },
]

const AccordionItem = ({ item, isActive, onMouseEnter }: {
  item: typeof accordionItems[0]
  isActive: boolean
  onMouseEnter: () => void
}) => {
  return (
    <div
      className={`
        relative h-full rounded-2xl overflow-hidden cursor-pointer
        transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]
        ${isActive ? 'flex-[4]' : 'flex-[0.6]'}
      `}
      onMouseEnter={onMouseEnter}
    >
      <img
        src={item.imageUrl}
        alt={item.title}
        className="absolute inset-0 w-full h-full object-cover"
        onError={(e) => {
          const target = e.target as HTMLImageElement
          target.onerror = null
          target.src = `https://placehold.co/600x500/0A1628/00E5FF?text=${encodeURIComponent(item.title)}`
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f] via-[#0a192f]/20 to-transparent" />

      <div
        className={`
          absolute bottom-0 left-0 right-0 p-8
          transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]
        `}
      >
        <span className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-1">
          {item.category}
        </span>
        <h3
          className={`
            font-display font-bold text-white transition-all duration-500
            ${isActive ? 'text-3xl md:text-4xl' : 'text-lg [writing-mode:vertical-lr] mb-4 ml-2'}
          `}
        >
          {item.title}
        </h3>
        {isActive && (
          <p className="text-text-secondary text-sm mt-1 max-w-xs opacity-0 animate-[fadeIn_0.5s_ease_0.3s_forwards]">
            {item.subtitle}
          </p>
        )}
      </div>

      {/* Cyan corner accents */}
      <div className="absolute top-4 left-4 w-8 h-[1px] bg-cyan-400/40" />
      <div className="absolute top-4 left-4 w-[1px] h-8 bg-cyan-400/40" />
      <div className="absolute bottom-4 right-4 w-8 h-[1px] bg-cyan-400/40" />
      <div className="absolute bottom-4 right-4 w-[1px] h-8 bg-cyan-400/40" />
    </div>
  )
}

export function InteractiveImageAccordion() {
  const [activeIndex, setActiveIndex] = useState(2)

  return (
    <div className="flex gap-3 p-2 h-[300px] md:h-[500px]">
      {accordionItems.map((item, index) => (
        <AccordionItem
          key={item.id}
          item={item}
          isActive={index === activeIndex}
          onMouseEnter={() => setActiveIndex(index)}
        />
      ))}
    </div>
  )
}
