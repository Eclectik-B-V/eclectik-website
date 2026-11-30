/// <reference types="vite/client" />

interface ImportMetaEnv {
  // "2027" zet de testsite aan op een andere host, bijvoorbeeld op localhost.
  readonly VITE_SITE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
