// src/components/orders/CancelOrderButton.jsx
import { useState } from "react";
import { api } from "../../lib/api";

// Shows only while the order can still be cancelled (status "Confirmed").
// `email` is needed for guests who found the order through the lookup page.
export default function CancelOrderButton({ order, email, onCancelled }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!order?.canCancel) return null;

  const cancel = async () => {
    setBusy(true);
    setError("");
    try {
      const updated = await api(`/orders/${order.id}/cancel`, {
        method: "POST",
        body: email ? { email } : {},
      });
      onCancelled?.(updated);
    } catch (err) {
      setError(err.message);
      setConfirming(false);
      setBusy(false);
    }
  };

  return (
    <div className="mt-6">
      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-sm mb-3 border border-red-200">{error}</div>
      )}

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="border border-[#173F40] text-[#173F40] text-sm font-medium px-6 py-2.5 hover:bg-[#173F40] hover:text-white transition-colors"
        >
          Cancel order
        </button>
      ) : (
        <div className="bg-[#F4EFE6] p-4 rounded-sm">
          <p className="text-sm text-[#173F40] mb-1 font-medium">Cancel this order?</p>
          <p className="text-xs text-gray-600 mb-4">
            Your items go back on the shelf. This can't be undone, but you're welcome to order again.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={cancel}
              disabled={busy}
              className="bg-[#173F40] text-white text-sm font-medium px-6 py-2.5 hover:bg-teal-900 disabled:opacity-60"
            >
              {busy ? "Cancelling…" : "Yes, cancel order"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="text-sm text-[#173F40] underline underline-offset-4 hover:text-teal-700"
            >
              Keep my order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
