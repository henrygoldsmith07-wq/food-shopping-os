const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff];
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d];

const startsWith = (bytes, signature, offset = 0) => signature.every(
  (byte, index) => bytes[offset + index] === byte,
);

const ascii = (bytes, offset, length) => String.fromCharCode(
  ...bytes.slice(offset, offset + length),
);

/**
 * Detect only the receipt formats the route allows. A declared MIME type is
 * not evidence: OWASP recommends checking the file signature as well. This is
 * format validation, not malware scanning.
 */
export const detectReceiptContentType = (input) => {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (startsWith(bytes, JPEG)) return 'image/jpeg';
  if (startsWith(bytes, PNG)) return 'image/png';
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    return 'image/webp';
  }
  if (startsWith(bytes, PDF)) return 'application/pdf';
  return null;
};
