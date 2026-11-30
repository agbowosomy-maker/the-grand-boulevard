from rest_framework.permissions import BasePermission


class IsAdministrator(BasePermission):

    message = "Administrator access is required."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == "admin"
            and request.user.is_staff
        )