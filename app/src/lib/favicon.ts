export function getFaviconUrl(pageUrl: string, size: number = 128): string {
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", pageUrl);
  url.searchParams.set("size", size.toString());
  return url.toString();
}

export async function convertToPng(faviconUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Use anonymous to avoid taining the canvas for CORS-enabled images
    if (!faviconUrl.startsWith('data:')) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Failed to get canvas context"));
        return;
      }
      
      // Improve scaling quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      ctx.clearRect(0, 0, 128, 128);
      ctx.drawImage(img, 0, 0, 128, 128);
      try {
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        reject(new Error("Canvas tainted: " + err));
      }
    };
    img.onerror = () => {
      reject(new Error("Failed to load favicon image: " + faviconUrl));
    };
    img.src = faviconUrl;
  });
}
