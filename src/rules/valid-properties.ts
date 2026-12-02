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
import { isValidRange, rangesIntersect } from 'verkit';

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

  return validateDependencies(value, {
    // Named registries are supported in pnpm >=11.1.0. If the version is unknown, it's assumed
    // to be recent
    allowNamedRegistries:
      result?.name === 'pnpm' &&
      (!result.version ||
        (isValidRange(result.version) && rangesIntersect(result.version, '>=11.1.0'))),
  });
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
