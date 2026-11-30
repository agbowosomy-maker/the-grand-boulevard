
from django.urls import path

from .views import ReviewableOrderItemsView
from .views import (
    FoodReviewListView,
    FoodReviewSummaryView,
    CustomerReviewListCreateView,
    CustomerReviewDetailView,
    CustomerWithdrawReviewView,
    AdminReviewListView,
    AdminReviewModerationView,
)


urlpatterns = [
    # Public food review endpoints
    path(
        "foods/<slug:slug>/",
        FoodReviewListView.as_view(),
        name="food-reviews",
    ),
    path(
        "foods/<slug:slug>/summary/",
        FoodReviewSummaryView.as_view(),
        name="food-review-summary",
    ),

    # Customer endpoints
    path(
        "",
        CustomerReviewListCreateView.as_view(),
        name="customer-reviews",
    ),
    path(
        "<int:pk>/",
        CustomerReviewDetailView.as_view(),
        name="customer-review-detail",
    ),
    path(
        "<int:pk>/withdraw/",
        CustomerWithdrawReviewView.as_view(),
        name="customer-withdraw-review",
    ),

    # Administrator endpoints
    path(
        "manage/",
        AdminReviewListView.as_view(),
        name="admin-reviews",
    ),
    path(
        "manage/<int:pk>/moderate/",
        AdminReviewModerationView.as_view(),
        name="admin-review-moderation",
    ),
    path(
    "reviewable-items/",
    ReviewableOrderItemsView.as_view(),
    name="reviewable-order-items",
),
]
