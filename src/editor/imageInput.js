export const MAX_LOCAL_IMAGE_BYTES = 8 * 1024 * 1024;

export function isImageFile(file) {
  return Boolean(file && typeof file.type === "string" && file.type.startsWith("image/"));
}

export function filenameToAlt(name) {
  return String(name || "image")
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim() || "image";
}

export function readImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      reject(new Error("Only image files can be inserted."));
      return;
    }
    if (file.size > MAX_LOCAL_IMAGE_BYTES) {
      reject(
        new Error(
          "That image is larger than 8 MB. Use a smaller file or paste an image URL instead.",
        ),
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        src: String(reader.result || ""),
        alt: filenameToAlt(file.name),
        size: file.size,
      });
    };
    reader.onerror = () => reject(new Error("The image file could not be read."));
    reader.readAsDataURL(file);
  });
}

export async function readFirstImageFile(fileList) {
  const files = Array.from(fileList || []);
  const image = files.find(isImageFile);
  if (!image) return null;
  return readImageFile(image);
}
