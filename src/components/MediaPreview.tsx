import { useState } from 'react';
import { useState, useMemo } from 'react';
import type { MediaInfo } from '../types';
import { Download, Clock, User, Music, Video, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import ProgressIndicator from './ProgressIndicator';

import { API_URL, API_BASE_URL } from '../config/api';

interface MediaPreviewProps {
  media: MediaInfo;
  url: string;
  onError: (error: string) => void;
}

const ALL_VIDEO_QUALITIES = [
  { value: '2160p', label: '2160p (4K)', height: 2160 },
  { value: '1440p', label: '1440p (2K)', height: 1440 },
  { value: '1080p', label: '1080p (HD)', height: 1080 },
  { value: '720p', label: '720p (HD)', height: 720 },
  { value: '480p', label: '480p', height: 480 },
  { value: '360p', label: '360p', height: 360 },
];

export default function MediaPreview({
  media,
  url,
  onError,
}: MediaPreviewProps) {
  const [type, setType] = useState<'video' | 'audio'>('video');
  const [loading, setLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);

  const videoQualities = [
    { value: '2160p', label: '2160p (4K)' },
    { value: '1440p', label: '1440p (2K)' },
    { value: '1080p', label: '1080p (HD)' },
    { value: '720p', label: '720p (HD)' },
    { value: '480p', label: '480p' },
    { value: '360p', label: '360p' },
  ];
  // Dynamically calculate only the resolutions that actually exist for this video
  const videoQualities = useMemo(() => {
    if (
      !media.formats ||
      !Array.isArray(media.formats) ||
      media.formats.length === 0
    ) {
      return ALL_VIDEO_QUALITIES.filter((q) => q.height <= 1080);
    }

    let maxHeight = 0;
    for (const f of media.formats) {
      if (typeof f.height === 'number' && f.height > 0) {
        const h = f.height;
        const w = f.width;
        // For vertical videos (e.g. 720x1280), short side corresponds to resolution
        const effective = w && h && h > w ? w : h;
        if (effective > maxHeight) maxHeight = effective;
      } else if (f.quality && typeof f.quality === 'string') {
        const match = f.quality.match(/^(\d+)p$/);
        if (match) {
          const val = parseInt(match[1], 10);
          if (val > maxHeight) maxHeight = val;
        }
      } else if (f.resolution && typeof f.resolution === 'string') {
        const parts = f.resolution.split('x');
        if (parts.length === 2) {
          const w = parseInt(parts[0], 10);
          const h = parseInt(parts[1], 10);
          if (!isNaN(w) && !isNaN(h)) {
            const effective = h > w ? w : h;
            if (effective > maxHeight) maxHeight = effective;
          }
        }
      }
    }

    // Default to 1080p if unable to detect
    if (maxHeight === 0) {
      maxHeight = 1080;
    }

    // Filter qualities so only real available resolutions up to max are shown
    const available = ALL_VIDEO_QUALITIES.filter((q) => q.height <= maxHeight);
    return available.length > 0
      ? available
      : ALL_VIDEO_QUALITIES.filter((q) => q.height <= 1080);
  }, [media.formats]);

  const audioQualities = ['320 kbps', '256 kbps', '192 kbps', '128 kbps'];

  const [quality, setQuality] = useState('best');

  const supportsAudio = ['youtube', 'tiktok'].includes(
    media.platform.toLowerCase(),
  );

  const handleDownload = async () => {
    setLoading(true);
    setJobId(null);

    try {
      const format = type === 'video' ? 'mp4' : 'mp3';

      const res = await axios.post(`${API_URL}/download`, {
        url,
        type,
        quality,
        format,
      });

      setJobId(res.data.jobId);
    } catch (err: unknown) {
      setLoading(false);

      let errorMessage = 'Failed to start download';
      if (axios.isAxiosError(err)) {
        const errData =
          err.response?.data?.error ??
          err.response?.data?.message ??
          err.response?.data;
        if (typeof errData === 'string') {
          errorMessage = errData;
        } else if (
          errData &&
          typeof errData === 'object' &&
          'message' in errData
        ) {
          errorMessage = String((errData as any).message);
        } else if (err.message) {
          errorMessage = err.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      onError(errorMessage);
    }
  };

  const handleComplete = (downloadUrl: string) => {
    setJobId(null);
    setLoading(false);

    const normalizedPath = downloadUrl.startsWith('/')
      ? downloadUrl
      : `/${downloadUrl}`;
    const fullDownloadUrl = downloadUrl.startsWith('http')
      ? downloadUrl
      : `${API_BASE_URL}${normalizedPath}`;

    // Invisible direct download anchor without target="_blank" to prevent about:blank on Brave/mobile
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = fullDownloadUrl;
    const targetExt = type === 'audio' ? '.mp3' : '.mp4';
    const cleanMediaTitle = (media.title || 'video')
      .replace(/[/\\?%*:|"<>]/g, '')
      .trim();
    a.download = `${cleanMediaTitle || 'video'}${targetExt}`;
    a.target = '_blank';

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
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
        <div className="relative overflow-hidden rounded-[35px] bg-[#111114] border border-white/10 shadow-2xl">
          <div className="flex flex-col md:flex-row">
            <div className="w-full md:w-5/12 relative aspect-video md:aspect-auto min-h-[220px] bg-black overflow-hidden flex items-center justify-center">
              {media.thumbnail ? (
                <img
                  src={media.thumbnail}
                  alt={media.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No Thumbnail
                </div>
              )}

              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/80 backdrop-blur-md px-2.5 py-1 text-xs font-medium text-white shadow">
                <Clock className="w-3.5 h-3.5 text-red-400" />
                {formatDuration(media.duration)}
              </div>

              <div className="absolute left-3 top-3 rounded-full bg-black/80 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white capitalize shadow border border-white/10">
                {media.platform}
              </div>
            </div>

            <div className="flex w-full flex-col justify-between p-5 md:w-3/5">
              <div>
                <h2 className="mb-2 line-clamp-2 text-xl font-semibold">
                  {media.title || 'Unknown Title'}
                </h2>

                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <User className="w-4 h-4" />

                  <span className="text-sm font-normal">
                    {media.author || 'Unknown Author'}
                  </span>
                </div>

                <div className="mb-6 flex w-fit gap-2 rounded-full bg-white/5 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setType('video');
                      setQuality('best');
                    }}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-500 ease-out ${
                      type === 'video'
                        ? 'bg-white text-black'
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
                      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-500 ease-out ${
                        type === 'audio'
                          ? 'bg-white text-black'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Music className="w-4 h-4" />
                      Audio (MP3)
                    </button>
                  )}
                </div>

                <div className="space-y-2 mb-6">
                  <label className="text-sm font-normal text-muted-foreground">
                    Select Quality
                  </label>

                  <div className="relative">
                    <select
                      value={quality}
                      onChange={(e) => setQuality(e.target.value)}
                      className="w-full cursor-pointer appearance-none rounded-full border border-gray-300 bg-black px-4 py-3 text-foreground outline-none transition-all duration-500 ease-out focus:border-white"
                    >
                      <option className="bg-black text-white" value="best">
                        Best Available (Recommended)
                      </option>

                      {type === 'video'
                        ? videoQualities.map((q) => (
                            <option
                              className="bg-black text-white"
                              key={q.value}
                              value={q.value}
                            >
                              {q.label}
                            </option>
                          ))
                        : audioQualities.map((q) => (
                            <option
                              className="bg-black text-white"
                              key={q}
                              value={q}
                            >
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
                className="flex w-full items-center justify-center gap-2 rounded-full bg-red-500 px-6 py-4 text-sm font-semibold text-white transition-all duration-500 ease-out hover:bg-red-400 disabled:opacity-50"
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
    </>
  );
}
