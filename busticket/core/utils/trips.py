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

        # Work in local time if you want to use settings.TIME_ZONE,
        # otherwise you could skip this and just use dep_dt directly.
        if timezone.is_aware(dep_dt):
            base = timezone.localtime(dep_dt)   # aware
        else:
            base = dep_dt                       # naive

        # Keep duration if arrival is set
        if trip.arrival_datetime:
            duration = trip.arrival_datetime - trip.departure_datetime
        else:
            duration = None

        # Alternate between today and tomorrow
        target_date = today if idx % 2 == 0 else today + timedelta(days=1)

        # Replace only the date; this preserves tzinfo automatically
        new_dep = base.replace(
            year=target_date.year,
            month=target_date.month,
            day=target_date.day,
        )

        trip.departure_datetime = new_dep

        if duration:
            trip.arrival_datetime = new_dep + duration

        trip.save()

    print(f"Updated {len(trips)} trips to today / tomorrow.")
