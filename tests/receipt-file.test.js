import { describe, expect, it } from 'vitest';
import { detectReceiptContentType } from '../src/server/receipt-file.js';

const bytes = (...values) => new Uint8Array(values);
const ascii = (text) => new TextEncoder().encode(text);

describe('receipt file signatures', () => {
  it('detects every allowed format from its content', () => {
    expect(detectReceiptContentType(bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0))).toBe('image/jpeg');
    expect(detectReceiptContentType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0))).toBe('image/png');
    const webp = new Uint8Array(16);
    webp.set(ascii('RIFF'), 0);
    webp.set(ascii('WEBP'), 8);
    expect(detectReceiptContentType(webp)).toBe('image/webp');
    expect(detectReceiptContentType(ascii('%PDF-1.7\n'))).toBe('application/pdf');
  });

  it('rejects empty, unknown and merely renamed content', () => {
    expect(detectReceiptContentType(new Uint8Array())).toBeNull();
    expect(detectReceiptContentType(ascii('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull();
    expect(detectReceiptContentType(ascii('RIFF....WAVE'))).toBeNull();
    expect(detectReceiptContentType(ascii('not a pdf'))).toBeNull();
  });
});
