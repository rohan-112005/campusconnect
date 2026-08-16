const express = require("express");
const pool = require("./db");

const opportunityRoutes = require("./routes/opportunityRoutes");

const app = express();

const PORT = 3000;

app.use(express.json());

app.use("/api/opportunities", opportunityRoutes);


app.get("/", (req, res) => {
    res.send("Welcome to CampusConnect Backend!");
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "CampusConnect backend is running"
    });
});

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            status: "ok",
            databaseTime: result.rows[0].now
        });

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(
        `CampusConnect server running on http://localhost:${PORT}`
    );
});