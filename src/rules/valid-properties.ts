import {
  validateBin,
  validateBrowser,
  validateBugs,
  validateBundleDependencies,
  validateConfig,
  validateContributors,
  validateCpu,
  validateDependencies,
  validateDescription,
  validateDevEngines,
  validateDirectories,
  validateEngines,
  validateExports,
  validateFiles,
  validateFunding,
  validateGypfile,
  validateHomepage,
  validateKeywords,
  validateLibc,
  validateLicense,
  validateMain,
  validateMan,
  validateName,
  validateOs,
  validatePackageManager,
  validatePeerDependenciesMeta,
  validatePrivate,
  validatePublishConfig,
  validateRepository,
  validateScripts,
  validateSideEffects,
  validateType,
  validateVersion,
  validateWorkspaces,
} from 'package-json-validator';
import { isGreaterThanOrEqual, isValid, isValidRange, satisfies } from 'verkit';

import { PROPERTY_ALIASES } from '../constants.ts';
import {
  createSimpleValidPropertyRule,
  type CreateValidPropertyRuleOptions,
  type ValidationFunction,
} from '../utils/createSimpleValidPropertyRule.ts';
import { detectPackageManager } from '../utils/packageManager/detectPackageManager.ts';

interface ValidPropertyOptions extends CreateValidPropertyRuleOptions {
  validator: ValidationFunction;
}

const packageManagerAwareValidateDependencies: ValidationFunction = (value) => {
  const result = detectPackageManager();

  // Allow for named registries if the user is using pnpm >= 11.1.0.
  // https://github.com/michaelfaith/eslint-plugin-package-json/issues/2057
  if (result?.name === 'pnpm') {
    // Like a pinned version, a range is narrowed down to its first version, e.g. `^11.5.0` to `11.5.0`
    const version = result.version?.match(/\d+(?:\.\d+){0,2}/)?.[0] ?? result.version;

    if (
      !version ||
      (isValid(version) && isGreaterThanOrEqual(version, '11.1.0')) ||
      (isValidRange(version) && satisfies('11.1.0', version))
    ) {
      return validateDependencies(value, { allowNamedRegistries: true });
    }
  }

  return validateDependencies(value);
};

// List of all properties we want to create valid- rules for,
// in the format [propertyName, validationFunction | validPropertyOptions]
const properties = [
  ['bin', validateBin],
  ['browser', validateBrowser],
  ['bugs', validateBugs],
  [
    'bundleDependencies',
    {
      aliases: [PROPERTY_ALIASES.bundleDependencies],
      validator: validateBundleDependencies,
    },
  ],
  ['config', validateConfig],
  ['contributors', validateContributors],
  ['cpu', validateCpu],
  ['description', validateDescription],
  ['dependencies', packageManagerAwareValidateDependencies],
  ['devDependencies', packageManagerAwareValidateDependencies],
  ['devEngines', validateDevEngines],
  ['directories', validateDirectories],
  ['engines', validateEngines],
  ['exports', validateExports],
  ['files', validateFiles],
  ['funding', validateFunding],
  ['gypfile', validateGypfile],
  ['homepage', validateHomepage],
  ['keywords', validateKeywords],
  ['libc', validateLibc],
  [
    'license',
    {
      aliases: [PROPERTY_ALIASES.license],
      validator: validateLicense,
    },
  ],
  ['main', validateMain],
  ['man', validateMan],
  ['module', validateMain], // Reuse `validateMain` for `module`
  ['name', validateName],
  ['optionalDependencies', validateDependencies],
  ['os', validateOs],
  ['packageManager', validatePackageManager],
  ['peerDependencies', validateDependencies],
  ['peerDependenciesMeta', validatePeerDependenciesMeta],
  ['private', validatePrivate],
  ['publishConfig', validatePublishConfig],
  ['repository', validateRepository],
  ['scripts', validateScripts],
  ['sideEffects', validateSideEffects],
  ['type', validateType],
  ['version', validateVersion],
  ['workspaces', validateWorkspaces],
] satisfies [string, ValidationFunction | ValidPropertyOptions][];

/** All basic valid- flavor rules */
const rules = Object.fromEntries(
  properties.map(([propertyName, validationFunctionOrOptions]) => {
    let validationFunction: ValidationFunction;
    let options: CreateValidPropertyRuleOptions = {};
    if (typeof validationFunctionOrOptions === 'object') {
      ({ validator: validationFunction, ...options } = validationFunctionOrOptions);
    } else {
      validationFunction = validationFunctionOrOptions;
    }
    const { rule, ruleName } = createSimpleValidPropertyRule(
      propertyName,
      validationFunction,
      options,
    );
    return [ruleName, rule];
  }),
);

export default rules;
