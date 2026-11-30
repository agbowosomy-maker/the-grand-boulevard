from django.contrib import admin
from .models import Category, Cuisine, FoodItem


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "display_order",
        "is_active",
    )

    list_filter = ("is_active",)

    search_fields = ("name",)

    prepopulated_fields = {
        "slug": ("name",)
    }

    list_editable = (
        "display_order",
        "is_active",
    )


@admin.register(Cuisine)
class CuisineAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "is_active",
    )

    list_filter = ("is_active",)

    search_fields = ("name",)

    prepopulated_fields = {
        "slug": ("name",)
    }


@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "price",
        "is_available",
        "is_featured",
        "is_active",
    )

    list_filter = (
        "category",
        "cuisines",
        "is_available",
        "is_featured",
        "is_active",
        "is_vegetarian",
        "is_vegan",
    )

    search_fields = (
        "name",
        "description",
        "ingredients",
    )

    prepopulated_fields = {
        "slug": ("name",)
    }

    filter_horizontal = ("cuisines",)

    list_editable = (
        "price",
        "is_available",
        "is_featured",
        "is_active",
    )