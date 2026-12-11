/**
 * @author    Labs64 <netlicensing@labs64.com>
 * @license   Apache-2.0
 * @link      https://netlicensing.io
 * @copyright 2017 Labs64 NetLicensing
 */
const FILTER_DELIMITER = ';';
const FILTER_PAIR_DELIMITER = '=';

export const encode = (filter: Record<string, string | boolean | number>): string => {
  return Object.keys(filter)
    .map((key) => {
      const value = String(filter[key]);

      if (key.includes(FILTER_DELIMITER) || key.includes(FILTER_PAIR_DELIMITER)) {
        throw new TypeError(`Filter key "${key}" cannot contain "${FILTER_DELIMITER}" or "${FILTER_PAIR_DELIMITER}".`);
      }

      if (value.includes(FILTER_DELIMITER)) {
        throw new TypeError(`The value of filter "${key}" cannot contain "${FILTER_DELIMITER}".`);
      }

      return `${key}${FILTER_PAIR_DELIMITER}${value}`;
    })
    .join(FILTER_DELIMITER);
};

export const decode = (filter: string): Record<string, string> => {
  const result: Record<string, string> = {};

  filter.split(FILTER_DELIMITER).forEach((v) => {
    const at = v.indexOf(FILTER_PAIR_DELIMITER);

    // a part without "=" is not a pair: ignore it
    if (at > 0) {
      result[v.slice(0, at)] = v.slice(at + 1);
    }
  });

  return result;
};

export default { encode, decode };
