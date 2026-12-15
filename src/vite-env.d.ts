/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GALFOLD_CONTACT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
