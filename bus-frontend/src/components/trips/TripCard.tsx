// src/components/trips/TripCard.tsx
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Divider,
  Chip,
} from "@mui/material";
import DirectionsBusFilledIcon from "@mui/icons-material/DirectionsBusFilled";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";

export type BusFeatures = {
  hasAc: boolean;
  hasWifi: boolean;
  hasChargingPorts: boolean;
  hasTv: boolean;
  hasSnacks: boolean;
};

export type SeatLayoutSeat = {
  seatNumber: string;
  row: number;
  col: number;
};

export type SeatLayout = {
  rows: number;
  cols: number;
  aisleCols: number[];
  seats: SeatLayoutSeat[];
};

export type Bus = {
  id: string;
  name: string;
  plateNumber: string;
  totalSeats: number;
  seatLayoutRows: number;
  seatLayoutCols: number;
  features: BusFeatures;
  seatLayout?: SeatLayout | null;
};

export type Trip = {
  id: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string | null;
  operatorName: string | null;
  price: number | null;
  seatsLeft: number | null;
  durationMinutes: number | null;
  distanceKm: number | null;
  status: string;
  bus?: Bus | null;
};

export function TripCard({ trip }: { trip: Trip }) {
  const navigate = useNavigate();
  const bus = trip.bus ?? null;

  const handleSelect = () => {
    navigate(`/trip/${trip.id}`);
  };

  // ---- TIME ----
  const depDisplay =
    trip.departureTime && trip.departureTime.length >= 16
      ? trip.departureTime.substring(11, 16)
      : trip.departureTime || "--";

  const arrDisplay =
    trip.arrivalTime && trip.arrivalTime.length >= 16
      ? trip.arrivalTime.substring(11, 16)
      : trip.arrivalTime || "--";

  // ---- DURATION ----
  let durationDisplay = "Travel time • approx";
  if (trip.durationMinutes != null) {
    const hrs = Math.floor(trip.durationMinutes / 60);
    const mins = trip.durationMinutes % 60;
    if (hrs > 0 && mins > 0) durationDisplay = `Approx. ${hrs}h ${mins}m`;
    else if (hrs > 0) durationDisplay = `Approx. ${hrs}h`;
    else durationDisplay = `Approx. ${mins}m`;
  }

  // ---- DISTANCE ----
  const distanceDisplay =
    trip.distanceKm != null ? `${trip.distanceKm.toFixed(0)} km` : null;

  // ---- SEATS ----
  const seatsLeft = trip.seatsLeft ?? null;
  const totalSeats = bus?.totalSeats ?? null;

  const seatsLine =
    seatsLeft != null && totalSeats != null
      ? `${seatsLeft} of ${totalSeats} seats left`
      : seatsLeft != null
      ? `${seatsLeft} seats left`
      : totalSeats != null
      ? `${totalSeats} seats total`
      : null;

  // ---- PLATE / OPERATOR / STATUS ----
  const operatorLabel = trip.operatorName || bus?.name || "Bus operator";
  const plateLabel = bus?.plateNumber || "—";

  const statusColor =
    trip.status === "SCHEDULED"
      ? "success"
      : trip.status === "CANCELLED"
      ? "error"
      : "default";

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        border: "1px solid #e5e7eb",
        p: 2.2,
        mb: 1.8,
        transition: "0.2s",
        cursor: "pointer",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: "0px 4px 14px rgba(0,0,0,0.08)",
        },
      }}
      onClick={handleSelect}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
      >
        {/* LEFT SECTION */}
        <Stack spacing={1.3} flex={1}>
          {/* Operator + status + plate */}
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "999px",
                backgroundColor: "primary.light",
                color: "primary.dark",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DirectionsBusFilledIcon fontSize="small" />
            </Box>

            <Stack spacing={0.3}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, letterSpacing: 0.3 }}
                >
                  {operatorLabel}
                </Typography>
                <Chip
                  label={
                    trip.status === "SCHEDULED" ? "On schedule" : trip.status
                  }
                  size="small"
                  color={statusColor as any}
                  sx={{ height: 22, fontSize: 11 }}
                />
              </Stack>

              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Plate: {plateLabel}
                {totalSeats != null && ` • ${totalSeats} seats`}
              </Typography>
            </Stack>
          </Stack>

          {/* Route + distance */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {trip.origin} &nbsp;→&nbsp; {trip.destination}
            </Typography>
            {distanceDisplay && (
              <Typography
                variant="caption"
                sx={{ color: "text.secondary" }}
              >
                • {distanceDisplay}
              </Typography>
            )}
          </Stack>

          {/* Times */}
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {depDisplay}
            </Typography>
            <ArrowForwardIcon sx={{ opacity: 0.4 }} />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {arrDisplay}
            </Typography>
          </Stack>

          {/* Duration + seats */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            <AccessTimeIcon sx={{ fontSize: 18, opacity: 0.6 }} />
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {durationDisplay}
              {seatsLine && ` • ${seatsLine}`}
            </Typography>
          </Stack>
        </Stack>

        {/* RIGHT SECTION */}
        <Divider
          sx={{ display: { xs: "block", sm: "none" }, my: 1.5 }}
        />

        <Stack
          spacing={1}
          alignItems={{ xs: "flex-start", sm: "flex-end" }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              color: "primary.dark",
            }}
          >
            {trip.price != null
              ? `${trip.price.toLocaleString()} TZS`
              : "— TZS"}
          </Typography>

          <Button
            variant="contained"
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              px: 3,
              py: 0.8,
            }}
          >
            Select Trip
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
