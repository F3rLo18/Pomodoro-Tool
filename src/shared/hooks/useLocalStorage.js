import { useCallback, useEffect, useRef, useState } from 'react';
import { storageService } from '../services/storageService';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => storageService.load(key, initial));
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    return storageService.subscribeKey(key, (nextValue) => {
      const resolved = nextValue === undefined ? initial : nextValue;
      valueRef.current = resolved;
      setValue(resolved);
    });
  }, [key]);

  const updateValue = useCallback(
    (updater) => {
      const next = typeof updater === 'function' ? updater(valueRef.current) : updater;
      valueRef.current = next;
      setValue(next);
      try {
        storageService.save(key, next, { source: 'user' });
      } catch {
        // Quota errors are handled by callers where relevant
      }
    },
    [key],
  );

  return [value, updateValue];
}
