import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../asyncHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const categories = await prisma.categoria.findMany();
    res.json(categories);
  })
);

router.get(
  "/:categoriaId",
  asyncHandler(async (req, res) => {
    const categoria = await prisma.categoria.findFirst({
      where: {
        id: parseInt(req.params.categoriaId, 10),
      },
      include: {
        productos: true,
      },
    });
    if (!categoria) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }
    return res.json(categoria);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = req.body;
    try {
      const newCategoria = await prisma.categoria.create({
        data: body,
      });
      return res.json(newCategoria);
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Ya existe una categoría con ese nombre.",
        });
      }
      throw error;
    }
  })
);

export default router;
