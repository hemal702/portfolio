const Project = require('../models/Project');
const cloudinary = require('../config/cloudinary');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private/Admin
const createProject = async (req, res, next) => {
  try {
    let thumbnailUrl = req.body.thumbnailUrl || '';
    let videoUrl = req.body.videoUrl || '';

    // Upload Thumbnail if provided
    if (req.files && req.files.thumbnail) {
      const b64 = Buffer.from(req.files.thumbnail[0].buffer).toString('base64');
      const dataURI = `data:${req.files.thumbnail[0].mimetype};base64,${b64}`;
      const uploadResponse = await cloudinary.uploader.upload(dataURI, {
        folder: 'portfolio/projects',
        resource_type: 'image',
      });
      thumbnailUrl = uploadResponse.secure_url;
    }

    // Upload Video if provided
    if (req.files && req.files.video) {
      const b64 = Buffer.from(req.files.video[0].buffer).toString('base64');
      const dataURI = `data:${req.files.video[0].mimetype};base64,${b64}`;
      const uploadResponse = await cloudinary.uploader.upload(dataURI, {
        folder: 'portfolio/projects/videos',
        resource_type: 'video',
      });
      videoUrl = uploadResponse.secure_url;
    }

    const { title, description, category, techStack, githubLink, liveLink, featured } = req.body;

    const parsedTechStack = Array.isArray(techStack) 
      ? techStack 
      : techStack.split(',').map((tech) => tech.trim());

    const project = await Project.create({
      title,
      description,
      thumbnailUrl, // Required by model
      videoUrl,
      category,
      techStack: parsedTechStack,
      githubLink,
      liveLink,
      featured: featured === 'true' || featured === true,
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private/Admin
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    let thumbnailUrl = req.body.thumbnailUrl || project.thumbnailUrl;
    let videoUrl = req.body.videoUrl || project.videoUrl;

    if (req.files && req.files.thumbnail) {
      const b64 = Buffer.from(req.files.thumbnail[0].buffer).toString('base64');
      const dataURI = `data:${req.files.thumbnail[0].mimetype};base64,${b64}`;
      const uploadResponse = await cloudinary.uploader.upload(dataURI, {
        folder: 'portfolio/projects',
        resource_type: 'image',
      });
      thumbnailUrl = uploadResponse.secure_url;
    }

    if (req.files && req.files.video) {
      const b64 = Buffer.from(req.files.video[0].buffer).toString('base64');
      const dataURI = `data:${req.files.video[0].mimetype};base64,${b64}`;
      const uploadResponse = await cloudinary.uploader.upload(dataURI, {
        folder: 'portfolio/projects/videos',
        resource_type: 'video',
      });
      videoUrl = uploadResponse.secure_url;
    }

    const updatedData = { ...req.body, thumbnailUrl, videoUrl };

    if (req.body.techStack && typeof req.body.techStack === 'string') {
      updatedData.techStack = req.body.techStack.split(',').map((tech) => tech.trim());
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true, runValidators: true }
    );

    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private/Admin
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Optional: Delete image from Cloudinary here by parsing public_id from project.image URL

    await project.deleteOne();
    res.json({ message: 'Project removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
};
