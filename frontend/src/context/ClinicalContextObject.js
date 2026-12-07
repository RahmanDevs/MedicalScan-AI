import { createContext, useContext } from 'react';

export const ClinicalContext = createContext(null);

export function useClinical() {
  const context = useContext(ClinicalContext);
  if (!context) {
    throw new Error('useClinical harus digunakan di dalam ClinicalProvider');
  }
  return context;
}
