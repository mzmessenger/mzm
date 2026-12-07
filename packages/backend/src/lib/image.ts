import { imageSizeFromFile } from 'image-size/fromFile'

export const sizeOf = async (path: string) => {
  const dimensions = await imageSizeFromFile(path)
  return { width: dimensions.width, height: dimensions.height }
}
