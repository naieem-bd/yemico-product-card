/** Kilograms of one product in an order. */
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

/** Whole taka per order. */
export const DELIVERY_FEE = 60;

/** Ids end up in URLs and localStorage, so they stay plain lowercase slugs. */
export const PRODUCT_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
