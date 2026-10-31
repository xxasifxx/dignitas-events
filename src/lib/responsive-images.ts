import { catalogueImages } from "@/assets/responsive/catalogue-images";

const images = new Map(catalogueImages.map((image) => [image.original, image]));
export function responsiveImage(src: string) { return images.get(src); }