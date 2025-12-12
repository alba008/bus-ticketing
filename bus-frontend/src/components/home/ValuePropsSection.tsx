// src/components/home/ValuePropsSection.tsx
import { Box, Grid, Paper, Typography } from "@mui/material";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import WifiIcon from "@mui/icons-material/Wifi";
import EventSeatIcon from "@mui/icons-material/EventSeat";
import SyncAltIcon from "@mui/icons-material/SyncAlt";

export function ValuePropsSection() {
  return (
    <Box
      sx={{
        mt: 3,
        width: "100%",
      }}
    >
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, mb: 2, textAlign: "center" }}
      >
        Travel Better With Safiri Bus
      </Typography>

      {/* Inner band that controls overall width of the cards */}
      <Box
        sx={{
          maxWidth: { xs: 700, sm: 700, md: 1700 }, // tighter on small, wider on large
          mx: "auto",
        }}
      >
        <Grid container spacing={2} alignItems="stretch">
          {/* 1 */}
          <Grid item xs={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                maxWidth: 300,      // control card width
                mx: "auto",         // center inside its grid cell
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                px: 2,
                py: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "999px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 0.5,
                  bgcolor: "primary.light",
                  color: "primary.main",
                }}
              >
                <DirectionsBusIcon fontSize="small" />
              </Box>

              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                More travel options
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: 13.5 }}
              >
                Choose from more schedules across Tanzania and the region,
                powered by real-time route data and a modern booking engine.
              </Typography>
            </Paper>
          </Grid>

          {/* 2 */}
          <Grid item xs={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                maxWidth: 300,
                mx: "auto",
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                px: 2,
                py: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "999px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 0.5,
                  bgcolor: "primary.light",
                  color: "primary.main",
                }}
              >
                <WifiIcon fontSize="small" />
              </Box>

              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                Enjoy free onboard Wi-Fi
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: 13.5 }}
              >
                Stay connected and powered up with free Wi-Fi and charging
                ports on select buses during your trip.
              </Typography>
            </Paper>
          </Grid>

          {/* 3 */}
          <Grid item xs={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                maxWidth: 300,
                mx: "auto",
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                px: 2,
                py: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "999px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 0.5,
                  bgcolor: "primary.light",
                  color: "primary.main",
                }}
              >
                <EventSeatIcon fontSize="small" />
              </Box>

              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                Reserve a seat
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: 13.5 }}
              >
                Secure your favorite seat when you book. Our system is built to
                support live seat maps and seat selection.
              </Typography>
            </Paper>
          </Grid>

          {/* 4 */}
          <Grid item xs={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                maxWidth: 300,
                mx: "auto",
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                px: 2,
                py: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "999px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 0.5,
                  bgcolor: "primary.light",
                  color: "primary.main",
                }}
              >
                <SyncAltIcon fontSize="small" />
              </Box>

              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                Need to make a change?
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: 13.5 }}
              >
                Easily change your ticket or add bags through Manage My Booking.
                Built on top of a secure, modern backend.
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
