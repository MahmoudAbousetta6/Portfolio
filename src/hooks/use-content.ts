import { useState, useEffect } from 'react';
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getContent } from '@/app/actions';
import { convertFirebaseTimestamps } from '@/lib/utils';

export function useContent() {
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Set up real-time listener for content changes
    const unsubscribe = onSnapshot(
      doc(db, 'content', 'site'), 
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          // Convert Firebase Timestamps to plain objects to avoid serialization issues
          const convertedData = convertFirebaseTimestamps(docSnapshot.data());
          setContent(convertedData);
          setLoading(false);
          setError(null);
        } else {
          // If Firestore is empty, fallback to local content
          getContent()
            .then(fallbackContent => {
              setContent(fallbackContent);
              setLoading(false);
              setError(null);
            })
            .catch(fallbackError => {
              console.error('Error loading fallback content:', fallbackError);
              setError('Failed to load content');
              setLoading(false);
            });
        }
      }, 
      (error) => {
        console.error('Error listening to content updates:', error);
        setError(error.message);
        
        // Fallback to local content on error
        getContent()
          .then(fallbackContent => {
            setContent(fallbackContent);
            setLoading(false);
          })
          .catch(fallbackError => {
            console.error('Error loading fallback content:', fallbackError);
            setError('Failed to load content');
            setLoading(false);
          });
      }
    );

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, []);

  return { content, loading, error };
}
