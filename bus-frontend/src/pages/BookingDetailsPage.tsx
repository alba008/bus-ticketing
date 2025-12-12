// src/pages/BookingDetailsPage.tsx
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { useQuery } from "urql";
import {
  Box,
  Stack,
  Typography,
  Paper,
  Chip,
  Divider,
  Button,
  Alert,
} from "@mui/material";
// Optional: QR code (install: npm install qrcode.react)
import { QRCodeSVG } from "qrcode.react";

const BOOKING_QUERY = `
  query BookingByReference($referenceCode: String!, $email: String) {
    bookingByReference(referenceCode: $referenceCode, email: $email) {
      referenceCode
      contactName
      contactEmail
      contactPhone
      totalAmount
      currency
      status
      paymentStatus
      createdAt
      trip {
        id
        origin
        destination
        departureTime
        operatorName
      }
    }
  }
`;

type Booking = {
  referenceCode: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string | null;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  trip: {
    id: string;
    origin: string;
    destination: string;
    departureTime: string;
    operatorName?: string | null;
  };
};

const formatTime = (iso?: string | null) =>
  iso ? iso.slice(11, 16) : "--"; // HH:MM

const formatDate = (iso?: string | null) =>
  iso ? iso.slice(0, 10) : "--"; // YYYY-MM-DD

export function BookingDetailsPage() {
  const { referenceCode } = useParams<{ referenceCode: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const search = new URLSearchParams(location.search);
  const seat = search.get("seat") || "";   // keep from checkout flow if present
  const email = search.get("email") || null; // optional email verification

  const [{ data, fetching, error }] = useQuery<{
    bookingByReference: Booking | null;
  }>({
    query: BOOKING_QUERY,
    variables: {
      referenceCode: referenceCode || "",
      email, // may be null, that’s fine
    },
    pause: !referenceCode, // don't fire query until we actually have the code
  });

  const booking = data?.bookingByReference || null;

  const handleHome = () => navigate("/");
  const handleFindBooking = () => navigate("/booking/find");

  return (
    <Box
      sx={{
        maxWidth: 960,
        mx: "auto",
        pt: { xs: 3, md: 4 },
        pb: { xs: 4, md: 5 },
        px: { xs: 2, md: 3 },
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
        Your ticket
      </Typography>

      {fetching && (
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading booking details...
        </Typography>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          Error loading booking: {error.message}
        </Alert>
      )}

      {!fetching && !error && !booking && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Booking not found. Check the reference code and try again.
        </Alert>
      )}

      {booking && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid #e5e7eb",
            p: { xs: 2.5, md: 3 },
            mt: 2,
          }}
        >
          {/* TOP BAR */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            spacing={2}
            alignItems={{ xs: "flex-start", sm: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="subtitle2" sx={{ letterSpacing: 0.12 }}>
                Booking reference
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontWeight: 800, letterSpacing: 2 }}
              >
                {booking.referenceCode}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1}>
              <Chip
                label={`Status: ${booking.status}`}
                size="small"
                color={
                  booking.status === "CONFIRMED" ? "success" : "default"
                }
              />
              <Chip
                label={`Payment: ${booking.paymentStatus}`}
                size="small"
                color={
                  booking.paymentStatus === "PAID"
                    ? "success"
                    : "warning"
                }
              />
            </Stack>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {/* MAIN CONTENT */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={3}
            alignItems="flex-start"
          >
            {/* LEFT: Trip & passenger */}
            <Stack spacing={2} flex={1.2}>
              <Stack spacing={0.5}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    textTransform: "uppercase",
                    letterSpacing: 0.08,
                  }}
                >
                  Trip
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700 }}
                >
                  {booking.trip.origin} → {booking.trip.destination}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", fontSize: 13.5 }}
                >
                  Operator: {booking.trip.operatorName || "Bus operator"}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={3}>
                <Stack spacing={0.3}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontSize: 13, fontWeight: 600 }}
                  >
                    Departure
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: 700 }}
                  >
                    {formatTime(booking.trip.departureTime)}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontSize: 13 }}
                  >
                    {formatDate(booking.trip.departureTime)}
                  </Typography>
                </Stack>

                {seat && (
                  <Stack spacing={0.3}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontSize: 13, fontWeight: 600 }}
                    >
                      Seat
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: 700 }}
                    >
                      {seat}
                    </Typography>
                  </Stack>
                )}
              </Stack>

              <Divider sx={{ my: 1.5 }} />

              <Stack spacing={0.4}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    textTransform: "uppercase",
                    letterSpacing: 0.08,
                    fontSize: 12,
                  }}
                >
                  Passenger
                </Typography>
                <Typography variant="body1">
                  {booking.contactName}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", fontSize: 13 }}
                >
                  {booking.contactEmail}
                </Typography>
                {booking.contactPhone && (
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontSize: 13 }}
                  >
                    {booking.contactPhone}
                  </Typography>
                )}
              </Stack>

              <Divider sx={{ my: 1.5 }} />

              <Stack spacing={0.4}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    textTransform: "uppercase",
                    letterSpacing: 0.08,
                    fontSize: 12,
                  }}
                >
                  Total
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: "primary.dark" }}
                >
                  {booking.totalAmount.toLocaleString()}{" "}
                  {booking.currency}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary" }}
                >
                  Paid at terminal or via mobile money (for now).
                </Typography>
              </Stack>
            </Stack>

            {/* RIGHT: QR + actions */}
            <Stack
              spacing={2}
              alignItems="center"
              justifyContent="space-between"
              sx={{
                flex: 0.8,
                borderLeft: {
                  xs: "none",
                  md: "1px dashed #e5e7eb",
                },
                pl: { xs: 0, md: 3 },
              }}
            >
              <Stack spacing={1} alignItems="center">
                {/* QR code with booking reference */}
                <QRCodeSVG value={booking.referenceCode} size={130} />
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", textAlign: "center" }}
                >
                  Show this QR or reference{" "}
                  <strong>{booking.referenceCode}</strong> at check-in.
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={1.5}
                sx={{ mt: 2 }}
              >
                <Button
                  variant="contained"
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                  onClick={handleHome}
                >
                  Back to home
                </Button>
                <Button
                  variant="outlined"
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                  }}
                  onClick={handleFindBooking}
                >
                  Find another booking
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </Paper>
      )}
    </Box>
  );
}
