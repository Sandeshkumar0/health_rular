import { useEffect, useState } from 'react';
import { fetchAdminAIInsight } from '../services/adminAIService';

export default function useAdminAI(prompt, contextData, dependencies = []) {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (!prompt) {
      setInsight('');
      setLoading(false);
      setError('');
      return undefined;
    }

    const run = async () => {
      setLoading(true);
      setError('');
      try {
        const nextInsight = await fetchAdminAIInsight({
          prompt,
          context: contextData,
        });
        if (!cancelled) {
          setInsight(nextInsight);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'AI insight unavailable');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [prompt, contextData, refreshToken, ...dependencies]);

  return {
    insight,
    loading,
    error,
    refresh: () => setRefreshToken((prev) => prev + 1),
  };
}
