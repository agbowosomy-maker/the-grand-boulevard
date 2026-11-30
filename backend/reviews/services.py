
from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from .models import Review


@transaction.atomic
def moderate_review(
    review,
    new_status,
    administrator,
    note="",
):
    allowed_statuses = {
        Review.ModerationStatus.APPROVED,
        Review.ModerationStatus.REJECTED,
    }

    if new_status not in allowed_statuses:
        raise ValidationError("Invalid moderation decision.")

    review = Review.objects.select_for_update().get(
        pk=review.pk
    )

    if review.moderation_status in {
        Review.ModerationStatus.WITHDRAWN,
        Review.ModerationStatus.REJECTED,
    }:
        raise ValidationError(
            "This review can no longer be moderated."
        )

    if review.moderation_status == new_status:
        raise ValidationError(
            "This review already has that moderation status."
        )

    review.moderation_status = new_status
    review.moderated_by = administrator
    review.moderation_note = note.strip()
    review.moderated_at = timezone.now()

    review.save(
        update_fields=[
            "moderation_status",
            "moderated_by",
            "moderation_note",
            "moderated_at",
            "updated_at",
        ]
    )

    return review


@transaction.atomic
def withdraw_review(review):
    review = Review.objects.select_for_update().get(
        pk=review.pk
    )

    if review.moderation_status == Review.ModerationStatus.WITHDRAWN:
        raise ValidationError("This review is already withdrawn.")

    review.moderation_status = Review.ModerationStatus.WITHDRAWN
    review.save(
        update_fields=[
            "moderation_status",
            "updated_at",
        ]
    )

    return review
