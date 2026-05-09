const express = require('express');
const { body } = require('express-validator');
const {
  createComplaint,
  getComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  addComment,
  getStats,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Stats route (must be before /:id to avoid conflict)
router.get('/stats', authorize('admin', 'staff'), getStats);

// CRUD routes
router.post(
  '/',
  authorize('resident'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category')
      .isIn([
        'plumbing',
        'electrical',
        'furniture',
        'cleaning',
        'pest_control',
        'internet',
        'security',
        'other',
      ])
      .withMessage('Invalid category'),
    body('roomNumber').notEmpty().withMessage('Room number is required'),
    body('hostelBlock').notEmpty().withMessage('Hostel block is required'),
  ],
  createComplaint
);

router.get('/', getComplaints);
router.get('/:id', getComplaint);
router.put('/:id', updateComplaint);
router.delete('/:id', authorize('admin'), deleteComplaint);

// Assignment
router.put('/:id/assign', authorize('admin'), assignComplaint);

// Comments
router.post('/:id/comments', addComment);

module.exports = router;
