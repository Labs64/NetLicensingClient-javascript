import { describe, it, expect } from 'vitest';

import Page from '@/vo/Page';
import ValidationResults from '@/vo/ValidationResults';

describe('ValidationResults', () => {
  it('keeps validations by product module number', () => {
    const results = ValidationResults();
    results.setValidation({ productModuleNumber: 'M1', valid: 'true' });
    results.setProductModuleValidation({ productModuleNumber: 'M2', valid: 'false' });

    expect(results.getValidation('M1')?.valid).toBe('true');
    expect(results.getProductModuleValidation('M2')?.valid).toBe('false');
    expect(results.getValidation('M3', null)).toBeNull();
    expect(Object.keys(results.getValidators())).toEqual(['M1', 'M2']);
    expect(results.toString()).toContain('ProductModule<M1>');
  });

  it('keeps the ttl and refuses an invalid one', () => {
    const results = ValidationResults().setTtl('2026-01-01T00:00:00Z');
    expect(results.getTtl()?.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(() => results.setTtl(Number.NaN as unknown as string)).toThrow(TypeError);
  });
});

describe('Page', () => {
  it('describes the paging of a list', () => {
    const page = Page(['a', 'b'], { pagenumber: '0', itemsnumber: '2', totalpages: '3', totalitems: '5' });
    expect(page.getContent()).toEqual(['a', 'b']);
    expect(page.getPagination()).toEqual({ pageNumber: 0, itemsNumber: 2, totalPages: 3, totalItems: 5, hasNext: true });
    expect([page.getPageNumber(), page.getItemsNumber(), page.getTotalPages(), page.getTotalItems()]).toEqual([
      0, 2, 3, 5,
    ]);
    expect(page.hasNext()).toBe(true);
    expect(page.length).toBe(2);
    page[0] = 'c';
    expect(page[0]).toBe('c');
  });

  it('describes one page when there is no paging information', () => {
    const page = Page([]);
    expect(page.getTotalPages()).toBe(0);
    expect(page.hasNext()).toBe(false);
  });
});
