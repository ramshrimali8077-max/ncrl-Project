import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AISearchState {
  isSearching: boolean;
  aiResults: any[] | null;
  aiQuery: string;
  error: string | null;
}

export function useAISearch() {
  const [state, setState] = useState<AISearchState>({
    isSearching: false,
    aiResults: null,
    aiQuery: '',
    error: null,
  });

  const searchWithAI = useCallback(async (query: string) => {
    if (!query.trim()) {
      setState({ isSearching: false, aiResults: null, aiQuery: '', error: null });
      return;
    }

    setState(prev => ({ ...prev, isSearching: true, aiQuery: query, error: null }));

    try {
      // Send only the query — edge function handles DB + AI internally now
      const { data, error } = await supabase.functions.invoke('ai-search', {
        body: { query },
      });

      if (error) throw error;
      if (data?.error) {
        setState(prev => ({ ...prev, isSearching: false, error: data.error }));
        return;
      }

      const matchedIds: string[] = data?.matchedIds || [];
      
      // Fetch matched products from DB
      const { data: matched } = await supabase
        .from('products')
        .select('*')
        .in('id', matchedIds);

      setState({ isSearching: false, aiResults: matched, aiQuery: query, error: null });
    } catch (err) {
      console.error('AI search error:', err);
      setState(prev => ({ ...prev, isSearching: false, error: 'AI search failed. Please try the regular search.' }));
    }
  }, []);

  const clearAISearch = useCallback(() => {
    setState({ isSearching: false, aiResults: null, aiQuery: '', error: null });
  }, []);

  return { ...state, searchWithAI, clearAISearch };
}
