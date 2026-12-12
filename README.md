<a href="https://netlicensing.io"><img src="https://netlicensing.io/img/netlicensing-stage-twitter.jpg" alt="Labs64 NetLicensing"></a>

# NetLicensing Client for JavaScript

Official JavaScript client, built for [Labs64 NetLicensing](https://netlicensing.io).

[![CI](https://github.com/Labs64/NetLicensingClient-javascript/actions/workflows/netlicensing-js-ci.yml/badge.svg?branch=master)](https://github.com/Labs64/NetLicensingClient-javascript/actions/workflows/netlicensing-js-ci.yml)
[![npm](https://img.shields.io/npm/v/netlicensing-client)](https://www.npmjs.com/package/netlicensing-client)
[![Downloads](https://img.shields.io/npm/dm/netlicensing-client)](https://www.npmjs.com/package/netlicensing-client)
[![jsDelivr](https://data.jsdelivr.com/v1/package/npm/netlicensing-client/badge)](https://www.jsdelivr.com/package/npm/netlicensing-client)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://github.com/Labs64/NetLicensingClient-javascript/blob/master/LICENSE)
[![Wiki](https://img.shields.io/badge/Documentation-Wiki-AB6543.svg)](https://netlicensing.io/wiki/)

Validate licenses in your application, and manage products, customers and licenses from your backend. Works in Node.js and the browser, with TypeScript types.

## Install

```sh
npm install netlicensing-client axios
```

## Quickstart

Check whether a customer may use your product:

```js
import { Context, LicenseeService, SecurityMode, ValidationParameters } from 'netlicensing-client';

const context = Context({
  securityMode: SecurityMode.APIKEY_IDENTIFICATION,
  apiKey: 'YOUR_API_KEY',
});

const parameters = ValidationParameters().setProductNumber('P001');
const result = await LicenseeService.validate(context, 'customer-42', parameters);

const licensed = result.getProductModuleValidation('M001')?.valid === 'true';
console.log('licensed:', licensed);
```

Every value of a validation is the text the server sent, so `valid` is `'true'` or `'false'`. This client does not verify signatures: it trusts the connection (HTTPS) and does not support offline validation.

Replace `YOUR_API_KEY` with an [API key](https://netlicensing.io/wiki/security) (use the role `ROLE_APIKEY_LICENSEE` in software you ship), `P001` with your product number and `M001` with your product module number. `customer-42` is your own ID for the customer.

## Documentation

| Read | For |
|---|---|
| [JavaScript guide](https://netlicensing.io/wiki/javascript-software-licensing) | setup, model parameters, errors |
| [Licensing models](https://netlicensing.io/wiki/licensing-models) | Try & Buy, Subscription, Floating, Node-Locked and more |
| [Security](https://netlicensing.io/wiki/security) | API keys and roles |
| [REST API](https://netlicensing.io/wiki/restful-api) | every operation and field |
| [Browser demo source](https://github.com/Labs64/NetLicensingClient-javascript/tree/master/docs) | a web page using the client |

Found a bug or missing something? [Open an issue](https://github.com/Labs64/NetLicensingClient-javascript/issues). Pull requests are welcome.

## License

[Apache License 2.0](https://github.com/Labs64/NetLicensingClient-javascript/blob/master/LICENSE)
