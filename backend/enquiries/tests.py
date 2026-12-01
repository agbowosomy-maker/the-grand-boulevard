
from datetime import timedelta
from decimal import Decimal

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from .models import (
    CateringEnquiry,
    PrivateEventEnquiry,
    EnquiryStatus,
)


class EnquiryAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.customer = User.objects.create_user(
            username="customer_one",
            email="customer@example.com",
            password="StrongTestPassword123!",
        )

        cls.other_customer = User.objects.create_user(
            username="customer_two",
            email="other@example.com",
            password="StrongTestPassword123!",
        )

        cls.admin = User.objects.create_user(
            username="admin_one",
            email="admin@example.com",
            password="StrongTestPassword123!",
            is_staff=True,
            role="admin",
        )

    def catering_payload(self):
        return {
            "contact_name": "Test Customer",
            "contact_email": "customer@example.com",
            "contact_phone": "08012345678",
            "event_date": (
                timezone.localdate() + timedelta(days=30)
            ).isoformat(),
            "event_time": "14:00:00",
            "guest_count": 50,
            "venue_preference": "external",
            "venue_address": "Test event venue, Port Harcourt",
            "budget_amount": "250000.00",
            "budget_currency": "NGN",
            "additional_details": "Please contact me.",
            "event_type": "Corporate lunch",
            "service_style": "buffet",
            "menu_preferences": "A selection of main meals.",
            "dietary_requirements": "Vegetarian options required.",
        }

    def private_event_payload(self):
        return {
            "contact_name": "Test Customer",
            "contact_email": "customer@example.com",
            "contact_phone": "08012345678",
            "event_date": (
                timezone.localdate() + timedelta(days=45)
            ).isoformat(),
            "event_time": "18:00:00",
            "guest_count": 30,
            "venue_preference": "restaurant",
            "venue_address": "",
            "budget_amount": "150000.00",
            "budget_currency": "NGN",
            "additional_details": "Please contact me.",
            "event_type": "Birthday celebration",
            "event_purpose": "A private birthday dinner.",
            "setup_preferences": "A decorated dining area.",
            "special_requirements": "A birthday cake arrangement.",
        }

    def test_customer_can_submit_catering_enquiry(self):
        self.client.force_authenticate(self.customer)

        response = self.client.post(
            reverse("catering-enquiries"),
            self.catering_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CateringEnquiry.objects.count(), 1)

        enquiry = CateringEnquiry.objects.first()
        self.assertEqual(enquiry.customer, self.customer)
        self.assertEqual(enquiry.status, EnquiryStatus.SUBMITTED)

    def test_customer_can_submit_private_event_enquiry(self):
        self.client.force_authenticate(self.customer)

        response = self.client.post(
            reverse("private-event-enquiries"),
            self.private_event_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PrivateEventEnquiry.objects.count(), 1)

    def test_guest_cannot_submit_enquiry(self):
        response = self.client.post(
            reverse("catering-enquiries"),
            self.catering_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_event_date_cannot_be_in_the_past(self):
        self.client.force_authenticate(self.customer)

        payload = self.catering_payload()
        payload["event_date"] = (
            timezone.localdate() - timedelta(days=1)
        ).isoformat()

        response = self.client.post(
            reverse("catering-enquiries"),
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_external_venue_requires_address(self):
        self.client.force_authenticate(self.customer)

        payload = self.catering_payload()
        payload["venue_address"] = ""

        response = self.client.post(
            reverse("catering-enquiries"),
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_guest_count_is_validated(self):
        self.client.force_authenticate(self.customer)

        payload = self.catering_payload()
        payload["guest_count"] = 0

        response = self.client.post(
            reverse("catering-enquiries"),
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_customer_cannot_view_another_customers_enquiry(self):
        enquiry = CateringEnquiry.objects.create(
            customer=self.other_customer,
            **self.catering_payload(),
        )

        self.client.force_authenticate(self.customer)

        response = self.client.get(
            reverse("catering-enquiry-detail", args=[enquiry.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_customer_cannot_set_their_own_status(self):
        self.client.force_authenticate(self.customer)

        payload = self.catering_payload()
        payload["status"] = EnquiryStatus.ACCEPTED

        response = self.client.post(
            reverse("catering-enquiries"),
            payload,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        enquiry = CateringEnquiry.objects.first()
        self.assertEqual(enquiry.status, EnquiryStatus.SUBMITTED)

    def test_customer_response_does_not_expose_internal_notes(self):
        enquiry = CateringEnquiry.objects.create(
            customer=self.customer,
            admin_notes="Internal restaurant note.",
            **self.catering_payload(),
        )

        self.client.force_authenticate(self.customer)

        response = self.client.get(
            reverse("catering-enquiry-detail", args=[enquiry.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertNotIn("admin_notes", response.data)

    def test_customer_can_cancel_own_pending_enquiry(self):
        enquiry = CateringEnquiry.objects.create(
            customer=self.customer,
            **self.catering_payload(),
        )

        self.client.force_authenticate(self.customer)

        response = self.client.post(
            reverse(
                "cancel-enquiry",
                args=["catering", enquiry.pk],
            )
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        enquiry.refresh_from_db()
        self.assertEqual(enquiry.status, EnquiryStatus.CANCELLED)

    def test_admin_can_manage_catering_enquiry(self):
        enquiry = CateringEnquiry.objects.create(
            customer=self.customer,
            **self.catering_payload(),
        )

        self.client.force_authenticate(self.admin)

        response = self.client.patch(
            reverse(
                "manage-catering-enquiry-detail",
                args=[enquiry.pk],
            ),
            {
                "status": EnquiryStatus.QUOTED,
                "customer_response": "Your request is being quoted.",
                "quoted_amount": "275000.00",
                "quoted_currency": "NGN",
                "admin_notes": "Check supplier pricing.",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        enquiry.refresh_from_db()
        self.assertEqual(enquiry.status, EnquiryStatus.QUOTED)
        self.assertEqual(
            enquiry.quoted_amount,
            Decimal("275000.00"),
        )

    def test_customer_cannot_access_admin_enquiry_list(self):
        self.client.force_authenticate(self.customer)

        response = self.client.get(
            reverse("manage-catering-enquiries")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_accepted_enquiry_cannot_be_cancelled_by_customer(self):
        enquiry = CateringEnquiry.objects.create(
            customer=self.customer,
            status=EnquiryStatus.ACCEPTED,
            **self.catering_payload(),
        )

        self.client.force_authenticate(self.customer)

        response = self.client.post(
            reverse(
                "cancel-enquiry",
                args=["catering", enquiry.pk],
            )
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
