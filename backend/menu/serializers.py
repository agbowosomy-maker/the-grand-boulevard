from rest_framework import serializers
from PIL import Image, UnidentifiedImageError

from .models import Category, Cuisine, FoodItem


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "display_order",
        ]
        read_only_fields = ["id", "slug"]


class CuisineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cuisine
        fields = [
            "id",
            "name",
            "slug",
            "description",
        ]
        read_only_fields = ["id", "slug"]


class FoodItemSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)

    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source="category",
        write_only=True
    )

    cuisines = CuisineSerializer(
        many=True,
        read_only=True
    )

    cuisine_ids = serializers.PrimaryKeyRelatedField(
        queryset=Cuisine.objects.all(),
        source="cuisines",
        many=True,
        write_only=True,
        required=False
    )

    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = FoodItem
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "category",
            "category_id",
            "cuisines",
            "cuisine_ids",
            "price",
            "image",
            "ingredients",
            "preparation_time",
            "spice_level",
            "is_vegetarian",
            "is_vegan",
            "is_gluten_free",
            "contains_nuts",
            "is_available",
            "is_featured",
            "is_active",
            "average_rating",
            "review_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "slug",
            "average_rating",
            "review_count",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if len(value) < 2:
            raise serializers.ValidationError(
                "Food name must contain at least two characters."
            )

        return value

    def validate_description(self, value):
        value = value.strip()

        if len(value) < 15:
            raise serializers.ValidationError(
                "Please provide a more detailed food description."
            )

        return value

    def validate_ingredients(self, value):
        return value.strip()

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Food price must be greater than zero."
            )

        return value

    def validate_preparation_time(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Preparation time must be at least one minute."
            )

        if value > 600:
            raise serializers.ValidationError(
                "Preparation time cannot exceed 600 minutes."
            )

        return value

    def validate(self, attrs):
        is_vegan = attrs.get(
            "is_vegan",
            getattr(self.instance, "is_vegan", False)
        )

        is_vegetarian = attrs.get(
            "is_vegetarian",
            getattr(self.instance, "is_vegetarian", False)
        )

        if is_vegan and not is_vegetarian:
            raise serializers.ValidationError({
                "is_vegan": "A vegan dish must also be vegetarian."
            })

        return attrs

    def validate_image(self, value):
        if not value:
            return value

        max_size = 5 * 1024 * 1024

        if value.size > max_size:
            raise serializers.ValidationError(
                "Image must not exceed 5 MB."
            )

        allowed_extensions = {
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
        }

        extension = (
            "." + value.name.rsplit(".", 1)[-1].lower()
            if "." in value.name
            else ""
        )

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only JPG, JPEG, PNG and WEBP images are allowed."
            )

        try:
            image = Image.open(value)
            image.verify()
            value.seek(0)
        except (UnidentifiedImageError, OSError, ValueError):
            raise serializers.ValidationError(
                "The uploaded file is not a valid image."
            )

        return value
