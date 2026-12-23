const Project = require('../models/Project');
const Comment = require('../models/Comment');
const { normalizeTag, normalizeTags } = require('../utils/tagNormalizer');

// Async handler wrapper (standard layered error forwarding)
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Helper to generate URL-friendly slug
const slugify = (text) => {
  return (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

// Normalize optional external URL so bare hostnames become valid https:// URLs
const normalizeOptionalUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|\/)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

// Sanitize features array ([{ icon, title, description }])
const sanitizeFeatures = (features) => {
  if (!Array.isArray(features)) return [];
  return features
    .map((f) => ({
      icon: typeof f?.icon === 'string' ? f.icon.trim() : '',
      title: typeof f?.title === 'string' ? f.title.trim() : '',
      description: typeof f?.description === 'string' ? f.description.trim() : '',
    }))
    .filter((f) => f.title && f.description);
};

// Sanitize technical challenges array ([{ title, solution }])
const sanitizeChallenges = (challenges) => {
  if (!Array.isArray(challenges)) return [];
  return challenges
    .map((c) => ({
      title: typeof c?.title === 'string' ? c.title.trim() : '',
      solution: typeof c?.solution === 'string' ? c.solution.trim() : '',
    }))
    .filter((c) => c.title && c.solution);
};

// Deduplicate media list while guaranteeing primary asset is always at index 0
const buildOrderedMedia = (primaryUrl, galleryList) => {
  const cleanPrimary = typeof primaryUrl === 'string' ? primaryUrl.trim() : '';
  const cleanGallery = Array.isArray(galleryList)
    ? Array.from(
        new Set(
          galleryList
            .map((item) => (typeof item === 'string' ? item.trim() : ''))
            .filter(Boolean)
        )
      )
    : [];

  if (cleanPrimary) {
    const ordered = [cleanPrimary, ...cleanGallery.filter((item) => item !== cleanPrimary)];
    return { primary: cleanPrimary, list: ordered };
  }

  return {
    primary: cleanGallery[0] || '',
    list: cleanGallery,
  };
};

// Helper to format project documents with normalized tags and guaranteed arrays
const formatProjectDoc = (projectDoc) => {
  if (!projectDoc) return null;
  const doc = typeof projectDoc.toObject === 'function' ? projectDoc.toObject() : { ...projectDoc };
  doc.techStack = normalizeTags(doc.techStack);
  doc.features = Array.isArray(doc.features) ? doc.features : [];
  doc.challenges = Array.isArray(doc.challenges) ? doc.challenges : [];
  doc.category = typeof doc.category === 'string' ? doc.category : '';
  doc.architecture = typeof doc.architecture === 'string' ? doc.architecture : '';

  if (!Array.isArray(doc.images) || doc.images.length === 0) {
    doc.images = doc.coverImageUrl ? [doc.coverImageUrl] : [];
  }
  if (!Array.isArray(doc.videos) || doc.videos.length === 0) {
    doc.videos = doc.demoVideoUrl ? [doc.demoVideoUrl] : [];
  }
  return doc;
};

/**
 * @desc    Get all published projects
 * @route   GET /api/projects
 * @access  Public
 */
const getProjects = catchAsync(async (req, res) => {
  const { tag, featured } = req.query;
  const query = { isPublished: true };

  if (tag && tag !== 'All') {
    const canonicalTag = normalizeTag(tag);
    const escapedTag = canonicalTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.techStack = { $regex: new RegExp(escapedTag, 'i') };
  }

  if (featured === 'true') {
    query.isFeatured = true;
  }

  const projects = await Project.find(query).sort({ createdAt: -1 });
  const formattedProjects = projects.map(formatProjectDoc);

  res.status(200).json({
    success: true,
    count: formattedProjects.length,
    data: formattedProjects,
  });
});

/**
 * @desc    Get all projects (including unpublished) for admin
 * @route   GET /api/projects/admin/all
 * @access  Private/Admin
 */
const getAllProjectsAdmin = catchAsync(async (req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 });
  const formattedProjects = projects.map(formatProjectDoc);

  res.status(200).json({
    success: true,
    count: formattedProjects.length,
    data: formattedProjects,
  });
});

/**
 * @desc    Get single project by slug + comments
 * @route   GET /api/projects/:slug
 * @access  Public
 */
const getProjectBySlug = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const project = await Project.findOne({ slug });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: `Project with slug '${slug}' not found`,
    });
  }

  const comments = await Comment.find({
    project: project._id,
    approved: true,
  }).sort({ createdAt: -1 });

  const projectObj = formatProjectDoc(project);

  res.status(200).json({
    success: true,
    data: {
      ...projectObj,
      comments,
    },
  });
});

/**
 * @desc    Get single project by ID
 * @route   GET /api/projects/id/:id
 * @access  Public / Admin
 */
const getProjectById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  const projectObj = formatProjectDoc(project);

  res.status(200).json({
    success: true,
    data: projectObj,
  });
});

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private/Admin
 */
const createProject = catchAsync(async (req, res) => {
  let {
    title,
    slug,
    shortDescription,
    fullDescription,
    coverImageUrl,
    images,
    demoVideoUrl,
    videos,
    role,
    category,
    architecture,
    duration,
    liveSiteUrl,
    githubRepoUrl,
    techStack,
    features,
    challenges,
    order,
    isFeatured,
    isPublished,
  } = req.body;

  // Auto-generate slug if not specified
  if (!slug || slug.trim() === '') {
    slug = slugify(title);
  } else {
    slug = slugify(slug);
  }
  if (!slug) {
    slug = `project-${Date.now()}`;
  }

  // Ensure unique slug
  const existingProject = await Project.findOne({ slug });
  if (existingProject) {
    slug = `${slug}-${Date.now()}`;
  }

  // Order auto-assignment
  if (order === undefined) {
    const highestProject = await Project.findOne().sort({ order: -1 });
    order = highestProject ? highestProject.order + 1 : 0;
  }

  const orderedImages = buildOrderedMedia(coverImageUrl, images);
  const orderedVideos = buildOrderedMedia(demoVideoUrl, videos);

  const project = await Project.create({
    title: title.trim(),
    slug,
    shortDescription: shortDescription.trim(),
    fullDescription: fullDescription.trim(),
    coverImageUrl: orderedImages.primary,
    images: orderedImages.list,
    demoVideoUrl: orderedVideos.primary,
    videos: orderedVideos.list,
    role: (role || '').trim() || 'Full-Stack Developer',
    category: (category || '').trim(),
    architecture: (architecture || '').trim(),
    duration: (duration || '').trim(),
    liveSiteUrl: normalizeOptionalUrl(liveSiteUrl),
    githubRepoUrl: normalizeOptionalUrl(githubRepoUrl),
    techStack: normalizeTags(techStack),
    features: sanitizeFeatures(features),
    challenges: sanitizeChallenges(challenges),
    order,
    isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
    isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
  });

  const projectObj = formatProjectDoc(project);

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: projectObj,
  });
});

/**
 * @desc    Update an existing project
 * @route   PUT /api/projects/:id
 * @access  Private/Admin
 */
const updateProject = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updatePayload = { ...req.body };

  if (updatePayload.slug !== undefined) {
    const cleanedSlug = slugify(updatePayload.slug);
    if (cleanedSlug) {
      const duplicate = await Project.findOne({
        slug: cleanedSlug,
        _id: { $ne: id },
      });
      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: 'A project with this slug already exists',
        });
      }
      updatePayload.slug = cleanedSlug;
    } else {
      delete updatePayload.slug;
    }
  }

  if (updatePayload.techStack !== undefined) {
    updatePayload.techStack = normalizeTags(updatePayload.techStack);
  }
  if (updatePayload.features !== undefined) {
    updatePayload.features = sanitizeFeatures(updatePayload.features);
  }
  if (updatePayload.challenges !== undefined) {
    updatePayload.challenges = sanitizeChallenges(updatePayload.challenges);
  }
  if (updatePayload.category !== undefined) {
    updatePayload.category = (updatePayload.category || '').trim();
  }
  if (updatePayload.architecture !== undefined) {
    updatePayload.architecture = (updatePayload.architecture || '').trim();
  }
  if (updatePayload.role !== undefined) {
    updatePayload.role = (updatePayload.role || '').trim() || 'Full-Stack Developer';
  }
  if (updatePayload.duration !== undefined) {
    updatePayload.duration = (updatePayload.duration || '').trim();
  }
  if (updatePayload.liveSiteUrl !== undefined) {
    updatePayload.liveSiteUrl = normalizeOptionalUrl(updatePayload.liveSiteUrl);
  }
  if (updatePayload.githubRepoUrl !== undefined) {
    updatePayload.githubRepoUrl = normalizeOptionalUrl(updatePayload.githubRepoUrl);
  }

  if (updatePayload.images !== undefined || updatePayload.coverImageUrl !== undefined) {
    const orderedImages = buildOrderedMedia(updatePayload.coverImageUrl, updatePayload.images);
    updatePayload.coverImageUrl = orderedImages.primary;
    updatePayload.images = orderedImages.list;
  }

  if (updatePayload.videos !== undefined || updatePayload.demoVideoUrl !== undefined) {
    const orderedVideos = buildOrderedMedia(updatePayload.demoVideoUrl, updatePayload.videos);
    updatePayload.demoVideoUrl = orderedVideos.primary;
    updatePayload.videos = orderedVideos.list;
  }

  const project = await Project.findByIdAndUpdate(id, updatePayload, {
    new: true,
    runValidators: true,
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  const projectObj = formatProjectDoc(project);

  res.status(200).json({
    success: true,
    message: 'Project updated successfully',
    data: projectObj,
  });
});

/**
 * @desc    Delete a project and its comments
 * @route   DELETE /api/projects/:id
 * @access  Private/Admin
 */
const deleteProject = catchAsync(async (req, res) => {
  const { id } = req.params;

  const project = await Project.findByIdAndDelete(id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  await Comment.deleteMany({ project: id });

  res.status(200).json({
    success: true,
    message: 'Project and associated comments deleted successfully',
    data: { id },
  });
});

module.exports = {
  getProjects,
  getAllProjectsAdmin,
  getProjectBySlug,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
