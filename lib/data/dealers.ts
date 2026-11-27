export interface Dealer {
  id: string
  name: string
  city: string
  phone: string
  memberSince: string
  isPremium: boolean
  propertiesCount: number
  image: string
  email: string

  role?: string
  verificationStatus?: string
  accountStatus?: string

  realEstateName?: string
  realEstateLogo?: string

  featuredPostsAllowed?: number
  featuredPostsUsed?: number
  subscriptionStatus?: string
  planName?: string
}

/**
 * Legacy compatibility only.
 *
 * Old chat/demo code still imports `dealers`.
 * We intentionally keep this EMPTY so no dummy dealer
 * data is shown anywhere.
 *
 * Real dealer screens use:
 * lib/firebase/dealers.ts
 */
export const dealers: Dealer[] = []

/**
 * Legacy compatibility.
 * Real featured dealers are loaded from Firestore.
 */
export const featuredDealers: Dealer[] = []

export function getDealerById(
  id: string
): Dealer | undefined {
  return dealers.find(
    (dealer) =>
      dealer.id === id
  )
}