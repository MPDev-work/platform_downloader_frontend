import { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ProgressIndicatorProps {
  jobId: string;
  onComplete: (downloadUrl: string) => void;
  onStatus: (status: string) => void;
  onProgress: (progress: number) => void;
  onError: (error: string) => void;
}

export default function ProgressIndicator({
  jobId,
  onComplete,
  onStatus,
  onProgress,
  onError,
}: ProgressIndicatorProps) {
  const [currentProgress, setCurrentProgress] = useState(0);

  useEffect(() => {
    if (!jobId) return;

    const checkStatus = async () => {
      try {
        const res = await axios.get(`${API_URL}/download/${jobId}`);
        const { status, progress, downloadUrl, error } = res.data;

        onStatus(status);
        onProgress(progress);
        setCurrentProgress(progress || 0);

        if (status === 'completed' && downloadUrl) {
          clearInterval(interval);
          onComplete(downloadUrl);
        } else if (status === 'failed' || status === 'expired') {
          clearInterval(interval);
          const errorMsg =
            typeof error === 'string'
              ? error
              : (error as any)?.message || 'Download failed. Please try again.';
          onError(errorMsg);
        }
      } catch {
        clearInterval(interval);
        onError('Lost connection to server. Download may have failed.');
      }
    };

    const interval = setInterval(checkStatus, 2000);
    checkStatus();

    return () => clearInterval(interval);
  }, [jobId, onComplete, onStatus, onProgress, onError]);

  return (
    <div className="m-2.5 rounded-[25px] bg-white/5 p-5 text-center">
      <div className="mb-4 flex justify-center text-red-500">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>

      <h3 className="mb-2 text-xl font-semibold">Downloading your file...</h3>
      <p className="text-muted-foreground mb-6">
        This may take a moment depending on the file size and quality.
      </p>

      <div className="relative mb-2 h-3 w-full overflow-hidden rounded-full bg-secondary">
        <motion.div
          className="relative h-full overflow-hidden rounded-full bg-red-500"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(Math.max(currentProgress, 5), 100)}%` }}
          transition={{ duration: 0.5 }}
        >
          <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-pulse" />
        </motion.div>
      </div>
      <div className="mt-2 flex items-center justify-between text-sm font-normal text-muted-foreground">
        <span>Processing...</span>
        <span>{Math.round(currentProgress)}%</span>
      </div>
    </div>
  );
}
