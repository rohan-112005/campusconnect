require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./routes/authRoutes");
const opportunityRoutes = require("./routes/opportunityRoutes");
const logger = require("./middleware/logger");
const app = express();
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://localhost:5173"
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json());
app.use(logger);
app.use("/api/auth", authRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/applications", applicationRoutes);

const PORT = process.env.PORT || 3000;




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