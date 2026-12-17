const mongoose = require('mongoose');
const { Schema } = mongoose;

const User = mongoose.model('User', new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: {type: String,
    enum: ['farmer', 'public', 'labour', 'admin'],
    default: 'farmer',
    required: true
},
language: { type: String, default: 'en' },
  savedFarmer: { type: Schema.Types.Mixed, default: null }   // farmer's "save for future use" details
}, { timestamps: true }));

const LabourRequest = mongoose.model('LabourRequest', new Schema({
  farmer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  farmerName: String, phone1: String, phone2: String,
  address: String, village: String, lat: Number, lng: Number,
  farmArea: String,
  laboursNeeded: Number,
  workType: String,
  startDateTime: Date,
  duration: String,
  wageAmount: Number,
  wageType: { type: String, enum: ['daily', 'monthly'] },
  notes: String,
  status: { type: String, enum: ['open', 'filled', 'completed', 'cancelled'], default: 'open' },
  acceptedGroup: { type: Schema.Types.ObjectId, ref: 'LabourGroup', default: null }
}, { timestamps: true }));

const LabourGroup = mongoose.model('LabourGroup', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  leaderName: String, members: Number, phone1: String, phone2: String,
  village: String, lat: Number, lng: Number,
  experience: String, skills: String,
  isBusy: { type: Boolean, default: false },   // true while accepted by a farmer
  saved: { type: Boolean, default: false }     // true = prefill next time
}, { timestamps: true }));

const applicationSchema = new Schema({
  request: { type: Schema.Types.ObjectId, ref: 'LabourRequest', required: true },
  group: { type: Schema.Types.ObjectId, ref: 'LabourGroup', required: true },
  status: { type: String, enum: ['requested', 'accepted', 'rejected', 'withdrawn', 'cancelled'], default: 'requested' }
}, { timestamps: true });
applicationSchema.index({ request: 1, group: 1 }, { unique: true });   // no duplicate applications
const Application = mongoose.model('Application', applicationSchema);

module.exports = { User, LabourRequest, LabourGroup, Application };
