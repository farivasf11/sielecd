import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import "@mantine/notifications/styles.css";
import { Notifications } from "@mantine/notifications";
import { ModalsProvider } from "@mantine/modals";
import Root from "./Root";
import {
  createHashRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from "react-router-dom";
import ErrorPage from "./pantallas/ErrorPage";
import Cotizaciones from "./pantallas/Cotizaciones";
import Productos from "./pantallas/Productos";
import Clientes from "./pantallas/Clientes";
import Historial from "./pantallas/Historial";

const routes = createRoutesFromElements(
  <Route path="/" element={<Root />} errorElement={<ErrorPage />}>
    <Route index element={<Navigate to="/cotizaciones" replace />} />
    {/* Sibling routes (not nested): same screen for list + detail without requiring <Outlet /> in Cotizaciones */}
    <Route path="cotizaciones" element={<Cotizaciones />} />
    <Route path="cotizaciones/:cotizacionId" element={<Cotizaciones />} />
    <Route path="productos" element={<Productos />} />
    <Route path="clientes" element={<Clientes />} />
    <Route path="historial" element={<Historial />} />
  </Route>
);
// HashRouter works with Electron file:// and normal web dev (URLs use #/...).
const router = createHashRouter(routes);

export default function Aplicacion() {
  return (
    <MantineProvider>
      <Notifications />
      <ModalsProvider>
        <RouterProvider router={router} />
      </ModalsProvider>
    </MantineProvider>
  );
}
