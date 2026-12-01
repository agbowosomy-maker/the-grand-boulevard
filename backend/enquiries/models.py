
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils import timezone


class EnquiryStatus(models.TextChoices):
    SUBMITTED = "submitted", "Submitted"
    REVIEWING = "reviewing", "Reviewing"
    AWAITING_CUSTOMER = "awaiting_customer", "Awaiting Customer"
    QUOTED = "quoted", "Quoted"
    ACCEPTED = "accepted", "Accepted - Awaiting Final Confirmation"
    DECLINED = "declined", "Declined"
    CLOSED = "closed", "Closed"
    CANCELLED = "cancelled", "Cancelled"


class EnquiryCurrency(models.TextChoices):
    NGN = "NGN", "Nigerian Naira"
    USD = "USD", "US Dollar"
    GBP = "GBP", "British Pound"
    EUR = "EUR", "Euro"


class VenuePreference(models.TextChoices):
    RESTAURANT = "restaurant", "At The Grand Boulevard"
    EXTERNAL = "external", "External Location"
    UNDECIDED = "undecided", "Not Yet Decided"


class BaseEnquiry(models.Model):
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="%(class)s_enquiries",
    )

    contact_name = models.CharField(max_length=150)
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=30)

    event_date = models.DateField()
    event_time = models.TimeField(null=True, blank=True)

    guest_count = models.PositiveIntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(5000),
        ]
    )

    venue_preference = models.CharField(
        max_length=20,
        choices=VenuePreference.choices,
        default=VenuePreference.UNDECIDED,
    )

    venue_address = models.TextField(blank=True)

    budget_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
    )

    budget_currency = models.CharField(
        max_length=3,
        choices=EnquiryCurrency.choices,
        default=EnquiryCurrency.NGN,
    )

    additional_details = models.TextField(blank=True)

    status = models.CharField(
        max_length=25,
        choices=EnquiryStatus.choices,
        default=EnquiryStatus.SUBMITTED,
    )

    customer_response = models.TextField(
        blank=True,
        help_text="Information or response visible to the customer.",
    )

    quoted_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
    )

    quoted_currency = models.CharField(
        max_length=3,
        choices=EnquiryCurrency.choices,
        default=EnquiryCurrency.NGN,
    )

    admin_notes = models.TextField(
        blank=True,
        help_text="Internal notes. Never display these to customers.",
    )

    responded_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.pk} - {self.contact_name}"

    def save(self, *args, **kwargs):
        if self.status in {
            EnquiryStatus.AWAITING_CUSTOMER,
            EnquiryStatus.QUOTED,
            EnquiryStatus.ACCEPTED,
            EnquiryStatus.DECLINED,
        } and self.customer_response and not self.responded_at:
            self.responded_at = timezone.now()

        super().save(*args, **kwargs)


class CateringEnquiry(BaseEnquiry):
    event_type = models.CharField(max_length=120)

    service_style = models.CharField(
        max_length=40,
        choices=[
            ("buffet", "Buffet"),
            ("plated", "Plated Service"),
            ("drop_off", "Food Drop-off"),
            ("staffed", "Catering with Staff"),
            ("undecided", "Not Yet Decided"),
        ],
        default="undecided",
    )

    menu_preferences = models.TextField(
        blank=True,
        help_text="Describe preferred dishes or menu requirements.",
    )

    dietary_requirements = models.TextField(blank=True)

    class Meta(BaseEnquiry.Meta):
     abstract = False
     verbose_name = "Catering enquiry"
     verbose_name_plural = "Catering enquiries"


class PrivateEventEnquiry(BaseEnquiry):
    event_type = models.CharField(max_length=120)

    event_purpose = models.TextField(
        blank=True,
        help_text="Describe the occasion and what you have in mind.",
    )

    setup_preferences = models.TextField(blank=True)

    special_requirements = models.TextField(blank=True)

    class Meta(BaseEnquiry.Meta):
        verbose_name = "Private event enquiry"
        verbose_name_plural = "Private event enquiries"
