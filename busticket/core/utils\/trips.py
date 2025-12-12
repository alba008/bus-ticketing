# core/utils/trips.py
from datetime import timedelta
from django.utils import timezone
from core.models import Trip


def shift_trips_to_today_and_tomorrow():
    """
    Re-date existing trips so they alternate between today and tomorrow,
    keeping departure times and durations the same.
    """
    trips = list(Trip.objects.select_related("route", "bus").order_by("id"))

    if not trips:
        print("No trips found. Nothing to update.")
        return

    today = timezone.localdate()

    for idx, trip in enumerate(trips):
        dep_dt = trip.departure_datetime

        # Make sure we work in local time
        if timezone.is_aware(dep_dt):
            dep_local = timezone.localtime(dep_dt)
        else:
            dep_local = dep_dt

        # Keep original trip duration (if arrival is set)
        if trip.arrival_datetime:
            duration = trip.arrival_datetime - trip.departure_datetime
        else:
            duration = None

        # Alternate between today and tomorrow
        target_date = today if idx % 2 == 0 else today + timedelta(days=1)

        # Replace only the date, keep hour/minute/second
        new_dep_naive = dep_local.replace(
            year=target_date.year,
            month=target_date.month,
            day=target_date.day,
        )

        # Restore timezone if original was aware
        if timezone.is_aware(dep_dt):
            new_dep = timezone.make_aware(new_dep_naive, dep_dt.tzinfo)
        else:
            new_dep = new_dep_naive

        trip.departure_datetime = new_dep

        if duration:
            trip.arrival_datetime = new_dep + duration

        trip.save()

    print(f"Updated {len(trips)} trips to today / tomorrow.")
