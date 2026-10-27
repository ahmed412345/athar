export type Trip = {
  id: string
  title: string
  duration: string
  location: string
  category: string
  description: string
  image: string
  keywords: string[]
}

export const trips: Trip[] = [
  { id: 'cairo', title: "Cairo's Timeless Treasures", duration: '1 Day', location: 'Cairo', category: 'Museums & Markets', description: 'Explore the Egyptian Museum, Islamic Cairo and the historic Khan El Khalili bazaar.', image: 'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1200&q=85', keywords: ['egyptian museum', 'islamic cairo', 'khan el khalili', 'mosques'] },
  { id: 'luxor', title: "Luxor's Ancient Wonders", duration: '2 Days', location: 'Luxor', category: 'Temples & Tombs', description: 'Visit the Valley of the Kings, Karnak Temple and Luxor Temple.', image: 'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1200&q=85', keywords: ['valley of the kings', 'karnak', 'luxor temple', 'temples'] },
  { id: 'aswan', title: "Aswan's Hidden Gems", duration: '2 Days', location: 'Aswan', category: 'Nature & Culture', description: 'Discover Philae Temple, Nubian Village and a relaxing Nile experience.', image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=85', keywords: ['philae', 'nubian village', 'nile', 'felucca'] },
  { id: 'alexandria', title: 'Alexandria Heritage Trail', duration: '1 Day', location: 'Alexandria', category: 'History & Culture', description: 'Visit Qaitbay Citadel, Bibliotheca Alexandrina and the historic city center.', image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1200&q=85', keywords: ['qaitbay', 'bibliotheca', 'mediterranean', 'citadel'] },
  { id: 'giza', title: 'Giza Marvels', duration: '1 Day', location: 'Giza', category: 'Pyramids & Sphinx', description: 'Stand before the Great Pyramids and the Sphinx, a journey through time.', image: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1200&q=85', keywords: ['pyramids', 'sphinx', 'giza', 'khufu'] },
  { id: 'ultimate', title: 'The Ultimate Pharaonic Journey', duration: '3 Days', location: 'Cairo · Luxor · Aswan', category: 'Complete Journey', description: 'From Cairo to Luxor and Aswan, discover the full story of ancient Egypt.', image: 'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1200&q=85', keywords: ['cairo', 'luxor', 'aswan', 'ancient egypt'] },
]
