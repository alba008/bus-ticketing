import { Box, Typography } from "@mui/material";
import { TripCard } from "./TripCard";
import type { Trip } from "./TripCard";

export function TripsList({ trips }: { trips: Trip[] }) {
  if (!trips.length) {
    return (
      <Typography
        variant="body1"
        sx={{ color: "text.secondary", mt: 2, textAlign: "center" }}
      >
        No trips found. Try adjusting your search.
      </Typography>
    );
  }

  return (
    <Box sx={{ mt: 2 }}>
      {trips.map((trip) => (
        <TripCard key={trip.id} trip={trip} />
      ))}
    </Box>
  );
}
