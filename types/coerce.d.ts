export interface CoerceOptions {
	/**
	 * Whether to recursively coerce nested values in objects and arrays.
	 * @default false
	 */
	deep?: boolean;
	/**
	 * Maximum recursion depth for deep coercion.
	 * @default 100
	 */
	maxDepth?: number;
	/**
	 * Maximum string size in bytes. Strings larger than this throw an Error.
	 * @default 100000
	 */
	maxStringSize?: number;
}

export function coerce(arg: any, options?: CoerceOptions): any;