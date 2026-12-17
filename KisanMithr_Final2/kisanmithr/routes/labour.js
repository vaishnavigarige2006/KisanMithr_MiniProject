const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const { User, LabourRequest, LabourGroup, Application } = require('../models');

router.use(auth);

// ---------- helpers ----------
const phoneOk = n => /^[6-9]\d{9}$/.test(n || '');
const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
const phoneError = (a, b) =>
  !phoneOk(a) || !phoneOk(b) ? 'Enter two valid 10-digit mobile numbers'
  : a === b ? 'The two phone numbers must be different' : null;

const REQUEST_FIELDS = ['farmerName', 'phone1', 'phone2', 'address', 'village', 'lat', 'lng', 'farmArea',
  'laboursNeeded', 'workType', 'startDateTime', 'duration', 'wageAmount', 'wageType', 'notes'];
const GROUP_FIELDS = ['leaderName', 'members', 'phone1', 'phone2', 'village', 'lat', 'lng', 'experience', 'skills'];

// Phones are private until acceptance. Public users also lose exact location and farmer name.
function sanitize(doc, role) {
  const o = doc.toObject ? doc.toObject() : { ...doc };
  delete o.phone1; delete o.phone2;
  if (role === 'public') { delete o.address; delete o.lat; delete o.lng; delete o.farmerName; }
  return o;
}

// ---------- saved details ----------
router.get('/saved', requireRole('farmer', 'labour'), async (req, res) => {
  const user = await User.findById(req.user.id);
  const group = await LabourGroup.findOne({ user: req.user.id, saved: true });
  res.json({ farmer: user.savedFarmer, group });
});

// ---------- FARMER ----------
router.post('/requests', requireRole('farmer'), async (req, res) => {
  const d = pick(req.body, REQUEST_FIELDS);
  const err = phoneError(d.phone1, d.phone2);
  if (err) return res.status(400).json({ error: err });
  if (!d.farmerName || !d.workType || !(d.laboursNeeded > 0) || !(d.wageAmount > 0) || !['daily', 'monthly'].includes(d.wageType))
    return res.status(400).json({ error: 'Please fill name, work type, labours needed and wage' });
  if (!d.startDateTime || new Date(d.startDateTime) < new Date())
    return res.status(400).json({ error: 'Start time must be in the future' });

  const request = await LabourRequest.create({ ...d, farmer: req.user.id });
  if (req.body.save) {
    // keep reusable details only (not the date, which changes every time)
    const { startDateTime, ...reusable } = d;
    await User.findByIdAndUpdate(req.user.id, { savedFarmer: reusable });
  }
  res.json(request);
});

router.get('/requests/mine', requireRole('farmer'), async (req, res) => {
  const requests = await LabourRequest.find({ farmer: req.user.id }).sort('-createdAt').lean();
  const apps = await Application.find({ request: { $in: requests.map(r => r._id) } }).populate('group').lean();
  requests.forEach(r => r.applications = apps.filter(a => String(a.request) === String(r._id)).map(a => {
    // group phone numbers are shown to the farmer only for the accepted group
    if (a.status !== 'accepted' && a.group) { delete a.group.phone1; delete a.group.phone2; }
    return a;
  }));
  res.json(requests);
});

// Accept one group. Atomic conditional updates, so it works on a plain MongoDB (no replica set).
router.post('/applications/:id/accept', requireRole('farmer'), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app || app.status !== 'requested') return res.status(400).json({ error: 'This application is no longer pending' });
  const request = await LabourRequest.findOne({ _id: app.request, farmer: req.user.id });
  if (!request) return res.status(403).json({ error: 'This is not your request' });

  // 1) lock the group: only one farmer can win it
  const group = await LabourGroup.findOneAndUpdate({ _id: app.group, isBusy: false }, { isBusy: true });
  if (!group) return res.status(409).json({ error: 'This group has just been accepted by another farmer' });

  // 2) close the request: only if still open
  const filled = await LabourRequest.findOneAndUpdate({ _id: request._id, status: 'open' },
    { status: 'filled', acceptedGroup: group._id });
  if (!filled) {
    await LabourGroup.updateOne({ _id: group._id }, { isBusy: false });   // undo step 1
    return res.status(409).json({ error: 'This request is already filled' });
  }

  // 3) update applications
  await Application.updateOne({ _id: app._id }, { status: 'accepted' });
  await Application.updateMany({ request: request._id, _id: { $ne: app._id } }, { status: 'rejected' });
  await Application.updateMany({ group: group._id, _id: { $ne: app._id }, status: 'requested' }, { status: 'withdrawn' });
  res.json({ ok: true });
});

router.post('/requests/:id/complete', requireRole('farmer'), async (req, res) => {
  const r = await LabourRequest.findOneAndUpdate({ _id: req.params.id, farmer: req.user.id, status: 'filled' }, { status: 'completed' });
  if (!r) return res.status(400).json({ error: 'Only a filled request can be completed' });
  await LabourGroup.updateOne({ _id: r.acceptedGroup }, { isBusy: false });
  res.json({ ok: true });
});

router.post('/requests/:id/cancel', requireRole('farmer'), async (req, res) => {
  const r = await LabourRequest.findOneAndUpdate({ _id: req.params.id, farmer: req.user.id, status: { $in: ['open', 'filled'] } }, { status: 'cancelled' });
  if (!r) return res.status(400).json({ error: 'This request cannot be cancelled' });
  if (r.acceptedGroup) await LabourGroup.updateOne({ _id: r.acceptedGroup }, { isBusy: false });
  await Application.updateMany({ request: r._id, status: 'requested' }, { status: 'withdrawn' });
  await Application.updateMany({ request: r._id, status: 'accepted' }, { status: 'cancelled' });
  res.json({ ok: true });
});

// ---------- LABOUR GROUP ----------
router.get('/group', requireRole('farmer', 'labour'), async (req, res) =>
  res.json(await LabourGroup.findOne({ user: req.user.id })));

router.put('/group', requireRole('farmer', 'labour'), async (req, res) => {
  const d = pick(req.body, GROUP_FIELDS);
  const err = phoneError(d.phone1, d.phone2);
  if (err) return res.status(400).json({ error: err });
  if (!d.leaderName || !(d.members > 0)) return res.status(400).json({ error: 'Enter leader name and number of members' });
  const group = await LabourGroup.findOneAndUpdate({ user: req.user.id }, { ...d, saved: !!req.body.save },
    { upsert: true, new: true, setDefaultsOnInsert: true });
  res.json(group);
});

router.post('/requests/:id/apply', requireRole('farmer', 'labour'), async (req, res) => {
  const group = await LabourGroup.findOne({ user: req.user.id });
  if (!group) return res.status(400).json({ error: 'Fill your group details first' });
  if (group.isBusy) return res.status(400).json({ error: 'Your group is already booked for work' });
  const request = await LabourRequest.findById(req.params.id);
  if (!request || request.status !== 'open') return res.status(400).json({ error: 'This request is closed' });
  if (String(request.farmer) === req.user.id) return res.status(400).json({ error: 'You cannot apply to your own request' });
  try { res.json(await Application.create({ request: request._id, group: group._id })); }
  catch { res.status(409).json({ error: 'You have already applied to this request' }); }
});

router.get('/applications/mine', requireRole('farmer', 'labour'), async (req, res) => {
  const group = await LabourGroup.findOne({ user: req.user.id });
  if (!group) return res.json([]);
  const apps = await Application.find({ group: group._id }).populate('request').sort('-createdAt').lean();
  res.json(apps.filter(a => a.request).map(a => {
    // contact details are revealed only after the farmer accepts
    if (a.status !== 'accepted') { delete a.request.phone1; delete a.request.phone2; }
    return a;
  }));
});

// ---------- OPEN REQUESTS (everyone, public is read-only) ----------
router.get('/requests', async (req, res) => {
  const list = await LabourRequest.find({ status: 'open' }).sort('-createdAt');
  res.json(list.map(r => sanitize(r, req.user.role)));
});

module.exports = router;
