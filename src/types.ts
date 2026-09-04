export interface MediaInfo {
  platform: string;
  title: string;
  thumbnail: string;
  duration: number;
  author: string;
  formats: {
    format_id: string;
    ext: string;
    resolution: string;
    height?: number;
    width?: number;
    filesize: number;
    vcodec: string;
    acodec: string;
    quality: string;
  }[];
}
