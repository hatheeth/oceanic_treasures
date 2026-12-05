import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import { useProducts } from "../../context/ProductsContext";


export default function ProductGrid() {
  const { products, loading } = useProducts();  
  const featuredProducts = products.slice(0, 4);

  return (
    <section className="w-full bg-[#F9F7F2] py-16 px-6 lg:px-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-serif text-[#173F40] mb-2">Little treasures, big character</h2>
          <p className="text-sm text-gray-500">A few sea-inspired finds to make a space your own.</p>
        </div>
        <Link to="/shop" className="group flex items-center gap-2 text-sm text-[#173F40] hover:text-teal-700 transition-colors w-fit">
          Shop all pieces
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
          </svg>
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
        {featuredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}