// src/pages/Home.jsx
import Hero from "../components/home/Hero";
import CategoryLinks from "../components/home/CategoryLinks";
import ProductGrid from "../components/home/ProductGrid";
import EditorialFeature from "../components/home/EditorialFeature";
import ValueProps from "../components/home/ValueProps";
import Newsletter from "../components/home/Newsletter";

export default function Home() {
  return (
    <main className="w-full">
      <Hero />
      <CategoryLinks />
      <ProductGrid />
      <EditorialFeature />
      <ValueProps />
      <Newsletter />
    </main>
  );
}