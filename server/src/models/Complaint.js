const mongoose = require('mongoose');
const { STATUSES, CATEGORIES } = require('../constants');

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    byName: { type: String, default: '' },
    byRole: { type: String, default: '' },
    proof: { url: String, publicId: String },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    photo: { url: { type: String, required: true }, publicId: { type: String, required: true } },
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
      address: { type: String, trim: true, maxlength: 300, default: '' },
    },
    status: { type: String, enum: STATUSES, default: 'Pending', index: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    history: [historySchema],
    resolvedAt: Date,
    // Officer's photo evidence that the issue was fixed (set when status becomes Resolved)
    resolutionProof: { url: String, publicId: String, byName: String, at: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

complaintSchema.index({ createdAt: -1 });
complaintSchema.virtual('ticket').get(function () {
  return 'CF-' + this._id.toString().slice(-6).toUpperCase();
});

complaintSchema.set('toJSON', {
  virtuals: true,
  transform: (_d, ret) => {
    delete ret.__v;
    delete ret.id;
    if (ret.photo) delete ret.photo.publicId;
    if (ret.resolutionProof) {
      delete ret.resolutionProof.publicId;
      if (!ret.resolutionProof.url) delete ret.resolutionProof;
    }
    (ret.history || []).forEach((h) => {
      if (h.proof) { delete h.proof.publicId; if (!h.proof.url) delete h.proof; }
    });
    return ret;
  },
});

module.exports = mongoose.model('Complaint', complaintSchema);