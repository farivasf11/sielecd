import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../asyncHandler.js";

const router = Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = req.body;
    try {
      const productoCotizacion = await prisma.producto_Cotizacion.create({
        data: body,
      });
      return res.json(productoCotizacion);
    } catch (error) {
      if (error.code === "P2003") {
        return res.status(409).json({
          error: "Verifique que el producto y la cotización existan.",
        });
      }
      throw error;
    }
  })
);

export default router;
