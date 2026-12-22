# Technical Design

## Architecture

### Module Structure

```
src/
├── coerce.js      # Main coercion logic (exports `coerce`, private `_coerce` and `_walk`)
├── helpers.js     # Helper functions (internal use)
└── constants.js   # Constants and configuration
```

The public `coerce(arg, options)` is a thin wrapper over the private `_coerce(arg, deep, options, depth)`, which carries the recursion state. Internal parameters are not reachable from the public API.

### Type Coercion Pipeline

The coercion process follows this decision tree:

```
┌─────────────────────────────────────────────────────────────┐
│                    coerce(arg, options)                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  typeof arg !== "string"    │
        └───────────┬─────────────────┘
                    │
         ┌──────────┴──────────┐
         │                     │
         ▼                     ▼
    ┌─────────┐         ┌─────────────────────┐
    │ Return  │         │  arg.trim()         │
    │ as-is   │         │  value = trimmed    │
    │ (or     │         └──────────┬──────────┘
    │  _walk  │                    │
    │ if deep)│                    ▼
    └─────────┘         ┌─────────────────────┐
                        │ byte size >         │
                        │ maxStringSize?      │
                        └──────────┬──────────┘
                                   │
                          ┌────────┴────────┐
                          │                 │
                          ▼                 ▼
                   Throw Error         Continue
                                          │
                                          ▼
                        ┌─────────────────────────────┐
                        │ value.length === 0?         │
                        └──────────┬──────────────────┘
                                   │
                          ┌────────┴────────┐
                          │                 │
                          ▼                 ▼
                   Return "" (empty)   Coercion order
```

Byte size is measured with a module-level `TextEncoder` singleton. A `value.length` fast-path short-circuits obviously oversized strings before encoding.

### Coercion Order

For non-empty strings, coercion attempts occur in this order:

1. **Boolean true**: `isTrue(value)` → `"true"` (case-insensitive)
2. **Boolean false**: `isFalse(value)` → `"false"` (case-insensitive)
3. **Null**: `isNull(value)` → `"null"` (case-insensitive)
4. **Undefined**: `isUndefined(value)` → `"undefined"` (exact match)
5. **BigInt**: `isBigInt(value)` → strings ending in `n` (e.g. `"123n"`); invalid BigInt literals fall through
6. **Number**: `Number(value)` → any numeric string
7. **JSON**: `JSON.parse(value)` → objects, arrays, or strings
8. **Fallback**: Return original trimmed string

### Deep Coercion

When `options.deep` is `true`, objects and arrays are walked recursively (`_walk`), applying the same coercion to each leaf value. The walk respects `maxDepth` and throws if exceeded. Non-object values encountered during a walk are returned as-is.

### Security Considerations

1. **String Size Limit**: Prevents DoS from massive inputs (default: 100KB)
2. **Recursion Depth Limit**: Prevents stack exhaustion from deeply nested structures (default: 100)
3. **No Prototype Pollution**: Uses `Object.keys()` and bracket notation, avoiding `__proto__`
4. **JSON Safety**: `JSON.parse()` is safe from prototype pollution (creates plain objects)

### Performance Characteristics

| Operation | Time Complexity | Notes |
|-----------|----------------|-------|
| Simple coercion | O(1) | String comparisons and Number() |
| Byte size check | O(n) | n = string length; length fast-path avoids encoding for oversized strings |
| JSON parsing | O(n) | n = string length |
| Deep coercion | O(n·d) | n = total values, d = nesting depth (bounded by maxDepth) |

### Design Decisions

1. **Immutable by default**: Returns new values instead of mutating input
2. **Case-insensitive primitives**: `TRUE`, `True`, `true` all coerce to `true`
3. **JSON strings supported**: `'"hello"'` coerces to `"hello"` (not `'"hello"'`)
4. **No regex for primitives**: Uses `toLowerCase()` string comparison for better performance
5. **Single responsibility**: `coerce()` handles all logic
6. **Options-object API**: All behavior is configured through a single options object; recursion state stays in the private `_coerce`
7. **BigInt via `n` suffix**: Numeric strings coerce to `Number` by default; the `n` suffix opts into arbitrary-precision `BigInt`