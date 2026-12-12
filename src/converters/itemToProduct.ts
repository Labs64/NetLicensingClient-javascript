/**
 * @author    Labs64 <netlicensing@labs64.com>
 * @license   Apache-2.0
 * @link      https://netlicensing.io
 * @copyright 2017 Labs64 NetLicensing
 */
import itemToObject from '@/converters/itemToObject';
import Product from '@/entities/Product';
import ProductDiscount from '@/entities/ProductDiscount';

// types
import { Item } from '@/types/api/response';
import { ProductProps } from '@/types/entities/Product';
import { ProductDiscountEntity } from '@/types/entities/ProductDiscount';

export default <T extends object = ProductProps>(item?: Item) => {
  const props = itemToObject<Record<string, unknown>>(item, {
    active: 'boolean',
    number: 'string',
    name: 'string',
    version: 'string',
    description: 'string',
    licensingInfo: 'string',
    licenseeAutoCreate: 'boolean',
    inUse: 'boolean',
    // fields of the nested discounts
    totalPrice: 'number',
    amountFix: 'number',
    amountPercent: 'number',
  });

  const discounts: ProductDiscountEntity[] | undefined = props.discount as ProductDiscountEntity[] | undefined;
  delete props.discount;

  if (discounts) {
    props.discounts = discounts.map((d) => ProductDiscount(d));
  }

  return Product<T>(props as ProductProps<T>);
};
