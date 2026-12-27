const Contact = require("../models/Contact");

const submitContact = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const subject = String(req.body.subject || "").trim();
    const message = String(req.body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }
    if (message.length > 5000) {
      return res.status(400).json({ message: "Message must be 5000 characters or fewer" });
    }

    await Contact.create({ name, email, subject, message });
    return res.status(201).json({ message: "Message received" });
  } catch (error) {
    console.error("CONTACT ERROR:", error.message);
    return res.status(500).json({ message: "Unable to submit your message" });
  }
};

module.exports = { submitContact };
