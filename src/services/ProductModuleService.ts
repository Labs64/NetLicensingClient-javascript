/**
 * JS representation of the ProductModule Service. See:
 * https://netlicensing.io/wiki/product-module-services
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
import itemToProductModule from '@/converters/itemToProductModule';

// services
import Service from '@/services/Service';

// types
import { ItemPagination, NlicResponse } from '@/types/api/response';
import { ProductModuleProps, ProductModuleEntity, SavedProductModuleProps } from '@/types/entities/ProductModule';
import { IProductModuleService } from '@/types/services/ProductModuleService';
import { RequestConfig } from '@/types/services/Service';
import { ContextInstance } from '@/types/vo/Context';
import { PageInstance } from '@/types/vo/Page';

// utils
import { encode } from '@/utils/filter';
import { segment } from '@/utils/path';
import { ensureNotEmpty, ensureNotNull } from '@/utils/validation';

// vo
import Page from '@/vo/Page';

const endpoint = Constants.ProductModule.ENDPOINT_PATH;
const type = Constants.ProductModule.TYPE;

const productModuleService: IProductModuleService = {
  /**
   * Gets product module by its number. See:
   * @see https://netlicensing.io/wiki/product-module-services#get-product-module
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * the product module number
   * @param number string
   *
   * (optional) service request config
   * @param config
   *
   * return the product module object in promise
   * @returns {Promise}
   */
  async get<T extends object = ProductModuleProps>(
    context: ContextInstance,
    number: string,
    config?: RequestConfig,
  ): Promise<ProductModuleEntity<SavedProductModuleProps<T>>> {
    ensureNotEmpty(number, 'number');

    const response = await Service.get(context, `${endpoint}/${segment(number)}`, {}, config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToProductModule<SavedProductModuleProps<T>>(item);
  },

  /**
   * Returns products of a vendor. See:
   * @see https://netlicensing.io/wiki/product-module-services#product-modules-list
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
   * array of product modules entities or empty array if nothing found in promise.
   * @returns {Promise}
   */
  async list<T extends object = ProductModuleProps>(
    context: ContextInstance,
    filter?: Record<string, string | boolean | number> | string | null,
    config?: RequestConfig,
  ): Promise<PageInstance<ProductModuleEntity<SavedProductModuleProps<T>>[]>> {
    const data: { [Constants.FILTER]: string } = {};

    if (filter) {
      data[Constants.FILTER] = typeof filter === 'string' ? filter : encode(filter);
    }

    const response = await Service.get(context, endpoint, data, config);
    const items = response.data.items;

    const list: ProductModuleEntity<SavedProductModuleProps<T>>[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToProductModule<SavedProductModuleProps<T>>(v));

    return Page(list || [], items as ItemPagination);
  },

  /**
   * Creates new product module object with given properties. See:
   * @see https://netlicensing.io/wiki/product-module-services#create-product-module
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * parent product to which the new product module is to be added
   * @param productNumber string
   *
   * non-null properties will be taken for the new object, null properties will either stay null, or will
   * be set to a default value, depending on property.
   * @param productModule ProductModule
   *
   * (optional) service request config
   * @param config
   *
   * the newly created product module object in promise
   * @returns {Promise}
   */
  async create<T extends object = ProductModuleProps>(
    context: ContextInstance,
    productNumber: string | null,
    productModule: ProductModuleEntity<T>,
    config?: RequestConfig,
  ): Promise<ProductModuleEntity<SavedProductModuleProps<T>>> {
    ensureNotNull(productModule, 'productModule');

    const data = productModule.serialize();

    if (productNumber) {
      data.productNumber = productNumber;
    }

    const response = await Service.post(context, endpoint, data, config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToProductModule<SavedProductModuleProps<T>>(item);
  },

  /**
   * Updates product module properties. See:
   * @see https://netlicensing.io/wiki/product-module-services#update-product-module
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * product module number
   * @param number string
   *
   * non-null properties will be updated to the provided values, null properties will stay unchanged.
   * @param productModule ProductModule
   *
   * (optional) service request config
   * @param config
   *
   * updated product module in promise.
   * @returns {Promise}
   */
  async update<T extends object = ProductModuleProps>(
    context: ContextInstance,
    number: string,
    productModule: ProductModuleEntity<T>,
    config?: RequestConfig,
  ): Promise<ProductModuleEntity<SavedProductModuleProps<T>>> {
    ensureNotEmpty(number, 'number');
    ensureNotNull(productModule, 'productModule');

    const response = await Service.post(context, `${endpoint}/${segment(number)}`, productModule.serialize(), config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToProductModule<SavedProductModuleProps<T>>(item);
  },

  /**
   * Deletes product module. See:
   * @see https://netlicensing.io/wiki/product-module-services#delete-product-module
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * product module number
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

export default productModuleService;
