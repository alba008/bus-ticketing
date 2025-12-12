// src/pages/CheckoutPage.tsx
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "urql";
import {
  Box,
  Stack,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  Divider,
} from "@mui/material";

const TRIP_QUERY = `
  query Trip($id: ID!) {
    trip(id: $id) {
      id
      origin
      destination
      departureTime
      arrivalTime
      operatorName
      price
    }
  }
`;

const CREATE_BOOKING_MUTATION = `
  mutation CreateBooking(
    $tripId: ID!,
    $contactName: String!,
    $contactEmail: String!,
    $contactPhone: String
  ) {
    createBooking(
      tripId: $tripId,
      contactName: $contactName,
      contactEmail: $contactEmail,
      contactPhone: $contactPhone
    ) {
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
        id
        origin
        destination
        departureTime
        operatorName
      }
    }
  }
`;

type Trip = {
  id: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime?: string | null;
  operatorName?: string | null;
  price?: number | null;
};

type Booking = {
  id: string;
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

const formatTime = (value?: string | null) => {
  if (!value) return "--";
  return value.slice(11, 16); // HH:MM
};

const formatDate = (value?: string | null) => {
  if (!value) return "--";
  return value.slice(0, 10);
};

export function CheckoutPage() {
  const { bookingId: tripIdFromParam } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { trip?: Trip } };

  // Try to get trip from navigation state first
  const tripFromState = location.state?.trip;

  const [{ data: tripData, fetching: tripFetching, error: tripError }] =
    useQuery<{ trip: Trip | null }>({
      query: TRIP_QUERY,
      variables: { id: tripIdFromParam },
      pause: !!tripFromState || !tripIdFromParam,
    });

  const trip: Trip | null = tripFromState || tripData?.trip || null;

  const [form, setForm] = useState({
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  });

  const [result, createBooking] = useMutation<
    { createBooking: Booking },
    {
      tripId: string;
      contactName: string;
      contactEmail: string;
      contactPhone?: string;
    }
  >(CREATE_BOOKING_MUTATION);

  const handleChange =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trip) return;

    const variables = {
      tripId: trip.id,
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim() || undefined,
    };

    const res = await createBooking(variables);

    if (!res.error && res.data?.createBooking) {
      // Optional: navigate to a dedicated confirmation URL later
      // For now we just stay on page and show confirmation section
      // navigate(`/booking/${res.data.createBooking.referenceCode}`);
    }
  };

  const booking = result.data?.createBooking || null;

  return (
    <Box
      sx={{
        maxWidth: 1000,
        mx: "auto",
        pt: { xs: 3, md: 4 },
        pb: { xs: 4, md: 5 },
        px: { xs: 2, md: 3 },
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
        Review & book
      </Typography>

      {/* If trip missing entirely */}
      {!trip && !tripFetching && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Trip details could not be loaded. Please go back and select a trip
          again.
        </Alert>
      )}

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={3}
        alignItems="flex-start"
      >
        {/* LEFT: Trip summary */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid #e5e7eb",
            p: 2.5,
            flex: 1.2,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ textTransform: "uppercase", letterSpacing: 0.08, mb: 1 }}
          >
            Trip summary
          </Typography>

          {tripFetching && (
            <Typography variant="body2">Loading trip...</Typography>
          )}

          {tripError && (
            <Alert severity="error" sx={{ mt: 1 }}>
              Error loading trip: {tripError.message}
            </Alert>
          )}

          {trip && (
            <Stack spacing={1.5}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 0.5 }}
              >
                {trip.origin} → {trip.destination}
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: 13.5 }}
              >
                Operator: {trip.operatorName || "Bus operator"}
              </Typography>

              <Stack direction="row" spacing={3} sx={{ mt: 1 }}>
                <Stack spacing={0.5}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, fontSize: 13 }}
                  >
                    Departure
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: 700 }}
                  >
                    {formatTime(trip.departureTime)}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontSize: 13 }}
                  >
                    {formatDate(trip.departureTime)}
                  </Typography>
                </Stack>
              </Stack>

              <Divider sx={{ my: 1.5 }} />

              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: 13.5 }}
              >
                1 × Adult ticket
              </Typography>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: "primary.dark" }}
              >
                {trip.price ? `${trip.price.toLocaleString()} TZS` : "--"}
              </Typography>
            </Stack>
          )}
        </Paper>

        {/* RIGHT: Passenger details / confirmation */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid #e5e7eb",
            p: 2.5,
            flex: 1,
          }}
        >
          {!booking && (
            <Box
              component="form"
              onSubmit={handleSubmit}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  textTransform: "uppercase",
                  letterSpacing: 0.08,
                  mb: 1.5,
                }}
              >
                Passenger details
              </Typography>

              <Stack spacing={1.5}>
                <TextField
                  label="Full name"
                  size="small"
                  required
                  value={form.contactName}
                  onChange={handleChange("contactName")}
                />
                <TextField
                  label="Email"
                  size="small"
                  type="email"
                  required
                  value={form.contactEmail}
                  onChange={handleChange("contactEmail")}
                />
                <TextField
                  label="Phone (optional)"
                  size="small"
                  value={form.contactPhone}
                  onChange={handleChange("contactPhone")}
                />

                {result.error && (
                  <Alert severity="error">
                    Could not complete booking: {result.error.message}
                  </Alert>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={result.fetching || !trip}
                  sx={{
                    mt: 1,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  {result.fetching ? "Processing..." : "Confirm & pay later"}
                </Button>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary" }}
                >
                  You’ll receive a confirmation email with your booking
                  reference and trip details.
                </Typography>
              </Stack>
            </Box>
          )}

          {/* ✅ Confirmation view once booking is created */}
          {booking && (
            <Box>
              <Alert severity="success" sx={{ mb: 2 }}>
                Your booking is confirmed!
              </Alert>

              <Typography
                variant="subtitle2"
                sx={{
                  textTransform: "uppercase",
                  letterSpacing: 0.08,
                  mb: 1,
                }}
              >
                Booking details
              </Typography>

              <Stack spacing={1}>
                <Typography variant="body2">
                  Reference:{" "}
                  <strong>{booking.referenceCode}</strong>
                </Typography>
                <Typography variant="body2">
                  Name: {booking.contactName}
                </Typography>
                <Typography variant="body2">
                  Email: {booking.contactEmail}
                </Typography>
                {booking.contactPhone && (
                  <Typography variant="body2">
                    Phone: {booking.contactPhone}
                  </Typography>
                )}
                <Typography variant="body2">
                  Amount: {booking.totalAmount.toLocaleString()}{" "}
                  {booking.currency}
                </Typography>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Typography
                variant="body2"
                sx={{ color: "text.secondary", mb: 2 }}
              >
                We’ve sent a confirmation email with your e-ticket and booking
                reference. Please keep this reference handy when boarding.
              </Typography>

              <Button
                variant="outlined"
                onClick={() => navigate("/")}
                sx={{ textTransform: "none", borderRadius: 2 }}
              >
                Back to home
              </Button>
            </Box>
          )}
        </Paper>
      </Stack>
    </Box>
  );
}
