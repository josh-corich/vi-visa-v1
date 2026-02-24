/**
 * Server-side passport reader — re-exports parser utilities.
 * All OCR is handled client-side via tesseract.js in the browser.
 */

export { type MrzData } from "./mrz-parser"
export { findMrzLines, parseMrz, extractFromRawText } from "./mrz-parser"
