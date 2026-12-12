import { AxiosError, AxiosResponse } from 'axios';
import { describe, it, expect, vi } from 'vitest';

import NlicError from '@/errors/NlicError';
import Service from '@/services/Service';
import { ensureNotEmpty, ensureNotNull, isDefined, isValid } from '@/utils/validation';
import Context from '@/vo/Context';

import createMockAxiosInstance from '@test-utils/createMockAxiosInstance';
import { createMockResponse } from '@test-utils/nlic';

const failing = (response?: Partial<AxiosResponse>) => {
  const error = new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, response as AxiosResponse);
  return { request: vi.fn().mockRejectedValue(error) };
};

describe('request', () => {
  it('refuses missing credentials before sending anything', async () => {
    const mock = createMockAxiosInstance();
    const config = { axiosInstance: mock };

    await expect(Service.get(Context({ password: 'p' }), 'x', {}, config)).rejects.toThrow('username');
    await expect(Service.get(Context({ username: 'u' }), 'x', {}, config)).rejects.toThrow('password');
    await expect(Service.get(Context({ securityMode: 'APIKEY' }), 'x', {}, config)).rejects.toThrow('apiKey');
    await expect(Service.get(Context({ securityMode: 'NOPE' as never }), 'x', {}, config)).rejects.toThrow(
      'Unknown security mode',
    );
    expect(mock.request).not.toHaveBeenCalled();
  });

  it('sends no credentials in anonymous mode', async () => {
    const mock = createMockAxiosInstance({ data: createMockResponse() });
    await Service.get(Context({ securityMode: 'ANONYMOUS' }), 'x', {}, { axiosInstance: mock });
    const sent = mock.request.mock.calls[0][0] as { auth?: unknown; headers: Record<string, string> };
    expect(sent.auth).toBeUndefined();
    expect(sent.headers.Authorization).toBeUndefined();
  });

  it('asks for another content type as text when told to', async () => {
    const mock = createMockAxiosInstance({ data: '<p></p>' });
    await Service.get(Context({ username: 'u', password: 'p' }), 'x', {}, { axiosInstance: mock, accept: 'text/html' });
    const sent = mock.request.mock.calls[0][0] as { responseType: string; headers: Record<string, string> };
    expect(sent.headers.Accept).toBe('text/html');
    expect(sent.responseType).toBe('text');
  });

  it('turns an ERROR info of a successful response into an NlicError', async () => {
    const data = createMockResponse([], [{ id: 'NotFoundException', type: 'ERROR', value: 'Requested product does not exist' }]);
    const mock = createMockAxiosInstance({ data });
    const run = Service.get(Context({ username: 'u', password: 'p' }), 'product/X', {}, { axiosInstance: mock });
    await expect(run).rejects.toBeInstanceOf(NlicError);
    await expect(run).rejects.toThrow('Requested product does not exist');
  });

  it('turns an HTTP error into an NlicError with the message of the server', async () => {
    const data = createMockResponse([], [{ id: 'NotFoundException', type: 'ERROR', value: 'Missing' }]);
    const mock = failing({ data, status: 400 });
    const run = Service.get(Context({ username: 'u', password: 'p' }), 'product/X', {}, { axiosInstance: mock });
    await expect(run).rejects.toThrow('Missing');
  });

  it('keeps the message of a failure without a body', async () => {
    const mock = failing();
    const run = Service.get(Context({ username: 'u', password: 'p' }), 'product/X', {}, { axiosInstance: mock });
    await expect(run).rejects.toThrow('Request failed');
  });

  it('does not wrap an error that is not from axios', async () => {
    const mock = { request: vi.fn().mockRejectedValue(new RangeError('boom')) };
    const run = Service.get(Context({ username: 'u', password: 'p' }), 'x', {}, { axiosInstance: mock });
    await expect(run).rejects.toBeInstanceOf(RangeError);
  });
});

describe('validation helpers', () => {
  it('tell defined and valid values apart', () => {
    expect(isDefined(undefined)).toBe(false);
    expect(isDefined(() => 1)).toBe(false);
    expect(isValid(Number.NaN)).toBe(false);
    expect(isValid(0)).toBe(true);
  });

  it('refuse null, invalid and empty values', () => {
    expect(() => ensureNotNull(null, 'a')).toThrow('cannot be null');
    expect(() => ensureNotNull(undefined, 'a')).toThrow('invalid value');
    expect(() => ensureNotEmpty('', 'a')).toThrow('cannot be empty');
    expect(() => ensureNotEmpty('x', 'a')).not.toThrow();
  });
});
