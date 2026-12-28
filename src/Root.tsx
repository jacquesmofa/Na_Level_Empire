import { AppRoutes } from './router';

/** Everything inside the router; shared by the browser (main.tsx) and the prerenderer (entry-server.tsx). */
export default function Root() {
  return <AppRoutes />;
}
