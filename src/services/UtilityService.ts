/**
 * JS representation of the Utility Service. See:
 * https://netlicensing.io/wiki/utility-services
 *
 * @author    Labs64 <netlicensing@labs64.com>
 * @license   Apache-2.0
 * @link      https://netlicensing.io
 * @copyright 2017 Labs64 NetLicensing
 */
import Constants from '@/constants';

// converters
import itemToCountry from '@/converters/itemToCountry';
import itemToObject from '@/converters/itemToObject';

// services
import Service from '@/services/Service';

// types
import { ItemPagination } from '@/types/api/response';
import { LicenseTypeValues } from '@/types/constants/LicenseType';
import { LicensingModelValues } from '@/types/constants/LicensingModel';
import { CountryEntity } from '@/types/entities/Country';
import { RequestConfig } from '@/types/services/Service';
import { IUtilityService } from '@/types/services/UtilityService';
import { ContextInstance } from '@/types/vo/Context';
import { PageInstance } from '@/types/vo/Page';

// utils
import { encode } from '@/utils/filter';
import { segment } from '@/utils/path';
import { ensureNotEmpty } from '@/utils/validation';

// vo
import Page from '@/vo/Page';

const baseEndpoint = Constants.Utility.ENDPOINT_PATH;

const utilityService: IUtilityService = {
  /**
   * Returns all license types. See:
   * @see https://netlicensing.io/wiki/utility-services#license-types-list
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * (optional) service request config
   * @param config
   *
   * array of available license types or empty array if nothing found in promise.
   * @returns {Promise}
   */
  async listLicenseTypes(context: ContextInstance, config?: RequestConfig): Promise<PageInstance<LicenseTypeValues[]>> {
    const endpoint = `${baseEndpoint}/${Constants.Utility.ENDPOINT_PATH_LICENSE_TYPES}`;

    const response = await Service.get(context, endpoint, undefined, config);
    const items = response.data.items;

    const type = Constants.Utility.LICENSE_TYPE;

    const licenseTypes: string[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToObject<{ name: string }>(v).name);

    return Page((licenseTypes as LicenseTypeValues[]) || [], items as ItemPagination);
  },

  /**
   * Returns all license models. See:
   * @see https://netlicensing.io/wiki/utility-services#licensing-models-list
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * (optional) service request config
   * @param config
   *
   * array of available license models or empty array if nothing found in promise.
   * @returns {Promise}
   */
  async listLicensingModels(
    context: ContextInstance,
    config?: RequestConfig,
  ): Promise<PageInstance<LicensingModelValues[]>> {
    const endpoint = `${baseEndpoint}/${Constants.Utility.ENDPOINT_PATH_LICENSING_MODELS}`;

    const response = await Service.get(context, endpoint, undefined, config);
    const items = response.data.items;

    const type = Constants.Utility.LICENSING_MODEL_TYPE;

    const licensingModels: string[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToObject<{ name: string }>(v).name);

    return Page((licensingModels as LicensingModelValues[]) || [], items as ItemPagination);
  },

  /**
   * Returns the currencies NetLicensing supports (all but NONE).
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * (optional) service request config
   * @param config
   *
   * currency codes in a page, or an empty page if nothing was found.
   * @returns {Promise}
   */
  async listCurrencies(context: ContextInstance, config?: RequestConfig): Promise<PageInstance<string[]>> {
    const endpoint = `${baseEndpoint}/${Constants.Utility.ENDPOINT_PATH_CURRENCIES}`;

    const response = await Service.get(context, endpoint, undefined, config);
    const items = response.data.items;

    const currencies: string[] | undefined = items?.item
      .filter((v) => v.type === Constants.Utility.CURRENCY_TYPE)
      .map((v) => itemToObject<{ name: string }>(v).name);

    return Page(currencies || [], items as ItemPagination);
  },

  /**
   * Renders the HTML pricing table of a product module that uses the PricingTable licensing model.
   * Any other module is refused with an NlicError (IllegalOperationException).
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * number of the product module
   * @param productModuleNumber string
   *
   * (optional) service request config
   * @param config
   *
   * the HTML in promise.
   * @returns {Promise}
   */
  async renderPricingTable(
    context: ContextInstance,
    productModuleNumber: string,
    config?: RequestConfig,
  ): Promise<string> {
    ensureNotEmpty(productModuleNumber, 'productModuleNumber');

    const response = await Service.get(
      context,
      Constants.Utility.PRICING_TABLE_RENDER_PATH,
      { productModuleNumber },
      { ...config, accept: 'text/html' },
    );

    return response.data as unknown as string;
  },

  /**
   * Returns a chart report. Report names: requests-day, licenses-revenue-day, revenue-license-type.
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * name of the report
   * @param reportName string
   *
   * (optional) filter, for example the period: { start: '2026-01-01', end: '2026-01-31', unit: 'day' }
   * @param filter
   *
   * (optional) service request config
   * @param config
   *
   * the properties of the chart item in promise. `data` is a JSON text with the points.
   * @returns {Promise}
   */
  async getReport(
    context: ContextInstance,
    reportName: string,
    filter?: Record<string, string | boolean | number> | string | null,
    config?: RequestConfig,
  ): Promise<Record<string, unknown>> {
    ensureNotEmpty(reportName, 'reportName');

    const data: { [Constants.FILTER]?: string } = {};

    if (filter) {
      data[Constants.FILTER] = typeof filter === 'string' ? filter : encode(filter);
    }

    const response = await Service.get(
      context,
      `${Constants.Utility.REPORT_ENDPOINT_PATH}/${segment(reportName)}`,
      data,
      config,
    );
    const item = response.data.items?.item.find((v) => v.type === Constants.Utility.REPORT_TYPE);

    return itemToObject<Record<string, unknown>>(item);
  },

  /**
   * Returns all countries.
   *
   * determines the vendor on whose behalf the call is performed
   * @param context
   *
   * (optional) filter, an object or a ';'-separated 'key=value' text. Keys: page, items, sortorder, sortdirection
   * and the properties of the entity. A key or value cannot contain ';' and a key cannot contain '='.
   * @param filter
   *
   * (optional) service request config
   * @param config
   *
   * collection of available countries or null/empty list if nothing found in promise.
   * @returns {Promise}
   */
  async listCountries(
    context: ContextInstance,
    filter?: Record<string, string | boolean | number> | string | null,
    config?: RequestConfig,
  ): Promise<PageInstance<CountryEntity[]>> {
    const data: { [Constants.FILTER]: string } = {};

    if (filter) {
      data[Constants.FILTER] = typeof filter === 'string' ? filter : encode(filter);
    }

    const endpoint = `${baseEndpoint}/${Constants.Utility.ENDPOINT_PATH_COUNTRIES}`;

    const response = await Service.get(context, endpoint, data, config);
    const items = response.data.items;

    const type = Constants.Utility.COUNTRY_TYPE;

    const countries: CountryEntity[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToCountry(v));

    return Page(countries || [], items as ItemPagination);
  },
};

export default utilityService;
