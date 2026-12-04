const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const { logger } = require('../utils/logger');
const { removePicture } = require('../middleware/upload');

const FIELDS = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// Value saved in MongoDB for an uploaded picture.
const picturePath = (file) => `/uploads/${file.filename}`;

// Escapes regex special characters so user text is matched literally (prevents regex injection).
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every query includes { user: req.user.id }, so other users' records are never matched.
// For another user's record the result is 404 (not 403), so the API does not reveal that the ID exists.

exports.list = async (req, res) => {
  const employees = await Employee.find({ user: req.user.id }).sort({ created_at: -1 });
  logger.info('employees listed', { userId: req.user.id, count: employees.length });
  res.status(200).json({ success: true, count: employees.length, employees });
};

exports.search = async (req, res) => {
  const filter = { user: req.user.id };
  // Case-insensitive, partial match.
  for (const field of ['department', 'position']) {
    if (req.query[field]) filter[field] = { $regex: escapeRegex(req.query[field]), $options: 'i' };
  }
  const employees = await Employee.find(filter).sort({ created_at: -1 });
  logger.info('employees searched', { userId: req.user.id, count: employees.length });
  res.status(200).json({ success: true, count: employees.length, employees });
};

exports.create = async (req, res) => {
  const data = { ...pick(req.body), user: req.user.id };
  if (req.file) data.profile_picture = picturePath(req.file);
  try {
    const employee = await Employee.create(data);
    logger.info('employee created', { userId: req.user.id, employeeId: employee._id.toString() });
    res.status(201).json({ success: true, message: 'Employee created', employee });
  } catch (err) {
    if (req.file) removePicture(req.file.filename);
    throw err;
  }
};

exports.getOne = async (req, res) => {
  const employee = await Employee.findOne({ _id: req.params.eid, user: req.user.id });
  if (!employee) {
    logger.warn('employee not found or not owned', { userId: req.user.id, employeeId: req.params.eid });
    throw new AppError(404, 'Employee not found');
  }
  res.status(200).json({ success: true, employee });
};

exports.update = async (req, res) => {
  // Ownership is checked first, so a picture can never be attached to another user's employee.
  const employee = await Employee.findOne({ _id: req.params.eid, user: req.user.id });
  if (!employee) {
    if (req.file) removePicture(req.file.filename);
    logger.warn('update rejected: employee not found or not owned', { userId: req.user.id, employeeId: req.params.eid });
    throw new AppError(404, 'Employee not found');
  }

  const oldPicture = employee.profile_picture;
  employee.set(pick(req.body));
  if (req.file) employee.profile_picture = picturePath(req.file);

  try {
    await employee.save();
  } catch (err) {
    if (req.file) removePicture(req.file.filename);
    throw err;
  }
  // The old image is no longer needed once it has been replaced.
  if (req.file) removePicture(oldPicture);

  logger.info('employee updated', { userId: req.user.id, employeeId: req.params.eid });
  res.status(200).json({ success: true, message: 'Employee updated', employee });
};

exports.remove = async (req, res) => {
  const employee = await Employee.findOneAndDelete({ _id: req.query.eid, user: req.user.id });
  if (!employee) {
    logger.warn('delete rejected: employee not found or not owned', { userId: req.user.id, employeeId: req.query.eid });
    throw new AppError(404, 'Employee not found');
  }
  removePicture(employee.profile_picture);
  logger.info('employee deleted', { userId: req.user.id, employeeId: req.query.eid });
  res.status(204).end();
};
