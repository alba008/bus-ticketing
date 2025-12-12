from django.db import models
from django.conf import settings
import uuid


class Route(models.Model):
    origin = models.CharField(max_length=100)
    destination = models.CharField(max_length=100)
    distance_km = models.FloatField(null=True, blank=True)
    estimated_duration_minutes = models.PositiveIntegerField(
        null=True,
        blank=True,
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ("origin", "destination")

    def __str__(self):
        return f"{self.origin} → {self.destination}"


class Bus(models.Model):
    name = models.CharField(max_length=100)
    plate_number = models.CharField(max_length=50, unique=True)
    seat_layout_rows = models.PositiveIntegerField()
    seat_layout_cols = models.PositiveIntegerField()
    # For custom layouts (missing seats, VIP seats, etc.)
    seat_map_json = models.JSONField(null=True, blank=True)
    features = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} ({self.plate_number})"


class Trip(models.Model):
    STATUS_SCHEDULED = "SCHEDULED"
    STATUS_CANCELLED = "CANCELLED"
    STATUS_COMPLETED = "COMPLETED"
    STATUS_CHOICES = [
        (STATUS_SCHEDULED, "Scheduled"),
        (STATUS_CANCELLED, "Cancelled"),
        (STATUS_COMPLETED, "Completed"),
    ]

    route = models.ForeignKey(Route, on_delete=models.CASCADE)
    bus = models.ForeignKey(Bus, on_delete=models.PROTECT)
    departure_datetime = models.DateTimeField()
    arrival_datetime = models.DateTimeField(null=True, blank=True)
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_SCHEDULED,
    )
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"{self.route} @ {self.departure_datetime}"


class Booking(models.Model):
    STATUS_PENDING = "PENDING"
    STATUS_CONFIRMED = "CONFIRMED"
    STATUS_CANCELLED = "CANCELLED"
    STATUS_CHECKED_IN = "CHECKED_IN"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_CANCELLED, "Cancelled"),
        (STATUS_CHECKED_IN, "Checked in"),
    ]

    PAY_UNPAID = "UNPAID"
    PAY_PAID = "PAID"
    PAY_REFUNDED = "REFUNDED"
    PAYMENT_STATUS_CHOICES = [
        (PAY_UNPAID, "Unpaid"),
        (PAY_PAID, "Paid"),
        (PAY_REFUNDED, "Refunded"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="bookings",
    )
    trip = models.ForeignKey(
        Trip,
        on_delete=models.PROTECT,
        related_name="bookings",
    )

    # Financial + status fields (existing)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=10, default="TZS")
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )
    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default=PAY_UNPAID,
    )
    payment_reference = models.CharField(max_length=100, blank=True)

    # NEW: public booking reference + contact details
    reference_code = models.CharField(
        max_length=32,
        unique=True,
        db_index=True,
        null=True,          # 🔹 allow NULL in DB
        blank=True,         # 🔹 allow empty in forms
        help_text="Public booking reference shown to customer, e.g. SB-XYZ123",
    )
    contact_name = models.CharField(
        max_length=120,
        null=True,          # 🔹 allow NULL in DB
        blank=True,         # 🔹 allow empty in forms
    )
    contact_email = models.EmailField(
        null=True,          # 🔹 safer than forcing a fake email
        blank=True,
    )
    contact_phone = models.CharField(max_length=32, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.reference_code:
            self.reference_code = f"SB-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference_code} - {self.trip}"


class SeatAllocation(models.Model):
    STATUS_AVAILABLE = "AVAILABLE"
    STATUS_HELD = "HELD"
    STATUS_BOOKED = "BOOKED"
    STATUS_CHOICES = [
        (STATUS_AVAILABLE, "Available"),
        (STATUS_HELD, "Held"),
        (STATUS_BOOKED, "Booked"),
    ]

    trip = models.ForeignKey(
        Trip,
        on_delete=models.CASCADE,
        related_name="seat_allocations",
    )
    seat_number = models.CharField(max_length=10)
    booking = models.ForeignKey(
        Booking,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="seats",
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_AVAILABLE,
    )
    held_until = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ("trip", "seat_number")

    def __str__(self):
        return f"{self.trip} - Seat {self.seat_number} ({self.status})"


class BookingPassenger(models.Model):
    booking = models.ForeignKey(
        Booking,
        on_delete=models.CASCADE,
        related_name="passengers",
    )
    full_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=30, blank=True)
    seat_number = models.CharField(max_length=10)
    id_document = models.CharField(max_length=50, blank=True)

    def __str__(self):
        return f"{self.full_name} ({self.seat_number})"
