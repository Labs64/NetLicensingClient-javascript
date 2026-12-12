/**
 * Encodes a value (a number, a promo code) for use as one segment of a URL path.
 * "/", "?", "#" and "%" are encoded, and so is a segment made only of dots, so that "." and ".." cannot
 * change the path.
 *
 * @author    Labs64 <netlicensing@labs64.com>
 * @license   Apache-2.0
 * @link      https://netlicensing.io
 * @copyright 2017 Labs64 NetLicensing
 */
export const segment = (value: string): string => {
  const encoded = encodeURIComponent(String(value));

  return /^\.+$/.test(encoded) ? encoded.replace(/\./g, '%2E') : encoded;
};

export default segment;
