import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-cpu', rules['valid-cpu'], {
  invalid: [
    {
      code: `{
	"cpu": null
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the value is `null`, but should be an `Array` of strings',
          },
          endColumn: 13,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"cpu": 123
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the type should be `Array`, not `number`',
          },
          endColumn: 12,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"cpu": "./script.js"
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the type should be `Array`, not `string`',
          },
          endColumn: 22,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"cpu": {}
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the type should be `Array`, not `object`',
          },
          endColumn: 11,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"cpu": [
      "",
      true,
      123,
      {},
      []
    ]
}
`,
      errors: [
        {
          column: 7,
          data: {
            error: 'item at index 0 is empty, but should be the name of a CPU architecture',
          },
          endColumn: 9,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 1 should be a string, not `boolean`',
          },
          endColumn: 11,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 2 should be a string, not `number`',
          },
          endColumn: 10,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 3 should be a string, not `object`',
          },
          endColumn: 9,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 4 should be a string, not `object`',
          },
          endColumn: 9,
          endLine: 7,
          line: 7,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"cpu": [
      "silver-mt-zion",
      "nin"
    ]
}
`,
      errors: [
        {
          column: 7,
          data: {
            error: `the value "silver-mt-zion" is not valid. Valid CPU values are: arm, arm64, ia32, loong64, mips, mipsel, ppc64, riscv64, s390, s390x, x64`,
          },
          endColumn: 23,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: `the value "nin" is not valid. Valid CPU values are: arm, arm64, ia32, loong64, mips, mipsel, ppc64, riscv64, s390, s390x, x64`,
          },
          endColumn: 12,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "cpu": [] }`, `{ "cpu": ["arm64", "x64"] }`],
});
