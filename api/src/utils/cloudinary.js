
import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImage = async (filePath) => {
  try {
    if (!filePath) {
      throw new Error("Image file path is missing");
    }

    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });

    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    throw error;
  } finally {
    if (filePath) {
      await fs.unlink(filePath).catch((error) => {
        if (error.code !== "ENOENT") {
          console.error("Temporary file cleanup failed:", error);
        }
      });
    }
  }
};

export default uploadImage;
