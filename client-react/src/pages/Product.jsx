// src/pages/Product.jsx
import { useParams, useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import { useProducts } from "../context/ProductsContext";
import ProductGallery from "../components/products/ProductGallery";
import ProductDetails from "../components/products/ProductDetails";
import ProductEditorial from "../components/products/ProductEditorial";
import ProductCare from "../components/products/ProductCare";
import RelatedProducts from "../components/products/RelatedProducts";
import Newsletter from "../components/home/Newsletter";

export default function Product() {
  const { slug, id } = useParams();
  const navigate = useNavigate();
  const { products, loading } = useProducts();

  // Find product by ID (most reliable) or slug
  const product = id
    ? products.find((p) => p.id === id)
    : products.find((p) => p.slug === slug);

  // Smart Redirect: Ensure URL is always canonical (slug + id)
  useEffect(() => {
    if (product) {
      if (slug !== product.slug || id !== product.id) {
        navigate(`/products/${product.slug}/${product.id}`, { replace: true });
      }
    }
  }, [product, slug, id, navigate]);

  if (loading) return <p className="p-24 text-center text-sm text-gray-500">Loading…</p>;

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center min-h-[60vh]">
        <h1 className="text-3xl font-serif text-[#173F40] mb-4">Product not found</h1>
        <Link to="/shop" className="text-[#173F40] underline hover:text-teal-700">Return to shop</Link>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F9F7F2] flex flex-col min-h-screen">
      <main className="w-full flex-grow">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-8">
          <div className="text-xs text-gray-500 mb-8 flex gap-2">
            <Link to="/" className="hover:text-[#173F40]">Home</Link>
            <span>/</span>
            <Link to={`/shop?category=${product.category.toLowerCase()}`} className="hover:text-[#173F40]">{product.category}</Link>
            <span>/</span>
            <span className="text-[#173F40]">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            <ProductGallery images={product.images} productName={product.name} />
            <ProductDetails product={product} />
          </div>
        </div>

        <ProductEditorial product={product} />
        <ProductCare />
        <RelatedProducts currentProduct={product} allProducts={products} />
      </main>
      <Newsletter />
    </div>
  );
}