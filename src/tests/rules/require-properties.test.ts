import type { PluginSettings } from '../../createRule.ts';
import rules, { propertyConfig } from '../../rules/require-properties.ts';
import { ruleTester } from './ruleTester.ts';

const ruleNames = Object.keys(rules);

for (const ruleName of ruleNames) {
  const propertyName = ruleName.replace('require-', '');

  const propertyOptions = propertyConfig.find(([name]) => name === propertyName)?.[1];
  const rawFixValue = propertyOptions?.fixValue;

  const fixValue =
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    typeof rawFixValue === 'function' ? rawFixValue() : rawFixValue;

  const replacementString =
    fixValue === undefined
      ? 'undefined'
      : JSON.stringify(fixValue, null, 2).split('\n').join('\n  ');

  const emitOutputIfFixable = (expectedOutput: string) =>
    fixValue === undefined ? {} : { output: expectedOutput };

  ruleTester.run(ruleName, rules[ruleName], {
    invalid: [
      {
        code: '{}',
        errors: [
          {
            column: 1,
            data: { property: propertyName },
            endColumn: undefined,
            line: 1,
            messageId: 'missing',
          },
        ],
        name: 'empty object',
        ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString}
}`),
      },
      {
        code: `{
  "foo": "bar",
  "baz": "1.0.0"
}`,
        errors: [
          {
            column: 1,
            data: { property: propertyName },
            endColumn: undefined,
            line: 1,
            messageId: 'missing',
          },
        ],
        name: 'missing property',
        ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "foo": "bar",
  "baz": "1.0.0"
}`),
      },
      {
        code: `{
  "foo": "bar",
  "baz": "1.0.0",
  "bat": {
    "${propertyName}": "./cli.js"
  }
}`,
        errors: [
          {
            column: 1,
            data: { property: propertyName },
            endColumn: undefined,
            line: 1,
            messageId: 'missing',
          },
        ],
        name: 'nested property only',
        ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "foo": "bar",
  "baz": "1.0.0",
  "bat": {
    "${propertyName}": "./cli.js"
  }
}`),
      },
      ...(propertyName === 'private'
        ? []
        : [
            {
              code: `{
  "private": true
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: true > enforceForPrivate: true',
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": true
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": false
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: false > enforceForPrivate: false',
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": false
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: true > ignorePrivate: false',
              options: [{ ignorePrivate: false }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": true
}`),
            },
            {
              code: `{
  "private": false
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: false > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": false
}`),
            },
            {
              code: `{
  "private": "true"
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: true > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": "true"
}`),
            },
            {
              code: `{}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'empty object > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString}
}`),
            },
            {
              code: `{
  "private": true
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: true > ignorePrivate: false, enforceForPrivate: true',
              options: [{ ignorePrivate: false }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": true
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": false
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: false > ignorePrivate: true, enforceForPrivate: true',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": false
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'empty object > ignorePrivate: true, enforceForPrivate: true',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString}
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: true > ignorePrivate: false, enforceForPrivate: false',
              options: [{ ignorePrivate: false }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": true
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": false
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: false > ignorePrivate: false, enforceForPrivate: false',
              options: [{ ignorePrivate: false }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": false
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": false
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with private: false > ignorePrivate: true, enforceForPrivate: false',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "private": false
}`),
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "foo": {
    "private": true
  }
}`,
              errors: [
                {
                  column: 1,
                  data: { property: propertyName },
                  endColumn: undefined,
                  line: 1,
                  messageId: 'missing',
                },
              ],
              name: 'missing property with nested private: true > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
              ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString},
  "foo": {
    "private": true
  }
}`),
            },
            // Without `ignorePrivate`, it falls back to the default for the property
            ...(propertyOptions?.ignorePrivateDefault
              ? []
              : [
                  {
                    code: '{ "private": true }',
                    errors: [
                      {
                        column: 1,
                        data: { property: propertyName },
                        line: 1,
                        messageId: 'missing',
                      },
                    ],
                    name: 'missing property with private: true > default',
                    ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString}, "private": true }`),
                  },
                  {
                    code: '{ "private": true }',
                    errors: [
                      {
                        column: 1,
                        data: { property: propertyName },
                        line: 1,
                        messageId: 'missing',
                      },
                    ],
                    name: 'missing property with private: true > empty options, enforceForPrivate: false',
                    options: [{}],
                    ...emitOutputIfFixable(`{
  "${propertyName}": ${replacementString}, "private": true }`),
                    settings: {
                      packageJson: {
                        enforceForPrivate: false,
                      } satisfies PluginSettings,
                    },
                  },
                ]),
          ]),
    ],
    valid: [
      `{ "foo": "./index.js", "${propertyName}": "Sophie Trudeau" }`,
      `{ "${propertyName}": "Jessica Moss" }`,
      `{ "${propertyName}": 123 }`,
      { code: '{}', filename: 'not-a-package.json', name: 'not a package.json' },
      `{ "${propertyName}": { "name": "Jessica Moss" } }`,
      ...(propertyOptions?.aliases ?? []).map((alias) => `{ "${alias}": "Jessica Moss" }`),
      ...(propertyName === 'private'
        ? []
        : [
            {
              code: `{
  "private": true,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: false',
            },
            {
              code: `{
  "private": true,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: true > enforceForPrivate: true',
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true
}`,
              name: 'missing property with private: true > enforceForPrivate: true',
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true
}`,
              name: 'missing property with private: true > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
            },
            {
              code: `{
  "private": true,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: true > ignorePrivate: false',
              options: [{ ignorePrivate: false }],
            },
            {
              code: `{
  "private": false,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: false > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
            },
            {
              code: `{
  "private": false,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: false > ignorePrivate: false',
              options: [{ ignorePrivate: false }],
            },
            {
              code: `{
  "private": "true",
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: true > ignorePrivate: true',
              options: [{ ignorePrivate: true }],
            },
            {
              code: `{
  "private": true
}`,
              name: 'missing property with private: true > ignorePrivate: true, enforceForPrivate: true',
              options: [{ ignorePrivate: true }],
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: true > ignorePrivate: false, enforceForPrivate: true',
              options: [{ ignorePrivate: false }],
              settings: {
                packageJson: {
                  enforceForPrivate: true,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true
}`,
              name: 'missing property with private: true > ignorePrivate: true, enforceForPrivate: false',
              options: [{ ignorePrivate: true }],
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            {
              code: `{
  "private": true,
  "${propertyName}": "Jessica Moss"
}`,
              name: 'with private: true > ignorePrivate: false, enforceForPrivate: false',
              options: [{ ignorePrivate: false }],
              settings: {
                packageJson: {
                  enforceForPrivate: false,
                } satisfies PluginSettings,
              },
            },
            // Without `ignorePrivate`, it falls back to the default for the property
            ...(propertyOptions?.ignorePrivateDefault
              ? [
                  {
                    code: '{ "private": true }',
                    name: 'missing property with private: true > default',
                  },
                  {
                    code: '{ "private": true }',
                    name: 'missing property with private: true > empty options, enforceForPrivate: true',
                    options: [{}],
                    settings: {
                      packageJson: {
                        enforceForPrivate: true,
                      } satisfies PluginSettings,
                    },
                  },
                ]
              : []),
          ]),
    ],
  });
}
