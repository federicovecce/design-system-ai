// State of a request: loading, succeeded, failed. The reducer has no React:
// it is tested on its own in scripts/request.test.ts.
// A new load clears the previous data: they are not shown as new.

export type State<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error' };

export type Action<T> =
  | { type: 'start' }
  | { type: 'success'; data: T }
  | { type: 'failure' };

export function reducer<T>(_previous: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'start':
      return { status: 'loading' };
    case 'success':
      return { status: 'success', data: action.data };
    case 'failure':
      return { status: 'error' };
  }
}
