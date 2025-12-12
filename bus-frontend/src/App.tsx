// src/App.tsx
import { Routes, Route } from "react-router-dom";
import { AppShell } from "./layout/AppShell";

import { HomePage } from "./pages/HomePage";
import { SearchResultsPage } from "./pages/SearchResultsPage";
import { TripDetailsPage } from "./pages/TripDetailsPage";
import { BookingPage } from "./pages/BookingPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { BookingDetailsPage } from "./pages/BookingDetailsPage";
import { FindBookingPage } from "./pages/FindBookingPage";

function App() {
  return (
    <AppShell>
      <Routes>
        {/* Home */}
        <Route path="/" element={<HomePage />} />

        {/* Search results */}
        <Route path="/results" element={<SearchResultsPage />} />

        {/* Trip detail + seat selection */}
        <Route path="/trip/:id" element={<TripDetailsPage />} />

        {/* Passenger details after seat selection */}
        <Route path="/booking" element={<BookingPage />} />

        {/* Old/alternative checkout flow (you can keep or later delete) */}
        <Route path="/checkout/:bookingId" element={<CheckoutPage />} />

        {/* Find booking screen */}
        <Route path="/booking/find" element={<FindBookingPage />} />

        {/* ✅ Final ticket page with QR + details */}
        <Route path="/ticket/:referenceCode" element={<BookingDetailsPage />} />
      </Routes>
    </AppShell>
  );
}

export default App;
