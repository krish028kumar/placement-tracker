const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const { STATUSES } = require('../models/Application');
const c = require('../controllers/applicationController');

const fields = (required) => [
  required
    ? body('company').trim().notEmpty().withMessage('Company is required')
    : body('company').optional().trim().notEmpty().withMessage('Company cannot be empty'),
  required
    ? body('role').trim().notEmpty().withMessage('Role is required')
    : body('role').optional().trim().notEmpty().withMessage('Role cannot be empty'),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('deadline')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('notes').optional().isLength({ max: 1000 }).withMessage('Notes too long (max 1000)'),
];
const idRule = param('id').isMongoId().withMessage('Invalid application id');

router.use(protect);

router.get(
  '/',
  [query('status').optional({ values: 'falsy' }).isIn(STATUSES).withMessage('Invalid status filter')],
  validate,
  c.list
);
router.get('/stats', c.stats);
router.post('/', fields(true), validate, c.create);
router.get('/:id', idRule, validate, c.getOne);
router.put('/:id', [idRule, ...fields(false)], validate, c.update);
router.delete('/:id', idRule, validate, c.remove);

module.exports = router;
