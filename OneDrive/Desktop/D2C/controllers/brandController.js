const Brand = require("../models/brandModel");
const Note = require("../models/noteModel");

const statusFlow = {
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["SHORTLISTED"],
  SHORTLISTED: ["ACCEPTED", "REJECTED"]
};

// CREATE BRAND
exports.createBrand = async (req, res) => {
  try {
    const brand = new Brand(req.body);
    await brand.save();
    res.json(brand);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET ALL (FILTER)
exports.getBrands = async (req, res) => {
  const { status, category } = req.query;

  let filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;

  const brands = await Brand.find(filter);
  res.json(brands);
};

// GET SINGLE BRAND + NOTES
exports.getBrand = async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  const notes = await Note.find({ brand_id: req.params.id });

  res.json({ ...brand._doc, notes });
};

// STATUS UPDATE
exports.updateStatus = async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  const newStatus = req.body.status;

  if (!statusFlow[brand.status] || !statusFlow[brand.status].includes(newStatus)) {
    return res.status(400).json({ error: "Invalid status transition" });
  }

  brand.status = newStatus;
  await brand.save();

  res.json(brand);
};

// ADD NOTE
exports.addNote = async (req, res) => {
  if (!req.body.note) {
    return res.status(400).json({ error: "Note cannot be empty" });
  }

  const note = new Note({
    brand_id: req.params.id,
    note: req.body.note
  });

  await note.save();
  res.json(note);
};

// SUMMARY
exports.summary = async (req, res) => {
  const total = await Brand.countDocuments();

  const statuses = ["SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "ACCEPTED", "REJECTED"];

  let result = { total };

  for (let status of statuses) {
    result[status.toLowerCase()] = await Brand.countDocuments({ status });
  }

  res.json(result);
};