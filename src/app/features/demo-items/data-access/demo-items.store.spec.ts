import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import type { ApiPage } from '@core/http/models/api-response';
import { DemoItemsApi } from './demo-items.api';
import { DemoItemsStore } from './demo-items.store';
import type { DemoItem } from '../models/demo-item';

describe('DemoItemsStore', () => {
  const firstItem: DemoItem = { id: 1, name: 'Alpha' };
  const page: ApiPage<DemoItem> = { items: [firstItem], page: 1, pageSize: 10, total: 3 };
  let api: { getPage: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    api = { getPage: vi.fn() };
    TestBed.configureTestingModule({
      providers: [DemoItemsStore, { provide: DemoItemsApi, useValue: api }],
    });
  });

  it('starts idle with empty state and derived values', () => {
    const store = TestBed.inject(DemoItemsStore);

    expect(store.status()).toBe('idle');
    expect(store.items()).toEqual([]);
    expect(store.itemCount()).toBe(0);
    expect(store.isEmpty()).toBe(false);
    expect(store.isLoading()).toBe(false);
  });

  it('exposes loading and success states and updates computed values', () => {
    const response = new Subject<ApiPage<DemoItem>>();
    api.getPage.mockReturnValue(response);
    const store = TestBed.inject(DemoItemsStore);

    store.loadItems();

    expect(store.status()).toBe('loading');
    expect(store.isLoading()).toBe(true);

    response.next(page);

    expect(store.status()).toBe('success');
    expect(store.items()).toEqual([firstItem]);
    expect(store.total()).toBe(3);
    expect(store.itemCount()).toBe(1);
    expect(store.isEmpty()).toBe(false);
    expect(store.isLoading()).toBe(false);
  });

  it('marks a successful empty response as empty', () => {
    api.getPage.mockReturnValue(of({ items: [], page: 1, pageSize: 10, total: 0 }));
    const store = TestBed.inject(DemoItemsStore);

    store.loadItems();

    expect(store.status()).toBe('success');
    expect(store.isEmpty()).toBe(true);
  });

  it('sets an error state without retaining the raw exception', () => {
    api.getPage.mockReturnValue(throwError(() => new Error('sensitive technical detail')));
    const store = TestBed.inject(DemoItemsStore);

    store.loadItems();

    expect(store.status()).toBe('error');
    expect(store.items()).toEqual([]);
    expect(store).not.toHaveProperty('error');
  });

  it('can retry after an error', () => {
    api.getPage.mockReturnValueOnce(throwError(() => new Error('request failed'))).mockReturnValueOnce(of(page));
    const store = TestBed.inject(DemoItemsStore);

    store.loadItems();
    store.loadItems();

    expect(store.status()).toBe('success');
    expect(store.items()).toEqual([firstItem]);
    expect(api.getPage).toHaveBeenCalledTimes(2);
  });
});
