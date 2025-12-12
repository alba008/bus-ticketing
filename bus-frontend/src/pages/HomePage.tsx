// src/pages/HomePage.tsx
import { Box, Grid } from "@mui/material";
import { HeroSection } from "../components/home/HeroSection";
import { PopularRoutesSection } from "../components/home/PopularRoutesSection";
import { ValuePropsSection } from "../components/home/ValuePropsSection";

export function HomePage() {
  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 64px)",
        bgcolor: "background.default",
      }}
    >
      {/* Full-width hero (no maxWidth container) */}
      <Box
        sx={{
          width: "100%",
        }}
      >
        <HeroSection />
      </Box>

      {/* Constrained content below */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 1100,
          mx: "auto",
          py: { xs: 4, md: 6 },
          px: { xs: 2, md: 3 },
        }}
      >
      

        {/* Bottom: value props band */}
        <ValuePropsSection />
      </Box>
    </Box>
  );
}
