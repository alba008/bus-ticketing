// src/components/RetrieveBookingReact.jsx
import React, { useState } from "react";

const BOOKING_LOOKUP_QUERY = `
  query BookingLookup($referenceCode: String!, $email: String) {
    bookingByReference(referenceCode: $referenceCode, email: $email) {
      id
      referenceCode
      contactName
      contactEmail
      contactPhone
      createdAt
      trip {
        id
        origin
        destination
        departureTime
        arrivalTime
        operatorName
        price
      }
    }
  }
`;

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RetrieveBookingReact() {
  const [referenceCode, setReferenceCode] = useState("");
  const [email, setEmail] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    setBooking(null);

    try {
      const res = await fetch("/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: BOOKING_LOOKUP_QUERY,
          variables: { referenceCode, email },
        }),
      });

      const json = await res.json();

      if (json.errors) {
        console.error(json.errors);
        setErrorMsg("Something went wrong. Please try again.");
      } else if (!json.data.bookingByReference) {
        setErrorMsg("Booking not found. Check your booking number and email.");
      } else {
        setBooking(json.data.bookingByReference);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTicket = () => {
    // TODO: implement actual download (PDF/HTML ticket)
    alert("Download Ticket – wire this up to your ticket endpoint.");
  };

  const handleViewReceipt = () => {
    // TODO: implement receipt view
    alert("View Receipt – wire this up to your receipt endpoint.");
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      {/* Search form */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 shadow">
        <h1 className="text-xl font-semibold mb-3 text-white">
          Retrieve your booking
        </h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm text-gray-300 mb-1">
              Booking Number
            </label>
            <input
              type="text"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              className="w-full rounded-md border border-gray-600 bg-black/30 text-white px-3 py-2 text-sm"
              placeholder="e.g. SB-DC23EA4E"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">
              Email (used for booking)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-600 bg-black/30 text-white px-3 py-2 text-sm"
              placeholder="you@example.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading ? "Looking up booking..." : "Find Booking"}
          </button>
        </form>
        {errorMsg && (
          <p className="mt-3 text-sm text-red-400">{errorMsg}</p>
        )}
      </div>

      {/* Booking summary card */}
      {booking && (
        <div className="bg-white rounded-xl shadow-lg p-5 space-y-4">
          {/* Top: booking number + buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Booking Number
              </p>
              <p className="text-lg font-semibold">
                {booking.referenceCode}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDownloadTicket}
                className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-100"
              >
                Download Ticket
              </button>
              <button
                onClick={handleViewReceipt}
                className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-100"
              >
                View Receipt
              </button>
            </div>
          </div>

          {/* Route */}
          <div className="border-t border-gray-200 pt-3">
            <p className="text-sm font-medium">
              {booking.trip.origin}
              <span className="text-gray-400"> → </span>
              {booking.trip.destination}
            </p>
            <p className="text-xs text-gray-500">
              {formatDate(booking.trip.departureTime)} →{" "}
              {formatDate(booking.trip.arrivalTime)}
            </p>
          </div>

          {/* Times */}
          <div className="border-t border-gray-200 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500 uppercase">Departure</p>
              <p className="font-medium">
                {formatTime(booking.trip.departureTime)}
              </p>
              <p className="text-xs text-gray-500">
                {booking.trip.origin} Main Bus Terminal
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Journey</p>
              <p className="font-medium">1 Transfer</p>
              <p className="text-xs text-gray-500">
                Operator: {booking.trip.operatorName || "Bus Operator"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Arrival</p>
              <p className="font-medium">
                {formatTime(booking.trip.arrivalTime)}
              </p>
              <p className="text-xs text-gray-500">
                {booking.trip.destination} Central Station
              </p>
            </div>
          </div>

          {/* Passenger / contact */}
          <div className="border-t border-gray-200 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500 uppercase">Passenger</p>
              <p className="font-medium">{booking.contactName}</p>
              <button className="mt-1 text-xs text-emerald-600 hover:underline">
                Edit / Remove Passengers
              </button>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">
                Contact Details
              </p>
              <p className="font-medium">{booking.contactEmail}</p>
              {booking.contactPhone && (
                <p className="text-sm text-gray-700">
                  {booking.contactPhone}
                </p>
              )}
              <button className="mt-1 text-xs text-emerald-600 hover:underline">
                Edit Contact Details
              </button>
            </div>
          </div>

          {/* Extra actions */}
          <div className="border-t border-gray-200 pt-3 flex flex-wrap gap-2 text-xs">
            <button className="px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-100">
              Edit your booking
            </button>
            <button className="px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-100">
              Add Baggage
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
