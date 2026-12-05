// src/components/products/ProductCare.jsx
export default function ProductCare() {
  const careSteps = [
    { id: "01", title: "Clean gently", description: "Dust with a soft, dry cloth. For marks, use a lightly damp cloth and mild soap, then dry fully." },
    { id: "02", title: "Handle with care", description: "Lift with both hands and support the base. Avoid knocks, drops, and lifting by the rim." },
    { id: "03", title: "Display thoughtfully", description: "Use a stable indoor surface, away from edges and heat. Do not soak, scrub, or put in a dishwasher." },
    { id: "04", title: "Store safely", description: "Wrap separately in soft tissue or cloth. Keep in a dry place and avoid stacking heavy items on top." },
  ];

  return (
    <section className="w-full bg-[#E2EBE9] py-20 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
        <div className="lg:col-span-4 flex flex-col">
          <p className="text-[10px] tracking-widest text-[#173F40] font-semibold uppercase mb-4">Care & Handling</p>
          <h2 className="text-4xl md:text-5xl font-serif text-[#173F40] leading-[1.1] mb-6">Keep its charm<br />for years to come.</h2>
          <p className="text-sm text-gray-600 leading-relaxed max-w-sm mb-12">A gentle touch goes a long way.<br />Follow these simple steps to help protect your ceramic keepsake.</p>
          <hr className="border-t border-[#173F40]/20 w-2/3 mb-6" />
          <p className="text-xs text-gray-500 leading-relaxed max-w-xs">A decorative object, not a toy.<br />Keep away from children and pets<br />where it could be knocked over.</p>
        </div>
        <div className="lg:col-span-8 flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
            {careSteps.map((step) => (
              <div key={step.id} className="flex flex-col border-t border-[#173F40]/20 pt-4">
                <div className="flex items-baseline gap-4 mb-2">
                  <span className="text-sm font-medium text-[#173F40]">{step.id}</span>
                  <h3 className="text-xl font-serif text-[#173F40]">{step.title}</h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed pl-9">{step.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 text-[10px] text-gray-500">Draft care guidance for decorative ceramics. Confirm with your supplier before publishing.</div>
        </div>
      </div>
    </section>
  );
}