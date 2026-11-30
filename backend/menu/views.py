from django.utils import timezone

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Category, Cuisine, FoodItem
from .serializers import (
    CategorySerializer,
    CuisineSerializer,
    FoodItemSerializer,
)
from .filters import FoodItemFilter
from .pagination import MenuPagination
from .permissions import IsAdminOrReadOnly


def is_administrator(user):
    return bool(
        user.is_authenticated
        and user.is_active
        and user.is_staff
        and user.role == "admin"
    )


class CategoryViewSet(viewsets.ModelViewSet):

    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Category.objects.all()

        if not is_administrator(self.request.user):
            queryset = queryset.filter(is_active=True)

        return queryset


class CuisineViewSet(viewsets.ModelViewSet):

    serializer_class = CuisineSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Cuisine.objects.all()

        if not is_administrator(self.request.user):
            queryset = queryset.filter(is_active=True)

        return queryset


class FoodItemViewSet(viewsets.ModelViewSet):

    serializer_class = FoodItemSerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = MenuPagination

    lookup_field = "slug"

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = FoodItemFilter

    search_fields = [
        "name",
        "description",
        "ingredients",
        "category__name",
        "cuisines__name",
    ]

    ordering_fields = [
        "name",
        "price",
        "created_at",
        "preparation_time",
    ]

    ordering = ["-is_featured", "name"]

    def get_queryset(self):
        queryset = (
            FoodItem.objects
            .select_related("category")
            .prefetch_related("cuisines", "seasonal_specials")
        )

        if not is_administrator(self.request.user):
            queryset = queryset.filter(is_active=True)

        return queryset.distinct()

    @action(detail=False, methods=["get"])
    def featured(self, request):
        queryset = self.filter_queryset(
            self.get_queryset().filter(
                is_featured=True,
                is_available=True,
                is_active=True,
            )
        )

        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def seasonal(self, request):
        today = timezone.localdate()

        queryset = self.filter_queryset(
            self.get_queryset().filter(
                is_active=True,
                is_available=True,
                seasonal_specials__is_active=True,
                seasonal_specials__start_date__lte=today,
                seasonal_specials__end_date__gte=today,
            )
        )

        queryset = queryset.distinct()

        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)