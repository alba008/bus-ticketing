// src/components/search/SearchForm.tsx
import { FormEvent } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
} from "@mui/material";

type TripType = "one-way" | "round-trip";

type SearchFormProps = {
  origin: string;
  destination: string;
  travelDate: string;
  tripType: TripType;
  onOriginChange: (value: string) => void;
  onDestinationChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onTripTypeChange: (value: TripType) => void;
  onSubmit: (e: FormEvent) => void;
};

export function SearchForm({
  origin,
  destination,
  travelDate,
  tripType,
  onOriginChange,
  onDestinationChange,
  onDateChange,
  onTripTypeChange,
  onSubmit,
}: SearchFormProps) {
  const handleTripTypeChange = (
    _event: React.MouseEvent<HTMLElement>,
    value: TripType | null
  ) => {
    if (value) {
      onTripTypeChange(value);
    }
  };

  return (
    <Box component="form" onSubmit={onSubmit} sx={{ mt: 1.5 }}>
      {/* Trip type toggle */}
      <Box sx={{ mb: 2.5, display: "flex", justifyContent: "flex-start" }}>
        <ToggleButtonGroup
          value={tripType}
          exclusive
          onChange={handleTripTypeChange}
          size="small"
          aria-label="trip type"
          sx={{
            backgroundColor: "background.paper",
            borderRadius: 2, // was 999
            "& .MuiToggleButton-root": {
              textTransform: "none",
              fontSize: 13,
              px: 4.5,
            },
          }}
        >
          <ToggleButton value="one-way" aria-label="one-way">
            One way
          </ToggleButton>
          <ToggleButton value="round-trip" aria-label="round-trip">
            Round trip
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Fields */}
      <Grid container spacing={1.5}>
        <Grid item xs={12} md={4}>
          <TextField
            label="From"
            placeholder="Dar es Salaam"
            size="small"
            fullWidth
            value={origin}
            onChange={(e) => onOriginChange(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField
            label="To"
            placeholder="Arusha"
            size="small"
            fullWidth
            value={destination}
            onChange={(e) => onDestinationChange(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField
            label="Date"
            type="date"
            size="small"
            fullWidth
            value={travelDate}
            onChange={(e) => onDateChange(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
      </Grid>

      <Box
        sx={{
          mt: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", flexGrow: 1 }}
        >
          Choose {tripType === "one-way" ? "a one-way" : "a round-trip"} journey
          between your selected cities.
        </Typography>

        <Button
          type="submit"
          variant="contained"
          size="medium"
          sx={{
            borderRadius: 1, // was 999
            px: 3.5,
            fontWeight: 700,
            textTransform: "none",
          }}
        >
          Search trips
        </Button>
      </Box>
    </Box>
  );
}
