// src/pages/BookingPage.tsx
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "urql";
import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  TextField,
  Button,
  Alert,
  Skeleton,
  Divider,
} from "@mui/material";

type BusFeatures = {
  hasAc: boolean;
  hasWifi: boolean;
  hasChargingPorts: boolean;
  hasTv: boolean;
  hasSnacks: boolean;
};

type Bus = {
  id: string;
  name: string;
  plateNumber: string;
  totalSeats: number;
  seatLayoutRows: number;
  seatLayoutCols: number;
  features: BusFeatures;
};

type TripDetails = {
  id: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string | null;
  operatorName: string | null;
  price: number | null;
  status: string;
  bus: Bus;
};

type TripQueryResult = {
  trip: TripDetails | null;
};

type Booking = {
  id: string;
  referenceCode: string;
  status: string;
  paymentStatus: string;
  trip: {
    id: string;
    origin: string;
    destination: string;
    departureTime: string;
  };
};

function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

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
      status
      bus {
        id
        name
        plateNumber
        totalSeats
        seatLayoutRows
        seatLayoutCols
        features {
          hasAc
          hasWifi
          hasChargingPorts
          hasTv
          hasSnacks
        }
      }
    }
  }
`;

// ❗️NOTE: no seatNumber here – backend createBooking does not accept it yet
const CREATE_BOOKING_MUTATION = `
  mutation CreateBooking(
    $tripId: ID!,
    $seatNumber: String,
    $contactName: String!,
    $contactEmail: String!,
    $contactPhone: String
  ) {
    createBooking(
      tripId: $tripId,
      seatNumber: $seatNumber,
      contactName: $contactName,
      contactEmail: $contactEmail,
      contactPhone: $contactPhone
    ) {
      id
      referenceCode
      status
      paymentStatus
      trip {
        id
        origin
        destination
        departureTime
      }
    }
  }
`;


export function BookingPage() {
  const params = useQueryParams();
  const navigate = useNavigate();

  const tripId = params.get("tripId") || "";
  const seatNumber = params.get("seat") || "";

  const [{ data, fetching, error }] = useQuery<TripQueryResult>({
    query: TRIP_QUERY,
    variables: { id: tripId },
    pause: !tripId,
  });

  const [createBookingResult, createBooking] =
    useMutation<{ createBooking: Booking }>(CREATE_BOOKING_MUTATION);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const trip = data?.trip ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripId || !seatNumber || !contactName || !contactEmail) return;
  
    const res = await createBooking({
      tripId,
      seatNumber,          // 🔹 send selected seat
      contactName,
      contactEmail,
      contactPhone,
    });
  
    if (res.error || !res.data?.createBooking) {
      console.error(res.error);
      return;
    }
  
    const booking = res.data.createBooking;
  
    navigate(
      `/ticket/${booking.referenceCode}${
        seatNumber ? `?seat=${encodeURIComponent(seatNumber)}` : ""
      }`
    );
  };
  

  if (!tripId || !seatNumber) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          Missing trip or seat selection. Please go back and select a trip
          again.
        </Alert>
        <Button
          sx={{ mt: 2 }}
          variant="contained"
          onClick={() => navigate("/")}
        >
          Go to home
        </Button>
      </Box>
    );
  }

  if (fetching) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="rounded" height={120} />
        <Skeleton variant="rounded" height={260} sx={{ mt: 2 }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Error loading trip details: {error.message}
        </Alert>
      </Box>
    );
  }

  if (!trip) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">Trip not found.</Alert>
      </Box>
    );
  }

  const depTime =
    trip.departureTime && trip.departureTime.length >= 16
      ? trip.departureTime.substring(11, 16)
      : trip.departureTime;

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 64px)",
        backgroundColor: "background.default",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 900,
          mx: "auto",
          py: { xs: 3, md: 4 },
          px: { xs: 2, md: 3 },
        }}
      >
        <Stack spacing={2.5}>
          {/* Trip summary */}
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #e5e7eb",
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Trip summary
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                {trip.origin} → {trip.destination}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Departure: {depTime}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Seat selected: {seatNumber}
              </Typography>
              <Typography variant="body2">
                Operator: {trip.operatorName || trip.bus.name}
              </Typography>
            </CardContent>
          </Card>

          {/* Booking form */}
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #e5e7eb",
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Passenger details
              </Typography>

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={2}>
                  {!!createBookingResult.error && (
                    <Alert severity="error">
                      {createBookingResult.error.message}
                    </Alert>
                  )}

                  <TextField
                    label="Full name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Phone (optional)"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    fullWidth
                  />

                  <Divider />

                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle2">Total</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {trip.price != null
                        ? `${trip.price.toLocaleString()} TZS`
                        : "— TZS"}
                    </Typography>
                  </Stack>

                  <Button
                    type="submit"
                    variant="contained"
                    sx={{
                      mt: 1,
                      borderRadius: 2,
                      textTransform: "none",
                    }}
                    disabled={
                      !contactName ||
                      !contactEmail ||
                      createBookingResult.fetching
                    }
                  >
                    {createBookingResult.fetching
                      ? "Processing..."
                      : "Confirm booking"}
                  </Button>

                  <Button
                    type="button"
                    variant="text"
                    sx={{ textTransform: "none" }}
                    onClick={() => navigate(-1)}
                  >
                    Back
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
}
