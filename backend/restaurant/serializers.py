from rest_framework import serializers
from menu.serializers import FoodItemSerializer
from .models import (
    RestaurantInformation,
    GalleryImage,
    Testimonial,
    SeasonalSpecial,
)


class RestaurantInformationSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantInformation
        fields = "__all__"


class GalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryImage
        fields = [
            "id",
            "title",
            "image",
            "description",
        ]


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = [
            "id",
            "customer_name",
            "message",
            "rating",
            "created_at",
        ]


class SeasonalSpecialSerializer(serializers.ModelSerializer):
    food_items = FoodItemSerializer(many=True, read_only=True)

    class Meta:
        model = SeasonalSpecial
        fields = [
            "id",
            "title",
            "description",
            "image",
            "start_date",
            "end_date",
            "food_items",
        ]
