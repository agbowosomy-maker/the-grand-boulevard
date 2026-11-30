from django.contrib import admin
from .models import (
    RestaurantInformation,
    GalleryImage,
    Testimonial,
    SeasonalSpecial,
)


@admin.register(RestaurantInformation)
class RestaurantInformationAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "email", "updated_at")


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):
    list_display = ("title", "is_featured", "is_active", "display_order")
    list_filter = ("is_featured", "is_active")
    list_editable = ("is_featured", "is_active", "display_order")


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ("customer_name", "rating", "is_approved", "created_at")
    list_filter = ("rating", "is_approved")
    list_editable = ("is_approved",)


@admin.register(SeasonalSpecial)
class SeasonalSpecialAdmin(admin.ModelAdmin):
    list_display = ("title", "start_date", "end_date", "is_active")
    list_filter = ("is_active",)
    filter_horizontal = ("food_items",)