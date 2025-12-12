# core/schema.py

from __future__ import annotations

from typing import List, Optional

import strawberry
from django.utils import timezone

from core import models


# ---------- ROUTES ----------


@strawberry.type
class RouteType:
    id: strawberry.ID
    origin: str
    destination: str
    distance_km: Optional[float]
    estimated_duration_minutes: Optional[int]
    is_active: bool


def route_to_type(route: models.Route) -> RouteType:
    return RouteType(
        id=route.id,
        origin=route.origin,
        destination=route.destination,
        distance_km=route.distance_km,
        estimated_duration_minutes=route.estimated_duration_minutes,
        is_active=route.is_active,
    )


# ---------- BUS & SEAT LAYOUT ----------


@strawberry.type
class BusFeaturesType:
    has_ac: bool
    has_wifi: bool
    has_charging_ports: bool
    has_tv: bool
    has_snacks: bool


@strawberry.type
class SeatLayoutSeatType:
    seat_number: str
    row: int
    col: int


@strawberry.type
class SeatLayoutType:
    rows: int
    cols: int
    aisle_cols: List[int]
    seats: List[SeatLayoutSeatType]


@strawberry.type
class BusType:
    id: strawberry.ID
    name: str
    plate_number: str
    seat_layout_rows: int
    seat_layout_cols: int
    total_seats: int
    features: BusFeaturesType
    seat_layout: Optional[SeatLayoutType]


def _normalize_bus_features(bus: models.Bus) -> BusFeaturesType:
    """
    Safely handle bus.features whether it's a dict or a plain string
    like "AC, WiFi, USB, Reclining seats".
    """
    raw = bus.features

    has_ac = False
    has_wifi = False
    has_charging = False
    has_tv = False
    has_snacks = False

    if isinstance(raw, dict):
        # Try several common keys
        has_ac = bool(
            raw.get("hasAc")
            or raw.get("ac")
            or raw.get("AC")
        )
        has_wifi = bool(
            raw.get("hasWifi")
            or raw.get("wifi")
            or raw.get("WiFi")
        )
        has_charging = bool(
            raw.get("hasChargingPorts")
            or raw.get("charging")
            or raw.get("usb")
        )
        has_tv = bool(
            raw.get("hasTv")
            or raw.get("tv")
            or raw.get("TV")
        )
        has_snacks = bool(
            raw.get("hasSnacks")
            or raw.get("snacks")
            or raw.get("Snacks")
        )
    elif isinstance(raw, str):
        text = raw.lower()
        has_ac = "ac" in text or "air" in text
        has_wifi = "wifi" in text
        has_charging = "usb" in text or "charge" in text
        has_tv = "tv" in text or "screen" in text
        has_snacks = "snack" in text or "drink" in text

    return BusFeaturesType(
        has_ac=has_ac,
        has_wifi=has_wifi,
        has_charging_ports=has_charging,
        has_tv=has_tv,
        has_snacks=has_snacks,
    )


def _build_seat_layout(bus: models.Bus) -> Optional[SeatLayoutType]:
    """
    For now, build a simple rectangular seat layout (no missing seats),
    based on seat_layout_rows and seat_layout_cols.
    This is enough to satisfy the frontend queries.
    """
    rows = bus.seat_layout_rows or 0
    cols = bus.seat_layout_cols or 0
    if rows <= 0 or cols <= 0:
        return None

    # Basic "aisle" guess: middle column for 4–5 seat layouts
    aisle_cols: List[int] = []
    if cols >= 4:
        aisle_cols = [cols // 2]

    seats: List[SeatLayoutSeatType] = []
    for r in range(1, rows + 1):
        for c in range(1, cols + 1):
            letter = chr(ord("A") + c - 1)
            label = f"{r}{letter}"
            seats.append(
                SeatLayoutSeatType(
                    seat_number=label,
                    row=r,
                    col=c,
                )
            )

    return SeatLayoutType(
        rows=rows,
        cols=cols,
        aisle_cols=aisle_cols,
        seats=seats,
    )


def bus_to_type(bus: models.Bus) -> BusType:
    total_seats = (bus.seat_layout_rows or 0) * (bus.seat_layout_cols or 0)

    return BusType(
        id=bus.id,
        name=bus.name,
        plate_number=bus.plate_number,
        seat_layout_rows=bus.seat_layout_rows or 0,
        seat_layout_cols=bus.seat_layout_cols or 0,
        total_seats=total_seats,
        features=_normalize_bus_features(bus),
        seat_layout=_build_seat_layout(bus),
    )


# ---------- SEAT ALLOCATIONS ----------


@strawberry.type
class SeatAllocationType:
    seat_number: str
    status: str


def seat_allocation_to_type(sa: models.SeatAllocation) -> SeatAllocationType:
    return SeatAllocationType(
        seat_number=sa.seat_number,
        status=sa.status,
    )


# ---------- TRIPS ----------


@strawberry.type
class TripType:
    id: strawberry.ID
    origin: str
    destination: str
    departure_time: str
    arrival_time: Optional[str]
    operator_name: Optional[str]
    price: Optional[float]
    seats_left: Optional[int]
    duration_minutes: Optional[int]
    distance_km: Optional[float]
    status: str
    bus: BusType
    seats: List[SeatAllocationType]


def trip_to_type(trip: models.Trip) -> TripType:
    route = trip.route
    bus = trip.bus

    # Price -> float
    raw_price = trip.base_price
    price_float = float(raw_price) if raw_price is not None else None

    operator_name = getattr(bus, "name", None)

    # Duration (minutes)
    duration_minutes: Optional[int] = None
    if trip.arrival_datetime:
        delta = trip.arrival_datetime - trip.departure_datetime
        duration_minutes = int(delta.total_seconds() // 60)
    elif route.estimated_duration_minutes is not None:
        duration_minutes = route.estimated_duration_minutes

    # Distance from Route
    distance_km = route.distance_km

    # Seats & seats_left
    seat_allocations = list(trip.seat_allocations.all())
    seats_left: Optional[int] = None
    if seat_allocations:
        seats_left = sum(
            1
            for sa in seat_allocations
            if sa.status == models.SeatAllocation.STATUS_AVAILABLE
        )

    return TripType(
        id=trip.id,
        origin=route.origin,
        destination=route.destination,
        departure_time=str(trip.departure_datetime),
        arrival_time=str(trip.arrival_datetime)
        if trip.arrival_datetime
        else None,
        operator_name=operator_name,
        price=price_float,
        seats_left=seats_left,
        duration_minutes=duration_minutes,
        distance_km=distance_km,
        status=trip.status,
        bus=bus_to_type(bus),
        seats=[seat_allocation_to_type(sa) for sa in seat_allocations],
    )


# ---------- BOOKINGS ----------


@strawberry.type
class BookingType:
    id: strawberry.ID
    reference_code: str
    contact_name: str
    contact_email: str
    contact_phone: Optional[str]
    total_amount: float
    currency: str
    status: str
    payment_status: str
    created_at: str
    trip: TripType


def booking_to_type(booking: models.Booking) -> BookingType:
    total_amount_float = float(booking.total_amount)

    return BookingType(
        id=booking.id,
        reference_code=booking.reference_code,
        contact_name=booking.contact_name,
        contact_email=booking.contact_email,
        contact_phone=booking.contact_phone or None,
        total_amount=total_amount_float,
        currency=booking.currency,
        status=booking.status,
        payment_status=booking.payment_status,
        created_at=booking.created_at.isoformat(),
        trip=trip_to_type(booking.trip),
    )


# ---------- ROOT QUERY ----------


@strawberry.type
class Query:
    @strawberry.field
    def routes(self) -> List[RouteType]:
        qs = models.Route.objects.filter(is_active=True)
        return [route_to_type(r) for r in qs]

    @strawberry.field
    def trips(
        self,
        origin: Optional[str] = None,
        destination: Optional[str] = None,
        date: Optional[str] = None,
    ) -> List[TripType]:
        qs = (
            models.Trip.objects.select_related("route", "bus")
            .prefetch_related("seat_allocations")
            .order_by("departure_datetime")
        )

        if origin:
            qs = qs.filter(route__origin__icontains=origin)
        if destination:
            qs = qs.filter(route__destination__icontains=destination)
        if date:
            # date is expected as "YYYY-MM-DD"
            qs = qs.filter(departure_datetime__date=date)

        return [trip_to_type(t) for t in qs]

    @strawberry.field
    def trip(self, id: strawberry.ID) -> Optional[TripType]:
        try:
            t = (
                models.Trip.objects.select_related("route", "bus")
                .prefetch_related("seat_allocations")
                .get(pk=id)
            )
        except models.Trip.DoesNotExist:
            return None
        return trip_to_type(t)

    @strawberry.field
    def booking_by_reference(
        self,
        reference_code: str,
        email: Optional[str] = None,
    ) -> Optional[BookingType]:
        """
        Look up a booking by reference, optionally verifying email.
        """
        qs = (
            models.Booking.objects.select_related(
                "trip",
                "trip__route",
                "trip__bus",
            )
        )
        try:
            booking = qs.get(reference_code=reference_code)
        except models.Booking.DoesNotExist:
            return None

        if email and booking.contact_email:
            if booking.contact_email.lower() != email.lower():
                return None

        return booking_to_type(booking)


# ---------- MUTATIONS ----------

@strawberry.type
class Mutation:
    @strawberry.mutation
    def create_route(
        self,
        origin: str,
        destination: str,
        distance_km: Optional[float] = None,
    ) -> RouteType:
        route = models.Route.objects.create(
            origin=origin,
            destination=destination,
            distance_km=distance_km,
        )
        return route_to_type(route)

    @strawberry.mutation
    def create_booking(
        self,
        trip_id: strawberry.ID,
        contact_name: str,
        contact_email: str,
        contact_phone: Optional[str] = None,
        seat_number: Optional[str] = None,  # 🔹 seat from frontend
    ) -> BookingType:
        trip = models.Trip.objects.select_related("route", "bus").get(pk=trip_id)

        # 1) Create the booking itself
        booking = models.Booking.objects.create(
            trip=trip,
            total_amount=trip.base_price or 0,
            currency="TZS",
            contact_name=contact_name,
            contact_email=contact_email,
            contact_phone=contact_phone or "",
            # status, payment_status -> use model defaults
            # reference_code -> auto-generated in Booking.save()
        )

        # 2) If we got a seat_number, lock that seat in SeatAllocation
        if seat_number:
            sa, created = models.SeatAllocation.objects.get_or_create(
                trip=trip,
                seat_number=seat_number,
                defaults={
                    "status": models.SeatAllocation.STATUS_BOOKED,
                    "booking": booking,
                },
            )

            if not created:
                # Seat record already exists
                if (
                    sa.status == models.SeatAllocation.STATUS_BOOKED
                    and sa.booking_id is not None
                ):
                    # Seat is already booked by someone else
                    raise ValueError(f"Seat {seat_number} is already booked")

                # Otherwise, reassign to this booking and mark as BOOKED
                sa.booking = booking
                sa.status = models.SeatAllocation.STATUS_BOOKED
                sa.held_until = None
                sa.save()

        return booking_to_type(booking)


# ---------- SCHEMA ----------

schema = strawberry.Schema(query=Query, mutation=Mutation)