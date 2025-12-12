type Route = {
    id: string;
    origin: string;
    destination: string;
  };
  
  type RoutesListProps = {
    routes: Route[];
  };
  
  export function RoutesList({ routes }: RoutesListProps) {
    if (!routes.length) {
      return <p>No routes found yet. Add routes in Django admin.</p>;
    }
  
    return (
      <ul className="route-list">
        {routes.map((route) => (
          <li key={route.id} className="route-item">
            <span className="route-bullet" />
            <span>
              {route.origin} → {route.destination}
            </span>
          </li>
        ))}
      </ul>
    );
  }
  