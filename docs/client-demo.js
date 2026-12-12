const NetLicensingDemo = async () => {
  const {
    Context,
    LicenseType,
    LicensingModel,
    SecurityMode,
    Product,
    ProductModule,
    LicenseTemplate,
    Licensee,
    License,
    Token,
    ValidationParameters,
    ProductService,
    ProductModuleService,
    UtilityService,
    LicenseTemplateService,
    LicenseeService,
    LicenseService,
    PaymentMethodService,
    TokenService,
    Service,
  } = NetLicensing;

  // A 403 without a NetLicensing message is taken to come from the gateway in front of NetLicensing, which
  // throttles frequent writes to the shared demo account. The assumption, not verified, is that the gateway
  // rejects such a request before NetLicensing handles it, so that repeating it duplicates nothing.
  // A permission error carries a message and is not retried. The waits add up to eleven and a half minutes.
  const retryThrottled = (http) => ({
    retriesThrottled: true,
    request: async (config) => {
      for (const seconds of [30, 60, 120, 240, 240]) {
        try {
          return await http.request(config);
        } catch (error) {
          const { status, headers } = error.response || {};
          if (status !== 403 || !String(headers['content-type']).includes('html')) throw error;
          console.log(`Throttled by the gateway, retrying in ${seconds} s`);
          await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
        }
      }
      return http.request(config);
    },
  });
  // setAxiosInstance is missing in older releases of the client
  // the instance is global: wrap it once, however often the demo runs
  if (Service && Service.setAxiosInstance && !Service.getAxiosInstance().retriesThrottled) {
    Service.setAxiosInstance(retryThrottled(Service.getAxiosInstance()));
  }

  // your own vendor account from the environment (npm run demo), or the public demo account
  const env = typeof process !== 'undefined' ? process.env : {};

  const context = Context();
  if (env.NETLICENSING_BASE_URL) context.setBaseUrl(env.NETLICENSING_BASE_URL);
  context.setUsername(env.NETLICENSING_USERNAME || 'demo');
  context.setPassword(env.NETLICENSING_PASSWORD || 'demo');

  const randomNumber = Math.random().toString(36).slice(2);
  const productNumber = numberWithPrefix('P', randomNumber);
  const productModuleNumber = numberWithPrefix('M', randomNumber);
  const licenseTemplateNumber = numberWithPrefix('E', randomNumber);
  const licenseeNumber = numberWithPrefix('I', randomNumber);
  const licenseNumber = numberWithPrefix('L', randomNumber);

  // What the demo has created and not deleted yet. Deleting the product also deletes its modules, templates,
  // licensees and licenses; tokens are not deleted with it.
  const created = { product: false, apiKey: null, shopToken: null };
  let ok = true;

  try {
  // region ********* Utilities

  console.log('==> UtilityService');

  console.log('UtilityService.listLicenseTypes() :', await UtilityService.listLicenseTypes(context));
  console.log('UtilityService.listLicensingModels() :', await UtilityService.listLicensingModels(context));
  //console.log('UtilityService.listCountries() :', await UtilityService.listCountries(context));
  //console.log((await UtilityService.listCountries(context)).getContent());
  // endregion

  // region ********* Product

  const product = Product({
    number: productNumber,
    name: numberWithPrefix('Product-', Math.random().toString(36).slice(2)),
  });

  console.log('==> ProductService');

  console.log('ProductService.create() :', await ProductService.create(context, product));
  created.product = true;
  console.log('ProductService.get() :', await ProductService.get(context, productNumber));
  console.log('ProductService.list() :', await ProductService.list(context));

  product.setProperty('Updated Property', 'Property Value');

  console.log('ProductService.update() :', await ProductService.update(context, productNumber, product));
  console.log('ProductService.delete()', await ProductService.delete(context, productNumber, true));
  created.product = false;
  console.log('ProductService.list() :', await ProductService.list(context));
  // Recreate Product for later use
  const createdProduct = await ProductService.create(context, product);
  created.product = true;

  // endregion

  // region ********* ProductModule

  const productModule = ProductModule();
  productModule.setNumber(productModuleNumber);
  productModule.setName(numberWithPrefix('ProductModule-', Math.random().toString(36).slice(2)));
  productModule.setLicensingModel(LicensingModel.TRY_AND_BUY);

  console.log('==> ProductModuleService');

  console.log(
    'ProductModuleService.create() :',
    await ProductModuleService.create(context, createdProduct.getNumber(), productModule),
  );
  console.log('ProductModuleService.get() :', await ProductModuleService.get(context, productModuleNumber));
  console.log('ProductModuleService.list() :', await ProductModuleService.list(context));

  productModule.setProperty('Updated Property', 'Property Value');

  console.log(
    'ProductModuleService.update() :',
    await ProductModuleService.update(context, productModuleNumber, productModule),
  );

  console.log('ProductModuleService.delete() :', await ProductModuleService.delete(context, productModuleNumber, true));
  console.log('ProductModuleService.list() :', await ProductModuleService.list(context));

  // Recreate ProductModule for later use
  const createdPM = await ProductModuleService.create(context, createdProduct.getNumber(), productModule);

  // endregion

  // region ********* LicenseTemplate

  const licenseTemplate = LicenseTemplate();
  licenseTemplate.setNumber(licenseTemplateNumber);
  licenseTemplate.setName(numberWithPrefix('LicenseTemplate-', Math.random().toString(36).slice(2)));
  licenseTemplate.setLicenseType(LicenseType.FEATURE);
  licenseTemplate.setPrice('12.5');
  licenseTemplate.setCurrency('EUR');
  licenseTemplate.setAutomatic(false);
  licenseTemplate.setHidden(false);

  console.log('==> LicenseTemplateService');

  console.log(
    'LicenseTemplateService.create() :',
    await LicenseTemplateService.create(context, createdPM.getNumber(), licenseTemplate),
  );

  console.log('LicenseTemplateService.get() :', await LicenseTemplateService.get(context, licenseTemplateNumber));
  console.log('LicenseTemplateService.list() :', await LicenseTemplateService.list(context));

  licenseTemplate.setProperty('Updated Property', 'Updated Value');

  console.log(
    'LicenseTemplateService.update() :',
    await LicenseTemplateService.update(context, licenseTemplateNumber, licenseTemplate),
  );
  console.log(
    'LicenseTemplateService.delete() :',
    await LicenseTemplateService.delete(context, licenseTemplateNumber, true),
  );

  // Create LicenseTemplate for later use
  const createdLT = await LicenseTemplateService.create(context, createdPM.getNumber(), licenseTemplate);
  // endregion

  // region ********* Licensee

  const licensee = Licensee();
  licensee.setNumber(licenseeNumber);
  licensee.setName(licenseeNumber + 'na');

  console.log('==> LicenseeService');

  console.log('LicenseeService.create() :', await LicenseeService.create(context, productNumber, licensee));
  console.log('LicenseeService.get() :', await LicenseeService.get(context, licenseeNumber));
  console.log('LicenseeService.list() :', await LicenseeService.list(context));

  licensee.setProperty('Updated Property', 'Updated Value');

  console.log('LicenseeService.update() :', await LicenseeService.update(context, licenseeNumber, licensee));
  console.log('LicenseeService.delete() :', await LicenseeService.delete(context, licenseeNumber, true));
  console.log('LicenseeService.list() :', await LicenseeService.list(context));

  // Create Licensee for later use
  const createdLicensee = await LicenseeService.create(context, productNumber, licensee);

  // endregion

  // region ********* License

  const license = License();
  license.setNumber(licenseNumber);

  console.log('==> LicenseService');

  console.log(
    'LicenseService.create() :',
    await LicenseService.create(context, licenseeNumber, licenseTemplateNumber, null, license),
  );

  console.log('LicenseService.get() :', await LicenseService.get(context, licenseNumber));
  console.log('LicenseService.list() :', await LicenseService.list(context));

  license.setProperty('Updated Property', 'Updated Value');

  console.log('LicenseService.update() :', await LicenseService.update(context, licenseNumber, null, license));
  console.log('LicenseService.delete() :', await LicenseService.delete(context, licenseNumber, true));
  console.log('LicenseService.list() :', await LicenseService.list(context));

  // Create License for later use
  const createdLicense = await LicenseService.create(context, licenseeNumber, licenseTemplateNumber, null, license);

  // endregion

  // region ********* PaymentMethod
  console.log('==> PaymentMethodService');
  console.log('PaymentMethodService.list() :', await PaymentMethodService.list(context));

  // endregion

  // region ********* Token
  const token = Token();
  token.setTokenType('APIKEY');

  console.log('==> TokenService');

  const apiKey = await TokenService.create(context, token);

  created.apiKey = apiKey.getNumber();
  context.setApiKey(apiKey.getNumber());

  console.log('TokenService.create(APIKEY) :', apiKey);

  token.setTokenType('SHOP');
  token.setLicenseeNumber(licenseeNumber);

  const shopToken = await TokenService.create(context, token);

  created.shopToken = shopToken.getNumber();
  console.log('TokenService.create(SHOP) :', shopToken);
  console.log('TokenService.list(SHOP) :', await TokenService.list(context, 'tokenType=SHOP'));
  console.log('TokenService.delete() :', await TokenService.delete(context, shopToken.getNumber()));
  created.shopToken = null;
  console.log('TokenService.list(SHOP) :', await TokenService.list(context, 'tokenType=SHOP'));

  // endregion

  // region ********* Validate

  const validationParameters = ValidationParameters();
  validationParameters.setProductNumber(productNumber);
  validationParameters.setLicenseeName(numberWithPrefix('Licensee-', Math.random().toString(36).slice(2)));
  validationParameters.setProductModuleValidationParameters(productModuleNumber, {
    key: 'paramKey',
    value: 'paramValue',
  });

  console.log('==> Validation');

  context.setSecurityMode(SecurityMode.APIKEY_IDENTIFICATION);
  console.log(
    'LicenseeService.validate(APIKEY_IDENTIFICATION) :',
    await LicenseeService.validate(context, licenseeNumber, validationParameters),
  );

  context.setSecurityMode(SecurityMode.BASIC_AUTHENTICATION);
  console.log(
    'LicenseeService.validate(BASIC_AUTHENTICATION) :',
    await LicenseeService.validate(context, licenseeNumber, validationParameters),
  );

  // endregion

  // region ********* Transfer
  console.log('==> Transfer');

  const transferLicensee = Licensee();
  transferLicensee.setNumber('TR' + licenseeNumber);
  transferLicensee.setMarkedForTransfer(true);

  console.log(
    'LicenseeService.create(transfer-from) :',
    await LicenseeService.create(context, productNumber, transferLicensee),
  );

  const transferLicense = License();
  transferLicense.setNumber('TR' + licenseNumber);

  console.log(
    'LicenseeService.create(transfer-to) :',
    await LicenseService.create(context, transferLicensee.getNumber(), licenseTemplateNumber, null, transferLicense),
  );

  console.log(
    'LicenseeService.list(transfer) :',
    await LicenseService.list(context, 'licenseeNumber=' + licensee.getNumber()),
  );

  const transferLicenseeWithApiKey = Licensee();
  transferLicenseeWithApiKey.setNumber('AP' + licenseeNumber);
  transferLicenseeWithApiKey.setMarkedForTransfer(true);

  console.log(
    'LicenseeService.create(transfer-from) :',
    await LicenseeService.create(context, productNumber, transferLicenseeWithApiKey),
  );

  const transferLicenseWithApiKey = License();
  transferLicenseWithApiKey.setNumber('AP' + licenseNumber);

  console.log(
    'LicenseeService.create(transfer-to) :',
    await LicenseService.create(
      context,
      transferLicenseeWithApiKey.getNumber(),
      licenseTemplateNumber,
      null,
      transferLicenseWithApiKey,
    ),
  );

  context.setSecurityMode(SecurityMode.APIKEY_IDENTIFICATION);

  await LicenseeService.transfer(context, licensee.getNumber(), transferLicenseeWithApiKey.getNumber());

  context.setSecurityMode(SecurityMode.BASIC_AUTHENTICATION);

  console.log(
    'LicenseeService.list(transfer) :',
    await LicenseService.list(context, 'licenseeNumber=' + licensee.getNumber()),
  );

  // endregion

  console.log('All done ✅');
  } catch (error) {
    ok = false;
    console.error('❌ NetLicensing API Error:');

    // Check if it's an Axios/API response error
    if (error.response && error.response.data) {
      console.error('Status Code:', error.response.status);
      console.error(JSON.stringify(error.response.data, null, 2));
    } else {
      // Standard JS/Network error
      console.error(error.message || error);
    }
  } finally {
    // region ********* CleanUp
    // runs after a failure too, and with the vendor's credentials: an API key cannot delete tokens
    context.setSecurityMode(SecurityMode.BASIC_AUTHENTICATION);

    const cleanUp = async (what, remove) => {
      try {
        await remove();
      } catch (error) {
        ok = false;
        console.error(`❌ Could not delete ${what}:`, error.message || error);
      }
    };

    if (created.shopToken) {
      await cleanUp('the shop token', () => TokenService.delete(context, created.shopToken));
    }

    if (created.apiKey) {
      await cleanUp('the API key', () => TokenService.delete(context, created.apiKey));
    }

    if (created.product) {
      await cleanUp('the product', () => ProductService.delete(context, productNumber, true));
    }
    // endregion
  }

  return ok;
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = NetLicensingDemo;
}

function numberWithPrefix(prefix, number) {
  return prefix.concat(number).concat('-DEMO');
}

function clearBox(elementID) {
  document.getElementById(elementID).innerHTML = '';
}
