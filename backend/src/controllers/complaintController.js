const { validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Resident)
const createComplaint = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const complaint = await Complaint.create({
      ...req.body,
      createdBy: req.user._id,
      roomNumber: req.body.roomNumber || req.user.roomNumber,
      hostelBlock: req.body.hostelBlock || req.user.hostelBlock,
    });

    const populated = await complaint.populate('createdBy', 'name email roomNumber');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints (with filters)
// @route   GET /api/complaints
// @access  Private
const getComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 10 } = req.query;

    const query = {};

    // Role-based filtering
    if (req.user.role === 'resident') {
      query.createdBy = req.user._id; // Residents see only their own
    } else if (req.user.role === 'staff') {
      // Staff see complaints assigned to them OR unassigned
      query.$or = [
        { assignedTo: req.user._id },
        { assignedTo: null, status: 'pending' },
      ];
    }
    // Admin sees all

    // Apply filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .populate('createdBy', 'name email roomNumber hostelBlock')
      .populate('assignedTo', 'name email specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: complaints,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email roomNumber hostelBlock')
      .populate('assignedTo', 'name email specialization phone')
      .populate('comments.user', 'name role');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check access: resident can only see their own
    if (
      req.user.role === 'resident' &&
      complaint.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a complaint
// @route   PUT /api/complaints/:id
// @access  Private
const updateComplaint = async (req, res, next) => {
  try {
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Residents can only update their own pending complaints
    if (req.user.role === 'resident') {
      if (complaint.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      if (complaint.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Can only edit complaints that are still pending',
        });
      }
      // Residents can only update title, description, category, priority
      const { title, description, category, priority } = req.body;
      complaint = await Complaint.findByIdAndUpdate(
        req.params.id,
        { title, description, category, priority },
        { new: true, runValidators: true }
      );
    } else {
      // Staff/Admin can update status, assignment, etc.
      const updateData = { ...req.body };

      if (updateData.status === 'resolved') {
        updateData.resolvedAt = new Date();
      }

      complaint = await Complaint.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true,
      });
    }

    const populated = await complaint.populate([
      { path: 'createdBy', select: 'name email roomNumber' },
      { path: 'assignedTo', select: 'name email specialization' },
    ]);

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Admin only)
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    await complaint.deleteOne();

    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign complaint to staff
// @route   PUT /api/complaints/:id/assign
// @access  Private (Admin)
const assignComplaint = async (req, res, next) => {
  try {
    const { staffId } = req.body;

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: staffId,
        status: 'assigned',
      },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email roomNumber')
      .populate('assignedTo', 'name email specialization');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to complaint
// @route   POST /api/complaints/:id/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.comments.push({ user: req.user._id, text });
    await complaint.save();

    const populated = await complaint.populate('comments.user', 'name role');

    res.status(201).json({ success: true, data: populated.comments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/complaints/stats
// @access  Private (Admin/Staff)
const getStats = async (req, res, next) => {
  try {
    const matchStage = {};

    if (req.user.role === 'staff') {
      matchStage.assignedTo = req.user._id;
    }

    const [statusStats, categoryStats, priorityStats, recentComplaints] =
      await Promise.all([
        Complaint.aggregate([
          { $match: matchStage },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Complaint.aggregate([
          { $match: matchStage },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
        Complaint.aggregate([
          { $match: matchStage },
          { $group: { _id: '$priority', count: { $sum: 1 } } },
        ]),
        Complaint.find(matchStage)
          .sort({ createdAt: -1 })
          .limit(5)
          .populate('createdBy', 'name roomNumber')
          .populate('assignedTo', 'name'),
      ]);

    const totalComplaints = statusStats.reduce((acc, s) => acc + s.count, 0);
    const resolvedCount =
      statusStats.find((s) => s._id === 'resolved')?.count || 0;

    // Average resolution time
    const avgResolution = await Complaint.aggregate([
      { $match: { ...matchStage, resolvedAt: { $ne: null } } },
      {
        $project: {
          resolutionTime: { $subtract: ['$resolvedAt', '$createdAt'] },
        },
      },
      { $group: { _id: null, avgTime: { $avg: '$resolutionTime' } } },
    ]);

    const avgResolutionHours = avgResolution.length
      ? Math.round(avgResolution[0].avgTime / (1000 * 60 * 60))
      : 0;

    res.json({
      success: true,
      data: {
        totalComplaints,
        resolvedCount,
        pendingCount:
          statusStats.find((s) => s._id === 'pending')?.count || 0,
        inProgressCount:
          (statusStats.find((s) => s._id === 'assigned')?.count || 0) +
          (statusStats.find((s) => s._id === 'in_progress')?.count || 0),
        avgResolutionHours,
        statusBreakdown: statusStats,
        categoryBreakdown: categoryStats,
        priorityBreakdown: priorityStats,
        recentComplaints,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  addComment,
  getStats,
};
