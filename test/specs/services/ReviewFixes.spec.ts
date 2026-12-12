import { readFileSync } from 'node:fs';

import { AxiosResponse } from 'axios';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';

import Constants from '@/constants';
import TransactionStatus from '@/constants/TransactionStatus';
import itemToLicensee from '@/converters/itemToLicensee';
import itemToObject from '@/converters/itemToObject';
import License from '@/entities/License';
import Licensee from '@/entities/Licensee';
import BundleService from '@/services/BundleService';
import LicenseeService from '@/services/LicenseeService';
import NotificationService from '@/services/NotificationService';
import ProductService from '@/services/ProductService';
import Service from '@/services/Service';
import TransactionService from '@/services/TransactionService';
import UtilityService from '@/services/UtilityService';
import { NlicResponse } from '@/types/api/response';
import { decode, encode } from '@/utils/filter';
import serialize from '@/utils/serialize';
import Context from '@/vo/Context';

import createMockAxiosInstance from '@test-utils/createMockAxiosInstance';
import { createMockItem, createMockResponse } from '@test-utils/nlic';

vi.mock('@/services/Service');

const context = Context({ username: 'demo', password: '123' });
const reply = (data: NlicResponse = createMockResponse()) => ({ data }) as AxiosResponse<NlicResponse>;

describe('path segments', () => {
  beforeEach(() => {
    vi.mocked(Service).get.mockResolvedValue(reply());
    vi.mocked(Service).post.mockResolvedValue(reply());
    vi.mocked(Service).delete.mockResolvedValue(reply());
  });
  afterEach(() => vi.resetAllMocks());

  it('encodes "/", "?", "#" and spaces of a number', async () => {
    await LicenseeService.validate(context, '../product/P1?x#y z');
    expect(Service.post).toHaveBeenCalledWith(
      context,
      'licensee/..%2Fproduct%2FP1%3Fx%23y%20z/validate',
      expect.anything(),
      undefined,
    );
  });

  it('encodes a number made only of dots', async () => {
    await LicenseeService.delete(context, '..', true);
    expect(Service.delete).toHaveBeenCalledWith(context, 'licensee/%2E%2E', expect.anything(), undefined);
  });

  it('keeps ordinary numbers as they are', async () => {
    await ProductService.get(context, 'P-1_a@b+c:d.e').catch(() => undefined);
    expect(Service.get).toHaveBeenCalledWith(context, 'product/P-1_a%40b%2Bc%3Ad.e', {}, undefined);
  });
});

describe('request URL', () => {
  it('does not encode the path a second time', async () => {
    const real = await vi.importActual<typeof import('@/services/Service')>('@/services/Service');
    const mock = createMockAxiosInstance({ data: createMockResponse() });
    real.default.setAxiosInstance(mock);
    await real.default.get(context, 'licensee/a%2Fb%20c');
    const url = (mock.request.mock.calls[0][0] as { url: string }).url;
    expect(url).toBe(`${context.getBaseUrl()}/licensee/a%2Fb%20c`);
  });
});

describe('custom properties stay strings', () => {
  it('keeps numbers, booleans and null-like text unchanged', () => {
    const item = createMockItem('Licensee', {
      number: 'L1',
      phone: '+4917012345',
      code: '007',
      flag: 'true',
      empty: 'null',
      big: '12345678901234567890',
    });
    const props = itemToObject<Record<string, unknown>>(item);
    expect(props).toMatchObject({
      phone: '+4917012345',
      code: '007',
      flag: 'true',
      empty: 'null',
      big: '12345678901234567890',
    });
  });

  it('still converts the properties with a cast map', () => {
    const item = createMockItem('Licensee', { active: 'true', phone: '+49' });
    const licensee = itemToLicensee(item);
    expect(licensee.active).toBe(true);
    expect(licensee.get('phone' as never)).toBe('+49');
  });

  it('a read-modify-update round trip sends the stored text back', () => {
    const licensee = itemToLicensee(createMockItem('Licensee', { number: 'L1', phone: '+4917012345' }));
    licensee.setName('New');
    expect(licensee.serialize().phone).toBe('+4917012345');
  });

  it('validation results keep "valid" as the text the server sent', async () => {
    const item = createMockItem(Constants.Validation.TYPE, { productModuleNumber: 'M1', valid: 'true' });
    vi.mocked(Service).post.mockResolvedValueOnce(reply(createMockResponse([item])));
    const results = await LicenseeService.validate(context, 'L1');
    expect(results.getProductModuleValidation('M1')?.valid).toBe('true');
  });
});

describe('serialize', () => {
  it('skips null and undefined, so that they stay unchanged', () => {
    expect(serialize({ a: null, b: undefined, c: 'x' })).toEqual({ c: 'x' });
  });

  it('keeps an empty string, which clears a value', () => {
    expect(serialize({ a: '' })).toEqual({ a: '' });
  });

  it('sends aliases as a comma-separated string', () => {
    const licensee = Licensee({ name: 'N', aliases: ['a', 'b'] } as unknown as Parameters<typeof Licensee>[0]);
    expect(licensee.serialize().aliases).toBe('a,b');
  });

  it('does not send the read-only price and currency of a license', () => {
    const license = License({ name: 'N', price: 5, currency: 'EUR', productModuleNumber: 'M', inUse: true } as unknown as Parameters<typeof License>[0]);
    expect(license.serialize()).toEqual({ name: 'N' });
  });
});

describe('filter', () => {
  it('rejects a separator in a key or value', () => {
    expect(() => encode({ 'a;b': 'x' })).toThrow(TypeError);
    expect(() => encode({ 'a=b': 'x' })).toThrow(TypeError);
    expect(() => encode({ a: 'x;items=1' })).toThrow(TypeError);
  });

  it('keeps everything after the first "=" of a value', () => {
    expect(decode('a=b=c;d=e')).toEqual({ a: 'b=c', d: 'e' });
  });
});

describe('enums and deletes', () => {
  it('has no CANCELLED transaction status', () => {
    expect(Object.values(TransactionStatus)).toEqual(['PENDING', 'CLOSED']);
  });

  it.each([
    ['bundle', () => BundleService.delete(context, 'B1', true)],
    ['notification', () => NotificationService.delete(context, 'N1', true)],
  ])('does not send forceCascade for a %s', async (_name, run) => {
    vi.mocked(Service).delete.mockResolvedValueOnce(reply());
    await run();
    expect(Service.delete).toHaveBeenLastCalledWith(context, expect.any(String), {}, undefined);
  });
});

describe('operations that were missing', () => {
  afterEach(() => vi.resetAllMocks());

  it('lists currencies', async () => {
    const items = [createMockItem('Currency', { name: 'EUR' }), createMockItem('Currency', { name: 'USD' })];
    vi.mocked(Service).get.mockResolvedValueOnce(reply(createMockResponse(items)));
    const page = await UtilityService.listCurrencies(context);
    expect(Service.get).toHaveBeenCalledWith(context, 'utility/currencies', undefined, undefined);
    expect([...page]).toEqual(['EUR', 'USD']);
  });

  it('resolves a product discount', async () => {
    const item = createMockItem('LicenseTemplate', { number: 'LT1', price: '5' });
    vi.mocked(Service).post.mockResolvedValueOnce(reply(createMockResponse([item])));
    const template = await ProductService.resolveDiscount(context, 'P1', 'PROMO/1', '49.90');
    expect(Service.post).toHaveBeenCalledWith(
      context,
      'product/P1/discount/PROMO%2F1/resolve',
      { cartTotal: '49.90' },
      undefined,
    );
    expect(template.number).toBe('LT1');
  });

  it('sends an order confirmation', async () => {
    vi.mocked(Service).get.mockResolvedValueOnce(reply());
    await TransactionService.sendOrderConfirmation(context, 'TR1');
    expect(Service.get).toHaveBeenCalledWith(context, 'transaction/TR1/sendorderconfirmation', {}, undefined);
  });

  it('renders a pricing table as HTML', async () => {
    vi.mocked(Service).get.mockResolvedValueOnce({ data: '<table></table>' } as never);
    const html = await UtilityService.renderPricingTable(context, 'PM1');
    expect(Service.get).toHaveBeenCalledWith(
      context,
      'licensingmodel/PricingTable/render',
      { productModuleNumber: 'PM1' },
      { accept: 'text/html' },
    );
    expect(html).toBe('<table></table>');
  });

  it('gets a report', async () => {
    const item = createMockItem('Chart', { name: 'requests', data: '[1,2]' });
    vi.mocked(Service).get.mockResolvedValueOnce(reply(createMockResponse([item])));
    const report = await UtilityService.getReport(context, 'requests-day', { start: '2026-01-01' });
    expect(Service.get).toHaveBeenCalledWith(
      context,
      'reporting/requests-day',
      { filter: 'start=2026-01-01' },
      undefined,
    );
    expect(report.data).toBe('[1,2]');
  });
});

describe('version', () => {
  it('is injected as a constant', async () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
    const real = await vi.importActual<typeof import('@/services/Service')>('@/services/Service');
    const mock = createMockAxiosInstance({ data: createMockResponse() });
    real.default.setAxiosInstance(mock);
    await real.default.get(context, 'product/P1');
    const sent = mock.request.mock.calls[0][0] as { headers: Record<string, string> };
    expect(sent.headers['User-agent']).toContain(`NetLicensing/Javascript ${pkg.version}/`);
  });
});
