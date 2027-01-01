import { Navigate } from 'react-router';

// Replaced by a dashboard once there are orders to summarise.
export default function HomePage() {
  return <Navigate to="/categories" replace />;
}
