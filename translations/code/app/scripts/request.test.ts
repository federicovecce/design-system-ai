// Tests of the request reducer (step C6). Run them with: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reducer, type State } from '../src/data/request.ts';

test('a new load does not show the previous data', () => {
  let state: State<string[]> = reducer({ status: 'loading' }, { type: 'success', data: ['O-1001'] });
  assert.deepEqual(state, { status: 'success', data: ['O-1001'] });
  state = reducer(state, { type: 'start' });
  assert.equal(state.status, 'loading');
  assert.equal('data' in state, false);
});

test('after an error, the new attempt goes back to loading', () => {
  let state: State<string[]> = reducer({ status: 'loading' }, { type: 'failure' });
  assert.equal(state.status, 'error');
  state = reducer(state, { type: 'start' });
  assert.equal(state.status, 'loading');
});

test('a successful response carries the data', () => {
  const state = reducer<string[]>({ status: 'loading' }, { type: 'success', data: [] });
  assert.deepEqual(state, { status: 'success', data: [] });
});
