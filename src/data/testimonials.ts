/**
 * ⚠️ PLACEHOLDER testimonials, written to fill the layout. They are NOT real
 * customer reviews. Showing invented reviews to shoppers is misleading (and in
 * India breaches the consumer-protection rules on fake reviews), so the
 * Testimonials page stays out of the menus and the sitemap, and is noindexed,
 * until the client supplies real quotes with each customer's permission.
 */
export type Testimonial = { quote: string; name: string; city: string; product: string };

export const testimonials: Testimonial[] = [
  { quote: "Sample review. Replace with a real customer quote about fit and fabric.", name: "Customer name", city: "City", product: "Compression tee" },
  { quote: "Sample review. Replace with a real customer quote about delivery or service.", name: "Customer name", city: "City", product: "Hoodie" },
  { quote: "Sample review. Replace with a real customer quote about value for money.", name: "Customer name", city: "City", product: "Joggers" },
  { quote: "Sample review. Replace with a real customer quote about how it holds up after washing.", name: "Customer name", city: "City", product: "Sweatshirt" },
];
