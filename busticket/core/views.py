# core/views.py
from io import BytesIO

import qrcode
from django.conf import settings
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, render
from django.urls import reverse

from .models import Booking

from django.shortcuts import get_object_or_404, render
from .models import Booking  # adjust if your import path is different


def booking_ticket(request, reference_code: str):
    booking = get_object_or_404(
        Booking.objects.select_related("trip__route", "trip__bus"),
        reference_code=reference_code,
    )
    trip = booking.trip
    route = trip.route
    bus = trip.bus

    context = {
        "booking": booking,
        "trip": trip,
        "route": route,
        "bus": bus,
    }
    return render(request, "tickets/booking_ticket.html", context)


def booking_qr(request, reference_code: str):
    """
    Returns a PNG QR code for this booking.
    The QR encodes the public ticket URL, so the conductor
    can scan and open the ticket on their device.
    """
    booking = get_object_or_404(Booking, reference_code=reference_code)

    ticket_url = settings.SITE_BASE_URL + reverse(
        "booking_ticket", args=[booking.reference_code]
    )

    qr = qrcode.QRCode(
        version=1,
        box_size=8,
        border=2,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
    )
    qr.add_data(ticket_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")

    buffer = BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)

    return HttpResponse(buffer.getvalue(), content_type="image/png")
