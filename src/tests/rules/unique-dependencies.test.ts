import rule from '../../rules/unique-dependencies.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('unique-dependencies', rule, {
  invalid: [
    {
      code: `{
		"bundleDependencies": ["abc", "abc"]
	}`,
      errors: [
        {
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
		"bundleDependencies": [ "abc"]
	}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
		"bundledDependencies": ["abc", "abc"]
	}`,
      errors: [
        {
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
		"bundledDependencies": [ "abc"]
	}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // ...
    {
      code: `{
	"dependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
\t\t
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // ...
    {
      code: `{
	"devDependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"devDependencies": {
\t\t
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
	"optionalDependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"optionalDependencies": {
\t\t
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
	"peerDependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"peerDependencies": {
\t\t
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // ...
    // ...
    {
      code: `{
		"overrides": {"abc": "1.2.3", "abc": "1.2.3"}
	}`,
      errors: [
        {
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
		"overrides": { "abc": "1.2.3"}
	}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"peerDependencies": {
\t\t
	},
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
        {
          line: 9,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
\t\t
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    ...['devDependencies', 'peerDependencies'].map((dependencyType) => ({
      code: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"${dependencyType}": {
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"${dependencyType}": {
\t\t
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    })),
    {
      code: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": false
		}
	}
}`,
      errors: [
        {
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
\t\t
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": false
		}
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": []
	}
}`,
      errors: [
        {
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
\t\t
	},
	"peerDependenciesMeta": {
		"abc": []
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	}
}`,
      errors: [
        {
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
\t\t
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
  "dependencies": ["abc", "abc"]
}`,
      errors: [
        {
          column: 20,
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "dependencies": [ "abc"]
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
  "dependencies": {
    "abc": "1.0.0",
    "abc": "1.0.0"
  }
}`,
      errors: [
        {
          column: 5,
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "dependencies": {
    
    "abc": "1.0.0"
  }
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
  "dependencies": {
    "abc": "1.0.0"
  },
  "devDependencies": {
    "abc": "1.0.0"
  }
}`,
      errors: [
        {
          column: 5,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "dependencies": {
    "abc": "1.0.0"
  },
  "devDependencies": {
    
  }
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
  ],

  valid: [
    `{}`,
    `{
	"dependencies": {}
}`,
    `{
	"dependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"dependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"devDependencies": {}
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3"
	},
    "peerDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"peerDependencies": {}
}`,
    `{
	"peerDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"peerDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"optionalDependencies": {}
}`,
    `{
	"optionalDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"optionalDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"overrides": {}
}`,
    `{
	"overrides": {
    "abc": "1.2.3"
  }
}`,
    `{
	"overrides": {
    "abc": "1.2.3",
    "def": "1.2.3"
  }
}`,
    `{
	"unrelated": ["abc", "abc"]
}`,
    `{
	"unrelated": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
    `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	}
}`,
    `{
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"dependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
  "config": {
    "dependencies": {
      "abc": "1.2.3",
      "abc": "1.2.3"
    }
  }
}`,
    `{
  "dependencies": "1.2.3",
  "peerDependencies": null,
  "bundleDependencies": 123
}`,
    `{
  "bundleDependencies": ["abc", 123]
}`,
    `{
  "bundleDependencies": ["abc", "def"]
}`,
    `{
  "peerDependenciesMeta": "none"
}`,
    `{
  "peerDependenciesMeta": {
    "abc": {}
  }
}`,
    `{
  "peerDependenciesMeta": {
    "abc": {
      "optional": "true"
    }
  }
}`,
    {
      code: `{
  "dependencies": {
    "abc": "1.2.3",
    "abc": "1.2.3"
  }
}`,
      filename: 'not-a-package.json',
    },
  ],
});
