from django.http import JsonResponse


def health_check(request):
    return JsonResponse({
        "status": "success",
        "message": "The Grand Boulevard API is running.",
        "application": "The Grand Boulevard"
    })