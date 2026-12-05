export default function Newsletter() {
  return (
    <section className="w-full bg-[#E2EBE9] py-16 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10">
        <div className="w-full lg:w-1/2">
          <h2 className="text-3xl lg:text-4xl font-serif text-[#173F40] mb-3">A little inspiration, washed ashore.</h2>
          <p className="text-sm text-gray-600">New finds, gift ideas, and coastal styling notes. Join the list.</p>
        </div>
        <div className="w-full lg:w-1/2 flex flex-col items-start lg:items-end">
          <form className="w-full max-w-md flex" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Your email address" className="w-full bg-white border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 rounded-none" required />
            <button type="submit" className="bg-[#173F40] text-white px-6 py-3 text-sm font-medium hover:bg-teal-900 transition-colors flex items-center gap-2 whitespace-nowrap">
              Sign me up
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
              </svg>
            </button>
          </form>
          <p className="text-[10px] text-gray-500 mt-2">By subscribing, you agree to the privacy policy. Unsubscribe anytime.</p>
        </div>
      </div>
    </section>
  );
}