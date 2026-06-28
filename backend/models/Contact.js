const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    message: {
      type: String,
      required: [true, 'Please provide a message'],
    },
  },
  {
    timestamps: true, // Adds createdAt
  }
);

module.exports = mongoose.model('Contact', contactSchema);
