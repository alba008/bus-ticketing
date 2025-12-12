// src/components/ui/Card.tsx
import type { ReactNode } from "react";
import {
  Card as MuiCard,
  CardContent,
  type CardProps as MuiCardProps,
} from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

type CardProps = {
  children: ReactNode;
  /** If true, don’t wrap children in CardContent (useful for custom layouts) */
  noPadding?: boolean;
} & MuiCardProps;

export function Card({
  children,
  className,
  sx,
  noPadding = false,
  elevation = 0,
  ...rest
}: CardProps) {
  const mergedSx: SxProps<Theme> =
    typeof sx === "function"
      ? (theme) => ({
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          ...sx(theme),
        })
      : {
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          ...sx,
        };

  return (
    <MuiCard
      elevation={elevation}
      className={className}
      sx={mergedSx}
      {...rest}
    >
      {noPadding ? children : (
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>{children}</CardContent>
      )}
    </MuiCard>
  );
}
