// Keep JSON-LD data inside its script element even when text contains HTML.
export const serializeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
