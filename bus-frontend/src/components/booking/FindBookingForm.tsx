// src/components/booking/FindBookingForm.tsx
import { FormEvent } from "react";
import { Box, Grid, TextField, Button, Typography } from "@mui/material";

type FindBookingFormProps = {
  onSubmit?: (data: { reference: string; emailOrPhone: string }) => void;
};

export function FindBookingForm({ onSubmit }: FindBookingFormProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const reference = String(formData.get("reference") || "");
    const emailOrPhone = String(formData.get("emailOrPhone") || "");

    onSubmit?.({ reference, emailOrPhone });
    // later: navigate or call API
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 600, mb: 1 }}
      >
        Find your booking
      </Typography>
      <Typography
        variant="caption"
        sx={{ color: "text.secondary", mb: 2, display: "block" }}
      >
        Enter your booking reference and email or phone number to retrieve your
        ticket.
      </Typography>

      <Grid container spacing={1.5}>
        <Grid item xs={12} md={6}>
          <TextField
            name="reference"
            label="Booking reference"
            placeholder="e.g. SFR-8K2L9"
            size="small"
            fullWidth
            required
          />
        </Grid>
        <Grid item xs={3} md={3}>
          <TextField
            name="emailOrPhone"
            label="Email or phone"
            placeholder="you@example.com / +255..."
            size="small"
            fullWidth
            required
          />
        </Grid>
      </Grid>

      <Box
        sx={{
          mt: 2,
          display: "flex",
          justifyContent: "flex-left",
        }}
      >
          <Button
            type="submit"
            variant="contained"
            size="medium"
            sx={{
              borderRadius: 2,
              px: 3,
              fontWeight: 700,
              textTransform: "none",
              whiteSpace: "nowrap",
            }}
          >
            Find booking
          </Button>
      </Box>
    </Box>
  );
}
