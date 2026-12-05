export default function ValueProps() {
  const props = [
    { id: "01", title: "A touch of texture", description: "Pair sea glass with soft linen and ceramics." },
    { id: "02", title: "Little gifts, lovely meaning", description: "Find a keepsake for the ocean lover in your life." },
    { id: "03", title: "Start with one special piece", description: "Let a favourite object set the tone for your space." },
  ];

  return (
    <section className="w-full bg-[#F9F7F2] py-16 px-6 lg:px-12 border-b border-gray-200">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0">
        {props.map((prop, index) => (
          <div key={prop.id} className={`flex items-start gap-4 px-0 md:px-8 ${index !== 0 ? "md:border-l md:border-gray-300" : ""}`}>
            <span className="text-xs text-gray-400 font-medium mt-1">{prop.id}</span>
            <div>
              <h3 className="text-xl font-serif text-[#173F40] mb-2">{prop.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{prop.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}