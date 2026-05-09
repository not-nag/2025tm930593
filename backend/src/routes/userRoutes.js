const express = require('express');
const { getUsers, getStaff, createUser, updateUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), getUsers);
router.get('/staff', authorize('admin'), getStaff);
router.post('/', authorize('admin'), createUser);
router.put('/:id', authorize('admin'), updateUser);

module.exports = router;
