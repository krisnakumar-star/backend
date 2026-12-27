const mongoose = require("mongoose");
const Place = require("../models/placeModel");

const allowedCategories = ["Cafe", "Food", "Nature", "Shop", "Art", "Nightlife", "Other"];
const normalizeCategory = (value) => {
  const match = allowedCategories.find((item) => item.toLowerCase() === String(value || "").trim().toLowerCase());
  return match || null;
};

exports.addPlace = async (req, res) => {
  try {
    const { title, description, address, landmark, city, state, country } = req.body;
    const category = normalizeCategory(req.body.category);
    const missing = ["title", "description", "address", "landmark", "city", "state", "country"]
      .filter((key) => !String(req.body[key] || "").trim());

    if (missing.length || !category) {
      return res.status(400).json({
        message: !category ? "A valid category is required" : `Missing required fields: ${missing.join(", ")}`,
      });
    }

    const images = (req.files || []).map((file) => file.path).filter(Boolean);
    const place = await Place.create({
      title: title.trim(),
      description: description.trim(),
      category,
      images,
      address: address.trim(),
      landmark: landmark.trim(),
      city: city.trim().toLowerCase(),
      state: state.trim(),
      country: country.trim(),
      createdBy: req.user._id,
    });

    return res.status(201).json({ message: "Place added successfully", place });
  } catch (error) {
    console.error("ADD PLACE ERROR:", error.message);
    return res.status(500).json({ message: "Unable to add this place" });
  }
};

exports.getPlaces = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));
    const { category, city, sort = "newest" } = req.query;
    const query = {};

    if (category && String(category).toLowerCase() !== "all") {
      const normalized = normalizeCategory(category);
      if (!normalized) return res.status(400).json({ message: "Invalid category filter" });
      query.category = normalized;
    }
    if (city && String(city).trim()) {
      const escapedCity = String(city).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.city = new RegExp(escapedCity, "i");
    }

    const sortOption = sort === "rating" ? { avgRating: -1, createdAt: -1 } : { createdAt: -1 };
    const skip = (page - 1) * limit;
    const [places, total] = await Promise.all([
      Place.find(query).sort(sortOption).skip(skip).limit(limit).lean(),
      Place.countDocuments(query),
    ]);

    return res.json({ places, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    console.error("GET PLACES ERROR:", error.message);
    return res.status(500).json({ message: "Unable to load places" });
  }
};

exports.getPlaceById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid place ID" });
    }
    const place = await Place.findById(id).lean();
    if (!place) return res.status(404).json({ message: "Place not found" });
    return res.json(place);
  } catch (error) {
    console.error("GET PLACE ERROR:", error.message);
    return res.status(500).json({ message: "Unable to load this place" });
  }
};
