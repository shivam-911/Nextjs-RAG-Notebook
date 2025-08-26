export const SUPPORTED_FILE_TYPES = {
  "application/pdf": {
    extension: ".pdf",
    name: "PDF Document",
    maxSize: 10 * 1024 * 1024, // 10MB
  },
  "image/svg+xml": {
    extension: ".svg",
    name: "SVG Image",
    maxSize: 5 * 1024 * 1024, // 5MB
  },
};

export const CHUNK_SETTINGS = {
  maxSize: 800,
  overlap: 100,
  minSize: 100,
};

export const EMBEDDING_SETTINGS = {
  model: "text-embedding-3-small", // OpenAI embedding model
  dimensions: 1536, // Vector dimension of this model
  batchSize: 100,
};

export const SEARCH_SETTINGS = {
  defaultLimit: 5,
  maxLimit: 20,
  scoreThreshold: 0.7,
};

export const API_LIMITS = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  maxFilesPerUpload: 10,
  maxUrlContentLength: 1000000, // 1MB of text content
  requestTimeout: 30000, // 30 seconds
};

export const UI_CONSTANTS = {
  maxChatMessages: 100,
  maxDocumentNameLength: 100,
  debounceDelay: 300,
};
