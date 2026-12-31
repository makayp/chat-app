import fs from 'fs';
import { randomUUID } from 'node:crypto';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';

// Directory to store uploads securely
const uploadDir = path.join('/data', process.env.DATA_SCOPE!, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true }); // Ensure nested dirs are created too
}

// Configure Multer storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = file.mimetype === 'image/png' ? 'png' : file.mimetype === 'image/jpeg' ? 'jpg' : 'pdf';
    cb(null, randomUUID() + '.' + ext);
  },
});

// File type filter
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  const allowedTypes = ['image/png', 'image/jpeg', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'));
  }
};

// Final upload middleware
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 10MB limit
  },
});

export default upload;
