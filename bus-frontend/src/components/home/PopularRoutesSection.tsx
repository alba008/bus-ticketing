// src/components/home/PopularRoutesSection.tsx
import { useQuery } from "urql";
import {
  Box,
  Stack,
  Typography,
  Chip,
  Skeleton,
  Alert,
} from "@mui/material";
import { Card } from "../ui/Card";
import { RoutesList } from "../routes/RoutesList";

const ROUTES_QUERY = `
  query {
    routes {
      id
      origin
      destination
    }
  }
`;

export function PopularRoutesSection() {
  const [{ data, fetching, error }] = useQuery({ query: ROUTES_QUERY });

  return (
    <Card>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 1 }}
      >
        <Box>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 600, mb: 0.3 }}
          >
            Popular routes
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary" }}
          >
            Pulled directly from your live route data.
          </Typography>
        </Box>
        <Chip
          label="Live data"
          size="small"
          color="primary"
          variant="outlined"
          sx={{ fontSize: 11 }}
        />
      </Stack>

      <Box sx={{ mt: 1.5 }}>
        {fetching && (
          <Stack spacing={1}>
            <Skeleton variant="rounded" height={32} />
            <Skeleton variant="rounded" height={32} />
            <Skeleton variant="rounded" height={32} />
          </Stack>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 1 }}>
            Error loading routes: {error.message}
          </Alert>
        )}

        {!fetching && !error && (
          <Box sx={{ mt: 1 }}>
            <RoutesList routes={data?.routes ?? []} />
          </Box>
        )}
      </Box>

      <Typography
        variant="caption"
        sx={{
          display: "block",
          mt: 2,
          color: "text.secondary",
          fontStyle: "italic",
        }}
      >
        Coming soon: rich visuals of buses and Tanzania&apos;s landscapes —
        Kilimanjaro, Serengeti, and more.
      </Typography>
    </Card>
  );
}
