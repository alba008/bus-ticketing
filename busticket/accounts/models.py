# accounts/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model for the bus-ticketing system.

    We extend AbstractUser so we can:
    - add roles later (PASSENGER, STAFF, ADMIN)
    - add phone number, etc.
    """

    # Optional extra fields right now:
    phone = models.CharField(max_length=30, blank=True)

    # Simple role field we can use in permissions later
    PASSENGER = "PASSENGER"
    STAFF = "STAFF"
    ADMIN = "ADMIN"

    ROLE_CHOICES = [
        (PASSENGER, "Passenger"),
        (STAFF, "Staff"),
        (ADMIN, "Admin"),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=PASSENGER,
    )

    def __str__(self) -> str:  # type: ignore[override]
        # Show something helpful in admin
        return f"{self.username} ({self.role})"
