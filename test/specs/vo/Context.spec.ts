import { describe, it, expect } from 'vitest';

import SecurityMode from '@/constants/SecurityMode';
import Context from '@/vo/Context';

describe('Context', () => {
  it('defaults to the production API and basic authentication', () => {
    const context = Context();
    expect(context.getBaseUrl()).toBe('https://go.netlicensing.io/core/v2/rest');
    expect(context.getSecurityMode()).toBe(SecurityMode.BASIC_AUTHENTICATION);
    expect(context.getUsername('none')).toBe('none');
  });

  it('keeps every setting', () => {
    const context = Context()
      .setBaseUrl('http://localhost:8080')
      .setSecurityMode(SecurityMode.APIKEY_IDENTIFICATION)
      .setUsername('u')
      .setPassword('p')
      .setApiKey('k')
      .setPublicKey('pk');
    expect(context.getBaseUrl()).toBe('http://localhost:8080');
    expect(context.getSecurityMode()).toBe(SecurityMode.APIKEY_IDENTIFICATION);
    expect(context.getUsername()).toBe('u');
    expect(context.getPassword()).toBe('p');
    expect(context.getApiKey()).toBe('k');
    expect(context.getPublicKey()).toBe('pk');
  });

  it('takes the settings from its config', () => {
    const context = Context({ username: 'u', password: 'p', apiKey: 'k', publicKey: 'pk' });
    expect([context.getUsername(), context.getPassword(), context.getApiKey(), context.getPublicKey()]).toEqual([
      'u',
      'p',
      'k',
      'pk',
    ]);
    expect(Context().getPassword('x')).toBe('x');
    expect(Context().getApiKey('x')).toBe('x');
    expect(Context().getPublicKey('x')).toBe('x');
  });
});
