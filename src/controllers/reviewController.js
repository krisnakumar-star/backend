const mongoose = require("mongoose");
const Review = require("../models/Review");
const Place = require("../models/placeModel");

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const placeId = req.params.placeId;
    const numericRating = Number(rating);

    if (!mongoose.Types.ObjectId.isValid(placeId)) {
      return res.status(400).json({ message: "Invalid place ID" });
    }
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be a whole number from 1 to 5" });
    }
    if (!String(comment || "").trim()) {
      return res.status(400).json({ message: "Review comment is required" });
    }
    const placeExists = await Place.exists({ _id: placeId });
    if (!placeExists) return res.status(404).json({ message: "Place not found" });

    const review = await Review.create({
      user: req.user._id,
      place: placeId,
      rating: numericRating,
      comment: String(comment).trim(),
    });

    const aggregate = await Review.aggregate([
      { $match: { place: new mongoose.Types.ObjectId(placeId) } },
      { $group: { _id: "$place", average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    if (aggregate[0]) {
      await Place.findByIdAndUpdate(placeId, {
        avgRating: Number(aggregate[0].average.toFixed(1)),
        numReviews: aggregate[0].count,
      });
    }

    const populated = await review.populate("user", "name");
    return res.status(201).json(populated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You already reviewed this place" });
    }
    console.error("ADD REVIEW ERROR:", error.message);
    return res.status(500).json({ message: "Unable to submit review" });
  }
};

const getReviewsByPlace = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.placeId)) {
      return res.status(400).json({ message: "Invalid place ID" });
    }
    const reviews = await Review.find({ place: req.params.placeId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();
    return res.json(reviews);
  } catch (error) {
    console.error("GET REVIEWS ERROR:", error.message);
    return res.status(500).json({ message: "Unable to load reviews" });
  }
};

module.exports = { addReview, getReviewsByPlace };
