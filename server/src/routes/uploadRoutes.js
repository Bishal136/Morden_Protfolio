const express = require('express');
const multer = require('multer');
const { verifyAccessToken, requireAdmin } = require('../middleware/authMiddleware');
const {
  MAX_IMAGE_SIZE_MB,
  MAX_VIDEO_SIZE_MB,
  MAX_BATCH_IMAGES,
  imageUploadMiddleware,
  videoUploadMiddleware,
  formatStoredFile,
  cleanupUploadedFiles,
} = require('../services/uploadStorageService');

const router = express.Router();

const collectRequestFiles = (req) => {
  const list = [];
  if (req.file) list.push(req.file);
  if (req.files && typeof req.files === 'object') {
    Object.values(req.files).forEach((group) => {
      if (Array.isArray(group)) list.push(...group);
    });
  }
  return list;
};

const handleMulterError = (err, req, res, { maxSizeMb, maxCountLabel, mediaLabel }) => {
  // Clean up any partial files written before Multer aborted
  cleanupUploadedFiles(collectRequestFiles(req));

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: `${mediaLabel} file size exceeds the ${maxSizeMb}MB limit.`,
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: maxCountLabel || `Too many files in ${mediaLabel.toLowerCase()} upload.`,
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }

  return res.status(400).json({
    success: false,
    message: err?.message || `Failed to upload ${mediaLabel.toLowerCase()}.`,
  });
};

/**
 * @desc    Upload Single Image directly to /uploads/images
 * @route   POST /api/upload/image
 * @access  Private / Admin
 */
router.post('/image', verifyAccessToken, requireAdmin, (req, res) => {
  imageUploadMiddleware.single('image')(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, {
        maxSizeMb: MAX_IMAGE_SIZE_MB,
        mediaLabel: 'Image',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided in request (field: image).',
      });
    }

    const fileData = formatStoredFile(req.file, 'images');

    return res.status(200).json({
      success: true,
      message: 'Image uploaded to local uploads folder successfully.',
      data: fileData,
    });
  });
});

/**
 * @desc    Upload Multiple Images directly to /uploads/images
 * @route   POST /api/upload/images
 * @access  Private / Admin
 */
router.post('/images', verifyAccessToken, requireAdmin, (req, res) => {
  imageUploadMiddleware.fields([
    { name: 'images', maxCount: MAX_BATCH_IMAGES },
    { name: 'image', maxCount: MAX_BATCH_IMAGES },
  ])(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, {
        maxSizeMb: MAX_IMAGE_SIZE_MB,
        maxCountLabel: `You can upload up to ${MAX_BATCH_IMAGES} images per batch.`,
        mediaLabel: 'Image',
      });
    }

    const files = [
      ...(req.files?.images || []),
      ...(req.files?.image || []),
    ];

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided in request (field: images).',
      });
    }

    const uploadedItems = files.map((file) => formatStoredFile(file, 'images'));

    return res.status(200).json({
      success: true,
      count: uploadedItems.length,
      message: `${uploadedItems.length} images saved to local uploads folder successfully.`,
      data: uploadedItems,
    });
  });
});

/**
 * @desc    Upload Video directly to /uploads/videos
 * @route   POST /api/upload/video
 * @access  Private / Admin
 */
router.post('/video', verifyAccessToken, requireAdmin, (req, res) => {
  videoUploadMiddleware.single('video')(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, {
        maxSizeMb: MAX_VIDEO_SIZE_MB,
        mediaLabel: 'Video',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No video file provided in request (field: video).',
      });
    }

    const fileData = formatStoredFile(req.file, 'videos');

    return res.status(200).json({
      success: true,
      message: 'Video uploaded to local uploads folder successfully.',
      data: fileData,
    });
  });
});

module.exports = router;
