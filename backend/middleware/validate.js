const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const { removePicture } = require('./upload');

// Runs after express-validator chains and turns failures into a 400 response with field details.
module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  // If the form was invalid, do not keep the picture that was uploaded with it.
  if (req.file) removePicture(req.file.filename);
  next(new AppError(400, 'Validation failed', errors.array().map((e) => ({ field: e.path, message: e.msg }))));
};
