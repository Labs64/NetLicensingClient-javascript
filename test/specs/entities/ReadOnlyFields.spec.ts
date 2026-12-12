// the list of response-only fields shared by all NetLicensing clients
import { describe, expect, it } from 'vitest';

import fields from '../../fixtures/read-only-fields.json';

import itemToBundle from '@/converters/itemToBundle';
import itemToLicense from '@/converters/itemToLicense';
import itemToLicenseTemplate from '@/converters/itemToLicenseTemplate';
import itemToLicensee from '@/converters/itemToLicensee';
import itemToProduct from '@/converters/itemToProduct';
import itemToProductModule from '@/converters/itemToProductModule';
import itemToToken from '@/converters/itemToToken';
import itemToTransaction from '@/converters/itemToTransaction';

type Case = { required: Record<string, string>; readOnly: Record<string, string>; sent: Record<string, string> };

const converters = {
  Product: itemToProduct,
  ProductModule: itemToProductModule,
  LicenseTemplate: itemToLicenseTemplate,
  Licensee: itemToLicensee,
  License: itemToLicense,
  Transaction: itemToTransaction,
  Token: itemToToken,
  Bundle: itemToBundle,
};

describe('response-only fields', () => {
  it.each(Object.keys(converters))('are not sent back: %s', (type) => {
    const { required, readOnly, sent } = (fields as unknown as Record<string, Case>)[type];
    const properties = { number: 'X-1', ...required, ...readOnly, ...sent, myCustom: 'keep' };
    const item = { type, property: Object.entries(properties).map(([name, value]) => ({ name, value })), list: [] };
    const convert = converters[type as keyof typeof converters];

    const form = convert(item).serialize();

    expect(Object.keys(form).filter((key) => key in readOnly)).toEqual([]);
    expect(Object.keys(form)).toEqual(expect.arrayContaining([...Object.keys(sent), 'myCustom']));
  });
});
