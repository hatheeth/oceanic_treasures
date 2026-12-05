// src/components/admin/ProductForm.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { uploadImage } from "../../lib/cloudinary";
import { useProducts } from "../../context/ProductsContext";
import { MATERIALS, COLLECTIONS } from "../../lib/catalog"; // CHANGED

export default function ProductForm({ initialData, isEdit }) {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const { refresh } = useProducts();

  // CHANGED: `category` is replaced by `material` + `collections`
  const [formData, setFormData] = useState(
    initialData
      ? {
          ...initialData,
          material: initialData.material || "",
          collections: initialData.collections || [],
          images: initialData.images || [],
        }
      : {
          name: "",
          description: "",
          material: "",
          collections: [],
          finish: "",
          size: "",
          stock: 0,
          price: 0,
          images: [],
        }
  );

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // CHANGED: tick / untick a collection
  const toggleCollection = (slug) => {
    setFormData((prev) => ({
      ...prev,
      collections: prev.collections.includes(slug)
        ? prev.collections.filter((c) => c !== slug)
        : [...prev.collections, slug],
    }));
  };

  // Handle Image Upload to Cloudinary
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadedUrls = await Promise.all(files.map((file) => uploadImage(file)));
      setFormData((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
    } catch (err) {
      setError("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);

    // CHANGED: send only the fields the server expects, with real numbers
    const payload = {
      name: formData.name,
      description: formData.description,
      material: formData.material,
      collections: formData.collections,
      finish: formData.finish,
      size: formData.size,
      stock: Number(formData.stock),
      price: Number(formData.price),
      images: formData.images,
    };

    try {
      if (isEdit) {
        await api(`/products/${initialData.id}`, { method: "PUT", body: payload });
      } else {
        await api("/products", { method: "POST", body: payload });
      }
      await refresh();
      navigate("/admin/products");
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">

      {/* Top Bar */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link to="/admin/products" className="text-xs text-gray-500 hover:text-[#173F40] flex items-center gap-2 mb-4">
            <span aria-hidden="true">←</span> Back to products
          </Link>
          <h1 className="text-3xl font-serif text-[#173F40] mb-1">
            {isEdit ? initialData.name : "Add a little treasure."}
          </h1>
        </div>
        <div className="flex gap-3">
          {/* CHANGED: type="submit" form="product-form" so the browser checks the required fields first */}
          <button
            type="submit"
            form="product-form"
            disabled={isSaving || isUploading}
            className={`bg-[#173F40] text-white px-6 py-2 text-sm font-medium rounded-sm hover:bg-teal-900 ${isSaving ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            {isSaving ? "Saving..." : isEdit ? "Save changes" : "Publish product"}
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm p-4 rounded-sm mb-6 border border-red-200">{error}</div>}

      <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 flex flex-col gap-8">

          {/* Details */}
          <div className="bg-white border border-gray-200 p-8 rounded-sm">
            <h2 className="text-xl font-serif text-[#173F40] mb-6">Product details</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Product name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-[#173F40]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows="4" className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-[#173F40]"></textarea>
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white border border-gray-200 p-8 rounded-sm">
            <h2 className="text-xl font-serif text-[#173F40] mb-2">Product images</h2>
            <p className="text-xs text-gray-500 mb-6">Your first image appears on collection and product pages.</p>

            <div className="grid grid-cols-3 gap-4">
              {formData.images.map((img, i) => (
                <div key={i} className="relative aspect-square bg-[#F4EFE6] rounded-sm overflow-hidden group">
                  <img src={img} alt="Product" className="w-full h-full object-cover" />
                  {i === 0 && <span className="absolute bottom-2 left-2 bg-white/90 text-[10px] px-2 py-0.5 rounded-sm">Main image</span>}
                  <button type="button" onClick={() => setFormData((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))} className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                </div>
              ))}

              <label className="border-2 border-dashed border-gray-300 rounded-sm flex flex-col items-center justify-center p-4 cursor-pointer hover:border-[#173F40] transition-colors min-h-[120px]">
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                {isUploading ? (
                  <p className="text-xs font-medium text-[#173F40] animate-pulse">Uploading...</p>
                ) : (
                  <>
                    <p className="text-xs font-medium text-[#173F40]">+ Add image</p>
                    <p className="text-[10px] text-gray-400 text-center mt-1">Drop an image here</p>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white border border-gray-200 p-8 rounded-sm">
            <h2 className="text-xl font-serif text-[#173F40] mb-6">Pricing</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Price (USD)</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0.01" step="0.01" className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-[#173F40]" />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          {/* Organisation (CHANGED: material + collections) */}
          <div className="bg-white border border-gray-200 p-6 rounded-sm flex flex-col gap-4">
            <h2 className="text-lg font-serif text-[#173F40] mb-2">Organisation</h2>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Material</label>
              <select name="material" value={formData.material} onChange={handleChange} required className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none bg-white">
                <option value="">Select a material</option>
                {MATERIALS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <p className="text-[10px] text-gray-400 mt-1">What it is made of. Customers filter by this.</p>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-700 mb-2">Collections</span>
              <div className="flex flex-col gap-2">
                {COLLECTIONS.map((c) => (
                  <label key={c.slug} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.collections.includes(c.slug)}
                      onChange={() => toggleCollection(c.slug)}
                      className="rounded-sm border-gray-300 text-[#173F40] focus:ring-[#173F40]"
                    />
                    {c.label}
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-gray-400 mt-2">
                Tick everywhere it should appear. With none ticked, it only shows under Shop all.
              </p>
            </div>
          </div>

          {/* Inventory */}
          <div className="bg-white border border-gray-200 p-6 rounded-sm flex flex-col gap-4">
            <h2 className="text-lg font-serif text-[#173F40] mb-2">Inventory</h2>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Available quantity</label>
              <input type="number" name="stock" value={formData.stock} onChange={handleChange} required min="0" step="1" className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]" />
            </div>
          </div>

          {/* Finishing Touches */}
          <div className="bg-white border border-gray-200 p-6 rounded-sm flex flex-col gap-4">
            <h2 className="text-lg font-serif text-[#173F40] mb-2">Finishing touches</h2>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Finish</label>
              <input type="text" name="finish" value={formData.finish} onChange={handleChange} placeholder="e.g. Soft ivory" className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Size</label>
              <input type="text" name="size" value={formData.size} onChange={handleChange} placeholder="e.g. 16 x 14 x 4 cm" className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]" />
            </div>
          </div>

        </div>
      </form>
    </div>
  );
}