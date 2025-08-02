import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for handling async operations with loading, error, and data states
 * @param {Function} asyncFunction - The async function to execute
 * @param {boolean} immediate - Whether to execute the function immediately
 * @param {Array} deps - Dependencies array for re-execution
 */
export function useAsync(asyncFunction, immediate = true, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await asyncFunction(...args);
      if (mountedRef.current) {
        setData(result);
      }
      return result;
    } catch (error) {
      if (mountedRef.current) {
        setError(error);
        console.error('useAsync error:', error);
      }
      throw error;
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, deps);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    setData
  };
}

/**
 * Hook for debounced async operations
 * @param {Function} asyncFunction - The async function to execute
 * @param {number} delay - Delay in milliseconds
 * @param {Array} deps - Dependencies array
 */
export function useDebounceAsync(asyncFunction, delay = 300, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const timeoutRef = useRef();
  const mountedRef = useRef(true);

  const execute = useCallback((...args) => {
    setLoading(true);
    setError(null);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(async () => {
      try {
        const result = await asyncFunction(...args);
        if (mountedRef.current) {
          setData(result);
          setLoading(false);
        }
      } catch (error) {
        if (mountedRef.current) {
          setError(error);
          setLoading(false);
          console.error('useDebounceAsync error:', error);
        }
      }
    }, delay);
  }, [asyncFunction, delay, ...deps]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    data,
    loading,
    error,
    execute
  };
}

export default useAsync;
