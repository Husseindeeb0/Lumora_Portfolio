/** The "Quick Admin Guide" card next to the testimonials table (same text as the live dashboard). */
export default function AdminGuide() {
  return (
    <div className="rounded-2xl bg-linear-to-b from-[#fff5f8] to-white p-5 shadow-[0_4px_12px_rgba(222,150,192,0.15)]">
      <h5 className="mb-3 text-lg font-bold text-[#c7598c]">Quick Admin Guide</h5>
      <ul className="list-disc space-y-2 pl-5 text-[#555] [&_strong]:text-[#b83b6a]">
        <li>
          <strong>Approve</strong> testimonials to make them visible on the public site.
        </li>
        <li>
          Click <strong>Details</strong> to read full message, see rating and photo.
        </li>
        <li>
          Use <strong>Reject</strong> for inappropriate content — it will not appear publicly.
        </li>
        <li>Approved testimonials are shown on client side where testimonials are listed.</li>
      </ul>
      <hr className="my-3 border-t border-[#f2e6ee]" />
      <div className="text-[0.95rem] text-[#666]">Tip: Review messages daily. New pending testimonials will appear at top.</div>
    </div>
  )
}
