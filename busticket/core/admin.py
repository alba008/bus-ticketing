from django.contrib import admin
from .models import (
    Route,
    Bus,
    Trip,
    Booking,
    BookingPassenger,
    SeatAllocation,
)


@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ("origin", "destination", "distance_km", "estimated_duration_minutes", "is_active")
    search_fields = ("origin", "destination")
    list_filter = ("is_active",)


@admin.register(Bus)
class BusAdmin(admin.ModelAdmin):
    list_display = ("name", "plate_number", "seat_layout_rows", "seat_layout_cols", "is_active")
    search_fields = ("name", "plate_number")
    list_filter = ("is_active",)


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ("route", "bus", "departure_datetime", "base_price", "status")
    list_filter = ("status", "route__origin", "route__destination")
    search_fields = ("route__origin", "route__destination", "bus__name")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "trip", "total_amount", "currency", "status", "payment_status", "created_at")
    list_filter = ("status", "payment_status", "currency")
    search_fields = ("id", "user__username", "user__email", "trip__route__origin", "trip__route__destination")


@admin.register(BookingPassenger)
class BookingPassengerAdmin(admin.ModelAdmin):
    list_display = ("full_name", "booking", "seat_number", "phone")
    search_fields = ("full_name", "booking__id", "seat_number")


@admin.register(SeatAllocation)
class SeatAllocationAdmin(admin.ModelAdmin):
    list_display = ("trip", "seat_number", "status", "booking", "held_until")
    list_filter = ("status", "trip__route__origin", "trip__route__destination")
    search_fields = ("seat_number", "trip__route__origin", "trip__route__destination")
