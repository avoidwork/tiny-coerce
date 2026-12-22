# API Reference

## `coerce(arg, options = {})`

Coerces a string value to its appropriate JavaScript type.

### Parameters

- `arg` {*} - The value to coerce
- `options` {Object} (default: `{}`) - Coercion options
  - `deep` {boolean} (default: `false`) - Recursively coerce nested values in objects and arrays
  - `maxDepth` {number} (default: `100`) - Maximum recursion depth for deep coercion
  - `maxStringSize` {number} (default: `100000`) - Maximum string size in bytes

### Returns

{*} - The coerced value

### Coerced Types

The function automatically coerces strings to:

- **Boolean**: `"true"` → `true`, `"false"` → `false` (case-insensitive)
- **Null**: `"null"` → `null` (case-insensitive)
- **Undefined**: `"undefined"` → `undefined`
- **Number**: `"123"` → `123`, `"3.14"` → `3.14`
- **BigInt**: `"123n"` → `123n`, `"-456n"` → `-456n` (trailing `n` suffix; preserves arbitrary-precision integers)
- **JSON Objects/Arrays**: `'{"a":1}'` → `{a: 1}`, `"[1,2]"` → `[1, 2]`
- **JSON Strings**: `'"hello"'` → `"hello"`

Note: numeric strings without a trailing `n` coerce to `Number` (subject to IEEE 754 precision limits). Use the `n` suffix to preserve arbitrary-precision integers as `BigInt`.

### Examples

```javascript
import { coerce } from "tiny-coerce";

// Basic coercion
coerce("true");        // true
coerce("false");       // false
coerce("null");        // null
coerce("undefined");   // undefined
coerce("123");         // 123
coerce("3.14");        // 3.14

// BigInt coercion (trailing "n")
coerce("123n");        // 123n (BigInt)

// JSON coercion
coerce('{"a":1}');     // {a: 1}
coerce("[1,2,3]");     // [1, 2, 3]
coerce('"hello"');     // "hello"

// Deep coercion of nested values
coerce({a: {b: "50"}}, {deep: true});  // {a: {b: 50}}

// With options
coerce("true", {maxStringSize: 1000});
```

### Errors

Throws an `Error` if:

- The string exceeds `maxStringSize`
- Deep coercion exceeds `maxDepth`