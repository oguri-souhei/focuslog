// Document Picture-in-Picture API の型定義(標準 lib に未収録のため補完)
// https://developer.mozilla.org/en-US/docs/Web/API/Document_Picture-in-Picture_API
interface DocumentPictureInPictureOptions {
  width?: number;
  height?: number;
}

interface DocumentPictureInPicture {
  readonly window: Window | null;
  requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>;
}

interface Window {
  // 非対応ブラウザ(Firefox / Safari)では undefined
  readonly documentPictureInPicture?: DocumentPictureInPicture;
}
