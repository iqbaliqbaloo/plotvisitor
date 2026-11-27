import FeaturedPropertiesShowcase from "./FeaturedPropertiesShowcase"

import {
  getHomepageServerProperties,
} from "@/lib/firebase/homepage-properties-server"

export default async function ServerFeaturedProperties() {
  try {
    const properties = await getHomepageServerProperties()

    return (
      <FeaturedPropertiesShowcase
        initialProperties={properties}
      />
    )
  } catch {
    return <FeaturedPropertiesShowcase />
  }
}