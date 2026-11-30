from django.db.models import Avg, Count, Q
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdministrator
from menu.models import FoodItem
from orders.models import OrderItem

from .models import Review
from .serializers import (
    PublicReviewSerializer,
    MyReviewSerializer,
    ReviewCreateSerializer,
    ReviewUpdateSerializer,
    AdminReviewSerializer,
    ReviewModerationSerializer,
)
from .services import moderate_review, withdraw_review


class FoodReviewListView(generics.ListAPIView):
    serializer_class = PublicReviewSerializer
    permission_classes = []

    def get_queryset(self):
        return Review.objects.filter(
            order_item__food__slug=self.kwargs["slug"],
            moderation_status=Review.ModerationStatus.APPROVED,
        ).select_related(
            "customer",
            "order_item__food",
        ).order_by("-created_at")


class FoodReviewSummaryView(APIView):
    permission_classes = []

    def get(self, request, slug):
        food = get_object_or_404(
            FoodItem,
            slug=slug,
            is_active=True,
        )

        summary = Review.objects.filter(
            order_item__food=food,
            moderation_status=Review.ModerationStatus.APPROVED,
        ).aggregate(
            average_rating=Avg("rating"),
            total_reviews=Count("id"),
            five_stars=Count("id", filter=Q(rating=5)),
            four_stars=Count("id", filter=Q(rating=4)),
            three_stars=Count("id", filter=Q(rating=3)),
            two_stars=Count("id", filter=Q(rating=2)),
            one_star=Count("id", filter=Q(rating=1)),
        )

        return Response({
            "food_slug": food.slug,
            "average_rating": round(
                summary["average_rating"] or 0,
                1,
            ),
            "total_reviews": summary["total_reviews"],
            "rating_breakdown": {
                "5": summary["five_stars"],
                "4": summary["four_stars"],
                "3": summary["three_stars"],
                "2": summary["two_stars"],
                "1": summary["one_star"],
            },
        })


class ReviewableOrderItemsView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return OrderItem.objects.filter(
            order__customer=self.request.user,
            order__status="delivered",
            food__isnull=False,
        ).exclude(
            review__isnull=False
        ).select_related(
            "order",
            "food",
        ).order_by("-order__created_at")

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()

        results = [
            {
                "id": item.id,
                "food_name": item.food_name or str(item.food),
                "order_reference": str(item.order.reference),
                "order_date": item.order.created_at,
            }
            for item in queryset
        ]

        return Response(results)


class CustomerReviewListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Review.objects.filter(
            customer=self.request.user
        ).select_related(
            "order_item__order",
            "order_item__food",
        )

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ReviewCreateSerializer

        return MyReviewSerializer


class CustomerReviewDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    lookup_field = "pk"

    def get_queryset(self):
        return Review.objects.filter(
            customer=self.request.user
        ).exclude(
            moderation_status=Review.ModerationStatus.WITHDRAWN
        )

    def get_serializer_class(self):
        if self.request.method in ["PUT", "PATCH"]:
            return ReviewUpdateSerializer

        return MyReviewSerializer


class CustomerWithdrawReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        review = get_object_or_404(
            Review,
            pk=pk,
            customer=request.user,
        )

        try:
            review = withdraw_review(review)
        except ValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"detail": "Your review has been withdrawn."},
            status=status.HTTP_200_OK,
        )


class AdminReviewListView(generics.ListAPIView):
    serializer_class = AdminReviewSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]

    def get_queryset(self):
        queryset = Review.objects.select_related(
            "customer",
            "moderated_by",
            "order_item__order",
            "order_item__food",
        ).all()

        selected_status = self.request.query_params.get(
            "status"
        )
        selected_rating = self.request.query_params.get(
            "rating"
        )
        search = self.request.query_params.get("search")

        if selected_status:
            queryset = queryset.filter(
                moderation_status=selected_status
            )

        if selected_rating:
            if selected_rating not in {"1", "2", "3", "4", "5"}:
                return queryset.none()

            queryset = queryset.filter(
                rating=int(selected_rating)
            )

        if search:
            queryset = queryset.filter(
                Q(customer__email__icontains=search)
                | Q(customer__first_name__icontains=search)
                | Q(customer__last_name__icontains=search)
                | Q(comment__icontains=search)
                | Q(order_item__food__name__icontains=search)
            )

        return queryset.order_by("-created_at")


class AdminReviewModerationView(APIView):
    permission_classes = [IsAuthenticated, IsAdministrator]

    def patch(self, request, pk):
        review = get_object_or_404(Review, pk=pk)

        serializer = ReviewModerationSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)

        try:
            review = moderate_review(
                review=review,
                new_status=serializer.validated_data[
                    "moderation_status"
                ],
                administrator=request.user,
                note=serializer.validated_data.get(
                    "moderation_note",
                    "",
                ),
            )
        except ValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            AdminReviewSerializer(review).data,
            status=status.HTTP_200_OK,
        )
