// src/pages/SearchResultsPage.tsx
import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "urql";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Alert,
  Chip,
  Skeleton,
} from "@mui/material";
import { TripsList } from "../components/trips/TripsList";
import type { Trip } from "../components/trips/TripCard";

function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

const TRIPS_QUERY = `
  query Trips($origin: String, $destination: String, $date: String) {
    trips(origin: $origin, destination: $destination, date: $date) {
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
        seatLayout {
          rows
          cols
          aisleCols
          seats {
            seatNumber
            row
            col
          }
        }
      }
    }
  }
`;

type TripsQueryResult = {
  trips: {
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
    bus: {
      id: string;
      name: string;
      plateNumber: string;
      totalSeats: number;
      seatLayoutRows: number;
      seatLayoutCols: number;
      features: {
        hasAc: boolean;
        hasWifi: boolean;
        hasChargingPorts: boolean;
        hasTv: boolean;
        hasSnacks: boolean;
      };
      seatLayout: {
        rows: number;
        cols: number;
        aisleCols: number[];
        seats: {
          seatNumber: string;
          row: number;
          col: number;
        }[];
      } | null;
    } | null;
  }[];
};

export function SearchResultsPage() {
  const params = useQueryParams();
  const origin = params.get("origin") || "";
  const destination = params.get("destination") || "";
  const date = params.get("date") || "";

  const [{ data, fetching, error }] = useQuery<TripsQueryResult>({
    query: TRIPS_QUERY,
    variables: {
      origin: origin || null,
      destination: destination || null,
      date: date || null,
    },
  });

  const mappedTrips: Trip[] =
    data?.trips?.map((t) => ({
      id: t.id,
      origin: t.origin,
      destination: t.destination,
      departureTime: t.departureTime,
      arrivalTime: t.arrivalTime,
      operatorName: t.operatorName,
      price: t.price,
      seatsLeft: t.seatsLeft,
      durationMinutes: t.durationMinutes,
      distanceKm: t.distanceKm,
      status: t.status,
      bus: t.bus
        ? {
            id: t.bus.id,
            name: t.bus.name,
            plateNumber: t.bus.plateNumber,
            totalSeats: t.bus.totalSeats,
            seatLayoutRows: t.bus.seatLayoutRows,
            seatLayoutCols: t.bus.seatLayoutCols,
            features: t.bus.features,
            seatLayout: t.bus.seatLayout
              ? {
                  rows: t.bus.seatLayout.rows,
                  cols: t.bus.seatLayout.cols,
                  aisleCols: t.bus.seatLayout.aisleCols,
                  seats: t.bus.seatLayout.seats.map((s) => ({
                    seatNumber: s.seatNumber,
                    row: s.row,
                    col: s.col,
                  })),
                }
              : null,
          }
        : null,
    })) ?? [];

  const travelDateLabel = date || "any date";

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 64px)",
        backgroundColor: "background.default",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1100,
          mx: "auto",
          py: { xs: 4, md: 6 },
          px: { xs: 2, md: 3 },
        }}
      >
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #e5e7eb",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack spacing={0.75}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Available trips
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", maxWidth: 600 }}
              >
                Showing trips from{" "}
                <strong>{origin || "your origin"}</strong> to{" "}
                <strong>{destination || "your destination"}</strong> on{" "}
                <strong>{travelDateLabel}</strong>.
              </Typography>

              <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                {origin && (
                  <Chip
                    label={`From: ${origin}`}
                    size="small"
                    sx={{ fontSize: 11 }}
                    variant="outlined"
                  />
                )}
                {destination && (
                  <Chip
                    label={`To: ${destination}`}
                    size="small"
                    sx={{ fontSize: 11 }}
                    variant="outlined"
                  />
                )}
                {date && (
                  <Chip
                    label={`Date: ${date}`}
                    size="small"
                    sx={{ fontSize: 11 }}
                    color="primary"
                    variant="outlined"
                  />
                )}
              </Stack>
            </Stack>

            <Box sx={{ mt: 2 }}>
              {fetching && (
                <Stack spacing={1.5}>
                  <Skeleton variant="rounded" height={80} />
                  <Skeleton variant="rounded" height={80} />
                  <Skeleton variant="rounded" height={80} />
                </Stack>
              )}

              {error && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  Error loading trips: {error.message}
                </Alert>
              )}

              {!fetching && !error && (
                <Box sx={{ mt: 1.5 }}>
                  <TripsList trips={mappedTrips} />
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
