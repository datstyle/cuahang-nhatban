export interface ReviewMedia {
  type: "image" | "video";
  url: string;
  name: string;
}

export interface ProductReview {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  shopName: string;
  userEmail: string;
  rating: number;
  comment: string;
  media: ReviewMedia[];
  createdAt: string;
}

const STORAGE_KEY = "japan-shop-product-reviews";
export const REVIEW_UPDATED_EVENT = "japan-shop-product-reviews-updated";

const loadReviews = (): ProductReview[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const reviews: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(reviews) ? (reviews as ProductReview[]) : [];
  } catch {
    return [];
  }
};

export const reviewService = {
  getByUserEmail: (email: string): ProductReview[] => {
    const normalizedEmail = email.trim().toLowerCase();
    return loadReviews().filter((review) => review.userEmail.toLowerCase() === normalizedEmail);
  },

  save: (review: Omit<ProductReview, "id" | "createdAt">): ProductReview | null => {
    const reviews = loadReviews();
    const alreadyReviewed = reviews.some(
      (savedReview) =>
        savedReview.userEmail.toLowerCase() === review.userEmail.trim().toLowerCase() &&
        savedReview.orderId === review.orderId &&
        savedReview.productId === review.productId,
    );

    if (alreadyReviewed) return null;

    const savedReview: ProductReview = {
      ...review,
      id: `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([savedReview, ...reviews]));
      window.dispatchEvent(new Event(REVIEW_UPDATED_EVENT));
      return savedReview;
    } catch {
      return null;
    }
  },
  getByProductId: (productId: string): ProductReview[] => 
    loadReviews()
        .filter((review) => review.productId === productId)
        .sort((ReviewA, ReviewB) => new Date(ReviewB.createdAt).getTime() - new Date(ReviewA.createdAt).getTime()
      ),

};
