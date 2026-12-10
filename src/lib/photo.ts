/** Client-side compression before upload: resize to at most `maxDim` on the
 * longer side and re-encode as JPEG, so a seller's 4000×3000 phone photo
 * doesn't become a multi-MB Storage write (and so EXIF/location data, which
 * canvas re-encoding drops, never leaves the phone). Matches the ~200 KB
 * target the prototype's own build notes call for. */
export async function compressImage(
  file: File,
  maxDim = 1280,
  quality = 0.72
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(bitmap, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Compression failed"))),
      "image/jpeg",
      quality
    );
  });
}
