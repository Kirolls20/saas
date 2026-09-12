/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  /** "false" switches the dashboard service from mock data to the real API. */
  readonly VITE_USE_MOCK_API?: string
  /** "true" makes the mock return a brand-new business with no trading history. */
  readonly VITE_MOCK_EMPTY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
