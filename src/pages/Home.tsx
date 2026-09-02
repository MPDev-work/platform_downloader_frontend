import { useState } from 'react';
import { Search, Loader2, X, AlertCircle, Video } from 'lucide-react';
import axios from 'axios';
import MediaPreview from '../components/MediaPreview';
import ProgressIndicator from '../components/ProgressIndicator';
import { motion, AnimatePresence } from 'framer-motion';
import type { MediaInfo } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mediaInfo, setMediaInfo] = useState<MediaInfo | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatus, setDownloadStatus] = useState<string>('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.error('Failed to read clipboard', err);
    }
  };

  const clearUrl = () => {
    setUrl('');
    setMediaInfo(null);
    setError(null);
    setJobId(null);
    setDownloadUrl(null);
  };

  const fetchMediaInfo = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setMediaInfo(null);
    setJobId(null);
    setDownloadUrl(null);

    try {
      const res = await axios.post(`${API_URL}/media/info`, { url });
      setMediaInfo(res.data);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          'Failed to retrieve media information. Please verify the URL and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 flex flex-col items-center">
      <div className="text-center max-w-3xl mb-12 animate-slide-up">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
          Download Videos From Your Favorite Platforms
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground">
          Fast, simple downloads in the highest available quality.
        </p>
      </div>

      <div className="w-full max-w-2xl bg-card border border-border/50 rounded-2xl p-2 shadow-2xl animate-fade-in relative z-10 flex flex-col sm:flex-row gap-2 sm:gap-0">
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchMediaInfo()}
            placeholder="Paste video URL here..."
            className="w-full bg-transparent text-foreground pl-6 pr-14 py-4 sm:py-5 text-base sm:text-lg outline-none placeholder:text-muted-foreground"
          />
          <AnimatePresence>
            {url && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={clearUrl}
                className="absolute flex justify-center items-center right-4 p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <div className="flex gap-2 sm:p-2">
          {!url && (
            <button
              onClick={handlePaste}
              className="flex-1 sm:flex-none px-6 py-3 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-medium rounded-xl transition-colors"
            >
              Paste
            </button>
          )}
          <button
            onClick={fetchMediaInfo}
            disabled={loading || !url.trim()}
            className="flex-1 sm:flex-none justify-center px-8 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary text-primary-foreground font-medium rounded-xl transition-colors flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'Download'
            )}
          </button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex items-center gap-3 text-destructive bg-destructive/10 px-6 py-4 rounded-xl border border-destructive/20 w-full max-w-2xl"
        >
          <AlertCircle className="w-5 h-5" />
          <p>{error}</p>
        </motion.div>
      )}

      {!mediaInfo && !loading && !error && (
        <div className="mt-16 flex gap-8 text-muted-foreground opacity-50 justify-center flex-wrap animate-fade-in">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5" /> <span>YouTube</span>
          </div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5" /> <span>TikTok</span>
          </div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5" /> <span>Instagram</span>
          </div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5" /> <span>Twitter</span>
          </div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5" /> <span>Facebook</span>
          </div>
        </div>
      )}

      {mediaInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 w-full max-w-4xl"
        >
          <MediaPreview
            media={mediaInfo}
            url={url}
            onJobStart={setJobId}
            onError={setError}
            isProcessing={!!jobId && !downloadUrl}
          />
        </motion.div>
      )}

      {jobId && !downloadUrl && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 w-full max-w-4xl"
        >
          <ProgressIndicator
            jobId={jobId}
            onComplete={(url) => setDownloadUrl(url)}
            onStatus={setDownloadStatus}
            onProgress={setDownloadProgress}
            onError={setError}
          />
        </motion.div>
      )}

      {downloadUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 flex justify-center w-full max-w-4xl"
        >
          <a
            href={`${API_URL.replace('/api', '')}${downloadUrl}`}
            download
            onClick={() => setTimeout(clearUrl, 500)}
            className="px-12 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl text-lg shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
          >
            Download File
          </a>
        </motion.div>
      )}
    </div>
  );
}
