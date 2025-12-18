import fs from "node:fs";

export const deleteLocalFile = (file) => {
  const filePath = typeof file === "string" ? file : file?.path;
  if (!filePath) return;

  if (!fs.existsSync(filePath)) {
    // console.warn("File not found, skipping delete:", filePath);
    return;
  }

  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`Error deleting file at ${filePath}:`, err.message);
    }
  });
};

