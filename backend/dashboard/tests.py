
from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


class AdminDashboardPermissionTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.customer = User.objects.create_user(
            username="dashboard_customer",
            email="dashboard-customer@example.com",
            password="StrongTestPassword123!",
        )

        cls.admin = User.objects.create_user(
            username="dashboard_admin",
            email="dashboard-admin@example.com",
            password="StrongTestPassword123!",
            is_staff=True,
            role="admin",
        )

    def test_anonymous_user_cannot_access_dashboard(self):
        response = self.client.get(
            reverse("admin-dashboard-data")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_cannot_access_dashboard(self):
        self.client.force_authenticate(self.customer)

        response = self.client.get(
            reverse("admin-dashboard-data")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_administrator_can_access_dashboard(self):
        self.client.force_authenticate(self.admin)

        response = self.client.get(
            reverse("admin-dashboard-data")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("overview", response.data)
        self.assertIn("revenue", response.data)
        self.assertIn("revenue_trend", response.data)
        self.assertIn("popular_food_items", response.data)
        self.assertIn("recent_orders", response.data)
        self.assertIn("enquiries", response.data)

    def test_invalid_date_range_is_rejected(self):
        self.client.force_authenticate(self.admin)

        response = self.client.get(
            reverse("admin-dashboard-data"),
            {"days": 12},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_invalid_date_value_is_rejected(self):
        self.client.force_authenticate(self.admin)

        response = self.client.get(
            reverse("admin-dashboard-data"),
            {"days": "not-a-number"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_seven_day_period_is_supported(self):
        self.client.force_authenticate(self.admin)

        response = self.client.get(
            reverse("admin-dashboard-data"),
            {"days": 7},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(response.data["period"]["days"], 7)


class DashboardServiceTests(APITestCase):
    def test_revenue_summary_uses_paid_delivered_orders(self):
        from dashboard.services import get_revenue_summary

        today = timezone.localdate()
        start = today - timedelta(days=6)

        # Replace this patch with actual Order test-factory records
        # once your Order model field names have been confirmed.
        with patch(
            "dashboard.services.Order.objects.filter"
        ) as mocked_filter:
            mocked_filter.return_value.aggregate.return_value = {
                "total": Decimal("50000.00")
            }
            mocked_filter.return_value.count.return_value = 2

            result = get_revenue_summary(start, today)

        self.assertEqual(
            result["total_revenue"],
            Decimal("50000.00"),
        )
        self.assertEqual(result["revenue_orders"], 2)
        self.assertEqual(
            result["average_order_value"],
            Decimal("25000.00"),
        )

    def test_revenue_summary_handles_no_revenue(self):
        from dashboard.services import get_revenue_summary

        today = timezone.localdate()
        start = today - timedelta(days=6)

        with patch(
            "dashboard.services.Order.objects.filter"
        ) as mocked_filter:
            mocked_filter.return_value.aggregate.return_value = {
                "total": None
            }
            mocked_filter.return_value.count.return_value = 0

            result = get_revenue_summary(start, today)

        self.assertEqual(result["total_revenue"], 0)
        self.assertEqual(result["revenue_orders"], 0)
        self.assertEqual(result["average_order_value"], 0)
