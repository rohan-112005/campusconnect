const pool = require("../db");


// APPLY TO AN OPPORTUNITY

const applyToOpportunity = async (req, res) => {
    try {
        const { opportunityId } = req.params;
        const applicantId = req.user.id;

        // 1. Check whether opportunity exists
        const opportunityResult = await pool.query(
            `
            SELECT
                id,
                created_by
            FROM opportunities
            WHERE id = $1
            `,
            [opportunityId]
        );

        if (opportunityResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        // 2. Prevent owner from applying to own opportunity
        if (
            String(opportunityResult.rows[0].created_by) ===
            String(applicantId)
        ) {
            return res.status(400).json({
                success: false,
                message: "You cannot apply to your own opportunity"
            });
        }

        // 3. Check duplicate application
        const existingApplication = await pool.query(
            `
            SELECT id
            FROM applications
            WHERE opportunity_id = $1
              AND applicant_id = $2
            `,
            [opportunityId, applicantId]
        );

        if (existingApplication.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "You have already applied to this opportunity"
            });
        }

        // 4. Create application
        const result = await pool.query(
            `
            INSERT INTO applications
                (opportunity_id, applicant_id, status)
            VALUES
                ($1, $2, 'PENDING')
            RETURNING
                id,
                opportunity_id,
                applicant_id,
                status,
                created_at,
                updated_at
            `,
            [opportunityId, applicantId]
        );

        res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            data: result.rows[0]
        });

    } catch (error) {

        // PostgreSQL UNIQUE constraint violation
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "You have already applied to this opportunity"
            });
        }

        console.error("Error applying to opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to submit application"
        });
    }
};



// GET MY APPLICATIONS

const getMyApplications = async (req, res) => {
    try {
        const applicantId = req.user.id;

        const result = await pool.query(
            `
            SELECT
                a.id,
                a.opportunity_id,
                a.applicant_id,
                a.status,
                a.created_at,
                a.updated_at,
                o.title,
                o.description,
                o.type,
                o.deadline
            FROM applications a
            JOIN opportunities o
                ON o.id = a.opportunity_id
            WHERE a.applicant_id = $1
            ORDER BY a.created_at DESC
            `,
            [applicantId]
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error("Error fetching applications:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};



// GET APPLICATIONS FOR MY OPPORTUNITY

const getOpportunityApplications = async (req, res) => {
    try {
        const { opportunityId } = req.params;
        const userId = req.user.id;

        // 1. Check whether opportunity exists
        const opportunityResult = await pool.query(
            `
            SELECT
                id,
                created_by,
                title
            FROM opportunities
            WHERE id = $1
            `,
            [opportunityId]
        );

        if (opportunityResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        // 2. Only opportunity owner can view applications
        if (
            String(opportunityResult.rows[0].created_by) !==
            String(userId)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view these applications"
            });
        }

        // 3. Get applications with applicant information
        const result = await pool.query(
            `
            SELECT
                a.id,
                a.opportunity_id,
                a.applicant_id,
                a.status,
                a.created_at,
                a.updated_at,
                u.name AS applicant_name,
                u.email AS applicant_email,
                u.branch AS applicant_branch,
                u.year AS applicant_year
            FROM applications a
            JOIN users u
                ON u.id = a.applicant_id
            WHERE a.opportunity_id = $1
            ORDER BY a.created_at DESC
            `,
            [opportunityId]
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error(
            "Error fetching opportunity applications:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};



// UPDATE APPLICATION STATUS

const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.id;

        // 1. Validate status
        if (
            !status ||
            !["ACCEPTED", "REJECTED"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be ACCEPTED or REJECTED"
            });
        }

        // 2. Find application and opportunity owner
        const applicationResult = await pool.query(
            `
            SELECT
                a.id,
                a.opportunity_id,
                a.applicant_id,
                a.status,
                o.created_by
            FROM applications a
            JOIN opportunities o
                ON o.id = a.opportunity_id
            WHERE a.id = $1
            `,
            [id]
        );

        // 3. Application doesn't exist
        if (applicationResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        const application = applicationResult.rows[0];

        // 4. Only opportunity owner can update status
        if (
            String(application.created_by) !==
            String(userId)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this application"
            });
        }

        // 5. Update status
        const result = await pool.query(
            `
            UPDATE applications
            SET
                status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING
                id,
                opportunity_id,
                applicant_id,
                status,
                created_at,
                updated_at
            `,
            [status, id]
        );

        res.status(200).json({
            success: true,
            message: `Application ${status.toLowerCase()} successfully`,
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating application:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update application"
        });
    }
};



// EXPORT

module.exports = {
    applyToOpportunity,
    getMyApplications,
    getOpportunityApplications,
    updateApplicationStatus
};