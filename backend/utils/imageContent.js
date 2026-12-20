const startsWith = (buffer, bytes, offset = 0) =>
  buffer.length >= offset + bytes.length &&
  bytes.every((byte, i) => buffer[offset + i] === byte);

const ascii = (buffer, start, end) => buffer.toString("latin1", start, end);

const HEIF_BRANDS = new Set([
  "avif", "avis", "heic", "heix", "heim", "heis", "hevc", "hevx", "mif1", "msf1",
]);

/** Recognises an image by its first 16 bytes, whatever the client claims. */
export function isImageContent(header) {
  if (startsWith(header, [0xff, 0xd8, 0xff])) return true; // JPEG
  if (startsWith(header, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return true; // PNG
  }
  if (["GIF87a", "GIF89a"].includes(ascii(header, 0, 6))) return true;
  if (ascii(header, 0, 4) === "RIFF" && ascii(header, 8, 12) === "WEBP") {
    return true;
  }
  return ascii(header, 4, 8) === "ftyp" && HEIF_BRANDS.has(ascii(header, 8, 12));
}
