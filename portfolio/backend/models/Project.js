const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a project title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    thumbnailUrl: {
      type: String,
      required: [true, 'Please add a thumbnail image URL'],
    },
    videoUrl: {
      type: String,
      default: '', // Optional: Some projects might only have images
    },
    category: {
      type: String,
      required: [true, 'Please specify a category (e.g. Fullstack, Frontend)'],
    },
    techStack: {
      type: [String],
      required: [true, 'Please add the tech stack used'],
    },
    githubLink: {
      type: String,
      default: '',
    },
    liveLink: {
      type: String,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('Project', projectSchema);
