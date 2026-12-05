// src/pages/Shop.jsx
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import ProductCard from "../components/home/ProductCard";
import { filterByCollection, materialsIn, shopHeading, collectionLabel } from "../lib/catalog";

export default function Shop() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const [sortOrder, setSortOrder] = useState("Relevance");

  // The URL holds the filters, so refresh, back and shared links all work
  const collection = params.get("collection") || "";
  const material = params.get("material") || "";
  const inStockOnly = params.get("stock") === "1";
  const search = (params.get("search") || "").trim();

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  if (loading) return <p className="p-24 text-center text-sm text-gray-500">Loading…</p>;
  if (error) return <p className="p-24 text-center text-sm text-red-600">{error}</p>;

  // 1. Filter: collection first, then material, stock and search
  const inCollection = filterByCollection(products, collection);
  const materialChips = materialsIn(inCollection);
  // keep the active material visible as a chip even if this collection has none
  const chips = material && !materialChips.includes(material) ? [...materialChips, material] : materialChips;

  let filteredProducts = inCollection.filter((p) => {
    if (material && p.material !== material) return false;
    if (inStockOnly && !p.inStock) return false;
    if (search) {
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.material.toLowerCase().includes(q);
    }
    return true;
  });

  // 2. Sort ("Relevance" keeps the server's order)
  if (sortOrder === "Price: low to high") filteredProducts.sort((a, b) => a.price - b.price);
  else if (sortOrder === "Price: high to low") filteredProducts.sort((a, b) => b.price - a.price);
  else if (sortOrder === "Newest") filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const hasFilters = collection || material || inStockOnly || search;
  const emptyLabel = search || [collectionLabel(collection), material].filter(Boolean).join(" · ") || "these filters";

  const chipClass = (active) =>
    `px-5 py-2 rounded-full text-xs font-medium border transition-colors ${
      active
        ? "bg-[#173F40] text-white border-[#173F40]"
        : "bg-white text-[#173F40] border-gray-300 hover:border-[#173F40]"
    }`;

  return (
    <main className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Breadcrumb */}
        <p className="text-xs text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#173F40]">Home</Link>
          {" / "}
          {search ? (
            <span>Search results</span>
          ) : !collection && !material ? (
            <span>Shop all</span>
          ) : (
            <>
              <Link to="/shop" className="hover:text-[#173F40]">Shop all</Link>
              {collection && (
                <>
                  {" / "}
                  {material ? (
                    <Link to={`/shop?collection=${collection}`} className="hover:text-[#173F40]">{collectionLabel(collection)}</Link>
                  ) : (
                    <span>{collectionLabel(collection)}</span>
                  )}
                </>
              )}
              {material && (
                <>
                  {" / "}
                  <span>{material}</span>
                </>
              )}
            </>
          )}
        </p>

        {/* Header & Sort */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-serif text-[#173F40] mb-2">
              {shopHeading({ collection, material, search })}
            </h1>
            <p className="text-sm text-gray-500">
              {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"} found
            </p>
          </div>

          <div className="w-full md:w-48">
            <label className="block text-xs text-gray-500 mb-1">Sort by</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]"
            >
              <option>Relevance</option>
              <option>Price: low to high</option>
              <option>Price: high to low</option>
              <option>Newest</option>
            </select>
          </div>
        </div>

        {/* Filter chips: material (only ones that exist here) + stock toggle */}
        <div className="flex flex-wrap gap-2 mb-10">
          <button onClick={() => setParam("material", "")} className={chipClass(!material)}>
            All
          </button>
          {chips.map((m) => (
            <button key={m} onClick={() => setParam("material", m)} className={chipClass(material === m)}>
              {m}
            </button>
          ))}
          <button onClick={() => setParam("stock", inStockOnly ? "" : "1")} className={chipClass(inStockOnly)}>
            In stock only
          </button>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-[#E2EBE9] text-center py-20 px-6 rounded-sm">
            <h2 className="text-3xl font-serif text-[#173F40] mb-2">
              We couldn't find anything for "{emptyLabel}"
            </h2>
            <p className="text-sm text-gray-600 mb-8">Check the spelling, or browse a collection instead.</p>
            {hasFilters && (
              <button
                onClick={() => setParams({})}
                className="bg-[#173F40] text-white px-8 py-3 text-sm font-medium hover:bg-teal-900 transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}