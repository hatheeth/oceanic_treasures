export const MATERIALS = ["Ceramic", "Glass", "Stoneware", "Porcelain", "Brass", "Seagrass"];

export const COLLECTIONS = [
  { slug: "ornaments", label: "Ornaments" },
  { slug: "home-decor", label: "Home décor" },
  { slug: "gifts", label: "Gifts" },
  { slug: "dining", label: "Dining" },
];

export const collectionLabel = (slug) => COLLECTIONS.find((c) => c.slug === slug)?.label || "";

export const filterByCollection = (products, collection) =>
  collection ? products.filter((p) => p.collections?.includes(collection)) : products;

// Only materials that exist in this list, so a chip never leads to an empty page
export const materialsIn = (products) => MATERIALS.filter((m) => products.some((p) => p.material === m));

export function shopHeading({ collection, material, search }) {
  if (search) return `Results for “${search}”`;
  const base = collectionLabel(collection);
  if (base && material) return `${base} · ${material}`;
  if (base) return base;
  if (material) return `${material} treasures`;
  return "All treasures";
}