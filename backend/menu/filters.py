import django_filters

from .models import FoodItem


class FoodItemFilter(django_filters.FilterSet):

    category = django_filters.CharFilter(
        field_name="category__slug",
        lookup_expr="iexact"
    )

    cuisine = django_filters.CharFilter(
        field_name="cuisines__slug",
        lookup_expr="iexact"
    )

    min_price = django_filters.NumberFilter(
        field_name="price",
        lookup_expr="gte"
    )

    max_price = django_filters.NumberFilter(
        field_name="price",
        lookup_expr="lte"
    )

    class Meta:
        model = FoodItem

        fields = [
            "is_available",
            "is_featured",
            "is_vegetarian",
            "is_vegan",
            "is_gluten_free",
            "contains_nuts",
        ]