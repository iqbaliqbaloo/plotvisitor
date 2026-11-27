/**
 * Illustrative Stays catalog for UI design/testing ONLY.
 * No inventory, host, verification, review, nightly price, location or availability
 * is sourced from Firebase or a real accommodation provider.
 */
export type StayCategory = "Apartment" | "Entire home" | "Private room" | "Single room" | "Guesthouse"
export type Amenity = "Wi-Fi" | "Air conditioning" | "Kitchen" | "Parking" | "Workspace" | "TV" | "Power backup"

export type DemoStay = {
  id: string
  title: string
  area: string
  city: string
  category: StayCategory
  image: string
  images: string[]
  price: number
  beds: number
  baths: number
  guests: number
  amenities: Amenity[]
  bathroomAccess?: "Private" | "Shared" | "Not applicable"
  blurb: string
  pin: { left: number; top: number }
}

export const demoStays: DemoStay[] = [
  { id: "dha-apartment", title: "Modern 2-bed apartment in DHA", area: "DHA Phase 6", city: "Lahore", category: "Apartment", image: "/dummy/prop1.jpg", images: ["/dummy/prop1.jpg", "/dummy/prop2.jpg"], price: 18500, beds: 2, baths: 2, guests: 4, amenities: ["Wi-Fi", "Air conditioning", "Kitchen", "Parking", "TV", "Power backup"], blurb: "A bright, contemporary apartment concept with room for a relaxed city break.", pin: { left: 72, top: 29 } },
  { id: "gulberg-house", title: "Elegant entire house in Gulberg", area: "Gulberg III", city: "Lahore", category: "Entire home", image: "/dummy/prop3.jpg", images: ["/dummy/prop3.jpg", "/dummy/prop4.jpg"], price: 32000, beds: 3, baths: 3, guests: 6, amenities: ["Wi-Fi", "Air conditioning", "Kitchen", "Parking", "Workspace", "TV"], blurb: "A spacious house concept for families looking for comfort and privacy.", pin: { left: 38, top: 43 } },
  { id: "bahria-apartment", title: "Cozy furnished apartment near Bahria", area: "Bahria Town", city: "Lahore", category: "Apartment", image: "/dummy/prop2.jpg", images: ["/dummy/prop2.jpg", "/dummy/prop1.jpg"], price: 11500, beds: 1, baths: 1, guests: 2, amenities: ["Wi-Fi", "Air conditioning", "Kitchen", "TV"], blurb: "A simple, comfortable sample stay for a couple or solo traveler.", pin: { left: 69, top: 78 } },
  { id: "lakecity-villa", title: "Garden villa escape in Lake City", area: "Lake City", city: "Lahore", category: "Entire home", image: "/dummy/prop4.jpg", images: ["/dummy/prop4.jpg", "/dummy/prop3.jpg"], price: 25500, beds: 3, baths: 2, guests: 6, amenities: ["Wi-Fi", "Air conditioning", "Kitchen", "Parking", "TV", "Power backup"], blurb: "A leafy villa concept with an inviting outdoor setting and family space.", pin: { left: 32, top: 82 } },
  { id: "johar-guesthouse", title: "Comfortable guesthouse in Johar Town", area: "Johar Town", city: "Lahore", category: "Guesthouse", image: "/dummy/prop6.jpg", images: ["/dummy/prop6.jpg", "/dummy/prop2.jpg"], price: 9500, beds: 1, baths: 1, guests: 2, amenities: ["Wi-Fi", "Air conditioning", "Parking", "TV"], blurb: "An accessible guesthouse concept suited to short city visits.", pin: { left: 52, top: 63 } },
  { id: "cantt-room", title: "Private guest room near Lahore Cantt", area: "Cantt", city: "Lahore", category: "Private room", image: "/dummy/prop1.jpg", images: ["/dummy/prop1.jpg", "/dummy/prop4.jpg"], price: 6500, beds: 1, baths: 1, guests: 2, amenities: ["Wi-Fi", "Air conditioning", "Workspace", "TV"], blurb: "A compact private-room concept suitable for an overnight visit.", pin: { left: 19, top: 32 } },
  /* PV_EXTRA_SIX_DEMO_STAYS_V2 */
  ...([
    {
        "blurb":  "A beautifully furnished two-bedroom apartment concept with a bright living room, dining area, fully equipped kitchen, private bathrooms and dedicated workspace. Suitable for families and business visitors.",
        "id":  "demo-gulberg-luxury-apartment",
        "guests":  4,
        "amenities":  [
                          "Wi-Fi",
                          "Air conditioning",
                          "Kitchen",
                          "Parking",
                          "TV",
                          "Workspace"
                      ],
        "beds":  2,
        "title":  "Luxury 2-Bedroom Serviced Apartment in Gulberg",
        "category":  "Apartment",
        "bathroomAccess":  "Private",
        "price":  19500,
        "baths":  2,
        "images":  [
                       "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
                   ],
        "area":  "Gulberg III",
        "pin":  {
                    "left":  39,
                    "top":  42
                },
        "city":  "Lahore",
        "image":  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
    },
    {
        "blurb":  "A spacious private family villa concept with four furnished bedrooms, separate lounge and dining spaces, modern bathrooms, equipped kitchen, parking and comfortable gathering areas.",
        "id":  "demo-dha-premium-villa",
        "guests":  8,
        "amenities":  [
                          "Wi-Fi",
                          "Air conditioning",
                          "Kitchen",
                          "Parking",
                          "TV",
                          "Power backup"
                      ],
        "beds":  4,
        "title":  "Premium 4-Bedroom Family Villa in DHA",
        "category":  "Entire home",
        "bathroomAccess":  "Private",
        "price":  42000,
        "baths":  4,
        "images":  [
                       "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
                   ],
        "area":  "DHA Phase 5",
        "pin":  {
                    "left":  73,
                    "top":  36
                },
        "city":  "Lahore",
        "image":  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
    },
    {
        "blurb":  "A comfortable guesthouse suite concept featuring a queen-size bed, private bathroom, seating area, air conditioning and guest essentials. Ideal for couples and short business stays.",
        "id":  "demo-johar-premium-suite",
        "guests":  2,
        "amenities":  [
                          "Wi-Fi",
                          "Air conditioning",
                          "Parking",
                          "TV",
                          "Power backup"
                      ],
        "beds":  1,
        "title":  "Premium Guesthouse Suite with Private Bathroom",
        "category":  "Guesthouse",
        "bathroomAccess":  "Private",
        "price":  12000,
        "baths":  1,
        "images":  [
                       "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
                   ],
        "area":  "Johar Town",
        "pin":  {
                    "left":  52,
                    "top":  63
                },
        "city":  "Lahore",
        "image":  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
    },
    {
        "blurb":  "A clean private-bedroom concept with a comfortable double bed, study desk, Wi-Fi and access to shared bathroom facilities. Designed for solo travelers and working professionals.",
        "id":  "demo-cantt-private-workspace",
        "guests":  2,
        "amenities":  [
                          "Wi-Fi",
                          "Air conditioning",
                          "Workspace",
                          "TV"
                      ],
        "beds":  1,
        "title":  "Comfortable Private Room with Workspace",
        "category":  "Private room",
        "bathroomAccess":  "Shared",
        "price":  7200,
        "baths":  1,
        "images":  [
                       "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
                   ],
        "area":  "Lahore Cantt",
        "pin":  {
                    "left":  20,
                    "top":  33
                },
        "city":  "Lahore",
        "image":  "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
    },
    {
        "blurb":  "A compact yet elegant studio concept with a furnished sleeping space, lounge seating, private bathroom, kitchenette and dining area. Suitable for weekend visits and short stays.",
        "id":  "demo-bahria-serviced-studio",
        "guests":  2,
        "amenities":  [
                          "Wi-Fi",
                          "Air conditioning",
                          "Kitchen",
                          "TV",
                          "Parking"
                      ],
        "beds":  1,
        "title":  "Modern Furnished Studio Apartment for Two",
        "category":  "Apartment",
        "bathroomAccess":  "Private",
        "price":  10500,
        "baths":  1,
        "images":  [
                       "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
                   ],
        "area":  "Bahria Town",
        "pin":  {
                    "left":  69,
                    "top":  77
                },
        "city":  "Lahore",
        "image":  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
    },
    {
        "blurb":  "A budget-friendly single-room concept for one traveler, with a comfortable single bed, desk, wireless internet and access to shared bathroom facilities.",
        "id":  "demo-township-single-room",
        "guests":  1,
        "amenities":  [
                          "Wi-Fi",
                          "Air conditioning",
                          "Workspace"
                      ],
        "beds":  1,
        "title":  "Affordable Furnished Single Room in Township",
        "category":  "Single room",
        "bathroomAccess":  "Shared",
        "price":  4500,
        "baths":  1,
        "images":  [
                       "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format\u0026fit=crop\u0026w=1200\u0026q=85",
                       "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
                   ],
        "area":  "Township",
        "pin":  {
                    "left":  43,
                    "top":  65
                },
        "city":  "Lahore",
        "image":  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format\u0026fit=crop\u0026w=1200\u0026q=85"
    }
] as DemoStay[]),
]

export const stayTypes: StayCategory[] = ["Entire home", "Apartment", "Private room", "Single room", "Guesthouse"]
export const stayAmenities: Amenity[] = ["Wi-Fi", "Air conditioning", "Kitchen", "Parking", "Workspace", "TV", "Power backup"]
export const formatPkr = (amount: number) => `PKR ${amount.toLocaleString("en-PK")}`

export function nightCount(checkIn: string, checkOut: string): number {
  const from = Date.parse(`${checkIn}T00:00:00Z`)
  const to = Date.parse(`${checkOut}T00:00:00Z`)
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0
  return Math.max(0, Math.round((to - from) / 86400000))
}

export type DemoStayExtra = {
  accommodation: string
  adults: number
  children: number
  infants: number
  bedTypes: string[]
  highlights: string[]
  photoRooms: string[]
  daily24: number
  weekly: number
  monthly: number
  cleaning: number
  deposit: number
  checkIn: string
  checkOut: string
  minimumNights: number
  cancellation: string
  pets: boolean
  smoking: boolean
  parties: boolean
  additionalRules: string
}

export const demoStayExtras: Record<string, DemoStayExtra> = {
    "demo-gulberg-luxury-apartment":  {
                                          "additionalRules":  "Please respect quiet hours and building common areas.",
                                          "cleaning":  1500,
                                          "children":  0,
                                          "weekly":  113000,
                                          "monthly":  390000,
                                          "checkOut":  "12:00",
                                          "pets":  false,
                                          "photoRooms":  [
                                                             "Living room",
                                                             "Dining area",
                                                             "Bedroom 1",
                                                             "Bedroom 2",
                                                             "Kitchen"
                                                         ],
                                          "infants":  0,
                                          "minimumNights":  1,
                                          "highlights":  [
                                                             "City location",
                                                             "Equipped kitchen",
                                                             "Workspace"
                                                         ],
                                          "deposit":  10000,
                                          "daily24":  23000,
                                          "cancellation":  "Flexible preference",
                                          "checkIn":  "14:00",
                                          "adults":  4,
                                          "smoking":  false,
                                          "parties":  false,
                                          "accommodation":  "Entire apartment",
                                          "bedTypes":  [
                                                           "1 king bed",
                                                           "1 queen bed"
                                                       ]
                                      },
    "demo-dha-premium-villa":  {
                                   "additionalRules":  "Please avoid loud gatherings and respect neighbors.",
                                   "cleaning":  3500,
                                   "children":  0,
                                   "weekly":  250000,
                                   "monthly":  890000,
                                   "checkOut":  "11:00",
                                   "pets":  false,
                                   "photoRooms":  [
                                                      "Exterior",
                                                      "Living room",
                                                      "Bedroom 1",
                                                      "Bedroom 2",
                                                      "Kitchen"
                                                  ],
                                   "infants":  0,
                                   "minimumNights":  2,
                                   "highlights":  [
                                                      "Entire home",
                                                      "Family lounge",
                                                      "Private parking"
                                                  ],
                                   "deposit":  25000,
                                   "daily24":  48000,
                                   "cancellation":  "Moderate preference",
                                   "checkIn":  "15:00",
                                   "adults":  8,
                                   "smoking":  false,
                                   "parties":  false,
                                   "accommodation":  "Entire house",
                                   "bedTypes":  [
                                                    "2 king beds",
                                                    "2 queen beds"
                                                ]
                               },
    "demo-johar-premium-suite":  {
                                     "additionalRules":  "Please follow guesthouse quiet hours.",
                                     "cleaning":  500,
                                     "children":  0,
                                     "weekly":  70000,
                                     "monthly":  225000,
                                     "checkOut":  "12:00",
                                     "pets":  false,
                                     "photoRooms":  [
                                                        "Bedroom",
                                                        "Bedroom",
                                                        "Bathroom",
                                                        "Living room",
                                                        "Additional photos"
                                                    ],
                                     "infants":  0,
                                     "minimumNights":  1,
                                     "highlights":  [
                                                        "Private bathroom",
                                                        "Guest seating",
                                                        "Power backup"
                                                    ],
                                     "deposit":  5000,
                                     "daily24":  14500,
                                     "cancellation":  "Flexible preference",
                                     "checkIn":  "14:00",
                                     "adults":  2,
                                     "smoking":  false,
                                     "parties":  false,
                                     "accommodation":  "Private guesthouse suite",
                                     "bedTypes":  [
                                                      "1 queen bed"
                                                  ]
                                 },
    "demo-cantt-private-workspace":  {
                                         "additionalRules":  "Shared spaces should be left clean.",
                                         "cleaning":  0,
                                         "children":  0,
                                         "weekly":  43000,
                                         "monthly":  150000,
                                         "checkOut":  "11:00",
                                         "pets":  false,
                                         "photoRooms":  [
                                                            "Bedroom",
                                                            "Workspace",
                                                            "Bedroom",
                                                            "Bathroom",
                                                            "Additional photos"
                                                        ],
                                         "infants":  0,
                                         "minimumNights":  1,
                                         "highlights":  [
                                                            "Work area",
                                                            "Private bedroom",
                                                            "Shared bathroom"
                                                        ],
                                         "deposit":  3000,
                                         "daily24":  8500,
                                         "cancellation":  "Flexible preference",
                                         "checkIn":  "15:00",
                                         "adults":  2,
                                         "smoking":  false,
                                         "parties":  false,
                                         "accommodation":  "Private room",
                                         "bedTypes":  [
                                                          "1 double bed"
                                                      ]
                                     },
    "demo-bahria-serviced-studio":  {
                                        "additionalRules":  "Please avoid loud noise after 10 PM.",
                                        "cleaning":  1000,
                                        "children":  0,
                                        "weekly":  61000,
                                        "monthly":  210000,
                                        "checkOut":  "11:00",
                                        "pets":  false,
                                        "photoRooms":  [
                                                           "Living room",
                                                           "Kitchen",
                                                           "Bedroom",
                                                           "Bathroom",
                                                           "Additional photos"
                                                       ],
                                        "infants":  0,
                                        "minimumNights":  1,
                                        "highlights":  [
                                                           "Compact kitchen",
                                                           "Private bathroom",
                                                           "Furnished studio"
                                                       ],
                                        "deposit":  6000,
                                        "daily24":  12500,
                                        "cancellation":  "Moderate preference",
                                        "checkIn":  "14:00",
                                        "adults":  2,
                                        "smoking":  false,
                                        "parties":  false,
                                        "accommodation":  "Entire studio apartment",
                                        "bedTypes":  [
                                                         "1 queen bed"
                                                     ]
                                    },
    "demo-township-single-room":  {
                                      "additionalRules":  "Only the registered guest may stay in the room.",
                                      "cleaning":  0,
                                      "children":  0,
                                      "weekly":  26000,
                                      "monthly":  88000,
                                      "checkOut":  "11:00",
                                      "pets":  false,
                                      "photoRooms":  [
                                                         "Bedroom",
                                                         "Bedroom",
                                                         "Workspace",
                                                         "Bathroom",
                                                         "Additional photos"
                                                     ],
                                      "infants":  0,
                                      "minimumNights":  1,
                                      "highlights":  [
                                                         "Budget friendly",
                                                         "Solo traveler",
                                                         "Study desk"
                                                     ],
                                      "deposit":  2000,
                                      "daily24":  5500,
                                      "cancellation":  "Flexible preference",
                                      "checkIn":  "13:00",
                                      "adults":  1,
                                      "smoking":  false,
                                      "parties":  false,
                                      "accommodation":  "Single room",
                                      "bedTypes":  [
                                                       "1 single bed"
                                                   ]
                                  }
}
