import { supabase } from "./supabase";

// Own replacement for the Trustindex widget (Dec 31, 2026).
// n8n "[MAS] Google Reviews Sync" fills these tables once a day from Google.
// If Supabase or Google is down, the site falls back to FALLBACK_SUMMARY and
// the section still renders (badge + links), never an empty box.

export type GoogleReview = {
  id: string;
  author_name: string;
  author_photo_url: string | null;
  author_url: string | null;
  rating: number;
  review_text: string | null;
  published_at: string | null;
};

export type ReviewSummary = {
  rating: number;
  total_count: number;
  maps_url: string | null;
};

export const LEAVE_REVIEW_URL = "https://g.page/r/CV6MFVOpYyueEBM/review";
export const GOOGLE_PROFILE_URL = "https://maps.app.goo.gl/MoHEuLx9S61GvS3k8";

// Last known numbers. Used only if the live summary can't be read.
export const FALLBACK_SUMMARY: ReviewSummary = {
  rating: 4.9,
  total_count: 204,
  maps_url: null,
};

export async function getReviewSummary(): Promise<ReviewSummary> {
  try {
    const { data, error } = await supabase
      .from("review_summary")
      .select("rating, total_count, maps_url")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data || data.rating == null || data.total_count == null) return FALLBACK_SUMMARY;
    return {
      rating: Number(data.rating),
      total_count: Number(data.total_count),
      maps_url: data.maps_url ?? null,
    };
  } catch {
    return FALLBACK_SUMMARY;
  }
}

/** Visible 4 and 5 star reviews with text, newest first. Empty list on any error. */
export async function getGoogleReviews(limit = 9, minRating = 4): Promise<GoogleReview[]> {
  try {
    const { data, error } = await supabase
      .from("google_reviews")
      .select("id, author_name, author_photo_url, author_url, rating, review_text, published_at")
      .gte("rating", minRating)
      .not("review_text", "is", null)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(limit);
    if (error || !data) return [];
    return data as GoogleReview[];
  } catch {
    return [];
  }
}
