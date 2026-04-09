import { Router } from "express";
import { prisma } from "../db.js";
import { buildTable } from "../libs/pdfKit.js";
import { asyncHandler } from "../asyncHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const cotizaciones = await prisma.cotizacion.findMany({
      include: {
        cliente: true,
      },
    });
    res.json(cotizaciones);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    try {
      const nuevaCotizacion = await prisma.cotizacion.create({
        data: req.body,
      });
      return res.json(nuevaCotizacion);
    } catch (error) {
      if (error.code === "P2003") {
        return res.status(409).json({
          error:
            "El cliente con el id " + req.body.clienteId + " no existe.",
        });
      }
      throw error;
    }
  })
);

router.get(
  "/obtenerUltimoFolio",
  asyncHandler(async (_req, res) => {
    const cotizacion = await prisma.cotizacion.findFirst({
      orderBy: {
        id: "desc",
      },
      take: 1,
    });
    if (cotizacion == null) {
      return res.json({ ultimoFolio: 0 });
    }
    return res.json({ ultimoFolio: cotizacion.id });
  })
);

router.get(
  "/descargar/:cotizacionId",
  asyncHandler(async (req, res) => {
    let datosCotizacion = await obtenerDatosCotizacion(
      parseInt(req.params.cotizacionId, 10)
    );
    if (!datosCotizacion || !datosCotizacion.cliente) {
      return res.status(404).json({ error: "Cotización no encontrada" });
    }
    if (datosCotizacion.total == null) {
      datosCotizacion = await actualizarTotalDeCotizacion(datosCotizacion);
    }
    const baseName =
      `${datosCotizacion.cliente.nombre}_cotizacion_folio_${datosCotizacion.id}.pdf`.replace(
        /[^\w.\-]+/g,
        "_"
      );
    res.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${baseName}"`,
    });
    try {
      await buildTable(
        datosCotizacion,
        (data) => res.write(data),
        () => res.end()
      );
    } catch (err) {
      if (!res.headersSent) {
        return res.status(500).json({ error: "No se pudo generar el PDF" });
      }
      res.destroy(err);
    }
  })
);

router.get(
  "/actualizarTotal/:cotizacionId",
  asyncHandler(async (req, res) => {
    const cotizacion = await obtenerDatosCotizacion(
      parseInt(req.params.cotizacionId, 10)
    );
    if (!cotizacion) {
      return res.status(404).json({ error: "Cotización no encontrada" });
    }
    const cotizacionActualizada =
      await actualizarTotalDeCotizacion(cotizacion);
    return res.json(cotizacionActualizada);
  })
);

router.get(
  "/:cotizacionId",
  asyncHandler(async (req, res) => {
    const cotizacion = await obtenerDatosCotizacion(
      parseInt(req.params.cotizacionId, 10)
    );
    if (!cotizacion) {
      return res.status(404).json({ error: "Cotización no encontrada" });
    }
    return res.json(cotizacion);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    try {
      const cotizacionEliminada = await prisma.cotizacion.delete({
        where: {
          id: parseInt(req.params.id, 10),
        },
      });
      return res.json(cotizacionEliminada);
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({
          error: "La cotización con el id " + req.params.id + " no existe.",
        });
      }
      if (error.code === "P2003") {
        return res.status(409).json({
          error:
            "No se puede eliminar la cotización por restricciones de integridad.",
        });
      }
      throw error;
    }
  })
);

const obtenerDatosCotizacion = async (cotizacionId) => {
  return await prisma.cotizacion.findFirst({
    where: {
      id: cotizacionId,
    },
    include: {
      cliente: true,
      productos: true,
    },
  });
};

const actualizarTotalDeCotizacion = async (cotizacion) => {
  const productos = cotizacion.productos ?? [];
  const total = productos.reduce(
    (acc, producto) => acc + producto.importe,
    0
  );
  return await prisma.cotizacion.update({
    where: {
      id: cotizacion.id,
    },
    data: {
      total: total,
    },
    include: {
      cliente: true,
      productos: true,
    },
  });
};

export default router;
