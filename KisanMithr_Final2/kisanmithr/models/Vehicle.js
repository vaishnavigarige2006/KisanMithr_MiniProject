const mongoose = require('mongoose');
const { Schema } = mongoose;

const vehicleSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  ownerName: { type: String, required: true },
  ownerPhone: { type: String, required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, enum: ['Tractor','Combine Harvester','Rotavator','Cultivator','Seed Drill','Thresher','Power Tiller','Sprayer','Water Pump','Trailer','Plough','Transplanter','Baler','Other'] },
  brandModel: { type: String, default: '', maxlength: 100 },
  description: { type: String, default: '', maxlength: 1500 },
  images: { type: [String], default: [] },
  rate: { type: Number, required: true, min: 1 },
  rateUnit: { type: String, enum: ['hour','day','acre'], required: true },
  operatorAvailable: { type: Boolean, default: false },
  fuelIncluded: { type: Boolean, default: false },
  minimumDuration: { type: Number, default: 1, min: 1 },
  address: { type: String, required: true, maxlength: 250 },
  village: { type: String, default: '', maxlength: 100 },
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 },
  active: { type: Boolean, default: true },
  // Atomic booking locks. This makes overlapping accepts impossible even on standalone MongoDB.
  reservedRanges: [{ booking: { type: Schema.Types.ObjectId, ref: 'RentalBooking' }, startDate: Date, endDate: Date }]
}, { timestamps: true });
vehicleSchema.index({ category: 1, active: 1 });

module.exports = mongoose.models.Vehicle || mongoose.model('Vehicle', vehicleSchema);
