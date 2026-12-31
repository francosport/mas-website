import {
  getGoogleReviews,
  getReviewSummary,
  GOOGLE_PROFILE_URL,
  LEAVE_REVIEW_URL,
  type GoogleReview,
} from "@/lib/reviews";

// Server-rendered, no third-party script: review text is in the page HTML (good
// for SEO) and nothing loads from another company's CDN.

function Stars({ value, className = "" }: { value: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span className={`text-yellow-400 tracking-tight ${className}`} aria-label={`${value} out of 5 stars`}>
      {"★".repeat(full)}
      <span className="text-gray-300">{"★".repeat(5 - full)}</span>
    </span>
  );
}

function GoogleG({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return "today";
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  if (days < 31) return `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${days < 60 ? "" : "s"} ago`;
  const y = Math.floor(days / 365);
  return `${y} year${y === 1 ? "" : "s"} ago`;
}

function ReviewCard({ r }: { r: GoogleReview }) {
  const initial = r.author_name.trim().charAt(0).toUpperCase() || "G";
  const name = r.author_url ? (
    <a href={r.author_url} target="_blank" rel="noopener nofollow" className="hover:underline">
      {r.author_name}
    </a>
  ) : (
    r.author_name
  );
  return (
    <article className="snap-start shrink-0 w-[85%] sm:w-[48%] lg:w-auto bg-white rounded-2xl p-6 text-left shadow-sm border border-black/5 flex flex-col">
      <header className="flex items-center gap-3 mb-3">
        {r.author_photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.author_photo_url} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <span className="h-10 w-10 rounded-full bg-[#1B2A4A] text-white flex items-center justify-center font-semibold">{initial}</span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[#1B2A4A] truncate">{name}</p>
          <p className="text-xs text-gray-400">{timeAgo(r.published_at)}</p>
        </div>
        <GoogleG />
      </header>
      <Stars value={r.rating} className="text-lg mb-2" />
      <p className="text-gray-600 text-sm leading-relaxed line-clamp-6">{r.review_text}</p>
    </article>
  );
}

export default async function GoogleReviews() {
  const [summary, reviews] = await Promise.all([getReviewSummary(), getGoogleReviews()]);
  const profileUrl = summary.maps_url ?? GOOGLE_PROFILE_URL;

  return (
    <div>
      {/* Rating badge: always shows, even with no reviews loaded */}
      <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white rounded-2xl px-6 py-4 shadow-sm border border-black/5 mb-10">
        <GoogleG className="h-7 w-7" />
        <span className="text-3xl font-bold text-[#1B2A4A]">{summary.rating.toFixed(1)}</span>
        <Stars value={summary.rating} className="text-2xl" />
        <a href={profileUrl} target="_blank" rel="noopener" className="text-sm text-gray-500 hover:text-[#F5821F] underline-offset-2 hover:underline">
          Based on {summary.total_count}+ Google reviews
        </a>
      </div>

      {reviews.length > 0 && (
        <div className="flex lg:grid lg:grid-cols-3 gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-4 -mx-4 px-4 lg:mx-0 lg:px-0">
          {reviews.map((r) => (
            <ReviewCard key={r.id} r={r} />
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <a href={profileUrl} target="_blank" rel="noopener" className="rounded-full border border-[#1B2A4A] px-6 py-3 text-sm font-semibold text-[#1B2A4A] hover:bg-[#1B2A4A] hover:text-white transition-colors">
          Read all reviews on Google
        </a>
        <a href={LEAVE_REVIEW_URL} target="_blank" rel="noopener" className="rounded-full bg-[#F5821F] px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity">
          Leave us a review
        </a>
      </div>
      <p className="mt-4 text-xs text-gray-400">Reviews from Google</p>
    </div>
  );
}
