const pool = require("../db");

const getOpportunities = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                created_by,
                title,
                description,
                type,
                deadline,
                created_at
            FROM opportunities
            ORDER BY created_at DESC
        `);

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

// module.exports = {
//     getOpportunities
// };

// Code for the create opportunity

const createOpportunity = async (req, res) => {
    try {

        const {
            created_by,
            title,
            description,
            type,
            deadline
        } = req.body;

        if (!created_by || !title || !description || !type) {
            return res.status(400).json({
                success: false,
                message: "created_by, title, description and type are required"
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
                created_at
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

// module.exports = {
//     getOpportunities,
//     createOpportunity
// };

// PATCH - modify an existing opportunity 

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

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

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

// DELETE - remove an opportunity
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

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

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
module.exports = {
    getOpportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity
};
