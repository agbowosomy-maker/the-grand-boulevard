from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework.test import APITestCase
from rest_framework import status

from .models import Category, Cuisine, FoodItem

User = get_user_model()


class MenuAPITests(APITestCase):

    def setUp(self):
        self.category = Category.objects.create(
            name="Nigerian & West African",
            description="West African dishes."
        )

        self.cuisine = Cuisine.objects.create(
            name="Nigerian",
            description="Nigerian cuisine."
        )

        self.food = FoodItem.objects.create(
            name="Test Jollof Rice",
            description="A test menu item.",
            category=self.category,
            price="5000.00",
            image="",
            ingredients="Rice, tomato, pepper",
            is_available=True,
            is_featured=True,
            is_active=True,
        )

        self.food.cuisines.add(self.cuisine)

        self.foods_url = reverse("food-list")

        self.customer = User.objects.create_user(
            username="menu_customer",
            email="customer@example.com",
            password="StrongPassword123!"
        )

        self.admin = User.objects.create_superuser(
            username="menu_admin",
            email="admin@example.com",
            password="StrongPassword123!"
        )

    def test_public_can_view_food_items(self):
        response = self.client.get(self.foods_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(
            response.data["results"][0]["name"],
            "Test Jollof Rice"
        )

    def test_public_can_view_categories(self):
        response = self.client.get(
            reverse("category-list")
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(
            response.data["results"][0]["name"],
            "Nigerian & West African"
        )

    def test_customer_cannot_create_food_item(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.foods_url,
            {
                "name": "Unauthorised Food",
                "description": "Not allowed.",
                "category_id": self.category.id,
                "price": "5000.00",
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_customer_cannot_edit_food_item(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.patch(
            reverse(
                "food-detail",
                kwargs={"slug": self.food.slug}
            ),
            {"name": "Changed Dish"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_administrator_can_access_menu_management(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.foods_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_search_returns_matching_food(self):
        response = self.client.get(
            self.foods_url,
            {"search": "Jollof"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["count"], 1)

    def test_category_filter_returns_matching_food(self):
        response = self.client.get(
            self.foods_url,
            {"category": self.category.slug}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["count"], 1)

    def test_cuisine_filter_returns_matching_food(self):
        response = self.client.get(
            self.foods_url,
            {"cuisine": self.cuisine.slug}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["count"], 1)

    def test_price_filter_returns_matching_food(self):
        response = self.client.get(
            self.foods_url,
            {
                "min_price": "4000",
                "max_price": "6000"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["count"], 1)

    def test_unavailable_food_remains_visible(self):
        self.food.is_available = False
        self.food.save()

        response = self.client.get(self.foods_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertFalse(
            response.data["results"][0]["is_available"]
        )

    def test_inactive_food_is_hidden_from_public(self):
        self.food.is_active = False
        self.food.save()

        response = self.client.get(self.foods_url)

        self.assertEqual(response.data["count"], 0)

    def test_featured_endpoint_returns_featured_food(self):
        response = self.client.get(
            reverse("food-featured")
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["count"], 1)

    def test_zero_price_is_rejected(self):
        from .serializers import FoodItemSerializer

        serializer = FoodItemSerializer(
            data={
                "name": "Invalid Food",
                "description": "Invalid price.",
                "category_id": self.category.id,
                "price": "0.00",
                "image": "",
            }
        )

        self.assertFalse(serializer.is_valid())

        self.assertIn("price", serializer.errors)

    def test_food_detail_is_available_by_slug(self):
        response = self.client.get(
            reverse(
                "food-detail",
                kwargs={"slug": self.food.slug}
            )
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], self.food.name)

    def test_administrator_can_update_food(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.patch(
            reverse(
                "food-detail",
                kwargs={"slug": self.food.slug}
            ),
            {"price": "6500.00"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.food.refresh_from_db()

        self.assertEqual(str(self.food.price), "6500.00")

    def test_customer_cannot_delete_food(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.delete(
            reverse(
                "food-detail",
                kwargs={"slug": self.food.slug}
            )
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_administrator_deactivates_instead_of_deleting_food(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.delete(
            reverse(
                "food-detail",
                kwargs={"slug": self.food.slug}
            )
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.food.refresh_from_db()

        self.assertFalse(self.food.is_active)
