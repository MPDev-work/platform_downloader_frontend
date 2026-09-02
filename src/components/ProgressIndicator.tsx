import { useEffect } from 'react';
import axios from 'axios';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ProgressIndicatorProps {
  jobId: string;
  onComplete: (downloadUrl: string) => void;
  onStatus: (status: string) => void;
  onProgress: (progress: number) => void;
  onError: (error: string) => void;
}

export default function ProgressIndicator({ jobId, onComplete, onStatus, onProgress, onError }: ProgressIndicatorProps) {

  useEffect(() => {
    if (!jobId) return;

    let interval: ReturnType<typeof setInterval>;

    const checkStatus = async () => {
      try {
        const res = await axios.get(`${API_URL}/download/${jobId}`);
        const { status, progress, downloadUrl, error } = res.data;

        onStatus(status);
        onProgress(progress);

        if (status === 'completed' && downloadUrl) {
          clearInterval(interval);
          onComplete(downloadUrl);
        } else if (status === 'failed' || status === 'expired') {
          clearInterval(interval);
          onError(error || 'Download failed. Please try again.');
        }
      } catch (err) {
        clearInterval(interval);
        onError('Lost connection to server. Download may have failed.');
      }
    };

    // Initial check
    checkStatus();
    
    // Poll every 2 seconds
    interval = setInterval(checkStatus, 2000);

    return () => clearInterval(interval);
  }, [jobId, onComplete, onStatus, onProgress, onError]);

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-xl text-center">
      <div className="flex justify-center mb-4 text-primary">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
      
      <h3 className="text-xl font-bold mb-2">Preparing your download...</h3>
      <p className="text-muted-foreground mb-6">This may take a moment depending on the file size and quality.</p>
      
      <div className="w-full bg-secondary rounded-full h-3 mb-2 overflow-hidden relative">
        <motion.div 
          className="bg-primary h-full rounded-full relative overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 10, ease: "linear" }}
        >
          {/* Shimmer effect inside progress bar */}
          <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-pulse" />
        </motion.div>
      </div>
      <p className="text-sm font-medium text-muted-foreground text-right">Processing...</p>
    </div>
  );
}
