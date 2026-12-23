const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

// Local upload directories under /server/uploads
const UPLOADS_BASE_DIR = path.join(__dirname, '../../uploads');
const IMAGES_DIR = path.join(UPLOADS_BASE_DIR, 'images');
const VIDEOS_DIR = path.join(UPLOADS_BASE_DIR, 'videos');

const MAX_IMAGE_SIZE_MB = parseInt(process.env.MAX_IMAGE_SIZE_MB, 10) || 15;
const MAX_VIDEO_SIZE_MB = parseInt(process.env.MAX_VIDEO_SIZE_MB, 10) || 100;
const MAX_BATCH_IMAGES = 30;

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
]);

const MIME_TO_IMAGE_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/x-png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'image/avif': '.avif',
};

const ALLOWED_IMAGE_EXT_REGEX = /\.(jpe?g|jfif|png|webp|gif|svg|avif)$/i;

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  'video/x-matroska',
  'video/x-msvideo',
]);

const MIME_TO_VIDEO_EXT = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/ogg': '.ogv',
  'video/quicktime': '.mov',
  'video/x-matroska': '.mkv',
  'video/x-msvideo': '.avi',
};

const ALLOWED_VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|ogv|mov|mkv|avi)$/i;

/**
 * Ensures /uploads/images and /uploads/videos exist on disk.
 */
const ensureUploadDirectories = () => {
  [IMAGES_DIR, VIDEOS_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

ensureUploadDirectories();

const isAllowedImageFile = (file) => {
  const mime = (file?.mimetype || '').toLowerCase();
  if (ALLOWED_IMAGE_MIMES.has(mime)) return true;
  if ((!mime || mime === 'application/octet-stream') && file?.originalname) {
    return ALLOWED_IMAGE_EXT_REGEX.test(file.originalname);
  }
  return false;
};

const isAllowedVideoFile = (file) => {
  const mime = (file?.mimetype || '').toLowerCase();
  if (ALLOWED_VIDEO_MIMES.has(mime)) return true;
  if ((!mime || mime === 'application/octet-stream') && file?.originalname) {
    return ALLOWED_VIDEO_EXT_REGEX.test(file.originalname);
  }
  return false;
};

/**
 * Generates a collision-free, URL-safe filename for local disk storage.
 */
const buildUniqueFilename = (prefix, originalname = '', mimetype = '', isVideo = false) => {
  const rawExt = path.extname(originalname || '').toLowerCase();
  const validExtRegex = isVideo ? ALLOWED_VIDEO_EXT_REGEX : ALLOWED_IMAGE_EXT_REGEX;
  const fallbackMap = isVideo ? MIME_TO_VIDEO_EXT : MIME_TO_IMAGE_EXT;
  const ext = validExtRegex.test(rawExt)
    ? rawExt
    : fallbackMap[(mimetype || '').toLowerCase()] || (isVideo ? '.mp4' : '.jpg');

  const rawBase = path.basename(originalname || '', path.extname(originalname || ''));
  const safeBase =
    rawBase
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32) || (isVideo ? 'video' : 'image');

  const uniqueToken = crypto.randomBytes(6).toString('hex');
  return `${prefix}-${safeBase}-${Date.now()}-${uniqueToken}${ext}`;
};

const createDiskStorage = ({ targetDir, prefix, isVideo }) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      ensureUploadDirectories();
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      cb(null, buildUniqueFilename(prefix, file.originalname, file.mimetype, isVideo));
    },
  });

const imageUploadMiddleware = multer({
  storage: createDiskStorage({ targetDir: IMAGES_DIR, prefix: 'img', isVideo: false }),
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (isAllowedImageFile(file)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Unsupported image format (${file.originalname || file.mimetype}). Allowed: JPG, PNG, WEBP, GIF, SVG, AVIF.`
        )
      );
    }
  },
});

const videoUploadMiddleware = multer({
  storage: createDiskStorage({ targetDir: VIDEOS_DIR, prefix: 'video', isVideo: true }),
  limits: { fileSize: MAX_VIDEO_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (isAllowedVideoFile(file)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Unsupported video format (${file.originalname || file.mimetype}). Allowed: MP4, WebM, OGG, MOV, MKV.`
        )
      );
    }
  },
});

/**
 * Formats a persisted Multer disk file object into the public API response payload.
 */
const formatStoredFile = (file, subfolder) => ({
  url: `/uploads/${subfolder}/${file.filename}`,
  filename: file.filename,
  storage: 'local',
  originalName: file.originalname,
  size: file.size,
  mimetype: file.mimetype,
});

/**
 * Safely cleans up uploaded files from disk (used if a partial batch upload fails).
 */
const cleanupUploadedFiles = (files = []) => {
  for (const file of files) {
    if (file?.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // Non-fatal cleanup miss
      }
    }
  }
};

module.exports = {
  UPLOADS_BASE_DIR,
  IMAGES_DIR,
  VIDEOS_DIR,
  MAX_IMAGE_SIZE_MB,
  MAX_VIDEO_SIZE_MB,
  MAX_BATCH_IMAGES,
  ensureUploadDirectories,
  buildUniqueFilename,
  imageUploadMiddleware,
  videoUploadMiddleware,
  formatStoredFile,
  cleanupUploadedFiles,
};
