import { useContext } from 'react';
import { FirebaseContext, type FirebaseContextValue } from '../contexts/FirebaseContext';

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
