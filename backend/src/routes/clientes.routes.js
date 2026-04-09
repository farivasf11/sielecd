import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../asyncHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const clients = await prisma.cliente.findMany();
    res.json(clients);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const cliente = await prisma.cliente.findFirst({
      where: {
        id: parseInt(req.params.id, 10),
      },
    });

    if (!cliente) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }
    return res.json(cliente);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = req.body;
    try {
      const newClient = await prisma.cliente.create({
        data: body,
      });
      return res.json(newClient);
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Ya existe un cliente con este correo: " + body.correo,
        });
      }
      throw error;
    }
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    try {
      const clientDeleted = await prisma.cliente.delete({
        where: {
          id: parseInt(req.params.id, 10),
        },
      });
      return res.json(clientDeleted);
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({
          error: "El cliente con el id " + req.params.id + " no existe.",
        });
      }
      if (error.code === "P2003") {
        return res.status(409).json({
          error:
            "No se pudo eliminar el cliente: tiene cotizaciones u otros datos vinculados.",
        });
      }
      throw error;
    }
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    try {
      const clientUpdate = await prisma.cliente.update({
        where: {
          id: parseInt(req.params.id, 10),
        },
        data: req.body,
      });
      return res.json(clientUpdate);
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({
          error: "El cliente con el id " + req.params.id + " no existe.",
        });
      }
      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Ya existe otro cliente con ese correo.",
        });
      }
      throw error;
    }
  })
);

export default router;
