import { copyFile, cp, mkdir } from "node:fs/promises";

await mkdir("dist", { recursive: true });
await copyFile("index.html", "dist/index.html");
await cp("public", "dist", { recursive: true });
console.log("GALFOLD static research monograph built in dist/.");
