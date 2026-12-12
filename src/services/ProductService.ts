/**
 * JS representation of the Product Service. See:
 * https://netlicensing.io/wiki/product-services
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
import itemToProduct from '@/converters/itemToProduct';

// services
import Service from '@/services/Service';

// types
import { ItemPagination, NlicResponse } from '@/types/api/response';
import {
  LicenseTemplateEntity,
  LicenseTemplateProps,
  SavedLicenseTemplateProps,
} from '@/types/entities/LicenseTemplate';
import { ProductProps, ProductEntity, SavedProductProps } from '@/types/entities/Product';
import { IProductService } from '@/types/services/ProductService';
import { RequestConfig } from '@/types/services/Service';
import { ContextInstance } from '@/types/vo/Context';
import { PageInstance } from '@/types/vo/Page';

// utils
import { encode } from '@/utils/filter';
import { segment } from '@/utils/path';
import { ensureNotEmpty, ensureNotNull } from '@/utils/validation';

// vo
import Page from '@/vo/Page';

const endpoint = Constants.Product.ENDPOINT_PATH;
const type = Constants.Product.TYPE;

const productService: IProductService = {
  /**
   * Gets product by its number. See:
   * @see https://netlicensing.io/wiki/product-services#get-product
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * the product number
   * @param number string
   *
   * (optional) service request config
   * @param config
   *
   * return the product object in promise
   * @returns {Promise}
   */
  async get<T extends object = ProductProps>(
    context: ContextInstance,
    number: string,
    config?: RequestConfig,
  ): Promise<ProductEntity<SavedProductProps<T>>> {
    ensureNotEmpty(number, 'number');

    const response = await Service.get(context, `${endpoint}/${segment(number)}`, {}, config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToProduct<SavedProductProps<T>>(item);
  },

  /**
   * Returns products of a vendor. See:
   * @see https://netlicensing.io/wiki/product-services#products-list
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
   * array of product entities or empty array if nothing found in promise.
   * @returns {Promise}
   */
  async list<T extends object = ProductProps>(
    context: ContextInstance,
    filter?: Record<string, string | boolean | number> | string | null,
    config?: RequestConfig,
  ): Promise<PageInstance<ProductEntity<SavedProductProps<T>>[]>> {
    const data: { [Constants.FILTER]: string } = {};

    if (filter) {
      data[Constants.FILTER] = typeof filter === 'string' ? filter : encode(filter);
    }

    const response = await Service.get(context, endpoint, data, config);
    const items = response.data.items;

    const list: ProductEntity<SavedProductProps<T>>[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToProduct<SavedProductProps<T>>(v));

    return Page(list || [], items as ItemPagination);
  },

  /**
   * Creates new product with given properties. See:
   * @see https://netlicensing.io/wiki/product-services#create-product
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * non-null properties will be taken for the new object, null properties will either stay null, or will
   * be set to a default value, depending on property.
   * @param product Product
   *
   * (optional) service request config
   * @param config
   *
   * return the newly created product object in promise
   * @returns {Promise}
   */
  async create<T extends object = ProductProps>(
    context: ContextInstance,
    product: ProductEntity<T>,
    config?: RequestConfig,
  ): Promise<ProductEntity<SavedProductProps<T>>> {
    ensureNotNull(product, 'product');

    const response = await Service.post(context, endpoint, product.serialize(), config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToProduct<SavedProductProps<T>>(item);
  },

  /**
   * Updates product properties. See:
   * @see https://netlicensing.io/wiki/product-services#update-product
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * product number
   * @param number string
   *
   * non-null properties will be updated to the provided values, null properties will stay unchanged.
   * @param product Product
   *
   * (optional) service request config
   * @param config
   *
   * updated product in promise.
   * @returns {Promise}
   */
  async update<T extends object = ProductProps>(
    context: ContextInstance,
    number: string,
    product: ProductEntity<T>,
    config?: RequestConfig,
  ): Promise<ProductEntity<SavedProductProps<T>>> {
    ensureNotEmpty(number, 'number');
    ensureNotNull(product, 'product');

    const response = await Service.post(context, `${endpoint}/${segment(number)}`, product.serialize(), config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToProduct<SavedProductProps<T>>(item);
  },

  /**
   * Resolves a promo code to the discount license template of the product.
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * product number
   * @param productNumber string
   *
   * the promo code of a discount
   * @param promoCode string
   *
   * (optional) total of the cart, a decimal such as '49.90'
   * @param cartTotal string | number
   *
   * (optional) service request config
   * @param config
   *
   * the discount license template in promise.
   * @returns {Promise}
   */
  async resolveDiscount(
    context: ContextInstance,
    productNumber: string,
    promoCode: string,
    cartTotal?: string | number,
    config?: RequestConfig,
  ): Promise<LicenseTemplateEntity<SavedLicenseTemplateProps<LicenseTemplateProps>>> {
    ensureNotEmpty(productNumber, 'productNumber');
    ensureNotEmpty(promoCode, 'promoCode');

    const data: Record<string, string> = {};

    if (cartTotal !== undefined && cartTotal !== null) {
      data.cartTotal = String(cartTotal);
    }

    const response = await Service.post(
      context,
      `${endpoint}/${segment(productNumber)}/discount/${segment(promoCode)}/resolve`,
      data,
      config,
    );
    const item = response.data.items?.item.find((v) => v.type === Constants.LicenseTemplate.TYPE);

    return itemToLicenseTemplate(item);
  },

  /**
   * Deletes product. See:
   * @see https://netlicensing.io/wiki/product-services#delete-product
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * product number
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

export default productService;
