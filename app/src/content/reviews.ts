/** Google reviews — the single source for the Testimonials section and the
 *  homepage hero's proof row. Visible text and links only: no Review or
 *  aggregateRating structured data (owner rule). */

/** Google's listing of all reviews. */
export const GOOGLE_REVIEW_LINK = 'https://share.google/B7M1F0JFeexef85S9';
/** Opens Google's "write a review" box directly, unlike the share link above. */
export const GOOGLE_WRITE_REVIEW_LINK = 'https://g.page/r/CXXJ44jnjdv3EAE/review';

export type Review = {
  name: string;
  badge?: string;
  text?: string;
};

export const reviews: Review[] = [
  {
    name: 'Amira Aoude',
    text: 'I am very satisfied with my experience with LocalFix. I especially appreciate that the developer is located in Fresno making it easier to keep in touch and reach out to him when needed.',
  },
  {
    name: 'Ahmed Shousha',
    badge: 'Local Guide',
    text: 'Ask for the new AI integration, will save a lot of time, great work.',
  },
  { name: 'Kevin MacNeill', badge: 'Local Guide' },
  { name: 'Maria Hernandez', badge: 'Local Guide' },
  { name: 'Dipika Parihar' },
  { name: 'Tamara Kokotovic' },
];

/** The Google rating (every review is five stars). */
export const ratingValue = 5;
/** Display form, e.g. "5.0". */
export const ratingLabel = ratingValue.toFixed(1);
export const reviewCount = reviews.length;
