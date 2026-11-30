from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from rest_framework_simplejwt.tokens import RefreshToken

from .permissions import IsAdministrator


User = get_user_model()


class AuthenticationTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="customer_one",
            email="customer@example.com",
            password="StrongPassword123!",
            first_name="Test",
            last_name="Customer",
        )

        self.admin = User.objects.create_superuser(
            username="admin_one",
            email="admin@example.com",
            password="AdminPassword123!",
        )

    def test_customer_registration(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "username": "new_customer",
                "email": "new@example.com",
                "first_name": "New",
                "last_name": "Customer",
                "password": "AnotherStrongPassword123!",
                "password_confirm": "AnotherStrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertTrue(
            User.objects.filter(email="new@example.com").exists()
        )

        new_user = User.objects.get(email="new@example.com")

        self.assertEqual(new_user.role, "customer")
        self.assertTrue(new_user.check_password(
            "AnotherStrongPassword123!"
        ))

        self.assertNotIn("password", response.data["user"])

    def test_registration_rejects_password_mismatch(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "username": "customer_two",
                "email": "two@example.com",
                "password": "StrongPassword123!",
                "password_confirm": "DifferentPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_registration_cannot_assign_admin_role(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "username": "fake_admin",
                "email": "fake@example.com",
                "password": "StrongPassword123!",
                "password_confirm": "StrongPassword123!",
                "role": "admin",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        user = User.objects.get(email="fake@example.com")

        self.assertEqual(user.role, "customer")
        self.assertFalse(user.is_staff)

    def test_login_returns_access_token_and_refresh_cookie(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "customer@example.com",
                "password": "StrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("access", response.data)
        self.assertIn("boulevard_refresh", response.cookies)

        self.assertTrue(
            response.cookies["boulevard_refresh"]["httponly"]
        )

    def test_login_rejects_incorrect_password(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "customer@example.com",
                "password": "WrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_profile_requires_authentication(self):
        response = self.client.get("/api/auth/profile/")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_customer_can_view_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get("/api/auth/profile/")

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["email"],
            "customer@example.com",
        )

    def test_customer_cannot_change_role_through_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            "/api/auth/profile/",
            {
                "first_name": "Updated",
                "role": "admin",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.first_name, "Updated")
        self.assertEqual(self.user.role, "customer")

    def test_administrator_permission(self):
        permission = IsAdministrator()

        request = type(
            "Request",
            (),
            {"user": self.admin},
        )()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_customer_does_not_have_administrator_permission(self):
        permission = IsAdministrator()

        request = type(
            "Request",
            (),
            {"user": self.user},
        )()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    def test_refresh_token_is_valid(self):
        refresh = RefreshToken.for_user(self.user)

        response = self.client.post(
            "/api/auth/refresh/",
            {},
            format="json",
            HTTP_COOKIE=f"boulevard_refresh={str(refresh)}",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("access", response.data)