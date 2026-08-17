const pool = require("../db");

const authorizeOpportunityOwner = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT created_by
            FROM opportunities
            WHERE id = $1
            `,
            [id]
        );

        // Opportunity doesn't exist
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        // User doesn't own the opportunity
        if (String(result.rows[0].created_by) !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to perform this action"
            });
        }

        // User is authorized
        next();

    } catch (error) {
        console.error("Authorization error:", error);

        res.status(500).json({
            success: false,
            message: "Authorization check failed"
        });
    }
};

const authorizeRole = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user || !req.user.role) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource"
            });
        }

        next();
    };
};
module.exports = {
    authorizeOpportunityOwner,
    authorizeRole
};