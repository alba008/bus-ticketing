// src/pages/TripDetailsPage.tsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "urql";
import {
  Box,
  Stack,
  Typography,
  Card,
  CardContent,
  Button,
  Divider,
  Alert,
  Skeleton,
} from "@mui/material";
import DirectionsBusFilledIcon from "@mui/icons-material/DirectionsBusFilled";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import WifiIcon from "@mui/icons-material/Wifi";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import BoltIcon from "@mui/icons-material/Bolt";
import TvIcon from "@mui/icons-material/Tv";
import FastfoodIcon from "@mui/icons-material/Fastfood";

type BusFeatures = {
  hasAc: boolean;
  hasWifi: boolean;
  hasChargingPorts: boolean;
  hasTv: boolean;
  hasSnacks: boolean;
};

type Seat = {
  seatNumber: string;
  status: "AVAILABLE" | "HELD" | "BOOKED" | string;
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
  seatsLeft: number | null;
  durationMinutes: number | null;
  distanceKm: number | null;
  status: string;
  bus: Bus;
  seats: Seat[];
};

type TripQueryResult = {
  trip: TripDetails | null;
};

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
      seatsLeft
      durationMinutes
      distanceKm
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
      seats {
        seatNumber
        status
      }
    }
  }
`;

export function TripDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);

  const [{ data, fetching, error }] = useQuery<TripQueryResult>({
    query: TRIP_QUERY,
    variables: { id },
    pause: !id,
  });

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
        <Alert severity="error">Error loading trip: {error.message}</Alert>
      </Box>
    );
  }

  const trip = data?.trip ?? null;

  if (!trip) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">Trip not found.</Alert>
      </Box>
    );
  }

  const { bus } = trip;

  // --- Time / duration formatting ---
  const depTime =
    trip.departureTime && trip.departureTime.length >= 16
      ? trip.departureTime.substring(11, 16)
      : trip.departureTime;

  const arrTime =
    trip.arrivalTime && trip.arrivalTime.length >= 16
      ? trip.arrivalTime.substring(11, 16)
      : trip.arrivalTime || "--";

  let durationDisplay = "Approx. duration";
  if (trip.durationMinutes != null) {
    const hrs = Math.floor(trip.durationMinutes / 60);
    const mins = trip.durationMinutes % 60;
    if (hrs > 0 && mins > 0) durationDisplay = `${hrs}h ${mins}m`;
    else if (hrs > 0) durationDisplay = `${hrs}h`;
    else durationDisplay = `${mins}m`;
  }

  const distanceDisplay =
    trip.distanceKm != null ? `${trip.distanceKm.toFixed(0)} km` : null;

  const seatsLeft = trip.seatsLeft ?? null;
  const totalSeats = bus.totalSeats;

  const seatsLine =
    seatsLeft != null
      ? `${seatsLeft} of ${totalSeats} seats available`
      : `${totalSeats} seats`;

  const price = trip.price ?? 0;
  const totalPrice = price;

  const f = bus.features;
  const hasAnyAmenity =
    f.hasAc || f.hasWifi || f.hasChargingPorts || f.hasTv || f.hasSnacks;

  // Map seat status for quick lookup (will be empty now, which is fine)
  const seatStatusMap = new Map<string, Seat>();
  trip.seats.forEach((s) => seatStatusMap.set(s.seatNumber, s));

  // --- ALWAYS SHOW A GRID: virtual seats based on rows x cols ---
  const rowsCount = bus.seatLayoutRows || 10;
  const colsCount = bus.seatLayoutCols || 4;

  // helper to create seat label, e.g. "1A", "1B", "1C", "1D"
  const seatLabel = (row: number, col: number) => {
    const letter = String.fromCharCode("A".charCodeAt(0) + (col - 1));
    return `${row}${letter}`;
  };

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
          maxWidth: 1100,
          mx: "auto",
          py: { xs: 3, md: 4 },
          px: { xs: 2, md: 3 },
        }}
      >
        {/* HEADER: trip summary */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #e5e7eb",
            mb: 2.5,
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              justifyContent="space-between"
            >
              <Stack spacing={1.2} flex={1}>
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
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 700, letterSpacing: 0.3 }}
                    >
                      {trip.operatorName || bus.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      Plate: {bus.plateNumber} • {seatsLine}
                    </Typography>
                  </Stack>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {trip.origin} → {trip.destination}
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

                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {depTime}
                  </Typography>
                  <ArrowForwardIcon sx={{ opacity: 0.4 }} />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {arrTime}
                  </Typography>

                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <AccessTimeIcon sx={{ fontSize: 18, opacity: 0.6 }} />
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {durationDisplay}
                    </Typography>
                  </Stack>
                </Stack>

                {hasAnyAmenity && (
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ mt: 0.5 }}
                  >
                    {f.hasAc && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <AcUnitIcon sx={{ fontSize: 16, opacity: 0.75 }} />
                        <Typography variant="caption">AC</Typography>
                      </Stack>
                    )}
                    {f.hasWifi && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <WifiIcon sx={{ fontSize: 16, opacity: 0.75 }} />
                        <Typography variant="caption">Wi-Fi</Typography>
                      </Stack>
                    )}
                    {f.hasChargingPorts && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <BoltIcon sx={{ fontSize: 16, opacity: 0.75 }} />
                        <Typography variant="caption">
                          Charging ports
                        </Typography>
                      </Stack>
                    )}
                    {f.hasTv && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <TvIcon sx={{ fontSize: 16, opacity: 0.75 }} />
                        <Typography variant="caption">TV</Typography>
                      </Stack>
                    )}
                    {f.hasSnacks && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <FastfoodIcon sx={{ fontSize: 16, opacity: 0.75 }} />
                        <Typography variant="caption">Snacks</Typography>
                      </Stack>
                    )}
                  </Stack>
                )}
              </Stack>

              {/* Price summary in header */}
              <Stack
                spacing={1}
                alignItems={{ xs: "flex-start", md: "flex-end" }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary" }}
                >
                  From
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {trip.price != null
                    ? `${trip.price.toLocaleString()} TZS`
                    : "— TZS"}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary" }}
                >
                  Per passenger
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* MAIN LAYOUT: seat map + pricing */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2.5}
          alignItems="flex-start"
        >
          {/* LEFT: Seat map */}
          <Card
            elevation={0}
            sx={{
              flex: 1,
              borderRadius: 3,
              border: "1px solid #e5e7eb",
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Select your seat
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", mb: 2 }}
              >
                Tap an available seat to select it. Booked seats are disabled.
              </Typography>

              {/* Legend */}
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                sx={{ mb: 1.5 }}
              >
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: 0.75,
                      bgcolor: "primary.main",
                    }}
                  />
                  <Typography variant="caption">Selected</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: 0.75,
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "background.paper",
                    }}
                  />
                  <Typography variant="caption">Available</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: 0.75,
                      bgcolor: "grey.300",
                    }}
                  />
                  <Typography variant="caption">Booked</Typography>
                </Stack>
              </Stack>

              {/* Seat grid - ALWAYS SHOW */}
              <Box
                sx={{
                  display: "inline-block",
                  borderRadius: 4,
                  border: "1px solid #e5e7eb",
                  p: 2.5,
                  bgcolor: "grey.50",
                  position: "relative",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    position: "absolute",
                    top: 6,
                    left: "50%",
                    transform: "translateX(-50%)",
                    color: "text.secondary",
                    letterSpacing: 1,
                  }}
                >
                  FRONT
                </Typography>

                <Stack spacing={1.4} sx={{ mt: 2 }}>
                  {Array.from({ length: rowsCount }).map((_, rowIdx) => {
                    const rowNumber = rowIdx + 1;

                    return (
                      <Stack
                        key={rowNumber}
                        direction="row"
                        spacing={1}
                        justifyContent="center"
                      >
                        {Array.from({ length: colsCount }).map((_, colIdx) => {
                          const colNumber = colIdx + 1;
                          const label = seatLabel(rowNumber, colNumber);
                          const status = seatStatusMap.get(label)?.status;
                          const isBooked = status === "BOOKED";
                          const isHeld = status === "HELD";
                          const isAvailable = !isBooked && !isHeld;
                          const isSelected = selectedSeat === label;

                          let bg = "background.paper";
                          let border = "1px solid";
                          let borderColor = "divider";
                          let color = "text.primary";

                          if (isBooked) {
                            bg = "grey.300";
                            color = "text.secondary";
                          } else if (isSelected) {
                            bg = "primary.main";
                            borderColor = "primary.main";
                            color = "#fff";
                          }

                          return (
                            <Box
                              key={label}
                              onClick={() => {
                                if (!isAvailable) return;
                                setSelectedSeat((prev) =>
                                  prev === label ? null : label
                                );
                              }}
                              sx={{
                                width: 36,
                                height: 36,
                                borderRadius: 1.2,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 11,
                                cursor: isAvailable ? "pointer" : "default",
                                bgcolor: bg,
                                border,
                                borderColor,
                                color,
                                transition: "all 0.18s ease",
                                "&:hover": isAvailable
                                  ? {
                                      boxShadow:
                                        "0 0 0 2px rgba(37,99,235,0.25)",
                                    }
                                  : undefined,
                              }}
                            >
                              {label}
                            </Box>
                          );
                        })}
                      </Stack>
                    );
                  })}
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {/* RIGHT: Pricing + CTA */}
          <Card
            elevation={0}
            sx={{
              width: { xs: "100%", md: 320 },
              borderRadius: 3,
              border: "1px solid #e5e7eb",
              position: "sticky",
              top: 88,
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Trip summary
              </Typography>

              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">Base fare</Typography>
                  <Typography variant="body2">
                    {price.toLocaleString()} TZS
                  </Typography>
                </Stack>

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">
                    Seat
                    {selectedSeat ? ` (${selectedSeat})` : ""}
                  </Typography>
                  <Typography variant="body2">
                    {selectedSeat ? "Included" : "--"}
                  </Typography>
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Total
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {totalPrice.toLocaleString()} TZS
                  </Typography>
                </Stack>
              </Stack>

              <Button
  fullWidth
  variant="contained"
  sx={{ mt: 2, borderRadius: 2, textTransform: "none" }}
  disabled={!selectedSeat}
  onClick={() => {
    if (!selectedSeat) return;
    navigate(
      `/booking?tripId=${encodeURIComponent(
        trip.id
      )}&seat=${encodeURIComponent(selectedSeat)}`
    );
  }}
>
  {selectedSeat
    ? `Continue with seat ${selectedSeat}`
    : "Select a seat to continue"}
</Button>


              <Button
                fullWidth
                variant="text"
                sx={{ mt: 1, textTransform: "none" }}
                onClick={() => navigate(-1)}
              >
                Back to search results
              </Button>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
}
