// src/components/products/RelatedProducts.jsx
import { Link } from "react-router-dom";
import ProductCard from "../home/ProductCard";

export default function RelatedProducts({ currentProduct, allProducts }) {
  const related = allProducts.filter((p) => p.id !== currentProduct.id).slice(0, 4);
  if (related.length === 0) return null;

  return (
    <section className="w-full bg-[#F9F7F2] py-20 px-6 lg:px-12 border-t border-gray-200">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl lg:text-4xl font-serif text-[#173F40] mb-2">Complete your coastal corner</h2>
            <p className="text-sm text-gray-500">A few lovely things to keep it company.</p>
          </div>
          <p className="text-xs text-gray-400">Sample assortment & prices</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {related.map((product, i) => (
            <div key={product.id} className={i === 4 ? "lg:hidden" : ""}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}