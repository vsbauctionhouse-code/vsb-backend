import path from "path";
import fs from "fs";

/**
 * Save file(s) inside public/uploads/<type>/
 * @param {Object|Array} file - req.files.<fieldName>
 * @param {String} type - category | subcategory | user | seller | product etc
 * @returns {String|Array<String>} relative path(s) to store in DB
 */
export async function saveFile(file, type) {
  if (!file) return null;

  const uploadDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    type
  );

  // create directory if not exists
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // ✅ normalize to array (important part)
  const files = Array.isArray(file) ? file : [file];

  const savedPaths = [];

  for (const f of files) {
    const fileName = `${Date.now()}-${Math.floor(
      Math.random() * 1e9
    )}${path.extname(f.name)}`;

    const fullPath = path.join(uploadDir, fileName);

    await f.mv(fullPath);

    savedPaths.push(`/uploads/${type}/${fileName}`);
  }

  // ✅ keep OLD behavior intact
  return Array.isArray(file) ? savedPaths : savedPaths[0];
}
