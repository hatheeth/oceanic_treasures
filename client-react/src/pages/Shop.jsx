// src/pages/Shop.jsx
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import ProductCard from "../components/home/ProductCard";
import { filterByCollection, materialsIn, shopHeading, collectionLabel } from "../lib/catalog";

const SORT_OPTIONS = ["Relevance", "Price: low to high", "Price: high to low", "Newest"];

export default function Shop() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const [sortOrder, setSortOrder] = useState("Relevance");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // URL-driven filters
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

  // Filtering
  const inCollection = filterByCollection(products, collection);
  const materialChips = materialsIn(inCollection);
  const chips = material && !materialChips.includes(material) ? [...materialChips, material] : materialChips;

  let filteredProducts = inCollection.filter((p) => {
    if (material && p.material !== material) return false;
    if (inStockOnly && !p.inStock) return false;
    if (search) {
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || (p.material || "").toLowerCase().includes(q);
    }
    return true;
  });

  // Sorting
  if (sortOrder === "Price: low to high") filteredProducts.sort((a, b) => a.price - b.price);
  else if (sortOrder === "Price: high to low") filteredProducts.sort((a, b) => b.price - a.price);
  else if (sortOrder === "Newest") filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const hasFilters = collection || material || inStockOnly || search;
  const emptyLabel = search || [collectionLabel(collection), material].filter(Boolean).join(" · ") || "these filters";

  // Filter Sidebar (shared between desktop and mobile drawer)
  const FilterSidebar = () => (
    <div className="flex flex-col gap-8">
      
      {/* Collections */}
      <div>
        <h3 className="text-xs tracking-widest text-gray-500 uppercase mb-4">Collections</h3>
        <ul className="flex flex-col gap-2">
          <li>
            <button
              onClick={() => setParam("collection", "")}
              className={`text-sm transition-colors ${!collection ? "text-[#173F40] font-medium" : "text-gray-600 hover:text-[#173F40]"}`}
            >
              All treasures
            </button>
          </li>
          {["coastal-essentials", "the-gift-edit", "new-arrivals"].map((c) => (
            <li key={c}>
              <button
                onClick={() => setParam("collection", c)}
                className={`text-sm transition-colors ${collection === c ? "text-[#173F40] font-medium" : "text-gray-600 hover:text-[#173F40]"}`}
              >
                {collectionLabel(c)}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Material */}
      <div>
        <h3 className="text-xs tracking-widest text-gray-500 uppercase mb-4">Material</h3>
        <ul className="flex flex-col gap-2">
          <li>
            <button
              onClick={() => setParam("material", "")}
              className={`text-sm transition-colors ${!material ? "text-[#173F40] font-medium" : "text-gray-600 hover:text-[#173F40]"}`}
            >
              All materials
            </button>
          </li>
          {chips.map((m) => (
            <li key={m}>
              <button
                onClick={() => setParam("material", m)}
                className={`text-sm transition-colors ${material === m ? "text-[#173F40] font-medium" : "text-gray-600 hover:text-[#173F40]"}`}
              >
                {m}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-xs tracking-widest text-gray-500 uppercase mb-4">Availability</h3>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={() => setParam("stock", inStockOnly ? "" : "1")}
            className="h-4 w-4 rounded-sm border-gray-300 accent-[#173F40]"
          />
          In stock only
        </label>
      </div>

      {hasFilters && (
        <button
          onClick={() => setParams({})}
          className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700 text-left"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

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
                    <Link to={`/shop?collection=${collection}`} className="hover:text-[#173F40]">
                      {collectionLabel(collection)}
                    </Link>
                  ) : (
                    <span>{collectionLabel(collection)}</span>
                  )}
                </>
              )}
              {material && <>{" / "}<span>{material}</span></>}
            </>
          )}
        </p>

        {/* Page Title */}
        <div className="mb-10">
          <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-2">
            {shopHeading({ collection, material, search })}
          </h1>
          <p className="text-sm text-gray-500">
            {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"} found
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24">
              <FilterSidebar />
            </div>
          </aside>

          {/* Products Area */}
          <div className="lg:col-span-3">

            {/* Toolbar */}
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
              {/* Mobile filter button */}
              <button
                onClick={() => setIsMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 text-sm text-[#173F40] font-medium"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
                Filters {hasFilters && `(${[collection, material, inStockOnly].filter(Boolean).length})`}
              </button>
              <span className="hidden lg:block text-xs text-gray-500">{filteredProducts.length} pieces</span>

              {/* Sort */}
              <div className="flex items-center gap-2 ml-auto">
                <label className="text-xs text-gray-500 hidden sm:block">Sort by</label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="border border-gray-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#173F40] rounded-sm"
                >
                  {SORT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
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
        </div>
      </div>

      {/* --- MOBILE FILTER DRAWER --- */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsMobileFiltersOpen(false)}
          />

          {/* Drawer */}
          <div className="absolute inset-y-0 right-0 w-full max-w-sm bg-[#F9F7F2] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-serif text-[#173F40]">Filters</h2>
              <button onClick={() => setIsMobileFiltersOpen(false)} className="text-gray-500 hover:text-[#173F40]">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <FilterSidebar />
            </div>

            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-full bg-[#173F40] text-white py-3 text-sm font-medium hover:bg-teal-900 transition-colors"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? "result" : "results"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}