const Project = require('../models/Project');
const Contact = require('../models/Contact');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const totalProjects = await Project.countDocuments();
    const totalMessages = await Contact.countDocuments();

    // Get 5 most recent contacts
    const recentContacts = await Contact.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // Get 5 most recent projects
    const recentProjects = await Project.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalProjects,
      totalMessages,
      recentContacts,
      recentProjects,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
