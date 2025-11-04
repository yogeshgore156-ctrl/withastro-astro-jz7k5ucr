/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  readonly RAZORPAY_KEY_ID: string;
  readonly RAZORPAY_KEY_SECRET: string;
  readonly PUBLIC_RAZORPAY_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
