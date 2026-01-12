const Gig = require("../models/Gig");

// Create Gig
exports.createGig = async (req, res) => {
  try {
    const { title, description, budget } = req.body;

    const gig = await Gig.create({
      title,
      description,
      budget,
      ownerId: req.user.id,
    });

    res.status(201).json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Open Gigs + Search
exports.getGigs = async (req, res) => {
  try {
    const { search } = req.query;

    const query = {
      status: "open",
      ...(search && { title: { $regex: search, $options: "i" } }),
    };

    const gigs = await Gig.find(query).sort({ createdAt: -1 });

    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
