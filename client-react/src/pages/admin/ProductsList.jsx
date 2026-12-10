// src/pages/admin/ProductsList.jsx
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { useProducts } from "../../context/ProductsContext";

const CATEGORIES = ["Ceramic", "Glass", "Stoneware", "Porcelain", "Dining", "Home décor"];

export default function ProductsList() {
  const { products, loading, refresh } = useProducts();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isDeleting, setIsDeleting] = useState(null);

  // Filter logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Search
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q));

      // Status
      let matchesStatus = true;
      if (statusFilter === "Active") matchesStatus = p.inStock === true;
      else if (statusFilter === "Sold out") matchesStatus = p.inStock === false;
      else if (statusFilter === "Low stock") matchesStatus = p.stock > 0 && p.stock < 10;

      // Category
      const matchesCategory = categoryFilter === "All" || p.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [products, searchQuery, statusFilter, categoryFilter]);

  // Stats
  const totalProducts = products.length;
  const activeCount = products.filter((p) => p.inStock).length;
  const lowStockCount = products.filter((p) => p.stock < 10).length;
  const soldOutCount = products.filter((p) => !p.inStock).length;

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product? This cannot be undone.")) return;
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

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredProducts.length === 0) {
      alert("No products to export.");
      return;
    }

    // Define columns
    const headers = ["ID", "Name", "SKU", "Category", "Material", "Finish", "Stock", "Status", "Price (USD)", "Image URL"];

    // Escape values for CSV (handle commas and quotes)
    const escape = (val) => {
      if (val === null || val === undefined) return "";
      const str = String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };

    // Build rows
    const rows = filteredProducts.map((p) => [
      p.id,
      p.name,
      p.sku || "",
      p.category || "",
      p.material || "",
      p.finish || "",
      p.stock ?? 0,
      p.inStock ? "Active" : "Sold out",
      p.price?.toFixed(2) || "0.00",
      p.images?.[0] || "",
    ]);

    // Combine into CSV string
    const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");

    // Create a Blob and trigger download
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().split("T")[0];
    link.href = url;
    link.download = `oceanic-treasures-products-${date}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="p-10 text-center text-sm text-gray-500">Loading products...</div>;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif text-[#173F40] mb-1">Your collection, thoughtfully curated.</h1>
          <p className="text-sm text-gray-500">Manage the little pieces that make a home feel special.</p>
        </div>
        <Link
          to="/admin/products/new"
          className="bg-[#173F40] text-white px-4 py-2.5 text-sm font-medium rounded-sm hover:bg-teal-900 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          + Add product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-500 mb-2">All products</p>
          <p className="text-3xl font-serif text-[#173F40]">{totalProducts.toString().padStart(2, "0")}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-500 mb-2">Active</p>
          <p className="text-3xl font-serif text-[#173F40]">{activeCount.toString().padStart(2, "0")}</p>
        </div>
        <div className="bg-[#F4EFE6] border border-[#F4EFE6] p-6 rounded-sm">
          <p className="text-xs text-gray-600 mb-2">Low stock</p>
          <p className="text-3xl font-serif text-[#173F40]">{lowStockCount.toString().padStart(2, "0")}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-500 mb-2">Sold out</p>
          <p className="text-3xl font-serif text-[#173F40]">{soldOutCount.toString().padStart(2, "0")}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-gray-200 rounded-sm">
        <div className="p-4 flex flex-col md:flex-row gap-3 border-b border-gray-100">
          <input
            type="text"
            placeholder="Search by name, SKU or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-sm px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-[#173F40]"
          >
            <option value="All">Status: All</option>
            <option value="Active">Status: Active</option>
            <option value="Low stock">Status: Low stock</option>
            <option value="Sold out">Status: Sold out</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-sm px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-[#173F40]"
          >
            <option value="All">Category: All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={handleExportCSV}
            className="border border-gray-300 rounded-sm px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors whitespace-nowrap"
          >
            Export CSV ↓
          </button>
        </div>

        {/* Table */}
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
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-xs text-gray-400">
                    No products match your filters.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                          <img
                            src={product.images?.[0] || "/placeholder.jpg"}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-[#173F40]">{product.name}</p>
                          <p className="text-[10px] text-gray-400">{product.sku || product.id.toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-[10px] font-medium rounded-sm ${
                          product.inStock
                            ? product.stock < 10
                              ? "bg-[#F4EFE6] text-[#9A7B4F]"
                              : "bg-[#E2EBE9] text-[#173F40]"
                            : "bg-gray-200 text-gray-500"
                        }`}
                      >
                        {product.inStock ? (product.stock < 10 ? "Low stock" : "Active") : "Sold out"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <span className={product.stock < 10 ? "text-amber-600 font-medium" : ""}>
                        {product.stock} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs">{product.category}</td>
                    <td className="px-6 py-4 text-xs">${product.price?.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700"
                        >
                          Edit ↗
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id)}
                          disabled={isDeleting === product.id}
                          className="text-xs text-red-500 underline underline-offset-4 hover:text-red-700 disabled:opacity-50"
                        >
                          {isDeleting === product.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-gray-100 text-[10px] text-gray-400 flex justify-between">
          <span>Showing {filteredProducts.length} of {products.length} products</span>
          {(statusFilter !== "All" || categoryFilter !== "All" || searchQuery) && (
            <button
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
                setCategoryFilter("All");
              }}
              className="text-[#173F40] underline underline-offset-2 hover:text-teal-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Low stock banner */}
      {lowStockCount > 0 && (
        <div className="bg-[#F4EFE6] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-sm">
          <div>
            <h3 className="text-lg font-serif text-[#173F40] mb-1">A little stock check.</h3>
            <p className="text-xs text-gray-600">Some items are running low. Restock before your next busy tide.</p>
          </div>
          <button
            onClick={() => setStatusFilter("Low stock")}
            className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700 font-medium whitespace-nowrap"
          >
            Show low stock products ↗
          </button>
        </div>
      )}

      <p className="text-[10px] text-gray-400">Product prices are shown in USD.</p>
    </div>
  );
}