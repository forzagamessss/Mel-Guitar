import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(".");
const androidResources = resolve(root, "android/app/src/main/res");
const icon = resolve(root, "assets/icon.svg");
const foreground = resolve(root, "assets/icon-foreground.svg");

const densities = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192
};

for (const [density, size] of Object.entries(densities)) {
  const directory = resolve(androidResources, `mipmap-${density}`);
  await mkdir(directory, { recursive: true });
  await sharp(icon).resize(size, size).png().toFile(resolve(directory, "ic_launcher.png"));
  await sharp(icon).resize(size, size).png().toFile(resolve(directory, "ic_launcher_round.png"));
  await sharp(foreground).resize(size * 2, size * 2).png().toFile(resolve(directory, "ic_launcher_foreground.png"));
}

await sharp(icon).resize(1024, 1024).png().toFile(resolve(root, "assets/icon.png"));
console.log("Android launcher icons generated.");
