/**
 * JS representation of the ProductModule Service. See:
 * https://netlicensing.io/wiki/license-template-services
 *
 * @author    Labs64 <netlicensing@labs64.com>
 * @license   Apache-2.0
 * @link      https://netlicensing.io
 * @copyright 2017 Labs64 NetLicensing
 */
import { AxiosResponse } from 'axios';

// constants
import Constants from '@/constants';

// converters
import itemToLicenseTemplate from '@/converters/itemToLicenseTemplate';

// services
import Service from '@/services/Service';

// types
import { ItemPagination, NlicResponse } from '@/types/api/response';
import {
  LicenseTemplateProps,
  LicenseTemplateEntity,
  SavedLicenseTemplateProps,
} from '@/types/entities/LicenseTemplate';
import { ILicenseTemplateService } from '@/types/services/LicenseTemplateService';
import { RequestConfig } from '@/types/services/Service';
import { ContextInstance } from '@/types/vo/Context';
import { PageInstance } from '@/types/vo/Page';

// utils
import { encode } from '@/utils/filter';
import { segment } from '@/utils/path';
import { ensureNotEmpty, ensureNotNull } from '@/utils/validation';

// vo
import Page from '@/vo/Page';

const endpoint = Constants.LicenseTemplate.ENDPOINT_PATH;
const type = Constants.LicenseTemplate.TYPE;

const licenseTemplateService: ILicenseTemplateService = {
  /**
   * Gets license template by its number. See:
   * @see https://netlicensing.io/wiki/license-template-services#get-license-template
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * the license template number
   * @param number string
   *
   * (optional) service request config
   * @param config
   *
   * return the license template object in promise
   * @returns {Promise}
   */
  async get<T extends object = LicenseTemplateProps>(
    context: ContextInstance,
    number: string,
    config?: RequestConfig,
  ): Promise<LicenseTemplateEntity<SavedLicenseTemplateProps<T>>> {
    ensureNotEmpty(number, 'number');

    const response = await Service.get(context, `${endpoint}/${segment(number)}`, {}, config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToLicenseTemplate<SavedLicenseTemplateProps<T>>(item);
  },

  /**
   * Returns all license templates of a vendor. See:
   * @see https://netlicensing.io/wiki/license-template-services#license-templates-list
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * (optional) filter, an object or a ';'-separated 'key=value' text. Keys: page, items, sortorder, sortdirection
   * and the properties of the entity. A key or value cannot contain ';' and a key cannot contain '='.
   * @param filter object | string | null
   *
   * (optional) service request config
   * @param config
   *
   * array of license templates (of all products/modules) or null/empty list if nothing found in promise.
   * @returns {Promise}
   */
  async list<T extends object = LicenseTemplateProps>(
    context: ContextInstance,
    filter?: Record<string, string | boolean | number> | string | null,
    config?: RequestConfig,
  ): Promise<PageInstance<LicenseTemplateEntity<SavedLicenseTemplateProps<T>>[]>> {
    const data: { [Constants.FILTER]: string } = {};

    if (filter) {
      data[Constants.FILTER] = typeof filter === 'string' ? filter : encode(filter);
    }

    const response = await Service.get(context, endpoint, data, config);
    const items = response.data.items;

    const list: LicenseTemplateEntity<SavedLicenseTemplateProps<T>>[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToLicenseTemplate<SavedLicenseTemplateProps<T>>(v));

    return Page(list || [], items as ItemPagination);
  },

  /**
   * Creates new license template object with given properties. See:
   * @see https://netlicensing.io/wiki/license-template-services#create-license-template
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * parent product module to which the new license template is to be added
   * @param productModuleNumber
   *
   * non-null properties will be taken for the new object, null properties will either stay null, or will
   * be set to a default value, depending on property.
   * @param licenseTemplate LicenseTemplate
   *
   * (optional) service request config
   * @param config
   *
   * the newly created license template object in promise
   * @returns {Promise}
   */
  async create<T extends object = LicenseTemplateProps>(
    context: ContextInstance,
    productModuleNumber: string | null,
    licenseTemplate: LicenseTemplateEntity<T>,
    config?: RequestConfig,
  ): Promise<LicenseTemplateEntity<SavedLicenseTemplateProps<T>>> {
    ensureNotNull(licenseTemplate, 'licenseTemplate');

    const data = licenseTemplate.serialize();

    if (productModuleNumber) {
      data.productModuleNumber = productModuleNumber;
    }

    const response = await Service.post(context, endpoint, data, config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToLicenseTemplate<SavedLicenseTemplateProps<T>>(item);
  },

  /**
   * Updates license template properties. See:
   * @see https://netlicensing.io/wiki/license-template-services#update-license-template
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * license template number
   * @param number string
   *
   * non-null properties will be updated to the provided values, null properties will stay unchanged.
   * @param licenseTemplate LicenseTemplate
   *
   * (optional) service request config
   * @param config
   *
   * updated license template in promise.
   * @returns {Promise}
   */
  async update<T extends object = LicenseTemplateProps>(
    context: ContextInstance,
    number: string,
    licenseTemplate: LicenseTemplateEntity<T>,
    config?: RequestConfig,
  ): Promise<LicenseTemplateEntity<SavedLicenseTemplateProps<T>>> {
    ensureNotEmpty(number, 'number');
    ensureNotNull(licenseTemplate, 'licenseTemplate');

    const response = await Service.post(context, `${endpoint}/${segment(number)}`, licenseTemplate.serialize(), config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToLicenseTemplate<SavedLicenseTemplateProps<T>>(item);
  },

  /**
   * Deletes license template.See NetLicensingAPI JavaDoc for details:
   * @see https://netlicensing.io/wiki/license-template-services#delete-license-template
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * license template number
   * @param number string
   *
   * if true, any entities that depend on the one being deleted will be deleted too
   * @param forceCascade boolean
   *
   * (optional) service request config
   * @param config
   *
   * the response in promise: NetLicensing answers a delete with 204, and refuses a missing entity with an
   * NlicError (HTTP 400, NotFoundException)
   * @returns {Promise}
   */
  delete(
    context: ContextInstance,
    number: string,
    forceCascade?: boolean,
    config?: RequestConfig,
  ): Promise<AxiosResponse<NlicResponse>> {
    ensureNotEmpty(number, 'number');

    return Service.delete(context, `${endpoint}/${segment(number)}`, { forceCascade: Boolean(forceCascade) }, config);
  },
};

export default licenseTemplateService;
