import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { randomUUID } from "node:crypto";
import { BadRequestException } from "@nestjs/common";

export const fileValidation = {
  image: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  document: ["application/pdf", "application/msword"],
  video: ["video/mp4", "video/quicktime"],
};

// تهيئة Cloudinary من متغيرات البيئة
cloudinary.config({
  cloud_name:"mhexqcv3",
  api_key:"245852924548252",
  api_secret:"Ag39LlJFQ174FxYoSaM-uBvlxnQ",
});

/**
 * Multer middleware باستخدام memoryStorage لتجهيز الملف في الذاكرة (Buffer)
 * ثم رفعه إلى Cloudinary داخل الـ Service أو Controller.
 */
export const cloudFileUpload = ({
  validation = fileValidation.image,
  maxSizeMB = 5,
}: {
  validation?: string[];
  maxSizeMB?: number;
} = {}) => {
  const storage = multer.memoryStorage();

  const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ): void => {
    if (!validation.includes(file.mimetype)) {
      return cb(
        new BadRequestException(`Invalid file format: ${file.mimetype}`)
      );
    }
    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSizeMB * 1024 * 1024 },
  });
};

/**
 * رفع Buffer واحد إلى Cloudinary وتحديد المجلد ونوع الملف تلقائياً
 */
export const uploadBufferToCloudinary = (
  fileBuffer: Buffer,
  folder = "general"
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const publicId = `${Date.now()}_${randomUUID()}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: "auto", // يدعم الصور، الفيديوهات، والملفات
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        if (!result) {
          return reject(new Error("Cloudinary upload returned empty result"));
        }
        resolve(result);
      }
    );

    uploadStream.end(fileBuffer);
  });
};

export { cloudinary };