from django.db.models.signals import pre_save, post_delete
from django.dispatch import receiver

from .models import FoodItem, Category


@receiver(pre_save, sender=FoodItem)
def delete_replaced_food_image(sender, instance, **kwargs):
    if not instance.pk:
        return

    try:
        old_instance = FoodItem.objects.get(pk=instance.pk)
    except FoodItem.DoesNotExist:
        return

    old_image = old_instance.image

    if old_image and old_image != instance.image:
        old_image.delete(save=False)


@receiver(post_delete, sender=FoodItem)
def delete_food_image(sender, instance, **kwargs):
    if instance.image:
        instance.image.delete(save=False)


@receiver(pre_save, sender=Category)
def delete_replaced_category_image(sender, instance, **kwargs):
    if not instance.pk:
        return

    try:
        old_instance = Category.objects.get(pk=instance.pk)
    except Category.DoesNotExist:
        return

    old_image = old_instance.image

    if old_image and old_image != instance.image:
        old_image.delete(save=False)


@receiver(post_delete, sender=Category)
def delete_category_image(sender, instance, **kwargs):
    if instance.image:
        instance.image.delete(save=False)