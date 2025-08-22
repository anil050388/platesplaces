// src/components/apiEndpoints.js
const rawCode = import.meta.env.VITE_CODE_API_URL || "";
const rawClass = import.meta.env.VITE_CLASSIFICATION_API_URL || "";

export const CODE_ENDPOINT = rawCode.replace(/\/$/, "");            // .../taxonomy
export const CLASSIFICATION_ENDPOINT = rawClass.replace(/\/$/, ""); // .../taxonomy/search

// Non-fatal warnings so you see missing env at runtime in dev
if (!CODE_ENDPOINT) console.warn("VITE_CODE_API_URL is not set");
if (!CLASSIFICATION_ENDPOINT) console.warn("VITE_CLASSIFICATION_API_URL is not set");
