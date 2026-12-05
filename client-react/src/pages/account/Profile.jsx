// src/pages/account/Profile.jsx
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import CheckoutInput from "../../components/checkout/CheckoutInput";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: user?.phone || "",
    street: user?.address?.street || "",
    apartment: user?.address?.apartment || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    zip: user?.address?.zip || "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSave = async () => {
    setIsSaving(true);
    await updateProfile({
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      address: {
        street: formData.street,
        apartment: formData.apartment,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
      }
    });
    setIsSaving(false);
    alert("Profile updated!");
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-12 max-w-2xl">
      <div>
        <h2 className="text-2xl font-serif text-[#173F40] mb-6">Personal details</h2>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <CheckoutInput id="firstName" label="First name" value={formData.firstName} onChange={handleChange} />
            <CheckoutInput id="lastName" label="Last name" value={formData.lastName} onChange={handleChange} />
          </div>
          <CheckoutInput id="phone" label="Phone" value={formData.phone} onChange={handleChange} />
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-serif text-[#173F40] mb-2">Your saved address</h2>
        <p className="text-xs text-gray-500 mb-6">This address will be used for your next checkout.</p>
        <div className="flex flex-col gap-4">
          <CheckoutInput id="street" label="Street address" value={formData.street} onChange={handleChange} />
          <CheckoutInput id="apartment" label="Apartment, suite, etc." isOptional value={formData.apartment} onChange={handleChange} />
          <div className="grid grid-cols-3 gap-4">
            <CheckoutInput id="city" label="City" value={formData.city} onChange={handleChange} />
            <CheckoutInput id="state" label="State" value={formData.state} onChange={handleChange} />
            <CheckoutInput id="zip" label="ZIP code" value={formData.zip} onChange={handleChange} />
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={isSaving} className="bg-[#173F40] text-white px-6 py-3 w-fit rounded-sm">
        {isSaving ? "Saving..." : "Save changes →"}
      </button>
    </div>
  );
}