# Tiny Coerce

[![npm version](https://img.shields.io/npm/v/tiny-coerce.svg)](https://www.npmjs.com/package/tiny-coerce)
[![npm downloads](https://img.shields.io/npm/dm/tiny-coerce.svg)](https://www.npmjs.com/package/tiny-coerce)
[![Build Status](https://github.com/avoidwork/tiny-coerce/actions/workflows/ci.yml/badge.svg)](https://github.com/avoidwork/tiny-coerce/actions/workflows/ci.yml)

Tiny coercion library for Client or Server. Converts string values to their appropriate JavaScript types (boolean, null, undefined, number, object, array).

Great for DOM data attributes, localStorage, and other cases where you need to store strings that represent typed values.

[Repository](https://github.com/avoidwork/tiny-coerce)

## Installation

```bash
npm install tiny-coerce
```

### ES Modules

```javascript
import { coerce } from "tiny-coerce";
```

### CommonJS

```javascript
const { coerce } = require("tiny-coerce");
```

## Usage

```javascript
import { coerce } from "tiny-coerce";

// Basic coercion
coerce("true");        // true
coerce("false");       // false
coerce("null");        // null
coerce("undefined");   // undefined
coerce("123");         // 123
coerce("3.14");        // 3.14

// JSON coercion
coerce('{"a":1}');     // {a: 1}
coerce("[1,2,3]");     // [1, 2, 3]
coerce('"hello"');     // "hello"

// BigInt coercion (trailing "n")
coerce("123n");        // 123n (BigInt)

// Deep coercion of nested values
coerce({a: {b: "50"}}, {deep: true});  // {a: {b: 50}}

// With options
coerce("true", {maxStringSize: 1000});
```

## API

### `coerce(arg, options = {})`

Coerces a string value to its appropriate JavaScript type.

**Parameters:**

- `arg` {*} - The value to coerce
- `options` {Object} (default: `{}`) - Coercion options
  - `deep` {boolean} (default: `false`) - Recursively coerce nested values in objects and arrays
  - `maxDepth` {number} (default: `100`) - Maximum recursion depth for deep coercion
  - `maxStringSize` {number} (default: `100000`) - Maximum string size in bytes

**Returns:** {*} - The coerced value

**Errors:**

Throws an `Error` if:
- The string exceeds `maxStringSize`
- Deep coercion exceeds `maxDepth`

**Coerced Types:**

| Input | Output | Notes |
|-------|--------|-------|
| `"true"`, `"TRUE"`, `"True"` | `true` | Case-insensitive |
| `"false"`, `"FALSE"`, `"False"` | `false` | Case-insensitive |
| `"null"`, `"NULL"`, `"Null"` | `null` | Case-insensitive |
| `"undefined"` | `undefined` | Exact match |
| `"123"`, `"3.14"` | `123`, `3.14` | Any numeric string |
| `"123n"`, `"-456n"` | `123n`, `-456n` | BigInt literals (trailing `n`); avoids Number precision loss |
| `'{"a":1}'` | `{a: 1}` | Objects and arrays |
| `'"hello"'` | `"hello"` | JSON strings |

Note: numeric strings without a trailing `n` coerce to `Number` (subject to IEEE 754 precision limits). Use the `n` suffix to preserve arbitrary-precision integers as `BigInt`.

## Testing

Tiny Coerce has 100% code coverage with its tests.

```console
$ npm run coverage

ℹ start of coverage report
ℹ ----------------------------------------------------------
ℹ file      | line % | branch % | funcs % | uncovered lines
ℹ ----------------------------------------------------------
ℹ ----------------------------------------------------------
ℹ all files | 100.00 |   100.00 |  100.00 | 
ℹ ----------------------------------------------------------
ℹ end of coverage report
```

See `coverage.txt` for the latest coverage report.

## Technical Details

See the in-depth documentation:

- [API Reference](https://github.com/avoidwork/tiny-coerce/blob/master/docs/API.md) — full parameter and return documentation
- [Technical Design](https://github.com/avoidwork/tiny-coerce/blob/master/docs/TECHNICAL.md) — architecture, coercion pipeline, security considerations, performance characteristics
- [Code Style Guide](https://github.com/avoidwork/tiny-coerce/blob/master/docs/CODE_STYLE.md) — conventions for contributing

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`npm test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## License

Copyright (c) 2026 Jason Mulligan  
Licensed under the BSD-3-Clause license
