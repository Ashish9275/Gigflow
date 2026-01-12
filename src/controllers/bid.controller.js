const Bid = require("../models/Bid");
const Gig = require("../models/Gig");
const mongoose = require("mongoose");

// =======================
// Submit Bid
// =======================
exports.createBid = async (req, res) => {
  try {
    const { gigId, message, price } = req.body;

    const gig = await Gig.findById(gigId);
    if (!gig || gig.status !== "open") {
      return res.status(400).json({ message: "Gig not open for bidding" });
    }

    const bid = await Bid.create({
      gigId,
      freelancerId: req.user.id,
      message,
      price,
    });

    res.status(201).json(bid);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =======================
// Get Bids for Gig (Owner Only)
// =======================
exports.getBidsByGig = async (req, res) => {
  try {
    const { gigId } = req.params;

    const gig = await Gig.findById(gigId);
    if (!gig || gig.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const bids = await Bid.find({ gigId }).populate(
      "freelancerId",
      "name email"
    );

    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =======================
// Hire Freelancer (Transactional + Socket Notification)
// =======================
exports.hireBid = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { bidId } = req.params;

    const bid = await Bid.findById(bidId).session(session);
    if (!bid) {
      throw new Error("Bid not found");
    }

    const gig = await Gig.findById(bid.gigId).session(session);

    // Only owner can hire
    if (gig.ownerId.toString() !== req.user.id) {
      throw new Error("Unauthorized");
    }

    // Prevent double hiring
    if (gig.status === "assigned") {
      throw new Error("Gig already assigned");
    }

    // Hire selected bid
    await Bid.updateOne(
      { _id: bidId },
      { status: "hired" },
      { session }
    );

    // Reject all other bids
    await Bid.updateMany(
      { gigId: bid.gigId, _id: { $ne: bidId } },
      { status: "rejected" },
      { session }
    );

    // Update gig status
    await Gig.updateOne(
      { _id: bid.gigId },
      { status: "assigned" },
      { session }
    );

    // ✅ Commit DB transaction
    await session.commitTransaction();
    session.endSession();

    // 🔔 SOCKET.IO NOTIFICATION
    const io = req.app.get("io");
    io.to(bid.freelancerId.toString()).emit("hired", {
      message: `You have been hired for ${gig.title}`,
    });

    // ✅ Final response
    res.json({ message: "Freelancer hired successfully" });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: error.message });
  }
};
