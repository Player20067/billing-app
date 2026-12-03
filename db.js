// db.js - Shared connector for database.zip
const PortalDB = (() => {
  const ZIP_PATH = 'database.zip';
  let zipInstance = null;

  async function loadZip() {
    if (zipInstance) return zipInstance;

    const response = await fetch(ZIP_PATH, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Unable to fetch ${ZIP_PATH} (HTTP ${response.status})`);
    }

    const buffer = await response.arrayBuffer();
    zipInstance = await JSZip.loadAsync(buffer);
    return zipInstance;
  }

  async function readJSON(fileName) {
    const zip = await loadZip();

    // 1. Try exact match first
    let file = zip.file(fileName);

    // 2. If not at root, search inside subfolders (case-insensitive)
    if (!file) {
      const target = fileName.toLowerCase();
      const matchedPath = Object.keys(zip.files).find(path => {
        const entry = zip.files[path];
        if (entry.dir) return false;
        const baseName = path.split('/').pop().toLowerCase();
        return baseName === target;
      });
      if (matchedPath) file = zip.file(matchedPath);
    }

    if (!file) {
      const foundFiles = Object.keys(zip.files).join(', ') || 'empty zip';
      throw new Error(`"${fileName}" not found inside ${ZIP_PATH}. Files actually inside ZIP: [ ${foundFiles} ]`);
    }

    const text = await file.async('string');
    return JSON.parse(text);
  }

  return { readJSON };
})();