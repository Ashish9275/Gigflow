const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const {
  createBid,
  getBidsByGig,
  hireBid,
} = require("../controllers/bid.controller");

router.post("/", authMiddleware, createBid);
router.get("/:gigId", authMiddleware, getBidsByGig);
router.patch("/:bidId/hire", authMiddleware, hireBid);

module.exports = router;
