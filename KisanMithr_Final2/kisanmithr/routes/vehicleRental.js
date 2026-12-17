const router = require('express').Router();
const mongoose = require('mongoose');
const { auth, requireRole } = require('../middleware/auth');
const Vehicle = require('../models/Vehicle');
const RentalBooking = require('../models/RentalBooking');

router.use(auth);
const CATEGORIES = ['Tractor','Combine Harvester','Rotavator','Cultivator','Seed Drill','Thresher','Power Tiller','Sprayer','Water Pump','Trailer','Plough','Transplanter','Baler','Other'];
const cleanImages = images => Array.isArray(images) ? images.slice(0, 4).filter(x => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(x) && x.length < 850000) : [];
const validCoords = (lat,lng) => Number.isFinite(Number(lat)) && Number(lat)>=-90 && Number(lat)<=90 && Number.isFinite(Number(lng)) && Number(lng)>=-180 && Number(lng)<=180;
const safeVehicle = v => { const o = v.toObject ? v.toObject() : v; delete o.reservedRanges; return o; };

router.get('/categories', (req,res) => res.json(CATEGORIES));

router.post('/vehicles', requireRole('farmer'), async (req,res) => {
  try {
    const b=req.body;
    if (!b.name?.trim() || !CATEGORIES.includes(b.category) || !(Number(b.rate)>0) || !['hour','day','acre'].includes(b.rateUnit) || !b.address?.trim() || !validCoords(b.lat,b.lng)) return res.status(400).json({error:'Please complete equipment, rental price, address and GPS location.'});
    const images=cleanImages(b.images);
    if (!images.length) return res.status(400).json({error:'Equipment photo is required. Please upload at least one JPG, PNG or WEBP photo (up to 4).'});
    const vehicle=await Vehicle.create({ owner:req.user.id, ownerName:req.user.name || 'Equipment owner', ownerPhone:req.user.phone, name:b.name.trim(), category:b.category, brandModel:b.brandModel||'', description:b.description||'', images, rate:Number(b.rate), rateUnit:b.rateUnit, operatorAvailable:!!b.operatorAvailable, fuelIncluded:!!b.fuelIncluded, minimumDuration:Math.max(1,Number(b.minimumDuration)||1), address:b.address.trim(), village:b.village||'', lat:Number(b.lat), lng:Number(b.lng) });
    res.status(201).json({message:'Equipment listed successfully.',vehicle:safeVehicle(vehicle)});
  } catch(e) { console.error('Create vehicle:',e); res.status(500).json({error:'Could not list equipment.'}); }
});

router.get('/vehicles', async (req,res) => {
  try {
    const filter={active:true};
    if(req.query.category && CATEGORIES.includes(req.query.category)) filter.category=req.query.category;
    if(req.query.mine==='true') filter.owner=req.user.id;
    const docs=await Vehicle.find(filter).sort('-createdAt').limit(100).lean();
    res.json(docs.map(v=>{delete v.reservedRanges; if(String(v.owner)!==String(req.user.id)) { delete v.ownerPhone; } return v;}));
  } catch(e) { res.status(500).json({error:'Could not load equipment.'}); }
});

router.get('/vehicles/:id', async (req,res)=>{
  if(!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({error:'Invalid equipment.'});
  const v=await Vehicle.findOne({_id:req.params.id,active:true}).lean();
  if(!v) return res.status(404).json({error:'Equipment not found.'});
  delete v.reservedRanges; if(String(v.owner)!==String(req.user.id)) delete v.ownerPhone;
  const bookings=await RentalBooking.find({vehicle:v._id,status:'accepted'}).select('startDate endDate').lean();
  res.json({...v,bookedRanges:bookings});
});

router.post('/vehicles/:id/requests', requireRole('farmer'), async (req,res)=>{
  try {
    const v=await Vehicle.findOne({_id:req.params.id,active:true});
    if(!v) return res.status(404).json({error:'Equipment is no longer available.'});
    if(String(v.owner)===String(req.user.id)) return res.status(400).json({error:'You cannot request your own equipment.'});
    const start=new Date(req.body.startDate), end=new Date(req.body.endDate);
    if(!req.body.startDate || !req.body.endDate || isNaN(start) || isNaN(end) || start>end || start<new Date(new Date().setHours(0,0,0,0))) return res.status(400).json({error:'Choose valid future rental dates.'});
    const request=await RentalBooking.create({vehicle:v._id,owner:v.owner,renter:req.user.id,renterName:req.user.name||'Farmer',renterPhone:req.user.phone,startDate:start,endDate:end,farmArea:Number(req.body.farmArea)||null,purpose:req.body.purpose||'',lat:validCoords(req.body.lat,req.body.lng)?Number(req.body.lat):undefined,lng:validCoords(req.body.lat,req.body.lng)?Number(req.body.lng):undefined,notes:req.body.notes||''});
    res.status(201).json({message:'Rental request sent to the equipment owner.',request});
  } catch(e) { console.error('Rental request:',e); res.status(500).json({error:'Could not send rental request.'}); }
});

router.get('/requests/received', requireRole('farmer'), async(req,res)=>{
  const rows=await RentalBooking.find({owner:req.user.id}).populate('vehicle','name category images rate rateUnit').populate('renter','name phone').sort('-createdAt').lean();
  res.json(rows);
});
router.get('/requests/mine', requireRole('farmer'), async(req,res)=>{
  const rows=await RentalBooking.find({renter:req.user.id}).populate('vehicle','name category images rate rateUnit ownerName').sort('-createdAt').lean();
  res.json(rows);
});
router.get('/my-listings', requireRole('farmer'), async(req,res)=>{
  const rows=await Vehicle.find({owner:req.user.id}).sort('-createdAt').lean(); rows.forEach(v=>delete v.reservedRanges); res.json(rows);
});

router.post('/requests/:id/decision', requireRole('farmer'), async(req,res)=>{
  try {
    const action=req.body.action;
    if(!['accept','reject'].includes(action)) return res.status(400).json({error:'Invalid decision.'});
    const booking=await RentalBooking.findOne({_id:req.params.id,owner:req.user.id,status:'pending'});
    if(!booking) return res.status(404).json({error:'This request is no longer pending.'});
    if(action==='reject') {
      const updated=await RentalBooking.findOneAndUpdate({_id:booking._id,status:'pending'},{$set:{status:'rejected',decisionAt:new Date()}},{new:true});
      if(!updated) return res.status(409).json({error:'Request was already processed.'});
      return res.json({message:'Request rejected.',booking:updated});
    }
    // Single-document atomic lock: only one accept can reserve an overlapping date range.
    const locked=await Vehicle.findOneAndUpdate({_id:booking.vehicle,owner:req.user.id,active:true,reservedRanges:{$not:{$elemMatch:{startDate:{$lte:booking.endDate},endDate:{$gte:booking.startDate}}}}},{$push:{reservedRanges:{booking:booking._id,startDate:booking.startDate,endDate:booking.endDate}}},{new:true});
    if(!locked) return res.status(409).json({error:'These dates overlap an already accepted booking. This request cannot be accepted.'});
    const accepted=await RentalBooking.findOneAndUpdate({_id:booking._id,status:'pending'},{$set:{status:'accepted',decisionAt:new Date()}},{new:true});
    if(!accepted) { await Vehicle.updateOne({_id:booking.vehicle},{$pull:{reservedRanges:{booking:booking._id}}}); return res.status(409).json({error:'Request was already processed. Please refresh.'}); }
    // Automatically reject all other pending requests that overlap this accepted period.
    await RentalBooking.updateMany({_id:{$ne:booking._id},vehicle:booking.vehicle,status:'pending',startDate:{$lte:booking.endDate},endDate:{$gte:booking.startDate}},{$set:{status:'rejected',decisionAt:new Date()}});
    return res.json({message:'Booking accepted. Conflicting requests were automatically rejected.',booking:accepted});
  } catch(e) { console.error('Rental decision:',e); res.status(500).json({error:'Could not process this request.'}); }
});

router.post('/requests/:id/cancel', requireRole('farmer'), async(req,res)=>{
  const b=await RentalBooking.findOne({_id:req.params.id,renter:req.user.id,status:'pending'});
  if(!b) return res.status(404).json({error:'Only pending requests can be cancelled.'});
  b.status='cancelled'; b.decisionAt=new Date(); await b.save(); res.json({message:'Request cancelled.'});
});
router.post('/vehicles/:id/deactivate', requireRole('farmer'), async(req,res)=>{
  const v=await Vehicle.findOneAndUpdate({_id:req.params.id,owner:req.user.id,active:true},{$set:{active:false}},{new:true});
  if(!v) return res.status(404).json({error:'Listing not found.'});
  res.json({message:'Listing removed.'});
});
module.exports=router;
