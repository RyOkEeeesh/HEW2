import "server-only";
import { readFile } from "fs/promises";
import { join } from "path";
export const getImage = async (_imagePath: string[]) => {
  try {
    const imagePath = join(process.cwd(), ..._imagePath);
    const imageBuffer = await readFile(imagePath);
    const ext = imagePath.split(".").pop()?.toLowerCase();
    const mimeType =
      ext === "png"
        ? "image/png"
        : ext === "jpg" || ext === "jpeg"
        ? "image/jpeg"
        : ext === "gif"
        ? "image/gif"
        : ext === "webp"
        ? "image/webp"
        : "image/jpeg";

    // Base64エンコード
    const base64Image = imageBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    return {
      error: null,
      data: dataUrl,
    };
  } catch (err) {
    return {
      error: `${err}`,
      data: null,
    };
  }
};
