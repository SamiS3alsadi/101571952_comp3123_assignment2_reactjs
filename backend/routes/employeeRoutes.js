const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadPicture } = require('../middleware/upload');
const employeeValidator = require('../validators/employeeValidator');
const employeeController = require('../controllers/employeeController');

// All employee routes require a valid JWT.
router.use(auth);

router.get('/employees', employeeController.list);
// "search" must be defined before "/employees/:eid", otherwise "search" would be read as an ID.
router.get('/employees/search', employeeValidator.search, validate, employeeController.search);
// uploadPicture reads multipart/form-data (text fields + optional profile_picture file). JSON still works too.
router.post('/employees', uploadPicture, employeeValidator.create, validate, employeeController.create);
router.get('/employees/:eid', employeeValidator.eidParam, validate, employeeController.getOne);
router.put('/employees/:eid', employeeValidator.eidParam, validate, uploadPicture, employeeValidator.update, validate, employeeController.update);
router.delete('/employees', employeeValidator.eidQuery, validate, employeeController.remove);

module.exports = router;
