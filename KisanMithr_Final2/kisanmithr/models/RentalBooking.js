const mongoose = require('mongoose');
const { Schema } = mongoose;
const bookingSchema = new Schema({
  vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  renter: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  renterName: { type: String, required: true },
  renterPhone: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  farmArea: { type: Number, default: null, min: 0 },
  purpose: { type: String, default: '', maxlength: 300 },
  lat: Number,
  lng: Number,
  notes: { type: String, default: '', maxlength: 1000 },
  status: { type: String, enum: ['pending','accepted','rejected','cancelled','completed'], default: 'pending', index: true },
  decisionAt: Date
}, { timestamps: true });
bookingSchema.index({ vehicle: 1, status: 1, startDate: 1, endDate: 1 });
module.exports = mongoose.models.RentalBooking || mongoose.model('RentalBooking', bookingSchema);
