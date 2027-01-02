
export async function compressImage(file, maxSizeKB = 200) {
  if (!file || !file.type.startsWith("image/")) return file;

  const image = new Image();
  const objectUrl = URL.createObjectURL(file);

  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    const maxDimension = 1600;

    let width = image.width;
    let height = image.height;

    if (width > maxDimension || height > maxDimension) {
      const scale = maxDimension / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0, width, height);

    let quality = 0.85;
    let blob;

    do {
      blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );

      if (blob.size <= maxSizeKB * 1024) break;

      quality -= 0.1;
    } while (quality >= 0.1);

    if (!blob || blob.size > maxSizeKB * 1024) {
      throw new Error("Image cannot be compressed to 200 KB.");
    }

    return new File(
      [blob],
      file.name.replace(/\.[^.]+$/, ".jpg"),
      { type: "image/jpeg" }
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
