import { useEffect, useReducer, useState } from 'react';
import { reducer, type State } from './request';

// Runs the request on every load and on every new attempt.
// A response that arrives after the page has changed request is ignored.
export function useRequest<T>(request: (signal: AbortSignal) => Promise<T>) {
  const [state, dispatch] = useReducer(reducer<T>, { status: 'loading' } as State<T>);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'start' });
    request(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) dispatch({ type: 'success', data });
      },
      () => {
        if (!controller.signal.aborted) dispatch({ type: 'failure' });
      },
    );
    return () => controller.abort();
  }, [request, attempt]);

  return { state, retry: () => setAttempt((n) => n + 1) };
}
