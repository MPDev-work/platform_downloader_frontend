import { useState, useMemo } from 'react';
import type { MediaInfo } from '../types';
import { Download, Clock, User, Music, Video, ChevronDown } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface MediaPreviewProps {
  media: MediaInfo;
  url: string;
  onJobStart: (jobId: string) => void;
  onError: (error: string) => void;
  isProcessing?: boolean;
}

export default function MediaPreview({
  media,
  url,
  onJobStart,
  onError,
  isProcessing,
}: MediaPreviewProps) {
  const [type, setType] = useState<'video' | 'audio'>('video');
  const [loading, setLoading] = useState(false);

  // Quality options mapping
  const videoQualities = [
    { value: '2160p', label: '2160p (4K)' },
    { value: '1440p', label: '1440p (2K)' },
    { value: '1080p', label: '1080p (HD)' },
    { value: '720p', label: '720p (HD)' },
    { value: '480p', label: '480p' },
    { value: '360p', label: '360p' },
  ];
  const audioQualities = ['320 kbps', '256 kbps', '192 kbps', '128 kbps'];

  const [quality, setQuality] = useState('best');

  // Check if audio extraction is supported (YouTube/TikTok mainly)
  const supportsAudio = ['youtube', 'tiktok'].includes(
    media.platform.toLowerCase(),
  );

  const handleDownload = async () => {
    if (isProcessing) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/download`, {
        url,
        type,
        quality,
        format: type === 'video' ? 'mp4' : 'mp3',
      });
      onJobStart(res.data.jobId);
    } catch (err: any) {
      onError(err.response?.data?.error || 'Failed to start download');
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return 'Unknown';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0)
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-xl">
      <div className="flex flex-col md:flex-row">
        {/* Thumbnail */}
        <div className="w-full md:w-2/5 relative aspect-video md:aspect-auto bg-black">
          {media.thumbnail ? (
            <img
              src={media.thumbnail}
              alt={media.title}
              className="w-full h-full object-cover opacity-90"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Thumbnail
            </div>
          )}
          <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-medium text-white flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {formatDuration(media.duration)}
          </div>
          <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-medium text-white capitalize">
            {media.platform}
          </div>
        </div>

        {/* Info & Controls */}
        <div className="w-full md:w-3/5 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold line-clamp-2 mb-2">
              {media.title || 'Unknown Title'}
            </h2>
            <div className="flex items-center gap-2 text-muted-foreground mb-6">
              <User className="w-4 h-4" />
              <span className="text-sm font-medium">
                {media.author || 'Unknown Author'}
              </span>
            </div>

            {/* Type Selector */}
            <div className="flex gap-2 mb-6 bg-secondary/50 p-1 rounded-xl w-fit">
              <button
                onClick={() => {
                  setType('video');
                  setQuality('best');
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${type === 'video' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Video className="w-4 h-4" />
                Video
              </button>
              {supportsAudio && (
                <button
                  onClick={() => {
                    setType('audio');
                    setQuality('best');
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${type === 'audio' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <Music className="w-4 h-4" />
                  Audio (MP3)
                </button>
              )}
            </div>

            {/* Quality Selector */}
            <div className="space-y-2 mb-6">
              <label className="text-sm font-medium text-muted-foreground">
                Select Quality
              </label>
              <div className="relative">
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="w-full appearance-none bg-secondary text-foreground border border-border/50 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                >
                  <option value="best">Best Available (Recommended)</option>
                  {type === 'video'
                    ? videoQualities.map((q) => (
                        <option key={q.value} value={q.value}>
                          {q.label}
                        </option>
                      ))
                    : audioQualities.map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          <button
            onClick={handleDownload}
            disabled={loading || isProcessing}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-6 py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            {loading
              ? 'Preparing...'
              : isProcessing
                ? 'Processing...'
                : type === 'video'
                  ? 'Download HD'
                  : 'Download MP3'}
          </button>
        </div>
      </div>
    </div>
  );
}
