// src/pages/admin/ProductsList.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { useProducts } from "../../context/ProductsContext";

export default function ProductsList() {
  const { products, loading, refresh } = useProducts();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isDeleting, setIsDeleting] = useState(null);

  // Filter logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Calculate stats
  const totalProducts = products.length;
  const lowStockCount = products.filter((p) => p.stock < 10).length;

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product? This cannot be undone.")) {
      return;
    }

    setIsDeleting(id);
    try {
      await api(`/products/${id}`, { method: "DELETE" });
      await refresh();
    } catch (err) {
      alert("Failed to delete product: " + err.message);
    } finally {
      setIsDeleting(null);
    }
  };

  if (loading) return <div className="p-10 text-center text-sm text-gray-500">Loading products...</div>;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">

      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif text-[#173F40] mb-1">Your collection, thoughtfully curated.</h1>
          <p className="text-sm text-gray-500">Manage the little pieces that make a home feel special.</p>
        </div>
        <Link to="/admin/products/new" className="bg-[#173F40] text-white px-4 py-2.5 text-sm font-medium rounded-sm hover:bg-teal-900 transition-colors">
          + Add product
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-500 mb-2">All products</p>
          <p className="text-3xl font-serif text-[#173F40]">{totalProducts.toString().padStart(2, '0')}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-500 mb-2">Active</p>
          <p className="text-3xl font-serif text-[#173F40]">{totalProducts.toString().padStart(2, '0')}</p>
        </div>
        <div className="bg-[#F4EFE6] border border-[#F4EFE6] p-6 rounded-sm">
          <p className="text-xs text-gray-600 mb-2">Low stock</p>
          <p className="text-3xl font-serif text-[#173F40]">{lowStockCount.toString().padStart(2, '0')}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-500 mb-2">Drafts</p>
          <p className="text-3xl font-serif text-[#173F40]">00</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-gray-200 rounded-sm">
        <div className="p-4 flex flex-col md:flex-row gap-4 border-b border-gray-100">
          <input
            type="text"
            placeholder="Search by product name or SKU"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]"
          />
          <select className="border border-gray-300 rounded-sm px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none">
            <option>Status: All</option>
          </select>
          <select className="border border-gray-300 rounded-sm px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none">
            <option>Category: All</option>
          </select>
          <button className="border border-gray-300 rounded-sm px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">Export ↓</button>
        </div>

        {/* Product Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#E2EBE9]/50 text-[10px] text-gray-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-3 font-medium">Product</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Inventory</th>
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 font-medium">Price</th>
                <th className="px-6 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium text-[#173F40]">{product.name}</p>
                      <p className="text-[10px] text-gray-400">OT-SD-00{product.id.split('_')[1]}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-[#E2EBE9] text-[#173F40] text-[10px] font-medium rounded-sm">Active</span>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <span className={product.stock < 10 ? "text-amber-600 font-medium" : ""}>{product.stock} in stock</span>
                  </td>
                  <td className="px-6 py-4 text-xs">{product.category}</td>
                  <td className="px-6 py-4 text-xs">${product.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-3">
                    <Link to={`/admin/products/${product.id}/edit`} className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700">Edit ↗</Link>
                    <button
                      onClick={() => handleDelete(product.id)}
                      disabled={isDeleting === product.id}
                      className="text-xs text-red-500 underline underline-offset-4 hover:text-red-700 disabled:opacity-50"
                    >
                      {isDeleting === product.id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-gray-100 text-[10px] text-gray-400">
          Showing {filteredProducts.length} of {products.length} products
        </div>
      </div>

      {/* Low Stock Banner */}
      {lowStockCount > 0 && (
        <div className="bg-[#F4EFE6] p-6 flex flex-col md:flex-row items-center justify-between gap-4 rounded-sm">
          <div>
            <h3 className="text-lg font-serif text-[#173F40] mb-1">A little stock check.</h3>
            <p className="text-xs text-gray-600">Some items are running low. Restock before your next busy tide.</p>
          </div>
          <button className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700 font-medium">Edit inventory ↗</button>
        </div>
      )}
      <p className="text-[10px] text-gray-400">Product prices are shown in USD.</p>
    </div>
  );
}