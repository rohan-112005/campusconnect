const pool = require("../db");


// GET ALL OPPORTUNITIES

const getOpportunities = async (req, res) => {
    try {
        const result = await pool.query(
            `
            SELECT
                id,
                created_by,
                title,
                description,
                type,
                deadline,
                created_at,
                updated_at
            FROM opportunities
            ORDER BY created_at DESC
            `
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error("Error fetching opportunities:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch opportunities"
        });
    }
};



// CREATE OPPORTUNITY

const createOpportunity = async (req, res) => {
    try {
        const {
            title,
            description,
            type,
            deadline
        } = req.body;

        // User identity comes from verified JWT
        const created_by = req.user.id;

        // Validate required fields
        if (!title || !description || !type) {
            return res.status(400).json({
                success: false,
                message: "Title, description and type are required"
            });
        }

        const result = await pool.query(
            `
            INSERT INTO opportunities
                (created_by, title, description, type, deadline)
            VALUES
                ($1, $2, $3, $4, $5)
            RETURNING
                id,
                created_by,
                title,
                description,
                type,
                deadline,
                created_at,
                updated_at
            `,
            [
                created_by,
                title,
                description,
                type,
                deadline || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Opportunity created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Error creating opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create opportunity"
        });
    }
};



// UPDATE OPPORTUNITY

const updateOpportunity = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            type,
            deadline
        } = req.body;

        if (!title && !description && !type && !deadline) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required for update"
            });
        }

        const result = await pool.query(
            `
            UPDATE opportunities
            SET
                title = COALESCE($1, title),
                description = COALESCE($2, description),
                type = COALESCE($3, type),
                deadline = COALESCE($4, deadline),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $5
            RETURNING
                id,
                created_by,
                title,
                description,
                type,
                deadline,
                created_at,
                updated_at
            `,
            [
                title || null,
                description || null,
                type || null,
                deadline || null,
                id
            ]
        );

        res.status(200).json({
            success: true,
            message: "Opportunity updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update opportunity"
        });
    }
};



// DELETE OPPORTUNITY

const deleteOpportunity = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            DELETE FROM opportunities
            WHERE id = $1
            RETURNING id, title
            `,
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Opportunity deleted successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Error deleting opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete opportunity"
        });
    }
};



// EXPORT CONTROLLERS

module.exports = {
    getOpportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity
};