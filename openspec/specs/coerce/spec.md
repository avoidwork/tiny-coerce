# coerce Specification

## Purpose

Define the behavior of the `coerce(arg, options)` public API: how string
values are converted to their appropriate JavaScript types, how nested
structures are walked in deep mode, and what guards protect the caller from
pathological input.

## Requirements

### Requirement: Primitive string coercion

The library SHALL coerce primitive literal strings to their JavaScript
equivalents. Boolean, null literals SHALL be matched case-insensitively;
`"undefined"` SHALL be matched exactly.

#### Scenario: Boolean coercion

- **WHEN** `coerce("true")` or `coerce("TRUE")` or `coerce("True")` is called
- **THEN** it returns `true`
- **AND** `coerce("false")` (any casing) returns `false`

#### Scenario: Null and undefined coercion

- **WHEN** `coerce("null")` (any casing) is called
- **THEN** it returns `null`
- **WHEN** `coerce("undefined")` is called
- **THEN** it returns `undefined`

### Requirement: Numeric coercion

The library SHALL coerce numeric strings to `Number`. Strings ending in `n`
SHALL be coerced to `BigInt` to preserve arbitrary-precision integers.
Invalid BigInt literals SHALL fall through to regular coercion.

#### Scenario: Number coercion

- **WHEN** `coerce("123")` or `coerce("3.14")` is called
- **THEN** it returns the corresponding `Number`

#### Scenario: BigInt coercion

- **WHEN** `coerce("123n")` or `coerce("-456n")` is called
- **THEN** it returns `BigInt(123)` / `BigInt(-456)`

#### Scenario: Invalid BigInt falls through

- **WHEN** `coerce("123nn")` is called
- **THEN** it returns the string `"123nn"` unchanged

### Requirement: JSON coercion

The library SHALL parse JSON strings into objects, arrays, and quoted
strings. Invalid JSON SHALL be returned as the trimmed original string.
Non-SyntaxError exceptions from the parser SHALL propagate.

#### Scenario: JSON object and array

- **WHEN** `coerce('{"a":1}')` is called
- **THEN** it returns `{a: 1}`
- **WHEN** `coerce("[1,2,3]")` is called
- **THEN** it returns `[1, 2, 3]`

#### Scenario: JSON string

- **WHEN** `coerce('"hello"')` is called
- **THEN** it returns `"hello"`

#### Scenario: Invalid JSON fallback

- **WHEN** `coerce('{"msg":"Hello World!"')` is called
- **THEN** it returns the trimmed input string unchanged

### Requirement: Input trimming and empty strings

The library SHALL trim whitespace from string input before coercion.
Empty (or whitespace-only) strings SHALL be returned as the empty string.

#### Scenario: Whitespace trimming

- **WHEN** `coerce("  true  ")` is called
- **THEN** it returns `true`

#### Scenario: Empty string

- **WHEN** `coerce("")` or `coerce("   ")` is called
- **THEN** it returns `""`

### Requirement: Non-string passthrough

The library SHALL return non-string values unchanged when `deep` is not
enabled.

#### Scenario: Non-string passthrough

- **WHEN** `coerce(123)` or `coerce({x: 1})` is called without `deep`
- **THEN** it returns the value as-is (same reference for objects)

### Requirement: Deep coercion

When `options.deep` is `true`, the library SHALL recursively coerce nested
values in objects and arrays, returning new structures without mutating the
input. Non-object values encountered during a walk SHALL be returned as-is.

#### Scenario: Deep object coercion

- **WHEN** `coerce({a: {b: "50"}}, {deep: true})` is called
- **THEN** it returns `{a: {b: 50}}`

#### Scenario: Deep array coercion

- **WHEN** `coerce(["1", "2"], {deep: true})` is called
- **THEN** it returns `[1, 2]`

#### Scenario: Non-object in deep mode

- **WHEN** `coerce(42, {deep: true})` is called
- **THEN** it returns `42`

### Requirement: Size guard

The library SHALL reject strings whose UTF-8 byte size exceeds
`options.maxStringSize` (default 100000) by throwing an `Error`. Byte size
SHALL be measured with `TextEncoder`, not string length.

#### Scenario: Oversized string throws

- **WHEN** a string larger than `maxStringSize` bytes is coerced
- **THEN** it throws an `Error` matching `/exceeds maximum size/`

### Requirement: Depth guard

Deep coercion SHALL NOT exceed `options.maxDepth` (default 100) levels of
nesting; exceeding it SHALL throw an `Error`.

#### Scenario: Excessive depth throws

- **WHEN** a structure nested deeper than `maxDepth` is coerced with `deep: true`
- **THEN** it throws an `Error` matching `/exceeded/`

### Requirement: Public API shape

The public API SHALL be exactly `coerce(arg, options = {})`. Recursion state
(`deep`, `depth`) SHALL NOT be reachable as public positional parameters.

#### Scenario: Options-object signature

- **WHEN** `coerce("true", {maxStringSize: 10})` is called
- **THEN** the options object is honored (no positional parameter interpretation)