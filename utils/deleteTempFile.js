import fs from "fs";

export const deleteTempFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (err) {
    console.log(`⚠️ Failed to delete temp file: ${err.message}`);
  }
};