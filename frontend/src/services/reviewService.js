
import api from "./api";

export const getFoodReviews = async (slug, page = 1) => {
  const response = await api.get(
    `/reviews/foods/${slug}/`,
    { params: { page } }
  );

  return response.data;
};

export const getFoodReviewSummary = async (slug) => {
  const response = await api.get(
    `/reviews/foods/${slug}/summary/`
  );

  return response.data;
};

export const getMyReviews = async () => {
  const response = await api.get("/reviews/");
  return response.data;
};

export const submitReview = async (reviewData) => {
  const response = await api.post(
    "/reviews/",
    reviewData
  );

  return response.data;
};

export const updateReview = async (id, reviewData) => {
  const response = await api.patch(
    `/reviews/${id}/`,
    reviewData
  );

  return response.data;
};

export const withdrawReview = async (id) => {
  const response = await api.post(
    `/reviews/${id}/withdraw/`
  );

  return response.data;
};

export const getAdminReviews = async (params = {}) => {
  const response = await api.get(
    "/reviews/manage/",
    { params }
  );

  return response.data;
};

export const moderateReview = async (
  id,
  moderationStatus,
  moderationNote = ""
) => {
  const response = await api.patch(
    `/reviews/manage/${id}/moderate/`,
    {
      moderation_status: moderationStatus,
      moderation_note: moderationNote,
    }
  );

  return response.data;
};

export const getReviewableOrderItems = async () => {
  const response = await api.get(
    "/orders/reviewable-items/"
  );

  return response.data;
};