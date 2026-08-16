const express = require("express");

const {
    getOpportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity
} = require("../controller/opportunityController");

const router = express.Router();

router.get("/", getOpportunities);
router.post("/", createOpportunity);
router.patch("/:id", updateOpportunity);
router.delete("/:id", deleteOpportunity);

module.exports = router;