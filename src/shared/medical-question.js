/**
 * Questions that are about a person's health rather than about food.
 *
 * One vocabulary, two callers:
 *
 *   - the server's routing guard (`server/classify-deterministic.js`) uses it
 *     so a probabilistic label is never the authority on anything medical;
 *   - the client relay gate (`lib/ai-relay.js`) uses it so the same questions
 *     are answered on this device and never offered to the server relay.
 *
 * They drifted once. The client's list named the nutrition vocabulary but not
 * the clinical one, so "I'm coeliac — what bread should I buy?" matched the
 * shopping task and its text left the device. The pattern lives here so the
 * two gates cannot disagree about what "health" means.
 *
 * Deliberately generous: a false positive costs an on-device answer, a false
 * negative sends somebody's diagnosis to a model provider.
 */
export const MEDICAL_QUESTION = /allerg|anaphyla|intoleran|coeliac|celiac|diabet|medic|doctor|nurse|prescri|pregnan|breastfeed|blood pressure|cholesterol|heart condition|kidney|iron level|vitamin d level|supplement dose|safe to eat|food poisoning|past its date|use.?by|sell.?by|is (?:this|it)\b[^?.]{0,40}(?:safe|edible|still good|still ok|gone off|gone bad)\b/i;
