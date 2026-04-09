import "./bootstrap-env.js";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import categoriasRoutes from "./routes/categorias.routes.js";
import productosRoutes from "./routes/productos.routes.js";
import clientesRoutes from "./routes/clientes.routes.js";
import cotizacionesRoutes from "./routes/cotizaciones.routes.js";
import productoCotizacionesRoutes from "./routes/productos_cotizaciones.routes.js";
import { WEB_DEV_ORIGINS } from "./config.js";
const app = express();

import healthcheck from "./healthcheck.js";

const corsOptions =
  process.env.ELECTRON_RUN === "1"
    ? { origin: true }
    : {
        origin: (origin, cb) => {
          if (!origin || WEB_DEV_ORIGINS.has(origin)) {
            return cb(null, true);
          }
          return cb(null, false);
        },
      };
app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/healthcheck", healthcheck);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/clientes", clientesRoutes);
app.use("/api/cotizaciones", cotizacionesRoutes);
app.use("/api/productoCotizaciones", productoCotizacionesRoutes);

app.use((err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

const PORT = parseInt(process.env.PORT, 10) || 4000;
app.listen(PORT, "127.0.0.1", () => {
  console.log("Server on port", PORT);
});
