/// <reference types="astro/client" />
type CfRuntime = import("@astrojs/cloudflare").Runtime;
declare namespace App {
  interface Locals extends CfRuntime {
    admin?: { userId: number; email: string };
  }
}
