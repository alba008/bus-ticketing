// src/components/layout/NavBar.tsx
import { Link as RouterLink } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Stack,
} from "@mui/material";

export function NavBar() {
  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        borderBottom: "1px solid #e5e7eb",
        backgroundColor: "background.paper",
      }}
    >
      <Toolbar
        sx={{
          width: "100%",
          maxWidth: 1100,
          mx: "auto",
          px: { xs: 2, md: 3 },
          minHeight: 64,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        {/* Brand */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3 }}>
          <Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{
              fontFamily: `'Segoe Script', 'Bradley Hand', 'Brush Script MT', cursive`,
              fontWeight: 500,
              letterSpacing: 0.6,
              fontSize: 22,
              color: "text.primary",
              textDecoration: "none",
            }}
          >
            Safiri Bus
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", fontSize: 11 }}
          >
            Online ticketing portal
          </Typography>
        </Box>

        {/* Nav links */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ ml: 2 }}
        >
          <Button
            component={RouterLink}
            to="/"
            color="inherit"
            size="small"
            sx={{ textTransform: "none", fontSize: 13 }}
          >
            Home
          </Button>
          <Button
            component={RouterLink}
            to="/results"
            color="inherit"
            size="small"
            sx={{ textTransform: "none", fontSize: 13 }}
          >
            Search
          </Button>
          <Button
            component={RouterLink}
            to="/trip/1"
            color="inherit"
            size="small"
            sx={{ textTransform: "none", fontSize: 13 }}
          >
            Trips
          </Button>
          <Button
            component={RouterLink}
            to="/booking/find"
            variant="outlined"
            size="small"
            sx={{
              textTransform: "none",
              fontSize: 13,
              borderRadius: 999,
              borderColor: "#e5e7eb",
              color: "primary.main",
              "&:hover": {
                borderColor: "primary.main",
                backgroundColor: "rgba(37,99,235,0.06)",
              },
            }}
          >
            Find my booking
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
