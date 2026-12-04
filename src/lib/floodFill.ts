const BORDER_DILATION = 1;
const LINE_LUMINANCE_THRESHOLD = 245;
const MAX_REGION_FRACTION = 0.8;

export function findFloodFillRegion(
  image: ImageData,
  startX: number,
  startY: number,
): Int32Array | null {
  const { data, width, height } = image;
  const area = width * height;
  const x = Math.floor(startX);
  const y = Math.floor(startY);
  if (x < 0 || y < 0 || x >= width || y >= height) return null;

  const barriers = new Uint8Array(area);
  for (let pixel = 0; pixel < area; pixel++) {
    const offset = pixel * 4;
    if (data[offset + 3] < 16) continue;
    const luminance =
      data[offset] * 0.299 +
      data[offset + 1] * 0.587 +
      data[offset + 2] * 0.114;
    if (luminance >= LINE_LUMINANCE_THRESHOLD) continue;

    const pixelX = pixel % width;
    const pixelY = Math.floor(pixel / width);
    for (
      let neighborY = Math.max(0, pixelY - BORDER_DILATION);
      neighborY <= Math.min(height - 1, pixelY + BORDER_DILATION);
      neighborY++
    ) {
      for (
        let neighborX = Math.max(0, pixelX - BORDER_DILATION);
        neighborX <= Math.min(width - 1, pixelX + BORDER_DILATION);
        neighborX++
      ) {
        barriers[neighborY * width + neighborX] = 1;
      }
    }
  }

  const start = y * width + x;
  if (barriers[start]) return null;

  const visited = new Uint8Array(area);
  const pending = new Int32Array(area);
  const maxRegion = Math.floor(area * MAX_REGION_FRACTION);
  const region = new Int32Array(maxRegion);
  let pendingCount = 0;
  let regionCount = 0;
  let touchesEdge = false;
  pending[pendingCount++] = start;
  visited[start] = 1;

  while (pendingCount) {
    const pixel = pending[--pendingCount];
    const pixelX = pixel % width;
    const pixelY = Math.floor(pixel / width);
    if (pixelX === 0 || pixelY === 0 || pixelX === width - 1 || pixelY === height - 1)
      touchesEdge = true;
    if (touchesEdge || regionCount === maxRegion) return null;
    region[regionCount++] = pixel;

    if (pixelX > 0 && !barriers[pixel - 1] && !visited[pixel - 1]) {
      visited[pixel - 1] = 1;
      pending[pendingCount++] = pixel - 1;
    }
    if (
      pixelX < width - 1 &&
      !barriers[pixel + 1] &&
      !visited[pixel + 1]
    ) {
      visited[pixel + 1] = 1;
      pending[pendingCount++] = pixel + 1;
    }
    if (pixelY > 0 && !barriers[pixel - width] && !visited[pixel - width]) {
      visited[pixel - width] = 1;
      pending[pendingCount++] = pixel - width;
    }
    if (
      pixelY < height - 1 &&
      !barriers[pixel + width] &&
      !visited[pixel + width]
    ) {
      visited[pixel + width] = 1;
      pending[pendingCount++] = pixel + width;
    }
  }

  return region.subarray(0, regionCount);
}
