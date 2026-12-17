import express from "express";
import cors from "cors";

export function createApp(Fabric, { clientUrl } = {}) {
    const app = express();

    // Middleware must run before routes
    app.use(express.json());
    app.use(cors({ origin: clientUrl }));

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // Get fabrics with filters, newest first
    app.get("/api/fabrics", async (req, res, next) => {
        try {
            const filter = {};

            if (req.query.status) {
                filter.status = req.query.status;
            }

            if (req.query.inStock !== undefined) {
                filter.inStock = req.query.inStock === "true";
            }

            const fabrics = await Fabric.find(filter).sort({ createdAt: -1 });
            res.json(fabrics);
        } catch (error) {
            next(error);
        }
    });

    // Get one fabric
    app.get("/api/fabrics/:id", async (req, res, next) => {
        try {
            const fabric = await Fabric.findById(req.params.id);

            if (!fabric) {
                return res.status(404).json({ error: "Fabric not found" });
            }

            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // Create a fabric
    app.post("/api/fabrics", async (req, res, next) => {
        try {
            const { name, price, status, inStock } = req.body;

            const fabric = await Fabric.create({
                name,
                price,
                status,
                inStock,
            });

            res.status(201).json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // Update stock
    app.patch("/api/fabrics/:id/stock", async (req, res, next) => {
        try {
            const fabric = await Fabric.findByIdAndUpdate(
                req.params.id,
                { inStock: req.body.inStock },
                { new: true, runValidators: true }
            );

            if (!fabric) {
                return res.status(404).json({ error: "Fabric not found" });
            }

            res.json(fabric);
        } catch (error) {
            next(error);
        }
    });

    // Delete a fabric
    app.delete("/api/fabrics/:id", async (req, res, next) => {
        try {
            const fabric = await Fabric.findByIdAndDelete(req.params.id);

            if (!fabric) {
                return res.status(404).json({ error: "Fabric not found" });
            }

            res.status(204).end();
        } catch (error) {
            next(error);
        }
    });

    // Unknown routes
    app.use((req, res) => {
        res.status(404).json({ error: "Route not found" });
    });

    // Central error handler
    app.use((error, req, res, next) => {
        if (error.name === "CastError") {
            return res.status(400).json({ error: "Invalid id" });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
            return res.status(400).json({ error: "Invalid JSON" });
        }

        res.status(500).json({ error: "Server error" });
    });

    return app;
}