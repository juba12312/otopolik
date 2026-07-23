import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAT_PREVIEW_IMAGES } from "./configurator-cart-item";
import { products } from "./products";

function publicAssetExists(src: string) {
  return existsSync(path.join(process.cwd(), "public", src));
}

describe("storefront media assets", () => {
  it("ürün kartı, renk ve galeri görsellerini mevcut dosyalara bağlar", () => {
    const sources = products.flatMap((product) => [
      product.image,
      ...product.colors
        .map((color) => color.image)
        .filter((src): src is string => Boolean(src)),
      ...product.gallery,
    ]);

    expect(sources.filter((src) => !publicAssetExists(src))).toEqual([]);
  });

  it("oluşturucu ve sepet önizlemelerini mevcut dosyalara bağlar", () => {
    const sources = Object.values(MAT_PREVIEW_IMAGES).map(({ src }) => src);

    expect(sources.filter((src) => !publicAssetExists(src))).toEqual([]);
  });
});
