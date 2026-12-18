const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUSES } = require('../models/Application');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pick = (body) => {
  const out = {};
  ['company', 'role', 'status', 'deadline', 'notes'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k] === '' && k === 'deadline' ? null : body[k];
  });
  return out;
};

exports.list = async (req, res, next) => {
  try {
    const query = { user: req.user._id };
    if (req.query.status) query.status = req.query.status;
    if (req.query.search) query.company = new RegExp(escapeRegex(req.query.search), 'i');
    const items = await Application.find(query).sort({ createdAt: -1 });
    res.json({ count: items.length, items });
  } catch (err) {
    next(err);
  }
};

exports.stats = async (req, res, next) => {
  try {
    const rows = await Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user._id) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    rows.forEach((r) => (stats[r._id] = r.count));
    stats.Total = Object.values(stats).reduce((a, b) => a + b, 0);
    res.json(stats);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const item = await Application.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const item = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ message: 'Application not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Application not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};
