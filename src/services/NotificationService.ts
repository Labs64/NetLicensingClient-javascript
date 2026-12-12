/**
 * JS representation of the Notification Service. See:
 * https://netlicensing.io/wiki/notification-services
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
import itemToNotification from '@/converters/itemToNotification';

// services
import Service from '@/services/Service';

// types
import { ItemPagination, NlicResponse } from '@/types/api/response';
import { NotificationProps, NotificationEntity, SavedNotificationProps } from '@/types/entities/Notification';
import { INotificationService } from '@/types/services/NotificationService';
import { RequestConfig } from '@/types/services/Service';
import { ContextInstance } from '@/types/vo/Context';
import { PageInstance } from '@/types/vo/Page';

// utils
import { encode } from '@/utils/filter';
import { segment } from '@/utils/path';
import { ensureNotEmpty, ensureNotNull } from '@/utils/validation';

// vo
import Page from '@/vo/Page';

const endpoint = Constants.Notification.ENDPOINT_PATH;
const type = Constants.Notification.TYPE;

const notificationService: INotificationService = {
  /**
   * Gets notification by its number. See:
   * @see https://netlicensing.io/wiki/notification-services#get-notification
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * the notification number
   * @param number string
   *
   * (optional) service request config
   * @param config
   *
   * return the notification object in promise
   * @returns {Promise}
   */
  async get<T extends object = NotificationProps>(
    context: ContextInstance,
    number: string,
    config?: RequestConfig,
  ): Promise<NotificationEntity<SavedNotificationProps<T>>> {
    ensureNotEmpty(number, 'number');

    const response = await Service.get(context, `${endpoint}/${segment(number)}`, {}, config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToNotification<SavedNotificationProps<T>>(item);
  },

  /**
   * Returns notifications of a vendor. See:
   * @see https://netlicensing.io/wiki/notification-services#notifications-list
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
   * array of notification entities or empty array if nothing found in promise.
   * @returns {Promise}
   */
  async list<T extends object = NotificationProps>(
    context: ContextInstance,
    filter?: Record<string, string | boolean | number> | string | null,
    config?: RequestConfig,
  ): Promise<PageInstance<NotificationEntity<SavedNotificationProps<T>>[]>> {
    const data: { [Constants.FILTER]: string } = {};

    if (filter) {
      data[Constants.FILTER] = typeof filter === 'string' ? filter : encode(filter);
    }

    const response = await Service.get(context, endpoint, data, config);
    const items = response.data.items;

    const list: NotificationEntity<SavedNotificationProps<T>>[] | undefined = items?.item
      .filter((v) => v.type === type)
      .map((v) => itemToNotification<SavedNotificationProps<T>>(v));

    return Page(list || [], items as ItemPagination);
  },

  /**
   * Creates new notification with given properties. See:
   * @see https://netlicensing.io/wiki/notification-services#create-notification
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * non-null properties will be taken for the new object, null properties will either stay null, or will
   * be set to a default value, depending on property.
   * @param notification Notification
   *
   * (optional) service request config
   * @param config
   *
   * return the newly created notification object in promise
   * @returns {Promise}
   */
  async create<T extends object = NotificationProps>(
    context: ContextInstance,
    notification: NotificationEntity<T>,
    config?: RequestConfig,
  ): Promise<NotificationEntity<SavedNotificationProps<T>>> {
    ensureNotNull(notification, 'notification');

    const response = await Service.post(context, endpoint, notification.serialize(), config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToNotification<SavedNotificationProps<T>>(item);
  },

  /**
   * Updates notification properties. See:
   * @see https://netlicensing.io/wiki/notification-services#update-notification
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * notification number
   * @param number string
   *
   * non-null properties will be updated to the provided values, null properties will stay unchanged.
   * @param notification Notification
   *
   * (optional) service request config
   * @param config
   *
   * updated notification in promise.
   * @returns {Promise}
   */
  async update<T extends object = NotificationProps>(
    context: ContextInstance,
    number: string,
    notification: NotificationEntity<T>,
    config?: RequestConfig,
  ): Promise<NotificationEntity<SavedNotificationProps<T>>> {
    ensureNotEmpty(number, 'number');
    ensureNotNull(notification, 'notification');

    const response = await Service.post(context, `${endpoint}/${segment(number)}`, notification.serialize(), config);
    const item = response.data.items?.item.find((v) => v.type === type);

    return itemToNotification<SavedNotificationProps<T>>(item);
  },

  /**
   * Deletes notification. See:
   * @see https://netlicensing.io/wiki/notification-services#delete-notification
   *
   * determines the vendor on whose behalf the call is performed
   * @param context Context
   *
   * notification number
   * @param number string
   *
   * @deprecated NetLicensing has no forceCascade for this entity: the value is ignored and not sent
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

    return Service.delete(context, `${endpoint}/${segment(number)}`, {}, config);
  },
};

export default notificationService;
