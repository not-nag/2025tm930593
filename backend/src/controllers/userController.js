const User = require('../models/User');

// @desc    Get all users (for admin)
// @route   GET /api/users
// @access  Private (Admin)
const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const query = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });

    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all staff members
// @route   GET /api/users/staff
// @access  Private (Admin)
const getStaff = async (req, res, next) => {
  try {
    const staff = await User.find({ role: 'staff', isActive: true });
    res.json({ success: true, data: staff });
  } catch (error) {
    next(error);
  }
};

// @desc    Create staff/admin user (admin only)
// @route   POST /api/users
// @access  Private (Admin)
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, specialization } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'staff',
      phone,
      specialization,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin)
const updateUser = async (req, res, next) => {
  try {
    const { name, phone, roomNumber, hostelBlock, specialization, isActive, role } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, roomNumber, hostelBlock, specialization, isActive, role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getStaff, createUser, updateUser };
