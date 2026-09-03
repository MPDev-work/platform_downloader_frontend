import { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Check,
  Clipboard,
  Download,
  FileVideo,
  Link2,
  Loader2,
  Music2,
  Play,
  X,
} from 'lucide-react';
import axios from 'axios';
import MediaPreview from '../components/MediaPreview';
import { AnimatePresence, motion } from 'framer-motion';
import type { MediaInfo } from '../types';

import { API_URL } from '../config/api';
const platforms = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'X / Twitter'];

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mediaInfo, setMediaInfo] = useState<MediaInfo | null>(null);
  const handlePaste = async () => {
    try {
      setUrl(await navigator.clipboard.readText());
    } catch {
      setError('Clipboard access is unavailable. Paste the link manually.');
    }
  };
  const clearUrl = () => {
    setUrl('');
    setMediaInfo(null);
    setError(null);
  };
  const extractErrorMessage = (err: unknown): string => {
    if (typeof err === 'string') return err;
    if (!err) return 'We could not read that link. Check it and try again.';
    if (axios.isAxiosError(err)) {
      const data = err.response?.data;
      if (typeof data === 'string') return data;
      if (data && typeof data === 'object') {
        const errorVal = (data as any).error ?? (data as any).message;
        if (typeof errorVal === 'string') return errorVal;
        if (errorVal && typeof errorVal === 'object' && 'message' in errorVal) {
          return String((errorVal as any).message);
        }
      }
      return (
        err.message || 'We could not read that link. Check it and try again.'
      );
    }
    if (err instanceof Error) return err.message;
    if (typeof err === 'object' && 'message' in err) {
      return String((err as any).message);
    }
    return 'We could not read that link. Check it and try again.';
  };

  const fetchMediaInfo = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setMediaInfo(null);
    try {
      const res = await axios.post(`${API_URL}/media/info`, { url });
      setMediaInfo(res.data);
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="overflow-hidden">
      <section
        id="downloader"
        className="page-grid relative isolate px-5 pb-16 pt-14 sm:pb-24 sm:pt-20"
      >
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[440px] w-[680px] -translate-x-1/2 rounded-full bg-red-500/10 blur-[130px]" />
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Fast, clean, and built for your links
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-[1.08] tracking-[-0.05em] sm:text-6xl">
            Save the videos you want,{' '}
            <span className="text-red-500">without the noise.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Paste a public video link, choose your format, and download in
            moments.
          </p>
          <div className="mx-auto mt-9 max-w-3xl rounded-[35px] bg-[#111114] p-2.5 text-left sm:p-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex min-w-0 flex-1 items-center rounded-[25px] bg-white/[0.055]">
                <Link2
                  className="ml-4 h-5 w-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchMediaInfo()}
                  placeholder="Paste a video link here"
                  aria-label="Video link"
                  className="min-w-0 flex-1 bg-transparent px-3 py-4 text-sm outline-none placeholder:text-zinc-500 sm:text-base"
                />
                {url && (
                  <button
                    onClick={clearUrl}
                    className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-all duration-500 ease-out hover:bg-white/10 hover:text-white"
                    aria-label="Clear link"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex gap-2.5">
                <button
                  onClick={handlePaste}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-3 text-sm font-semibold transition-all duration-500 ease-out hover:bg-white/20 sm:flex-none"
                >
                  <Clipboard className="h-4 w-4" aria-hidden="true" />
                  Paste
                </button>
                <button
                  onClick={fetchMediaInfo}
                  disabled={loading || !url.trim()}
                  className="inline-flex flex-[1.5] items-center justify-center gap-2 rounded-full bg-red-500 px-5 py-3 text-sm font-semibold text-white transition-all duration-500 ease-out hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowDown className="h-4 w-4" />
                  )}
                  Get video
                </button>
              </div>
            </div>
            <p className="px-2 pb-1 pt-3 text-center text-xs text-zinc-500">
              By continuing, you confirm you have the rights or permission to
              download this content.
            </p>
          </div>
          <div
            id="platforms"
            className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-zinc-500"
          >
            {platforms.map((platform) => (
              <span key={platform} className="flex items-center gap-1.5">
                <Check
                  className="h-3.5 w-3.5 text-red-500"
                  aria-hidden="true"
                />
                {platform}
              </span>
            ))}
          </div>
        </div>
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto mt-5 flex max-w-3xl items-center gap-2.5 rounded-[25px] bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              {error}
              {typeof error === 'string'
                ? error
                : (error as any)?.message || 'An unexpected error occurred.'}
            </motion.div>
          )}
        </AnimatePresence>
        {mediaInfo && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-8 max-w-4xl"
          >
            <MediaPreview media={mediaInfo} url={url} onError={setError} />
            <MediaPreview
              media={mediaInfo}
              url={url}
              onError={(err) => setError(extractErrorMessage(err))}
            />
          </motion.div>
        )}
      </section>
      {!mediaInfo && !loading && (
        <section
          id="how-it-works"
          className="mx-auto max-w-6xl px-5 py-10 sm:py-16 lg:px-0"
        >
          <div className="mb-8 flex items-end justify-between gap-5">
            <div>
              <p className="mb-2 text-sm font-semibold text-red-500">
                HOW IT WORKS
              </p>
              <h2 className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
                Three small steps.
              </h2>
            </div>
            <p className="hidden max-w-xs text-sm leading-6 text-muted-foreground sm:block">
              No signup, no clutter—just a clear route from link to file.
            </p>
          </div>
          <div className="grid gap-2.5 md:grid-cols-3">
            {[
              [
                Link2,
                'Paste your link',
                'Copy a public video URL from a supported platform.',
              ],
              [
                FileVideo,
                'Choose your format',
                'Preview the file, then select video or audio quality.',
              ],
              [
                Download,
                'Save it locally',
                'We prepare your file and download it straight to your device.',
              ],
            ].map(([Icon, title, description], index) => {
              const StepIcon = Icon as typeof Link2;
              return (
                <div
                  key={title as string}
                  className="rounded-[25px] bg-[#111114] p-5"
                >
                  <div className="mb-8 flex items-center justify-between">
                    <span className="text-sm text-zinc-500">0{index + 1}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                      <StepIcon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{title as string}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {description as string}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-5 text-sm text-zinc-400">
            <span className="flex items-center gap-2">
              <Play className="h-4 w-4 text-red-500" />
              Video up to 4K
            </span>
            <span className="flex items-center gap-2">
              <Music2 className="h-4 w-4 text-red-500" />
              MP3 audio export
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-red-500" />
              No account needed
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
