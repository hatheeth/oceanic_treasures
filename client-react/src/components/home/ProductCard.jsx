import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.slug}/${product.id}`} className="group flex flex-col">
      <div className="relative w-full aspect-[4/5] bg-[#F4EFE6] overflow-hidden mb-4 rounded-sm">
        <img src={product.images[0]} alt={product.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      </div>
      <div className="flex flex-col flex-grow">
        <h3 className="text-lg font-medium text-[#173F40] mb-1 group-hover:text-teal-700 transition-colors">{product.name}</h3>
        <p className="text-xs text-gray-500 mb-3">{product.category} &middot; {product.finish}</p>
        <p className="text-sm font-medium text-[#173F40] mt-auto">${product.price}</p>
      </div>
    </Link>
  );
}