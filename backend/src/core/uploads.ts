import { BadRequestException } from '@nestjs/common';
import { existsSync, mkdirSync, unlink } from 'fs';
import { diskStorage } from 'multer';
import { extname, join, normalize, sep } from 'path';
import { randomUUID } from 'crypto';
import { Request } from 'express';
import { Plain } from './request.dto';
import { publicBaseUrl, uploadRoot } from './env';

export const IMAGE_FOLDERS = {
  events: 'images/events',
  faculty: 'images/faculty',
  gallery: 'images/gallery',
  successStories: 'images/success-stories',
  achievements: 'images/achievements',
  blocks: 'images/blocks',
  principal: 'images/principal',
} as const;

export const NOTICES_FOLDER = 'documents/notices';
export const DEPARTMENT_DOCS_FOLDER = 'documents/departments';

export const DOCUMENT_SECTIONS = [
  'magazines',
  'mentors-list',
  'forms-download',
  'mandatory-disclosure',
  'tpc-newsletter',
  'safe-working',
  'eoa',
] as const;

export type DocumentSection = (typeof DOCUMENT_SECTIONS)[number];

export const documentFolder = (section: DocumentSection) =>
  `documents/${section}`;

export const MAX_PDF_SIZE = 20 * 1024 * 1024;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type FolderResolver = string | ((req: Request) => string);

const createDiskStorage = (folder: FolderResolver) =>
  diskStorage({
    destination: (req, _file, cb) => {
      try {
        const dir = join(
          uploadRoot(),
          typeof folder === 'function' ? folder(req) : folder,
        );
        mkdirSync(dir, { recursive: true });
        cb(null, dir);
      } catch (err) {
        cb(err as Error, '');
      }
    },
    filename: (_req, file, cb) =>
      cb(null, `${randomUUID()}${EXTENSIONS[file.mimetype] ?? ''}`),
  });

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'application/pdf': '.pdf',
};

const IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png'];

const imageFilter = (_req, file, cb) =>
  IMAGE_MIMES.includes(file.mimetype)
    ? cb(null, true)
    : cb(
        new BadRequestException('Only jpg, jpeg and png images are allowed'),
        false,
      );

const pdfFilter = (_req, file, cb) =>
  file.mimetype === 'application/pdf' &&
  extname(file.originalname).toLowerCase() === '.pdf'
    ? cb(null, true)
    : cb(new BadRequestException('Only PDF files are allowed'), false);

export const imageUploadOptions = (folder: FolderResolver) => ({
  storage: createDiskStorage(folder),
  fileFilter: imageFilter,
  limits: { fileSize: MAX_IMAGE_SIZE },
});

export const pdfUploadOptions = (folder: FolderResolver) => ({
  storage: createDiskStorage(folder),
  fileFilter: pdfFilter,
  limits: { fileSize: MAX_PDF_SIZE },
});

export const toPublicPath = (folder: string, filename: string) =>
  `/uploads/${folder}/${filename}`;

export const uploadedPath = (folder: string, file?: Express.Multer.File) =>
  file ? toPublicPath(folder, file.filename) : undefined;

export const requiredUploadPath = (
  folder: string,
  file: Express.Multer.File | undefined,
  what = 'Image file',
) => {
  if (!file) throw new BadRequestException(`${what} is required`);
  return toPublicPath(folder, file.filename);
};

export const toAbsoluteUrl = (publicPath?: string | null) => {
  if (!publicPath) return null;
  if (/^https?:\/\//i.test(publicPath)) return publicPath;
  return `${publicBaseUrl()}${publicPath}`;
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Rich HTML stores its own uploads as relative paths, so it keeps working when
// the API address changes. Links to this API (or a local dev server) are made
// relative on save and absolute again when served.
export const htmlToRelativeUrls = (html: string) => {
  const hosts = [escapeRegExp(publicBaseUrl()), 'https?://localhost(?::\\d+)?'];
  const pattern = new RegExp(
    `((?:src|href)=["'])(?:${hosts.join('|')})(/uploads/)`,
    'gi',
  );
  return html.replace(pattern, '$1$2');
};

export const htmlToAbsoluteUrls = (html: string) =>
  html.replace(/((?:src|href)=["'])(\/uploads\/)/gi, `$1${publicBaseUrl()}$2`);

export const withFileUrls = <T extends Plain>(doc: T, ...fields: string[]) => ({
  ...doc,
  ...Object.fromEntries(
    fields.map((field) => [field, toAbsoluteUrl(doc[field] as string)]),
  ),
});

export const deleteRequestUploads = (req: Request) => {
  const files: Express.Multer.File[] = [];
  if (req?.file) files.push(req.file);
  if (Array.isArray(req?.files)) files.push(...req.files);
  else if (req?.files && typeof req.files === 'object')
    Object.values(req.files).forEach((list) => files.push(...list));
  files.forEach((file) => {
    if (file?.path)
      unlink(file.path, (err) => {
        if (err && err.code !== 'ENOENT')
          console.error('Error deleting upload:', err.message);
      });
  });
};

export const deleteReplacedFiles = (
  before: Plain | null | undefined,
  after: Plain | null | undefined,
  fields: string[],
) => {
  if (!before) return;
  fields.forEach((field) => {
    if (before[field] && before[field] !== after?.[field])
      deleteUploadedFile(before[field] as string);
  });
};

export const deleteUploadedFile = (publicPath?: string | null) => {
  if (!publicPath) return;
  const idx = publicPath.indexOf('/uploads/');
  if (idx === -1) return;
  const relative = normalize(publicPath.slice(idx + '/uploads/'.length));
  const root = uploadRoot();
  const full = join(root, relative);
  if (!full.startsWith(root + sep) || !existsSync(full)) return;
  unlink(full, (err) => {
    if (err) console.error('Error deleting file:', err.message);
  });
};
