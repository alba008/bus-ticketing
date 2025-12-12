// src/components/hero/BusHero.tsx
import { useEffect, useState, FormEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Stack,
  Typography,
  Chip,
  IconButton,
} from "@mui/material";
import DirectionsBusFilledIcon from "@mui/icons-material/DirectionsBusFilled";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { Card } from "../ui/Card";
import { SearchForm } from "../search/SearchForm";

type Slide = {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
};

type TripType = "one-way" | "round-trip";

type BusHeroProps = {
  children?: ReactNode;
};

// src/components/hero/BusHero.tsx (only this part changes)
const SLIDES: Slide[] = [
    {
      id: 1,
      title: "City to city, fully digital.",
      subtitle: "Book reliable intercity buses in minutes.",
      badge: "Featured route operators",
      imageUrl: "/images/bus3.png",
    },
    {
      id: 2,
      title: "Skip the terminal queues.",
      subtitle: "QR e-tickets for fast, contactless boarding.",
      badge: "Mobile-ready e-tickets",
      imageUrl: "/images/bus7.png",
    },
    {
      id: 3,
      title: "Built for East African routes.",
      subtitle: "Dar es Salaam → Arusha → Moshi and beyond.",
      badge: "Regional coverage",
      imageUrl: "/images/bus8.png",
    },
    {
        id: 4,
        title: "Built for East African routes.",
        subtitle: "Dar es Salaam → Arusha → Moshi and beyond.",
        badge: "Regional coverage",
        imageUrl: "/images/bus9.png",
      },

  ];
  

const AUTO_ADVANCE_MS = 7000;

export function BusHero({ children }: BusHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [tripType, setTripType] = useState<TripType>("one-way");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams({
      origin,
      destination,
      date: travelDate,
      tripType,
    });

    navigate(`/results?${params.toString()}`);
  };

  useEffect(() => {
    const timer = setInterval(
      () => setActiveIndex((prev) => (prev + 1) % SLIDES.length),
      AUTO_ADVANCE_MS
    );
    return () => clearInterval(timer);
  }, []);

  const active = SLIDES[activeIndex];

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <Card
      noPadding
      sx={{
        height: "100%",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* HERO MEDIA – full-width bus photo */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: { xs: 300, md: 460 },
          overflow: "hidden",
        }}
      >
        {/* Bus image */}
        <Box
          component="img"
          src={active.imageUrl}
          alt={active.title}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />

        {/* Gradient overlay for readable text */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(15,23,42,0.45), rgba(15,23,42,0.1), rgba(15,23,42,0.65))",
          }}
        />

        {/* Top-left icon + badge */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            position: "absolute",
            top: 25,
            left: 14,
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "999px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(15,23,42,0.75)",
              color: "primary.main",
            }}
          >
            <DirectionsBusFilledIcon fontSize="small" />
          </Box>
          <Chip
            label={active.badge}
            size="small"
            sx={{
              fontSize: 11,
              borderRadius: 999,
              color: "common.white",
              borderColor: "rgba(248,250,252,0.6)",
            }}
            variant="outlined"
          />
        </Stack>

        {/* Bottom-left title + subtitle */}
        <Stack
          spacing={0.8}
          sx={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: { xs: 23, md: 80 },
            maxWidth: 420,
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              fontSize: 20,
              lineHeight: 1.25,
              color: "common.white",
            }}
          >
            {active.title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "rgba(241,245,249,0.9)",
              fontSize: 13.5,
            }}
          >
            {active.subtitle}
          </Typography>
        </Stack>

        {/* Dots + prev/next on the right */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            position: "absolute",
            right: 12,
            bottom: 23,
          }}
        >
          <Stack direction="row" spacing={0.7} alignItems="center">
            {SLIDES.map((slide, idx) => {
              const activeDot = idx === activeIndex;
              return (
                <Box
                  key={slide.id}
                  onClick={() => setActiveIndex(idx)}
                  sx={{
                    width: activeDot ? 18 : 7,
                    height: 7,
                    borderRadius: 999,
                    backgroundColor: activeDot
                      ? "primary.main"
                      : "rgba(148,163,184,0.8)",
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                  }}
                />
              );
            })}
          </Stack>

          <Stack direction="row" spacing={0.5}>
            <IconButton
              size="small"
              onClick={goPrev}
              sx={{
                borderRadius: 999,
                border: "1px solid rgba(148,163,184,0.7)",
                backgroundColor: "rgba(15,23,42,0.85)",
                color: "rgba(248,250,252,0.95)",
                "&:hover": {
                  backgroundColor: "rgba(15,23,42,0.95)",
                },
              }}
            >
              <ArrowBackIosNewIcon sx={{ fontSize: 14 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={goNext}
              sx={{
                borderRadius: 999,
                border: "1px solid rgba(148,163,184,0.7)",
                backgroundColor: "rgba(15,23,42,0.85)",
                color: "rgba(248,250,252,0.95)",
                "&:hover": {
                  backgroundColor: "rgba(15,23,42,0.95)",
                },
              }}
            >
              <ArrowForwardIosIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      {/* SEARCH / BOOKING CARD – centered under hero media */}
      <Box
        sx={{
          p: { xs: 2.5, md: 3 },
        }}
      >
        <Box
          sx={{
            maxWidth: 860,
            mx: "auto",
            mt: { xs: -5, md: -10 },
            mb: 1.5,
            position: "relative",
            zIndex: 2,
            borderRadius: 0.5,
            boxShadow: "0 12px 30px rgba(15,23,42,0.18)",
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "rgba(226,232,240,0.9)",
            p: { xs: 1.5, md: 2 },
          }}
        >
          {children ?? (
            <SearchForm
              origin={origin}
              destination={destination}
              travelDate={travelDate}
              tripType={tripType}
              onOriginChange={setOrigin}
              onDestinationChange={setDestination}
              onDateChange={setTravelDate}
              onTripTypeChange={setTripType}
              onSubmit={handleSearch}
            />
          )}
        </Box>
      </Box>
    </Card>
  );
}
