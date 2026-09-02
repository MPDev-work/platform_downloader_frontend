import { useState } from 'react';
import type { MediaInfo } from '../types';
import {
  Download,
  Clock,
  User,
  Music,
  Video,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import ProgressIndicator from './ProgressIndicator';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface MediaPreviewProps {
  media: MediaInfo;
  url: string;
  onError: (error: string) => void;
}

export default function MediaPreview({
  media,
  url,
  onError,
}: MediaPreviewProps) {
  const [type, setType] = useState<'video' | 'audio'>('video');
  const [loading, setLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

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

  const supportsAudio = ['youtube', 'tiktok'].includes(
    media.platform.toLowerCase(),
  );

  const handleDownload = async () => {
    setLoading(true);
    setJobId(null);
    setShowSuccess(false);

    try {
      const format = type === 'video' ? 'mp4' : 'mp3';

      const res = await axios.post(`${API_URL}/download`, {
        url,
        type,
        quality,
        format,
      });

      setJobId(res.data.jobId);
    } catch (err: any) {
      setLoading(false);

      onError(
        err.response?.data?.error || err.message || 'Failed to start download',
      );
    }
  };

  const handleComplete = (downloadUrl: string) => {
    setJobId(null);
    setLoading(false);

    const fullDownloadUrl = downloadUrl.startsWith('http')
      ? downloadUrl
      : `${API_URL.replace('/api', '')}${downloadUrl}`;

    const a = document.createElement('a');

    a.href = fullDownloadUrl;
    a.download = '';

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setShowSuccess(true);

    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  const handleJobError = (error: string) => {
    setJobId(null);
    setLoading(false);
    onError(error);
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) {
      return 'Unknown';
    }

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s
        .toString()
        .padStart(2, '0')}`;
    }

    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <div className="space-y-6 w-full">
        <div className="relative bg-card border border-border/50 rounded-[35px] overflow-hidden">
          <div className="flex flex-col md:flex-row">
            {/* Thumbnail */}
            <div className="w-full md:w-2/5 relative aspect-video md:aspect-auto bg-black">
              {media.thumbnail ? (
                <img
                  src={media.thumbnail}
                  alt={media.title}
                  className="w-full h-full aspect-square object-cover"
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
            <div className="w-full md:w-3/5 lg:pl-5 lg:py-2.5 lg:pr-2.5 p-2.5 flex flex-col justify-between">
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
                <div className="flex gap-2 mb-6 bg-secondary/50 p-1 rounded-full w-fit">
                  <button
                    type="button"
                    onClick={() => {
                      setType('video');
                      setQuality('best');
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      type === 'video'
                        ? 'bg-card shadow-sm text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    Video
                  </button>

                  {supportsAudio && (
                    <button
                      type="button"
                      onClick={() => {
                        setType('audio');
                        setQuality('best');
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        type === 'audio'
                          ? 'bg-card shadow-sm text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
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
                      className="w-full appearance-none bg-secondary text-foreground border border-border/50 rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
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
                type="button"
                onClick={handleDownload}
                disabled={loading || !!jobId}
                className="w-full bg-emerald-600 hover:bg-emerald-700/90 text-primary-foreground font-medium px-6 py-4 rounded-full flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Download className="w-5 h-5" />

                {loading
                  ? 'Starting Download...'
                  : type === 'video'
                    ? 'Download HD'
                    : 'Download MP3'}
              </button>
            </div>
          </div>

          {/* Download Progress */}
          <AnimatePresence>
            {jobId && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                className="overflow-hidden"
              >
                <ProgressIndicator
                  jobId={jobId}
                  onComplete={handleComplete}
                  onStatus={() => {}}
                  onProgress={() => {}}
                  onError={handleJobError}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-10 left-1/2 -translate-x-full z-[999] bg-emerald-600/90 text-white p-2.5 rounded-full flex items-center gap-2 backdrop-blur-sm"
          >
            <CheckCircle2 className="w-5 h-5" />

            <span className="font-medium">Download successful!</span>
          </motion.div>
        )}
      </AnimatePresence> */}
    </>
  );
}
