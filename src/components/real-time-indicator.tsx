'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { convertFirebaseTimestamps } from '@/lib/utils';

interface RealTimeIndicatorProps {
  className?: string;
}

export function RealTimeIndicator({ className = "" }: RealTimeIndicatorProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    // Listen for content updates
    const unsubscribe = onSnapshot(doc(db, 'content', 'site'), (doc) => {
      if (doc.exists()) {
        const data = convertFirebaseTimestamps(doc.data());
        const metadata = data._metadata || {};
        
        // Check if this is a recent update (within last 30 seconds)
        if (metadata.lastModified) {
          let updateTime: Date;
          
          // Handle different timestamp formats
          if (metadata.lastModified._timestamp && metadata.lastModified.seconds) {
            // It's a converted Firebase Timestamp object
            updateTime = new Date(metadata.lastModified.seconds * 1000 + metadata.lastModified.nanoseconds / 1000000);
          } else if (typeof metadata.lastModified === 'number') {
            // It's a timestamp number (milliseconds since epoch)
            updateTime = new Date(metadata.lastModified);
          } else if (metadata.lastModified instanceof Date) {
            // It's already a Date object
            updateTime = metadata.lastModified;
          } else {
            // Fallback: try to parse as Date
            updateTime = new Date(metadata.lastModified);
          }
          
          const now = new Date();
          const timeDiff = now.getTime() - updateTime.getTime();
          
          if (timeDiff < 30000) { // 30 seconds
            setIsUpdating(true);
            setLastUpdate(updateTime);
            
            // Hide the indicator after 5 seconds
            setTimeout(() => {
              setIsUpdating(false);
            }, 5000);
          }
        }
      }
    });

    return () => unsubscribe();
  }, []);

  if (!isUpdating) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 ${className}`}>
      <Badge variant="secondary" className="bg-green-500 text-white animate-pulse">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
          <span>Live Update</span>
        </div>
      </Badge>
    </div>
  );
}
