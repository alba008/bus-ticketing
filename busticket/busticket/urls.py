# busticket/urls.py
from django.contrib import admin
from django.urls import path

from django.views.decorators.csrf import csrf_exempt
from strawberry.django.views import GraphQLView

from .schema import schema
from core import views as core_views   # 👈 NEW


urlpatterns = [
    path("admin/", admin.site.urls),

    # GraphQL
    path("graphql", csrf_exempt(GraphQLView.as_view(schema=schema))),

    # 👇 NEW: ticket download endpoint
    path(
        "api/bookings/<str:reference_code>/ticket/",
        core_views.booking_ticket,      # ✅ use the new HTML view
        name="booking_ticket",          # you can also rename this
    ),

   path(
        "api/bookings/<str:reference_code>/qr/",
        core_views.booking_qr,
        name="booking_qr",
    ),

]
