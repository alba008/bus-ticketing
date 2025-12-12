from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    # Show extra fields in list view
    list_display = ("username", "email", "first_name", "last_name", "role", "phone", "is_staff", "is_superuser")
    list_filter = ("role", "is_staff", "is_superuser", "is_active")

    # Add extra fields to the edit form
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Bus Ticketing Info", {"fields": ("role", "phone")}),
    )

    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Bus Ticketing Info", {"fields": ("role", "phone")}),
    )
