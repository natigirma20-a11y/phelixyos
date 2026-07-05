import ScrollHero from '@/components/ui/ethereal'

export default function DemoEthereal() {
  const brandSections = [
    {
      id: 'hero',
      headline: 'Phelixyos',
      subheadline: 'Ethio-House from Addis Ababa',
      body: 'Pushing frequencies and breaking boundaries. Every set is a journey — every track, a statement.'
    },
    {
      id: 'about',
      headline: 'Tradition Meets Future',
      subheadline: 'The Sound of Ethio-House',
      body: 'Blending ancient pentatonic scales with deep rolling grooves. A conversation between past and future, bass and soul.'
    },
    {
      id: 'services',
      headline: 'Crafted Frequencies',
      subheadline: 'Studio & Stage',
      body: 'From underground clubs in Addis to festival stages in Berlin — every performance is a unique sonic journey.'
    },
    {
      id: 'contact',
      headline: 'Book the Experience',
      subheadline: 'Let\'s Connect',
      body: 'Ready to push frequencies together? Get in touch for bookings, collaborations, and inquiries.'
    }
  ]

  const brandPalette = {
    primary: '#00E5FF',
    secondary: '#2979FF',
    tertiary: '#8b5cf6',
    accent: '#06ffa5',
    dark: '#0a192f'
  }

  return (
    <ScrollHero
      sections={brandSections}
      colorPalette={brandPalette}
      logo="PHELIXYOS"
      menuItems={['About', 'Music', 'Events', 'Booking']}
    />
  )
}
