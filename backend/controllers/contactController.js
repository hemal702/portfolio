const Contact = require('../models/Contact');
const { sendEmailNotification } = require('../services/emailService');
const { validationResult } = require('express-validator');

// @desc    Submit a contact form message
// @route   POST /api/contact
// @access  Public
const submitContact = async (req, res, next) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, message, botCheck } = req.body;

    // Basic Honeypot spam protection (if botCheck is filled, it's a bot)
    if (botCheck) {
      return res.status(400).json({ message: 'Spam detected' });
    }

    // Save to MongoDB
    const contact = await Contact.create({
      name,
      email,
      message,
    });

    // Send email notification in background
    if (process.env.EMAIL_USER && process.env.ADMIN_EMAIL) {
      sendEmailNotification({ name, email, message });
    }

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully.',
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitContact };
