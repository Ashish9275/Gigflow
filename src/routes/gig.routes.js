const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const {
  createGig,
  getGigs,
} = require("../controllers/gig.controller");

router.get("/", getGigs);
router.post("/", authMiddleware, createGig);

module.exports = router;
