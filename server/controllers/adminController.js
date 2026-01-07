import User from '../models/User.js';
import Organization from '../models/Organization.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (superadmin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('organizationId', 'name').sort('-createdAt');

    res.status(200).json({
      success: true,
      count: users.length,
      data: { users },
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
    });
  }
};

// @desc    Get pending organization approvals
// @route   GET /api/admin/pending-orgs
// @access  Private (superadmin only)
export const getPendingOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.find({ isApproved: false })
      .populate('adminId', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: organizations.length,
      data: { organizations },
    });
  } catch (error) {
    console.error('Get pending orgs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending organizations',
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/user/:id
// @access  Private (superadmin only)
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Cannot delete super admin
    if (user.role === 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete super admin user',
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
    });
  }
};

// @desc    Update user role
// @route   PATCH /api/admin/user/:id/role
// @access  Private (superadmin only)
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['public', 'orgadmin', 'superadmin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: { user },
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role',
    });
  }
};
