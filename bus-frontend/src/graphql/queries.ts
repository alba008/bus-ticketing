// src/graphql/queries.ts
export const TRIPS_QUERY = `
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
      }
    }
  }
`;
