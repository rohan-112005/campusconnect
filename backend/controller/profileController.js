const pool = require("../db");

// ==========================================
// GET MY PROFILE
// ==========================================
const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `
            SELECT
                id,
                name,
                email,
                role,
                bio,
                branch,
                year,
                created_at,
                updated_at
            FROM users
            WHERE id = $1
            `,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Error fetching profile:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
};


// ==========================================
// UPDATE MY PROFILE
// ==========================================
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            name,
            bio,
            branch,
            year
        } = req.body;

        if (!name && !bio && !branch && !year) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required"
            });
        }

        const result = await pool.query(
            `
            UPDATE users
            SET
                name = COALESCE($1, name),
                bio = COALESCE($2, bio),
                branch = COALESCE($3, branch),
                year = COALESCE($4, year),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $5
            RETURNING
                id,
                name,
                email,
                role,
                bio,
                branch,
                year,
                created_at,
                updated_at
            `,
            [
                name || null,
                bio || null,
                branch || null,
                year || null,
                userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating profile:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};


module.exports = {
    getProfile,
    updateProfile
};