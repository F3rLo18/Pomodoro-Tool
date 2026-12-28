import { useEffect, useState } from 'react';
import { storageService } from '../services/storageService';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => storageService.load(key, initial));
  useEffect(() => storageService.save(key, value), [key, value]);
  return [value, setValue];
}
