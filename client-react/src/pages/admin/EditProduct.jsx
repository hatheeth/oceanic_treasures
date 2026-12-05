// src/pages/admin/EditProduct.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import ProductForm from "../../components/admin/ProductForm";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the single product from the API
    api(`/products/${id}`)
      .then((data) => setProduct(data))
      .catch(() => setProduct(false))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-10 text-center">Loading product...</div>;
  if (product === false) return <div className="p-10 text-center">Product not found. <button onClick={() => navigate("/admin/products")} className="underline">Go back</button></div>;

  return <ProductForm initialData={product} isEdit={true} />;
}