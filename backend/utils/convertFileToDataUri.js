// Converts the uploaded file into a Data URI string so it can be uploaded to Cloudinary
import DataUriParser from "datauri/parser.js";
import path from "path";

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

// Convert the uploaded file into a Data URI
const convertFileToDataUri = (file) => {
  const parser = new DataUriParser();

  // Prefer originalname extension; fall back to MIME when missing
  let extName = path.extname(file.originalname || "");
  if (!extName && file.mimetype) {
    extName = MIME_TO_EXT[file.mimetype] || "";
  }

  return parser.format(extName, file.buffer);
};

export default convertFileToDataUri;
