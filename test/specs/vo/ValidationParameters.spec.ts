import { describe, it, expect } from 'vitest';

import ValidationParameters from '@/vo/ValidationParameters';

describe('ValidationParameters', () => {
  it('keeps the product, licensee values and flags', () => {
    const parameters = ValidationParameters()
      .setProductNumber('P1')
      .setLicenseeName('Name')
      .setLicenseeSecret('Secret')
      .setLicenseeProperty('custom', 'x')
      .setForOfflineUse(true)
      .setDryRun(true);

    expect(parameters.getProductNumber()).toBe('P1');
    expect(parameters.getLicenseeName()).toBe('Name');
    expect(parameters.getLicenseeSecret()).toBe('Secret');
    expect(parameters.getLicenseeProperty('custom')).toBe('x');
    expect(parameters.getLicenseeProperty('missing', 'def')).toBe('def');
    expect(parameters.getLicenseeProperties()).toEqual({
      licenseeName: 'Name',
      licenseeSecret: 'Secret',
      custom: 'x',
    });
    expect(parameters.isForOfflineUse()).toBe(true);
    expect(parameters.isDryRun()).toBe(true);
  });

  it('flags are off by default', () => {
    const parameters = ValidationParameters();
    expect(parameters.isForOfflineUse()).toBe(false);
    expect(parameters.isDryRun()).toBe(false);
  });

  it('keeps the parameters of product modules', () => {
    const parameters = ValidationParameters()
      .setParameter('M1', { a: 'b' })
      .setProductModuleValidationParameters('M2', { c: 'd' });
    expect(parameters.getParameter('M1')).toEqual({ a: 'b' });
    expect(parameters.getProductModuleValidationParameters('M2')).toEqual({ c: 'd' });
    expect(parameters.getParameters()).toEqual({ M1: { a: 'b' }, M2: { c: 'd' } });
  });
});
