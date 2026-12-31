import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, EMPTY, pipe, switchMap, tap } from 'rxjs';

import { DemoItemsApi } from './demo-items.api';
import type { DemoItem } from '../models/demo-item';

type DemoItemsLoadStatus = 'idle' | 'loading' | 'success' | 'error';

interface DemoItemsState {
  readonly items: readonly DemoItem[];
  readonly status: DemoItemsLoadStatus;
  readonly total: number;
}

const initialState: DemoItemsState = {
  items: [],
  status: 'idle',
  total: 0,
};

export const DemoItemsStore = signalStore(
  withState(initialState),
  withComputed(({ items, status }) => ({
    itemCount: computed(() => items().length),
    isEmpty: computed(() => status() === 'success' && items().length === 0),
    isLoading: computed(() => status() === 'loading'),
  })),
  withMethods((store, api = inject(DemoItemsApi)) => ({
    loadItems: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { status: 'loading' })),
        switchMap(() =>
          api.getPage().pipe(
            tap(({ items, total }) => patchState(store, { items, status: 'success', total })),
            catchError(() => {
              patchState(store, { status: 'error' });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  })),
);
