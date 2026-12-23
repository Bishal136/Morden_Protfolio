const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware that checks for validation errors from express-validator schemas
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Validator schema for Admin Login
 */
const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

/**
 * Validator schema for Profile Update
 */
const profileValidator = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('tagline').optional().trim(),
  body('aboutText').optional().trim(),
  body('resumeUrl').optional({ checkFalsy: true }).trim(),
  body('socialLinks.email')
    .optional({ checkFalsy: true })
    .isEmail()
    .withMessage('Valid email address required'),
  body('socialLinks.github')
    .optional({ checkFalsy: true })
    .isURL()
    .withMessage('Valid GitHub URL required'),
  body('socialLinks.linkedin')
    .optional({ checkFalsy: true })
    .isURL()
    .withMessage('Valid LinkedIn URL required'),
  body('socialLinks.facebook')
    .optional({ checkFalsy: true })
    .isURL()
    .withMessage('Valid Facebook URL required'),
  body('customLinks')
    .optional()
    .isArray()
    .withMessage('Custom links must be an array'),
  body('customLinks.*.label')
    .trim()
    .notEmpty()
    .withMessage('Custom link label is required')
    .isLength({ max: 40 })
    .withMessage('Custom link label cannot exceed 40 characters'),
  body('customLinks.*.url')
    .trim()
    .notEmpty()
    .withMessage('Custom link URL is required')
    .isURL({ require_protocol: false })
    .withMessage('Valid URL required for custom link'),
  body('customLinks.*.icon')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 24 }),
  body('customLinks.*.isVisible').optional().isBoolean(),
];

/**
 * Validator schema for Project Creation
 */
const projectValidator = [
  body('title').trim().notEmpty().withMessage('Project title is required'),
  body('shortDescription').trim().notEmpty().withMessage('Short description is required'),
  body('fullDescription').trim().notEmpty().withMessage('Full description is required'),
  body('slug')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Slug must consist of lowercase alphanumeric characters and hyphens only'),
  body('category')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Category cannot exceed 80 characters'),
  body('architecture')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Architecture summary cannot exceed 120 characters'),
  body('role')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Role cannot exceed 100 characters'),
  body('duration')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 60 })
    .withMessage('Duration cannot exceed 60 characters'),
  body('liveSiteUrl')
    .optional({ checkFalsy: true })
    .trim()
    .isURL({ require_protocol: false })
    .withMessage('Please provide a valid Live Site URL'),
  body('githubRepoUrl')
    .optional({ checkFalsy: true })
    .trim()
    .isURL({ require_protocol: false })
    .withMessage('Please provide a valid GitHub Repository URL'),
  body('coverImageUrl').optional().trim(),
  body('demoVideoUrl').optional().trim(),
  body('techStack')
    .optional()
    .isArray()
    .withMessage('Tech stack must be an array of strings'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array of image URLs'),
  body('videos')
    .optional()
    .isArray()
    .withMessage('Videos must be an array of video URLs'),
  body('features')
    .optional()
    .isArray()
    .withMessage('Features must be an array of feature objects'),
  body('challenges')
    .optional()
    .isArray()
    .withMessage('Challenges must be an array of challenge objects'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be a boolean'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be a boolean'),
];

/**
 * Validator schema for Project Update (fields optional)
 */
const projectUpdateValidator = [
  body('title').optional().trim().notEmpty().withMessage('Project title cannot be empty'),
  body('shortDescription').optional().trim().notEmpty().withMessage('Short description cannot be empty'),
  body('fullDescription').optional().trim().notEmpty().withMessage('Full description cannot be empty'),
  body('slug')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Slug must consist of lowercase alphanumeric characters and hyphens only'),
  body('category')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Category cannot exceed 80 characters'),
  body('architecture')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Architecture summary cannot exceed 120 characters'),
  body('role')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Role cannot exceed 100 characters'),
  body('duration')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 60 })
    .withMessage('Duration cannot exceed 60 characters'),
  body('liveSiteUrl')
    .optional({ checkFalsy: true })
    .trim()
    .isURL({ require_protocol: false })
    .withMessage('Please provide a valid Live Site URL'),
  body('githubRepoUrl')
    .optional({ checkFalsy: true })
    .trim()
    .isURL({ require_protocol: false })
    .withMessage('Please provide a valid GitHub Repository URL'),
  body('coverImageUrl').optional().trim(),
  body('demoVideoUrl').optional().trim(),
  body('techStack')
    .optional()
    .isArray()
    .withMessage('Tech stack must be an array of strings'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array of image URLs'),
  body('videos')
    .optional()
    .isArray()
    .withMessage('Videos must be an array of video URLs'),
  body('features')
    .optional()
    .isArray()
    .withMessage('Features must be an array of feature objects'),
  body('challenges')
    .optional()
    .isArray()
    .withMessage('Challenges must be an array of challenge objects'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be a boolean'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be a boolean'),
];

/**
 * Validator schema for Comment Creation
 */
const commentValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('role')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Role cannot exceed 100 characters'),
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Comment text is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
];

/**
 * Validator schema for Contact Message Creation
 */
const messageValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('subject')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Subject cannot exceed 200 characters'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 3000 })
    .withMessage('Message must be between 10 and 3000 characters'),
];

module.exports = {
  validate,
  loginValidator,
  profileValidator,
  projectValidator,
  projectUpdateValidator,
  commentValidator,
  messageValidator,
};
