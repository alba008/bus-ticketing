// src/pages/FindBookingPage.tsx
import { FormEvent, useState } from "react";
import { useQuery } from "urql";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Divider,
  Alert,
  Chip,
  Grid,
  Skeleton,
} from "@mui/material";
import { BusHero } from "../components/hero/BusHero";
import { QRCodeSVG } from "qrcode.react";

/* ---------- Light theme tokens (same as old) ---------- */
const PAGE_BG = "#f3f4f6"; // snow/grey
const SURFACE = "#ffffff";
const BORDER_SOFT = "#e5e7eb";
const BORDER_DASHED = "#e5e7eb";
const TEXT_MAIN = "#111827";
const TEXT_MUTED = "#6b7280";
const PRIMARY = "#2563eb"; // blue-600
const PRIMARY_SOFT = "rgba(37,99,235,0.06)";

// 👇 Backend base URL (change if needed)
const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

const BOOKING_QUERY = `
  query BookingByReference($referenceCode: String!, $email: String) {
    bookingByReference(referenceCode: $referenceCode, email: $email) {
      id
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

function formatDate(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* Light-field styling */
const fieldSx = {
  "& .MuiOutlinedInput-root": {
    background: "#f9fafb",
    "& fieldset": { borderColor: BORDER_SOFT },
    "&:hover fieldset": { borderColor: PRIMARY },
    "&.Mui-focused fieldset": {
      borderColor: PRIMARY,
      boxShadow: "0 0 0 1px rgba(37,99,235,0.15)",
    },
  },
  "& .MuiInputLabel-root": { color: TEXT_MUTED },
  "& .MuiInputBase-input": { color: TEXT_MAIN, fontSize: 14 },
};

export function FindBookingPage() {
  const [referenceCode, setReferenceCode] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [result, reexecuteQuery] = useQuery({
    query: BOOKING_QUERY,
    variables: {
      referenceCode: referenceCode.trim(),
      email: email.trim() || null,
    },
    pause: !submitted || !referenceCode.trim(),
  });

  const { data, fetching, error } = result;
  const booking = data?.bookingByReference ?? null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    reexecuteQuery({ requestPolicy: "network-only" });
  };

  // 🔹 Download ticket PDF from Django (NOT React Router)
  const handleDownloadTicket = () => {
    if (!booking) return;

    const url = `${API_BASE}/api/bookings/${encodeURIComponent(
      booking.referenceCode
    )}/ticket/`;

    // Open backend URL directly so React Router doesn't see it
    window.open(url, "_blank", "noopener");
  };

  // 🔹 View receipt – adjust endpoint name to match your Django URL
  const handleViewReceipt = () => {
    if (!booking) return;

    const url = `${API_BASE}/api/bookings/${encodeURIComponent(
      booking.referenceCode
    )}/receipt/`;

    window.open(url, "_blank", "noopener");
  };

  const loadingSkeleton = (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: `1px solid ${BORDER_SOFT}`,
        bgcolor: SURFACE,
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Skeleton variant="text" width={200} />
        <Skeleton variant="text" width={260} />
        <Skeleton
          variant="rounded"
          height={220}
          sx={{ mt: 2, borderRadius: 3 }}
        />
      </CardContent>
    </Card>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: PAGE_BG,
        color: TEXT_MAIN,
      }}
    >
      {/* HERO with booking form inside */}
      <BusHero>
        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Find your booking
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: TEXT_MUTED, mb: 2, display: "block" }}
          >
            Enter your booking reference and email to pull up your trip details,
            ticket, and receipt. Your booking summary will appear below.
          </Typography>

          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Booking reference"
                placeholder="e.g. SB-AB12CD34"
                size="small"
                fullWidth
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                required
                sx={fieldSx}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Email (optional but recommended)"
                type="email"
                placeholder="you@example.com"
                size="small"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={fieldSx}
              />
            </Grid>
          </Grid>

          <Stack
            direction="row"
            spacing={1.2}
            alignItems="center"
            sx={{ mt: 2 }}
          >
            <Button
              type="submit"
              variant="contained"
              size="medium"
              sx={{
                borderRadius: 999,
                px: 2.5,
                py: 0.6,
                fontWeight: 600,
                fontSize: 14,
                textTransform: "none",
                backgroundColor: PRIMARY,
                "&:hover": {
                  backgroundColor: "#1d4ed8",
                },
                boxShadow: "0 10px 20px rgba(37,99,235,0.18)",
              }}
            >
              {fetching && submitted ? "Searching…" : "Find booking"}
            </Button>

            {submitted && !fetching && !booking && !error && (
              <Chip
                size="small"
                label="No booking found"
                sx={{
                  borderColor: BORDER_SOFT,
                  color: TEXT_MUTED,
                }}
                variant="outlined"
              />
            )}
          </Stack>

          {fetching && submitted && (
            <Typography
              variant="body2"
              sx={{ mt: 0.5, color: TEXT_MUTED, fontSize: 13 }}
            >
              Looking up your booking…
            </Typography>
          )}
        </Box>
      </BusHero>

      {/* RESULTS SECTION UNDER HERO */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 1100,
          mx: "auto",
          py: { xs: 4, md: 6 },
          px: { xs: 2, md: 4 },
        }}
      >
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2.5,
              borderRadius: 2,
              border: `1px solid rgba(220,38,38,.25)`,
              bgcolor: "#fef2f2",
              color: "#991b1b",
            }}
          >
            Something went wrong while searching for your booking:{" "}
            {error.message}
          </Alert>
        )}

        {/* Booking ticket / empty state */}
        {fetching && submitted && loadingSkeleton}

        {!fetching && booking && (
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: `1px solid ${BORDER_SOFT}`,
              bgcolor: SURFACE,
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              {/* Top: booking number + status + actions */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                spacing={1.5}
                sx={{ mb: 1.5 }}
              >
                <Stack spacing={0.4}>
                  <Typography
                    variant="caption"
                    sx={{
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      color: TEXT_MUTED,
                      fontSize: 10,
                    }}
                  >
                    Booking Number
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: TEXT_MAIN }}
                  >
                    {booking.referenceCode}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: TEXT_MUTED, fontSize: 11 }}
                  >
                    Booked on {formatDateTime(booking.createdAt)}
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  spacing={1}
                  flexWrap="wrap"
                  alignItems="center"
                >
                  <Chip
                    size="small"
                    label={`Status: ${booking.status}`}
                    color={
                      booking.status === "CONFIRMED" ? "success" : "default"
                    }
                    sx={{ fontSize: 11 }}
                  />
                  <Chip
                    size="small"
                    label={`Payment: ${booking.paymentStatus}`}
                    color={
                      booking.paymentStatus === "PAID"
                        ? "success"
                        : "warning"
                    }
                    sx={{ fontSize: 11 }}
                  />

                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleDownloadTicket}
                    sx={{
                      textTransform: "none",
                      borderRadius: 999,
                      borderColor: BORDER_SOFT,
                      color: PRIMARY,
                      fontSize: 12,
                      px: 1.8,
                      py: 0.3,
                      "&:hover": {
                        borderColor: PRIMARY,
                        backgroundColor: PRIMARY_SOFT,
                      },
                    }}
                  >
                    Download ticket
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleViewReceipt}
                    sx={{
                      textTransform: "none",
                      borderRadius: 999,
                      borderColor: BORDER_SOFT,
                      color: PRIMARY,
                      fontSize: 12,
                      px: 1.8,
                      py: 0.3,
                      "&:hover": {
                        borderColor: PRIMARY,
                        backgroundColor: PRIMARY_SOFT,
                      },
                    }}
                  >
                    View receipt
                  </Button>
                </Stack>
              </Stack>

              <Divider
                sx={{
                  my: 1.5,
                  borderStyle: "dashed",
                  borderColor: BORDER_DASHED,
                }}
              />

              {/* Main layout: left = ticket info, right = QR */}
              <Grid container spacing={3} alignItems="flex-start">
                {/* LEFT: Trip + passenger details */}
                <Grid item xs={12} md={8}>
                  {/* Route + dates */}
                  <Stack spacing={0.3} sx={{ mb: 1.5 }}>
                    <Stack
                      direction="row"
                      alignItems="baseline"
                      spacing={0.6}
                      flexWrap="wrap"
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, color: TEXT_MAIN }}
                      >
                        {booking.trip.origin}
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        sx={{ color: TEXT_MUTED }}
                      >
                        →
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, color: TEXT_MAIN }}
                      >
                        {booking.trip.destination}
                      </Typography>
                    </Stack>
                    <Typography
                      variant="caption"
                      sx={{ color: TEXT_MUTED, fontSize: 11 }}
                    >
                      {formatDate(booking.trip.departureTime)}
                      {booking.trip.arrivalTime && " → "}
                      {booking.trip.arrivalTime &&
                        formatDate(booking.trip.arrivalTime)}
                    </Typography>
                  </Stack>

                  {/* Time / operator / total */}
                  <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                    <Grid item xs={12} sm={4}>
                      <Stack spacing={0.3}>
                        <Typography
                          variant="caption"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: 1,
                            color: TEXT_MUTED,
                            fontSize: 10,
                          }}
                        >
                          Departure
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 600, color: TEXT_MAIN }}
                        >
                          {formatTime(booking.trip.departureTime)}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: TEXT_MUTED, fontSize: 11 }}
                        >
                          {booking.trip.origin} Main Bus Terminal
                        </Typography>
                      </Stack>
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <Stack spacing={0.3}>
                        <Typography
                          variant="caption"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: 1,
                            color: TEXT_MUTED,
                            fontSize: 10,
                          }}
                        >
                          Journey
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 600, color: TEXT_MAIN }}
                        >
                          Direct coach
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: TEXT_MUTED, fontSize: 11 }}
                        >
                          Operator:{" "}
                          {booking.trip.operatorName || "Bus operator"}
                        </Typography>
                      </Stack>
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <Stack spacing={0.3}>
                        <Typography
                          variant="caption"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: 1,
                            color: TEXT_MUTED,
                            fontSize: 10,
                          }}
                        >
                          Total
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 600, color: PRIMARY }}
                        >
                          {booking.totalAmount
                            ? `${booking.totalAmount.toLocaleString()} ${
                                booking.currency || "TZS"
                              }`
                            : booking.trip.price
                            ? `${booking.trip.price.toLocaleString()} TZS`
                            : "—"}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: TEXT_MUTED, fontSize: 11 }}
                        >
                          Includes base fare and any fees.
                        </Typography>
                      </Stack>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 1.5, borderColor: BORDER_SOFT }} />

                  {/* Passenger + contact */}
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <Stack spacing={0.3}>
                        <Typography
                          variant="caption"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: 1,
                            color: TEXT_MUTED,
                            fontSize: 10,
                          }}
                        >
                          Passenger
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 600, color: TEXT_MAIN }}
                        >
                          {booking.contactName}
                        </Typography>
                      </Stack>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Stack spacing={0.3}>
                        <Typography
                          variant="caption"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: 1,
                            color: TEXT_MUTED,
                            fontSize: 10,
                          }}
                        >
                          Contact details
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: TEXT_MAIN, fontWeight: 500 }}
                        >
                          {booking.contactEmail}
                        </Typography>
                        {booking.contactPhone && (
                          <Typography
                            variant="body2"
                            sx={{ color: TEXT_MUTED, fontSize: 13 }}
                          >
                            {booking.contactPhone}
                          </Typography>
                        )}
                      </Stack>
                    </Grid>
                  </Grid>
                </Grid>

                {/* RIGHT: QR code */}
                <Grid
                  item
                  xs={12}
                  md={4}
                  sx={{
                    borderLeft: {
                      xs: "none",
                      md: "1px dashed " + BORDER_DASHED,
                    },
                    pl: { xs: 0, md: 3 },
                    mt: { xs: 2, md: 0 },
                  }}
                >
                  <Stack
                    spacing={2}
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Stack spacing={1} alignItems="center">
                      <QRCodeSVG
                        value={booking.referenceCode}
                        size={130}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          color: TEXT_MUTED,
                          textAlign: "center",
                          fontSize: 11,
                        }}
                      >
                        Show this QR code or reference{" "}
                        <strong>{booking.referenceCode}</strong>{" "}
                        at check-in.
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {!fetching && !submitted && (
          <Typography
            variant="body2"
            sx={{
              mt: 1.5,
              color: TEXT_MUTED,
              fontSize: 13,
              maxWidth: 360,
            }}
          >
            After you search, your booking summary will appear here with options
            to download your ticket or view your receipt.
          </Typography>
        )}

{!fetching && !submitted && (
          <Typography
            variant="body2"
            sx={{
              mt: 1.5,
              color: TEXT_MUTED,
              fontSize: 13,
              maxWidth: 360,
            }}
          >
            After you search, your booking summary will appear here with options
            to download your ticket or view your receipt.
          </Typography>
        )}

        {!fetching && submitted && !error && !booking && (
          <Typography
            variant="body2"
            sx={{
              mt: 1.5,
              color: TEXT_MUTED,
              fontSize: 13,
              maxWidth: 420,
            }}
          >
            We couldn&apos;t find a booking with that reference (and email, if
            provided). Check the code in your confirmation email and try again.
          </Typography>
        )}
      </Box>
    </Box>
  );
}

