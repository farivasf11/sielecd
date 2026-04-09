import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../asyncHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const products = await prisma.producto.findMany({
      include: {
        categoria: true,
      },
    });
    res.json(products);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const producto = await prisma.producto.findFirst({
      where: {
        id: parseInt(req.params.id, 10),
      },
      include: {
        categoria: true,
      },
    });

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    return res.json(producto);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = await crearActualizaCategoria(req.body);
    try {
      const newProduct = await prisma.producto.create({
        data: body,
      });
      return res.json(newProduct);
    } catch (error) {
      if (error.code === "P2003") {
        return res.status(409).json({
          error:
            "La categoria con el id " + body.categoria_Id + " no existe.",
        });
      }
      throw error;
    }
  })
);

const obtenerCategoriaPorNombre = async (categoria) => {
  return await prisma.categoria.findFirst({
    where: {
      nombre: categoria,
    },
  });
};

const crearNuevaCategoria = async (nombreCategoria) => {
  return await prisma.categoria.create({
    data: {
      nombre: nombreCategoria,
    },
  });
};

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    try {
      const productDeleted = await prisma.producto.delete({
        where: {
          id: parseInt(req.params.id, 10),
        },
      });
      return res.json(productDeleted);
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({
          error: "El producto con el id " + req.params.id + " no existe.",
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
      const body = await crearActualizaCategoria(req.body);
      const productUpdate = await prisma.producto.update({
        where: {
          id: parseInt(req.params.id, 10),
        },
        data: body,
      });
      return res.json(productUpdate);
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({
          error: "El producto con el id " + req.params.id + " no existe.",
        });
      }
      if (error.code === "P2003") {
        return res.status(409).json({
          error: "La categoría referenciada no existe.",
        });
      }
      throw error;
    }
  })
);

const crearActualizaCategoria = async (body) => {
  const cat = body.categoria;
  const categoria = await obtenerCategoriaPorNombre(cat);
  if (categoria != null) {
    body.categoria_Id = categoria.id;
  } else {
    const nuevaCategoria = await crearNuevaCategoria(cat);
    body.categoria_Id = nuevaCategoria.id;
  }
  delete body.categoria;
  return body;
};

export default router;
