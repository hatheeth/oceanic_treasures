// src/components/checkout/CheckoutInput.jsx
export default function CheckoutInput({ label, id, isOptional, ...props }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={id} className="text-xs font-medium text-gray-700">
        {label} {isOptional && <span className="text-gray-400 font-normal">(optional)</span>}
      </label>
      <input
        id={id}
        className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#173F40] focus:ring-1 focus:ring-[#173F40] transition-colors bg-white"
        {...props}
      />
    </div>
  );
}