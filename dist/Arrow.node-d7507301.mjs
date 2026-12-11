import { c as __esmMin, f as __toESM, s as __commonJSMin } from "./src-168cefc0.mjs";
import { a as __asyncValues, c as init_tslib_es6, i as __asyncGenerator, o as __await, r as __asyncDelegator, s as __awaiter } from "./cache-011d8147.mjs";
// node_modules/apache-arrow/util/utf8.mjs
var decoder, decodeUtf8, encoder, encodeUtf8;
var init_utf8$1 = __esmMin((() => {
	decoder = new TextDecoder("utf-8");
	decodeUtf8 = decoder.decode.bind(decoder);
	encoder = new TextEncoder();
	encodeUtf8 = (value) => encoder.encode(value);
}));
// node_modules/apache-arrow/util/compat.mjs
var isNumber, isBoolean, isFunction, isObject, isPromise, isIterable, isAsyncIterable, isArrowJSON, isIteratorResult, isFileHandle, isFetchResponse, isReadableInterop, isReadableDOMStream, isReadableNodeStream, isFlatbuffersByteBuffer;
var init_compat = __esmMin((() => {
	isNumber = (x) => typeof x === "number";
	isBoolean = (x) => typeof x === "boolean";
	isFunction = (x) => typeof x === "function";
	isObject = (x) => x != null && Object(x) === x;
	isPromise = (x) => {
		return isObject(x) && isFunction(x.then);
	};
	isIterable = (x) => {
		return isObject(x) && isFunction(x[Symbol.iterator]);
	};
	isAsyncIterable = (x) => {
		return isObject(x) && isFunction(x[Symbol.asyncIterator]);
	};
	isArrowJSON = (x) => {
		return isObject(x) && isObject(x["schema"]);
	};
	isIteratorResult = (x) => {
		return isObject(x) && "done" in x && "value" in x;
	};
	isFileHandle = (x) => {
		return isObject(x) && isFunction(x["stat"]) && isNumber(x["fd"]);
	};
	isFetchResponse = (x) => {
		return isObject(x) && isReadableDOMStream(x["body"]);
	};
	isReadableInterop = (x) => "_getDOMStream" in x && "_getNodeStream" in x;
	isReadableDOMStream = (x) => {
		return isObject(x) && isFunction(x["cancel"]) && isFunction(x["getReader"]) && !isReadableInterop(x);
	};
	isReadableNodeStream = (x) => {
		return isObject(x) && isFunction(x["read"]) && isFunction(x["pipe"]) && isBoolean(x["readable"]) && !isReadableInterop(x);
	};
	isFlatbuffersByteBuffer = (x) => {
		return isObject(x) && isFunction(x["clear"]) && isFunction(x["bytes"]) && isFunction(x["position"]) && isFunction(x["setPosition"]) && isFunction(x["capacity"]) && isFunction(x["getBufferIdentifier"]) && isFunction(x["createLong"]);
	};
}));
// node_modules/apache-arrow/util/buffer.mjs
/** @ignore */
function collapseContiguousByteRanges(chunks) {
	const result = chunks[0] ? [chunks[0]] : [];
	let xOffset, yOffset, xLen, yLen;
	for (let x, y, i = 0, j = 0, n = chunks.length; ++i < n;) {
		x = result[j];
		y = chunks[i];
		if (!x || !y || x.buffer !== y.buffer || y.byteOffset < x.byteOffset) {
			y && (result[++j] = y);
			continue;
		}
		({byteOffset: xOffset, byteLength: xLen} = x);
		({byteOffset: yOffset, byteLength: yLen} = y);
		if (xOffset + xLen < yOffset || yOffset + yLen < xOffset) {
			y && (result[++j] = y);
			continue;
		}
		result[j] = new Uint8Array(x.buffer, xOffset, yOffset - xOffset + yLen);
	}
	return result;
}
/** @ignore */
function memcpy(target, source, targetByteOffset = 0, sourceByteLength = source.byteLength) {
	const targetByteLength = target.byteLength;
	const dst = new Uint8Array(target.buffer, target.byteOffset, targetByteLength);
	const src = new Uint8Array(source.buffer, source.byteOffset, Math.min(sourceByteLength, targetByteLength));
	dst.set(src, targetByteOffset);
	return target;
}
/** @ignore */
function joinUint8Arrays(chunks, size) {
	const result = collapseContiguousByteRanges(chunks);
	const byteLength = result.reduce((x, b) => x + b.byteLength, 0);
	let source, sliced, buffer;
	let offset = 0, index = -1;
	const length = Math.min(size || Number.POSITIVE_INFINITY, byteLength);
	for (const n = result.length; ++index < n;) {
		source = result[index];
		sliced = source.subarray(0, Math.min(source.length, length - offset));
		if (length <= offset + sliced.length) {
			if (sliced.length < source.length) result[index] = source.subarray(sliced.length);
			else if (sliced.length === source.length) index++;
			buffer ? memcpy(buffer, sliced, offset) : buffer = sliced;
			break;
		}
		memcpy(buffer || (buffer = new Uint8Array(length)), sliced, offset);
		offset += sliced.length;
	}
	return [
		buffer || /* @__PURE__ */ new Uint8Array(0),
		result.slice(index),
		byteLength - (buffer ? buffer.byteLength : 0)
	];
}
/** @ignore */
function toArrayBufferView(ArrayBufferViewCtor, input) {
	let value = isIteratorResult(input) ? input.value : input;
	if (value instanceof ArrayBufferViewCtor) {
		if (ArrayBufferViewCtor === Uint8Array) return new ArrayBufferViewCtor(value.buffer, value.byteOffset, value.byteLength);
		return value;
	}
	if (!value) return new ArrayBufferViewCtor(0);
	if (typeof value === "string") value = encodeUtf8(value);
	if (value instanceof ArrayBuffer) return new ArrayBufferViewCtor(value);
	if (value instanceof SharedArrayBuf) return new ArrayBufferViewCtor(value);
	if (isFlatbuffersByteBuffer(value)) return toArrayBufferView(ArrayBufferViewCtor, value.bytes());
	return !ArrayBuffer.isView(value) ? ArrayBufferViewCtor.from(value) : value.byteLength <= 0 ? new ArrayBufferViewCtor(0) : new ArrayBufferViewCtor(value.buffer, value.byteOffset, value.byteLength / ArrayBufferViewCtor.BYTES_PER_ELEMENT);
}
/** @ignore */
function* toArrayBufferViewIterator(ArrayCtor, source) {
	const wrap = function* (x) {
		yield x;
	};
	const buffers = typeof source === "string" ? wrap(source) : ArrayBuffer.isView(source) ? wrap(source) : source instanceof ArrayBuffer ? wrap(source) : source instanceof SharedArrayBuf ? wrap(source) : !isIterable(source) ? wrap(source) : source;
	yield* pump$1((function* (it) {
		let r = null;
		do
			r = it.next(yield toArrayBufferView(ArrayCtor, r));
		while (!r.done);
	})(buffers[Symbol.iterator]()));
	return new ArrayCtor();
}
/** @ignore */
function toArrayBufferViewAsyncIterator(ArrayCtor, source) {
	return __asyncGenerator(this, arguments, function* toArrayBufferViewAsyncIterator_1() {
		if (isPromise(source)) return yield __await(yield __await(yield* __asyncDelegator(__asyncValues(toArrayBufferViewAsyncIterator(ArrayCtor, yield __await(source))))));
		const wrap = function(x) {
			return __asyncGenerator(this, arguments, function* () {
				yield yield __await(yield __await(x));
			});
		};
		const emit = function(source) {
			return __asyncGenerator(this, arguments, function* () {
				yield __await(yield* __asyncDelegator(__asyncValues(pump$1((function* (it) {
					let r = null;
					do
						r = it.next(yield r === null || r === void 0 ? void 0 : r.value);
					while (!r.done);
				})(source[Symbol.iterator]())))));
			});
		};
		const buffers = typeof source === "string" ? wrap(source) : ArrayBuffer.isView(source) ? wrap(source) : source instanceof ArrayBuffer ? wrap(source) : source instanceof SharedArrayBuf ? wrap(source) : isIterable(source) ? emit(source) : !isAsyncIterable(source) ? wrap(source) : source;
		yield __await(yield* __asyncDelegator(__asyncValues(pump$1((function(it) {
			return __asyncGenerator(this, arguments, function* () {
				let r = null;
				do
					r = yield __await(it.next(yield yield __await(toArrayBufferView(ArrayCtor, r))));
				while (!r.done);
			});
		})(buffers[Symbol.asyncIterator]())))));
		return yield __await(new ArrayCtor());
	});
}
/** @ignore */
function compareArrayLike(a, b) {
	let i = 0;
	const n = a.length;
	if (n !== b.length) return false;
	if (n > 0) do
		if (a[i] !== b[i]) return false;
	while (++i < n);
	return true;
}
var SharedArrayBuf, toInt32Array, toBigInt64Array, toUint8Array, pump$1, toUint8ArrayIterator, toUint8ArrayAsyncIterator;
var init_buffer$1 = __esmMin((() => {
	init_tslib_es6();
	init_utf8$1();
	init_compat();
	SharedArrayBuf = typeof SharedArrayBuffer !== "undefined" ? SharedArrayBuffer : ArrayBuffer;
	toInt32Array = (input) => toArrayBufferView(Int32Array, input);
	toBigInt64Array = (input) => toArrayBufferView(BigInt64Array, input);
	toUint8Array = (input) => toArrayBufferView(Uint8Array, input);
	pump$1 = (iterator) => {
		iterator.next();
		return iterator;
	};
	toUint8ArrayIterator = (input) => toArrayBufferViewIterator(Uint8Array, input);
	toUint8ArrayAsyncIterator = (input) => toArrayBufferViewAsyncIterator(Uint8Array, input);
}));
// node_modules/apache-arrow/io/adapters.mjs
/** @ignore */
function* fromIterable(source) {
	let done, threw = false;
	let buffers = [], buffer;
	let cmd, size, bufferLength = 0;
	function byteRange() {
		if (cmd === "peek") return joinUint8Arrays(buffers, size)[0];
		[buffer, buffers, bufferLength] = joinUint8Arrays(buffers, size);
		return buffer;
	}
	({cmd, size} = (yield (() => null)()) || {
		cmd: "read",
		size: 0
	});
	const it = toUint8ArrayIterator(source)[Symbol.iterator]();
	try {
		do {
			({done, value: buffer} = Number.isNaN(size - bufferLength) ? it.next() : it.next(size - bufferLength));
			if (!done && buffer.byteLength > 0) {
				buffers.push(buffer);
				bufferLength += buffer.byteLength;
			}
			if (done || size <= bufferLength) do
				({cmd, size} = yield byteRange());
			while (size < bufferLength);
		} while (!done);
	} catch (e) {
		threw = true;
		typeof it.throw === "function" && it.throw(e);
	} finally {
		threw === false && typeof it.return === "function" && it.return(null);
	}
	return null;
}
/** @ignore */
function fromAsyncIterable(source) {
	return __asyncGenerator(this, arguments, function* fromAsyncIterable_1() {
		let done, threw = false;
		let buffers = [], buffer;
		let cmd, size, bufferLength = 0;
		function byteRange() {
			if (cmd === "peek") return joinUint8Arrays(buffers, size)[0];
			[buffer, buffers, bufferLength] = joinUint8Arrays(buffers, size);
			return buffer;
		}
		({cmd, size} = (yield yield __await((() => null)())) || {
			cmd: "read",
			size: 0
		});
		const it = toUint8ArrayAsyncIterator(source)[Symbol.asyncIterator]();
		try {
			do {
				({done, value: buffer} = Number.isNaN(size - bufferLength) ? yield __await(it.next()) : yield __await(it.next(size - bufferLength)));
				if (!done && buffer.byteLength > 0) {
					buffers.push(buffer);
					bufferLength += buffer.byteLength;
				}
				if (done || size <= bufferLength) do
					({cmd, size} = yield yield __await(byteRange()));
				while (size < bufferLength);
			} while (!done);
		} catch (e) {
			threw = true;
			typeof it.throw === "function" && (yield __await(it.throw(e)));
		} finally {
			threw === false && typeof it.return === "function" && (yield __await(it.return(/* @__PURE__ */ new Uint8Array(0))));
		}
		return yield __await(null);
	});
}
/** @ignore */
function fromDOMStream(source) {
	return __asyncGenerator(this, arguments, function* fromDOMStream_1() {
		let done = false, threw = false;
		let buffers = [], buffer;
		let cmd, size, bufferLength = 0;
		function byteRange() {
			if (cmd === "peek") return joinUint8Arrays(buffers, size)[0];
			[buffer, buffers, bufferLength] = joinUint8Arrays(buffers, size);
			return buffer;
		}
		({cmd, size} = (yield yield __await((() => null)())) || {
			cmd: "read",
			size: 0
		});
		const it = new AdaptiveByteReader(source);
		try {
			do {
				({done, value: buffer} = Number.isNaN(size - bufferLength) ? yield __await(it["read"]()) : yield __await(it["read"](size - bufferLength)));
				if (!done && buffer.byteLength > 0) {
					buffers.push(toUint8Array(buffer));
					bufferLength += buffer.byteLength;
				}
				if (done || size <= bufferLength) do
					({cmd, size} = yield yield __await(byteRange()));
				while (size < bufferLength);
			} while (!done);
		} catch (e) {
			threw = true;
			yield __await(it["cancel"](e));
		} finally {
			threw === false ? yield __await(it["cancel"]()) : source["locked"] && it.releaseLock();
		}
		return yield __await(null);
	});
}
/** @ignore */
function fromNodeStream(stream) {
	return __asyncGenerator(this, arguments, function* fromNodeStream_1() {
		const events = [];
		let event = "error";
		let done = false, err = null;
		let cmd, size, bufferLength = 0;
		let buffers = [], buffer;
		function byteRange() {
			if (cmd === "peek") return joinUint8Arrays(buffers, size)[0];
			[buffer, buffers, bufferLength] = joinUint8Arrays(buffers, size);
			return buffer;
		}
		({cmd, size} = (yield yield __await((() => null)())) || {
			cmd: "read",
			size: 0
		});
		if (stream["isTTY"]) {
			yield yield __await(/* @__PURE__ */ new Uint8Array(0));
			return yield __await(null);
		}
		try {
			events[0] = onEvent(stream, "end");
			events[1] = onEvent(stream, "error");
			do {
				events[2] = onEvent(stream, "readable");
				[event, err] = yield __await(Promise.race(events.map((x) => x[2])));
				if (event === "error") break;
				if (!(done = event === "end")) {
					if (!Number.isFinite(size - bufferLength)) buffer = toUint8Array(stream["read"]());
					else {
						buffer = toUint8Array(stream["read"](size - bufferLength));
						if (buffer.byteLength < size - bufferLength) buffer = toUint8Array(stream["read"]());
					}
					if (buffer.byteLength > 0) {
						buffers.push(buffer);
						bufferLength += buffer.byteLength;
					}
				}
				if (done || size <= bufferLength) do
					({cmd, size} = yield yield __await(byteRange()));
				while (size < bufferLength);
			} while (!done);
		} finally {
			yield __await(cleanup(events, event === "error" ? err : null));
		}
		return yield __await(null);
		function cleanup(events, err) {
			buffer = buffers = null;
			return new Promise((resolve, reject) => {
				for (const [evt, fn] of events) stream["off"](evt, fn);
				try {
					const destroy = stream["destroy"];
					destroy && destroy.call(stream, err);
					err = void 0;
				} catch (e) {
					err = e || err;
				} finally {
					err != null ? reject(err) : resolve();
				}
			});
		}
	});
}
var adapters_default, pump, AdaptiveByteReader, onEvent;
var init_adapters = __esmMin((() => {
	init_tslib_es6();
	init_buffer$1();
	adapters_default = {
		fromIterable(source) {
			return pump(fromIterable(source));
		},
		fromAsyncIterable(source) {
			return pump(fromAsyncIterable(source));
		},
		fromDOMStream(source) {
			return pump(fromDOMStream(source));
		},
		fromNodeStream(stream) {
			return pump(fromNodeStream(stream));
		},
		toDOMStream(source, options) {
			throw new Error(`"toDOMStream" not available in this environment`);
		},
		toNodeStream(source, options) {
			throw new Error(`"toNodeStream" not available in this environment`);
		}
	};
	pump = (iterator) => {
		iterator.next();
		return iterator;
	};
	AdaptiveByteReader = class {
		constructor(source) {
			this.source = source;
			this.reader = null;
			this.reader = this.source["getReader"]();
			this.reader["closed"].catch(() => {});
		}
		get closed() {
			return this.reader ? this.reader["closed"].catch(() => {}) : Promise.resolve();
		}
		releaseLock() {
			if (this.reader) this.reader.releaseLock();
			this.reader = null;
		}
		cancel(reason) {
			return __awaiter(this, void 0, void 0, function* () {
				const { reader, source } = this;
				reader && (yield reader["cancel"](reason).catch(() => {}));
				source && source["locked"] && this.releaseLock();
			});
		}
		read(size) {
			return __awaiter(this, void 0, void 0, function* () {
				if (size === 0) return {
					done: this.reader == null,
					value: /* @__PURE__ */ new Uint8Array(0)
				};
				const result = yield this.reader.read();
				!result.done && (result.value = toUint8Array(result));
				return result;
			});
		}
	};
	onEvent = (stream, event) => {
		const handler = (_) => resolve([event, _]);
		let resolve;
		return [
			event,
			handler,
			new Promise((r) => (resolve = r) && stream["once"](event, handler))
		];
	};
}));
// node_modules/apache-arrow/fb/metadata-version.mjs
var MetadataVersion;
var init_metadata_version = __esmMin((() => {
	(function(MetadataVersion) {
		/**
		* 0.1.0 (October 2016).
		*/
		MetadataVersion[MetadataVersion["V1"] = 0] = "V1";
		/**
		* 0.2.0 (February 2017). Non-backwards compatible with V1.
		*/
		MetadataVersion[MetadataVersion["V2"] = 1] = "V2";
		/**
		* 0.3.0 -> 0.7.1 (May - December 2017). Non-backwards compatible with V2.
		*/
		MetadataVersion[MetadataVersion["V3"] = 2] = "V3";
		/**
		* >= 0.8.0 (December 2017). Non-backwards compatible with V3.
		*/
		MetadataVersion[MetadataVersion["V4"] = 3] = "V4";
		/**
		* >= 1.0.0 (July 2020. Backwards compatible with V4 (V5 readers can read V4
		* metadata and IPC messages). Implementations are recommended to provide a
		* V4 compatibility mode with V5 format changes disabled.
		*
		* Incompatible changes between V4 and V5:
		* - Union buffer layout has changed. In V5, Unions don't have a validity
		*   bitmap buffer.
		*/
		MetadataVersion[MetadataVersion["V5"] = 4] = "V5";
	})(MetadataVersion || (MetadataVersion = {}));
}));
// node_modules/apache-arrow/fb/union-mode.mjs
var UnionMode;
var init_union_mode = __esmMin((() => {
	(function(UnionMode) {
		UnionMode[UnionMode["Sparse"] = 0] = "Sparse";
		UnionMode[UnionMode["Dense"] = 1] = "Dense";
	})(UnionMode || (UnionMode = {}));
}));
// node_modules/apache-arrow/fb/precision.mjs
var Precision;
var init_precision = __esmMin((() => {
	(function(Precision) {
		Precision[Precision["HALF"] = 0] = "HALF";
		Precision[Precision["SINGLE"] = 1] = "SINGLE";
		Precision[Precision["DOUBLE"] = 2] = "DOUBLE";
	})(Precision || (Precision = {}));
}));
// node_modules/apache-arrow/fb/date-unit.mjs
var DateUnit;
var init_date_unit = __esmMin((() => {
	(function(DateUnit) {
		DateUnit[DateUnit["DAY"] = 0] = "DAY";
		DateUnit[DateUnit["MILLISECOND"] = 1] = "MILLISECOND";
	})(DateUnit || (DateUnit = {}));
}));
// node_modules/apache-arrow/fb/time-unit.mjs
var TimeUnit;
var init_time_unit = __esmMin((() => {
	(function(TimeUnit) {
		TimeUnit[TimeUnit["SECOND"] = 0] = "SECOND";
		TimeUnit[TimeUnit["MILLISECOND"] = 1] = "MILLISECOND";
		TimeUnit[TimeUnit["MICROSECOND"] = 2] = "MICROSECOND";
		TimeUnit[TimeUnit["NANOSECOND"] = 3] = "NANOSECOND";
	})(TimeUnit || (TimeUnit = {}));
}));
// node_modules/apache-arrow/fb/interval-unit.mjs
var IntervalUnit;
var init_interval_unit = __esmMin((() => {
	(function(IntervalUnit) {
		IntervalUnit[IntervalUnit["YEAR_MONTH"] = 0] = "YEAR_MONTH";
		IntervalUnit[IntervalUnit["DAY_TIME"] = 1] = "DAY_TIME";
		IntervalUnit[IntervalUnit["MONTH_DAY_NANO"] = 2] = "MONTH_DAY_NANO";
	})(IntervalUnit || (IntervalUnit = {}));
}));
// node_modules/flatbuffers/js/constants.js
var require_constants = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.SIZE_PREFIX_LENGTH = exports.FILE_IDENTIFIER_LENGTH = exports.SIZEOF_INT = exports.SIZEOF_SHORT = void 0;
	exports.SIZEOF_SHORT = 2;
	exports.SIZEOF_INT = 4;
	exports.FILE_IDENTIFIER_LENGTH = 4;
	exports.SIZE_PREFIX_LENGTH = 4;
}));
// node_modules/flatbuffers/js/utils.js
var require_utils = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isLittleEndian = exports.float64 = exports.float32 = exports.int32 = void 0;
	exports.int32 = /* @__PURE__ */ new Int32Array(2);
	exports.float32 = new Float32Array(exports.int32.buffer);
	exports.float64 = new Float64Array(exports.int32.buffer);
	exports.isLittleEndian = new Uint16Array(new Uint8Array([1, 0]).buffer)[0] === 1;
}));
// node_modules/flatbuffers/js/encoding.js
var require_encoding = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Encoding = void 0;
	var Encoding;
	(function(Encoding) {
		Encoding[Encoding["UTF8_BYTES"] = 1] = "UTF8_BYTES";
		Encoding[Encoding["UTF16_STRING"] = 2] = "UTF16_STRING";
	})(Encoding || (exports.Encoding = Encoding = {}));
}));
// node_modules/flatbuffers/js/byte-buffer.js
var require_byte_buffer = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ByteBuffer = void 0;
	const constants_js_1 = require_constants();
	const encoding_js_1 = require_encoding();
	const utils_js_1 = require_utils();
	exports.ByteBuffer = class ByteBuffer {
		/**
		* Create a new ByteBuffer with a given array of bytes (`Uint8Array`)
		*/
		constructor(bytes_) {
			this.bytes_ = bytes_;
			this.position_ = 0;
			this.text_decoder_ = new TextDecoder();
		}
		/**
		* Create and allocate a new ByteBuffer with a given size.
		*/
		static allocate(byte_size) {
			return new ByteBuffer(new Uint8Array(byte_size));
		}
		clear() {
			this.position_ = 0;
		}
		/**
		* Get the underlying `Uint8Array`.
		*/
		bytes() {
			return this.bytes_;
		}
		/**
		* Get the buffer's position.
		*/
		position() {
			return this.position_;
		}
		/**
		* Set the buffer's position.
		*/
		setPosition(position) {
			this.position_ = position;
		}
		/**
		* Get the buffer's capacity.
		*/
		capacity() {
			return this.bytes_.length;
		}
		readInt8(offset) {
			return this.readUint8(offset) << 24 >> 24;
		}
		readUint8(offset) {
			return this.bytes_[offset];
		}
		readInt16(offset) {
			return this.readUint16(offset) << 16 >> 16;
		}
		readUint16(offset) {
			return this.bytes_[offset] | this.bytes_[offset + 1] << 8;
		}
		readInt32(offset) {
			return this.bytes_[offset] | this.bytes_[offset + 1] << 8 | this.bytes_[offset + 2] << 16 | this.bytes_[offset + 3] << 24;
		}
		readUint32(offset) {
			return this.readInt32(offset) >>> 0;
		}
		readInt64(offset) {
			return BigInt.asIntN(64, BigInt(this.readUint32(offset)) + (BigInt(this.readUint32(offset + 4)) << BigInt(32)));
		}
		readUint64(offset) {
			return BigInt.asUintN(64, BigInt(this.readUint32(offset)) + (BigInt(this.readUint32(offset + 4)) << BigInt(32)));
		}
		readFloat32(offset) {
			utils_js_1.int32[0] = this.readInt32(offset);
			return utils_js_1.float32[0];
		}
		readFloat64(offset) {
			utils_js_1.int32[utils_js_1.isLittleEndian ? 0 : 1] = this.readInt32(offset);
			utils_js_1.int32[utils_js_1.isLittleEndian ? 1 : 0] = this.readInt32(offset + 4);
			return utils_js_1.float64[0];
		}
		writeInt8(offset, value) {
			this.bytes_[offset] = value;
		}
		writeUint8(offset, value) {
			this.bytes_[offset] = value;
		}
		writeInt16(offset, value) {
			this.bytes_[offset] = value;
			this.bytes_[offset + 1] = value >> 8;
		}
		writeUint16(offset, value) {
			this.bytes_[offset] = value;
			this.bytes_[offset + 1] = value >> 8;
		}
		writeInt32(offset, value) {
			this.bytes_[offset] = value;
			this.bytes_[offset + 1] = value >> 8;
			this.bytes_[offset + 2] = value >> 16;
			this.bytes_[offset + 3] = value >> 24;
		}
		writeUint32(offset, value) {
			this.bytes_[offset] = value;
			this.bytes_[offset + 1] = value >> 8;
			this.bytes_[offset + 2] = value >> 16;
			this.bytes_[offset + 3] = value >> 24;
		}
		writeInt64(offset, value) {
			this.writeInt32(offset, Number(BigInt.asIntN(32, value)));
			this.writeInt32(offset + 4, Number(BigInt.asIntN(32, value >> BigInt(32))));
		}
		writeUint64(offset, value) {
			this.writeUint32(offset, Number(BigInt.asUintN(32, value)));
			this.writeUint32(offset + 4, Number(BigInt.asUintN(32, value >> BigInt(32))));
		}
		writeFloat32(offset, value) {
			utils_js_1.float32[0] = value;
			this.writeInt32(offset, utils_js_1.int32[0]);
		}
		writeFloat64(offset, value) {
			utils_js_1.float64[0] = value;
			this.writeInt32(offset, utils_js_1.int32[utils_js_1.isLittleEndian ? 0 : 1]);
			this.writeInt32(offset + 4, utils_js_1.int32[utils_js_1.isLittleEndian ? 1 : 0]);
		}
		/**
		* Return the file identifier.   Behavior is undefined for FlatBuffers whose
		* schema does not include a file_identifier (likely points at padding or the
		* start of a the root vtable).
		*/
		getBufferIdentifier() {
			if (this.bytes_.length < this.position_ + constants_js_1.SIZEOF_INT + constants_js_1.FILE_IDENTIFIER_LENGTH) throw new Error("FlatBuffers: ByteBuffer is too short to contain an identifier.");
			let result = "";
			for (let i = 0; i < constants_js_1.FILE_IDENTIFIER_LENGTH; i++) result += String.fromCharCode(this.readInt8(this.position_ + constants_js_1.SIZEOF_INT + i));
			return result;
		}
		/**
		* Look up a field in the vtable, return an offset into the object, or 0 if the
		* field is not present.
		*/
		__offset(bb_pos, vtable_offset) {
			const vtable = bb_pos - this.readInt32(bb_pos);
			return vtable_offset < this.readInt16(vtable) ? this.readInt16(vtable + vtable_offset) : 0;
		}
		/**
		* Initialize any Table-derived type to point to the union at the given offset.
		*/
		__union(t, offset) {
			t.bb_pos = offset + this.readInt32(offset);
			t.bb = this;
			return t;
		}
		/**
		* Create a JavaScript string from UTF-8 data stored inside the FlatBuffer.
		* This allocates a new string and converts to wide chars upon each access.
		*
		* To avoid the conversion to string, pass Encoding.UTF8_BYTES as the
		* "optionalEncoding" argument. This is useful for avoiding conversion when
		* the data will just be packaged back up in another FlatBuffer later on.
		*
		* @param offset
		* @param opt_encoding Defaults to UTF16_STRING
		*/
		__string(offset, opt_encoding) {
			offset += this.readInt32(offset);
			const length = this.readInt32(offset);
			offset += constants_js_1.SIZEOF_INT;
			const utf8bytes = this.bytes_.subarray(offset, offset + length);
			if (opt_encoding === encoding_js_1.Encoding.UTF8_BYTES) return utf8bytes;
			else return this.text_decoder_.decode(utf8bytes);
		}
		/**
		* Handle unions that can contain string as its member, if a Table-derived type then initialize it,
		* if a string then return a new one
		*
		* WARNING: strings are immutable in JS so we can't change the string that the user gave us, this
		* makes the behaviour of __union_with_string different compared to __union
		*/
		__union_with_string(o, offset) {
			if (typeof o === "string") return this.__string(offset);
			return this.__union(o, offset);
		}
		/**
		* Retrieve the relative offset stored at "offset"
		*/
		__indirect(offset) {
			return offset + this.readInt32(offset);
		}
		/**
		* Get the start of data of a vector whose offset is stored at "offset" in this object.
		*/
		__vector(offset) {
			return offset + this.readInt32(offset) + constants_js_1.SIZEOF_INT;
		}
		/**
		* Get the length of a vector whose offset is stored at "offset" in this object.
		*/
		__vector_len(offset) {
			return this.readInt32(offset + this.readInt32(offset));
		}
		__has_identifier(ident) {
			if (ident.length != constants_js_1.FILE_IDENTIFIER_LENGTH) throw new Error("FlatBuffers: file identifier must be length " + constants_js_1.FILE_IDENTIFIER_LENGTH);
			for (let i = 0; i < constants_js_1.FILE_IDENTIFIER_LENGTH; i++) if (ident.charCodeAt(i) != this.readInt8(this.position() + constants_js_1.SIZEOF_INT + i)) return false;
			return true;
		}
		/**
		* A helper function for generating list for obj api
		*/
		createScalarList(listAccessor, listLength) {
			const ret = [];
			for (let i = 0; i < listLength; ++i) {
				const val = listAccessor(i);
				if (val !== null) ret.push(val);
			}
			return ret;
		}
		/**
		* A helper function for generating list for obj api
		* @param listAccessor function that accepts an index and return data at that index
		* @param listLength listLength
		* @param res result list
		*/
		createObjList(listAccessor, listLength) {
			const ret = [];
			for (let i = 0; i < listLength; ++i) {
				const val = listAccessor(i);
				if (val !== null) ret.push(val.unpack());
			}
			return ret;
		}
	};
}));
// node_modules/flatbuffers/js/builder.js
var require_builder = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Builder = void 0;
	const byte_buffer_js_1 = require_byte_buffer();
	const constants_js_1 = require_constants();
	exports.Builder = class Builder {
		/**
		* Create a FlatBufferBuilder.
		*/
		constructor(opt_initial_size) {
			/** Minimum alignment encountered so far. */
			this.minalign = 1;
			/** The vtable for the current table. */
			this.vtable = null;
			/** The amount of fields we're actually using. */
			this.vtable_in_use = 0;
			/** Whether we are currently serializing a table. */
			this.isNested = false;
			/** Starting offset of the current struct/table. */
			this.object_start = 0;
			/** List of offsets of all vtables. */
			this.vtables = [];
			/** For the current vector being built. */
			this.vector_num_elems = 0;
			/** False omits default values from the serialized data */
			this.force_defaults = false;
			this.string_maps = null;
			this.text_encoder = new TextEncoder();
			let initial_size;
			if (!opt_initial_size) initial_size = 1024;
			else initial_size = opt_initial_size;
			/**
			* @type {ByteBuffer}
			* @private
			*/
			this.bb = byte_buffer_js_1.ByteBuffer.allocate(initial_size);
			this.space = initial_size;
		}
		clear() {
			this.bb.clear();
			this.space = this.bb.capacity();
			this.minalign = 1;
			this.vtable = null;
			this.vtable_in_use = 0;
			this.isNested = false;
			this.object_start = 0;
			this.vtables = [];
			this.vector_num_elems = 0;
			this.force_defaults = false;
			this.string_maps = null;
		}
		/**
		* In order to save space, fields that are set to their default value
		* don't get serialized into the buffer. Forcing defaults provides a
		* way to manually disable this optimization.
		*
		* @param forceDefaults true always serializes default values
		*/
		forceDefaults(forceDefaults) {
			this.force_defaults = forceDefaults;
		}
		/**
		* Get the ByteBuffer representing the FlatBuffer. Only call this after you've
		* called finish(). The actual data starts at the ByteBuffer's current position,
		* not necessarily at 0.
		*/
		dataBuffer() {
			return this.bb;
		}
		/**
		* Get the bytes representing the FlatBuffer. Only call this after you've
		* called finish().
		*/
		asUint8Array() {
			return this.bb.bytes().subarray(this.bb.position(), this.bb.position() + this.offset());
		}
		/**
		* Prepare to write an element of `size` after `additional_bytes` have been
		* written, e.g. if you write a string, you need to align such the int length
		* field is aligned to 4 bytes, and the string data follows it directly. If all
		* you need to do is alignment, `additional_bytes` will be 0.
		*
		* @param size This is the of the new element to write
		* @param additional_bytes The padding size
		*/
		prep(size, additional_bytes) {
			if (size > this.minalign) this.minalign = size;
			const align_size = ~(this.bb.capacity() - this.space + additional_bytes) + 1 & size - 1;
			while (this.space < align_size + size + additional_bytes) {
				const old_buf_size = this.bb.capacity();
				this.bb = Builder.growByteBuffer(this.bb);
				this.space += this.bb.capacity() - old_buf_size;
			}
			this.pad(align_size);
		}
		pad(byte_size) {
			for (let i = 0; i < byte_size; i++) this.bb.writeInt8(--this.space, 0);
		}
		writeInt8(value) {
			this.bb.writeInt8(this.space -= 1, value);
		}
		writeInt16(value) {
			this.bb.writeInt16(this.space -= 2, value);
		}
		writeInt32(value) {
			this.bb.writeInt32(this.space -= 4, value);
		}
		writeInt64(value) {
			this.bb.writeInt64(this.space -= 8, value);
		}
		writeFloat32(value) {
			this.bb.writeFloat32(this.space -= 4, value);
		}
		writeFloat64(value) {
			this.bb.writeFloat64(this.space -= 8, value);
		}
		/**
		* Add an `int8` to the buffer, properly aligned, and grows the buffer (if necessary).
		* @param value The `int8` to add the buffer.
		*/
		addInt8(value) {
			this.prep(1, 0);
			this.writeInt8(value);
		}
		/**
		* Add an `int16` to the buffer, properly aligned, and grows the buffer (if necessary).
		* @param value The `int16` to add the buffer.
		*/
		addInt16(value) {
			this.prep(2, 0);
			this.writeInt16(value);
		}
		/**
		* Add an `int32` to the buffer, properly aligned, and grows the buffer (if necessary).
		* @param value The `int32` to add the buffer.
		*/
		addInt32(value) {
			this.prep(4, 0);
			this.writeInt32(value);
		}
		/**
		* Add an `int64` to the buffer, properly aligned, and grows the buffer (if necessary).
		* @param value The `int64` to add the buffer.
		*/
		addInt64(value) {
			this.prep(8, 0);
			this.writeInt64(value);
		}
		/**
		* Add a `float32` to the buffer, properly aligned, and grows the buffer (if necessary).
		* @param value The `float32` to add the buffer.
		*/
		addFloat32(value) {
			this.prep(4, 0);
			this.writeFloat32(value);
		}
		/**
		* Add a `float64` to the buffer, properly aligned, and grows the buffer (if necessary).
		* @param value The `float64` to add the buffer.
		*/
		addFloat64(value) {
			this.prep(8, 0);
			this.writeFloat64(value);
		}
		addFieldInt8(voffset, value, defaultValue) {
			if (this.force_defaults || value != defaultValue) {
				this.addInt8(value);
				this.slot(voffset);
			}
		}
		addFieldInt16(voffset, value, defaultValue) {
			if (this.force_defaults || value != defaultValue) {
				this.addInt16(value);
				this.slot(voffset);
			}
		}
		addFieldInt32(voffset, value, defaultValue) {
			if (this.force_defaults || value != defaultValue) {
				this.addInt32(value);
				this.slot(voffset);
			}
		}
		addFieldInt64(voffset, value, defaultValue) {
			if (this.force_defaults || value !== defaultValue) {
				this.addInt64(value);
				this.slot(voffset);
			}
		}
		addFieldFloat32(voffset, value, defaultValue) {
			if (this.force_defaults || value != defaultValue) {
				this.addFloat32(value);
				this.slot(voffset);
			}
		}
		addFieldFloat64(voffset, value, defaultValue) {
			if (this.force_defaults || value != defaultValue) {
				this.addFloat64(value);
				this.slot(voffset);
			}
		}
		addFieldOffset(voffset, value, defaultValue) {
			if (this.force_defaults || value != defaultValue) {
				this.addOffset(value);
				this.slot(voffset);
			}
		}
		/**
		* Structs are stored inline, so nothing additional is being added. `d` is always 0.
		*/
		addFieldStruct(voffset, value, defaultValue) {
			if (value != defaultValue) {
				this.nested(value);
				this.slot(voffset);
			}
		}
		/**
		* Structures are always stored inline, they need to be created right
		* where they're used.  You'll get this assertion failure if you
		* created it elsewhere.
		*/
		nested(obj) {
			if (obj != this.offset()) throw new TypeError("FlatBuffers: struct must be serialized inline.");
		}
		/**
		* Should not be creating any other object, string or vector
		* while an object is being constructed
		*/
		notNested() {
			if (this.isNested) throw new TypeError("FlatBuffers: object serialization must not be nested.");
		}
		/**
		* Set the current vtable at `voffset` to the current location in the buffer.
		*/
		slot(voffset) {
			if (this.vtable !== null) this.vtable[voffset] = this.offset();
		}
		/**
		* @returns Offset relative to the end of the buffer.
		*/
		offset() {
			return this.bb.capacity() - this.space;
		}
		/**
		* Doubles the size of the backing ByteBuffer and copies the old data towards
		* the end of the new buffer (since we build the buffer backwards).
		*
		* @param bb The current buffer with the existing data
		* @returns A new byte buffer with the old data copied
		* to it. The data is located at the end of the buffer.
		*
		* uint8Array.set() formally takes {Array<number>|ArrayBufferView}, so to pass
		* it a uint8Array we need to suppress the type check:
		* @suppress {checkTypes}
		*/
		static growByteBuffer(bb) {
			const old_buf_size = bb.capacity();
			if (old_buf_size & 0xc0000000) throw new Error("FlatBuffers: cannot grow buffer beyond 2 gigabytes.");
			const new_buf_size = old_buf_size << 1;
			const nbb = byte_buffer_js_1.ByteBuffer.allocate(new_buf_size);
			nbb.setPosition(new_buf_size - old_buf_size);
			nbb.bytes().set(bb.bytes(), new_buf_size - old_buf_size);
			return nbb;
		}
		/**
		* Adds on offset, relative to where it will be written.
		*
		* @param offset The offset to add.
		*/
		addOffset(offset) {
			this.prep(constants_js_1.SIZEOF_INT, 0);
			this.writeInt32(this.offset() - offset + constants_js_1.SIZEOF_INT);
		}
		/**
		* Start encoding a new object in the buffer.  Users will not usually need to
		* call this directly. The FlatBuffers compiler will generate helper methods
		* that call this method internally.
		*/
		startObject(numfields) {
			this.notNested();
			if (this.vtable == null) this.vtable = [];
			this.vtable_in_use = numfields;
			for (let i = 0; i < numfields; i++) this.vtable[i] = 0;
			this.isNested = true;
			this.object_start = this.offset();
		}
		/**
		* Finish off writing the object that is under construction.
		*
		* @returns The offset to the object inside `dataBuffer`
		*/
		endObject() {
			if (this.vtable == null || !this.isNested) throw new Error("FlatBuffers: endObject called without startObject");
			this.addInt32(0);
			const vtableloc = this.offset();
			let i = this.vtable_in_use - 1;
			for (; i >= 0 && this.vtable[i] == 0; i--);
			const trimmed_size = i + 1;
			for (; i >= 0; i--) this.addInt16(this.vtable[i] != 0 ? vtableloc - this.vtable[i] : 0);
			const standard_fields = 2;
			this.addInt16(vtableloc - this.object_start);
			const len = (trimmed_size + standard_fields) * constants_js_1.SIZEOF_SHORT;
			this.addInt16(len);
			let existing_vtable = 0;
			const vt1 = this.space;
			outer_loop: for (i = 0; i < this.vtables.length; i++) {
				const vt2 = this.bb.capacity() - this.vtables[i];
				if (len == this.bb.readInt16(vt2)) {
					for (let j = constants_js_1.SIZEOF_SHORT; j < len; j += constants_js_1.SIZEOF_SHORT) if (this.bb.readInt16(vt1 + j) != this.bb.readInt16(vt2 + j)) continue outer_loop;
					existing_vtable = this.vtables[i];
					break;
				}
			}
			if (existing_vtable) {
				this.space = this.bb.capacity() - vtableloc;
				this.bb.writeInt32(this.space, existing_vtable - vtableloc);
			} else {
				this.vtables.push(this.offset());
				this.bb.writeInt32(this.bb.capacity() - vtableloc, this.offset() - vtableloc);
			}
			this.isNested = false;
			return vtableloc;
		}
		/**
		* Finalize a buffer, poiting to the given `root_table`.
		*/
		finish(root_table, opt_file_identifier, opt_size_prefix) {
			const size_prefix = opt_size_prefix ? constants_js_1.SIZE_PREFIX_LENGTH : 0;
			if (opt_file_identifier) {
				const file_identifier = opt_file_identifier;
				this.prep(this.minalign, constants_js_1.SIZEOF_INT + constants_js_1.FILE_IDENTIFIER_LENGTH + size_prefix);
				if (file_identifier.length != constants_js_1.FILE_IDENTIFIER_LENGTH) throw new TypeError("FlatBuffers: file identifier must be length " + constants_js_1.FILE_IDENTIFIER_LENGTH);
				for (let i = constants_js_1.FILE_IDENTIFIER_LENGTH - 1; i >= 0; i--) this.writeInt8(file_identifier.charCodeAt(i));
			}
			this.prep(this.minalign, constants_js_1.SIZEOF_INT + size_prefix);
			this.addOffset(root_table);
			if (size_prefix) this.addInt32(this.bb.capacity() - this.space);
			this.bb.setPosition(this.space);
		}
		/**
		* Finalize a size prefixed buffer, pointing to the given `root_table`.
		*/
		finishSizePrefixed(root_table, opt_file_identifier) {
			this.finish(root_table, opt_file_identifier, true);
		}
		/**
		* This checks a required field has been set in a given table that has
		* just been constructed.
		*/
		requiredField(table, field) {
			const table_start = this.bb.capacity() - table;
			const vtable_start = table_start - this.bb.readInt32(table_start);
			if (!(field < this.bb.readInt16(vtable_start) && this.bb.readInt16(vtable_start + field) != 0)) throw new TypeError("FlatBuffers: field " + field + " must be set");
		}
		/**
		* Start a new array/vector of objects.  Users usually will not call
		* this directly. The FlatBuffers compiler will create a start/end
		* method for vector types in generated code.
		*
		* @param elem_size The size of each element in the array
		* @param num_elems The number of elements in the array
		* @param alignment The alignment of the array
		*/
		startVector(elem_size, num_elems, alignment) {
			this.notNested();
			this.vector_num_elems = num_elems;
			this.prep(constants_js_1.SIZEOF_INT, elem_size * num_elems);
			this.prep(alignment, elem_size * num_elems);
		}
		/**
		* Finish off the creation of an array and all its elements. The array must be
		* created with `startVector`.
		*
		* @returns The offset at which the newly created array
		* starts.
		*/
		endVector() {
			this.writeInt32(this.vector_num_elems);
			return this.offset();
		}
		/**
		* Encode the string `s` in the buffer using UTF-8. If the string passed has
		* already been seen, we return the offset of the already written string
		*
		* @param s The string to encode
		* @return The offset in the buffer where the encoded string starts
		*/
		createSharedString(s) {
			if (!s) return 0;
			if (!this.string_maps) this.string_maps = /* @__PURE__ */ new Map();
			if (this.string_maps.has(s)) return this.string_maps.get(s);
			const offset = this.createString(s);
			this.string_maps.set(s, offset);
			return offset;
		}
		/**
		* Encode the string `s` in the buffer using UTF-8. If a Uint8Array is passed
		* instead of a string, it is assumed to contain valid UTF-8 encoded data.
		*
		* @param s The string to encode
		* @return The offset in the buffer where the encoded string starts
		*/
		createString(s) {
			if (s === null || s === void 0) return 0;
			let utf8;
			if (s instanceof Uint8Array) utf8 = s;
			else utf8 = this.text_encoder.encode(s);
			this.addInt8(0);
			this.startVector(1, utf8.length, 1);
			this.bb.setPosition(this.space -= utf8.length);
			this.bb.bytes().set(utf8, this.space);
			return this.endVector();
		}
		/**
		* Create a byte vector.
		*
		* @param v The bytes to add
		* @returns The offset in the buffer where the byte vector starts
		*/
		createByteVector(v) {
			if (v === null || v === void 0) return 0;
			this.startVector(1, v.length, 1);
			this.bb.setPosition(this.space -= v.length);
			this.bb.bytes().set(v, this.space);
			return this.endVector();
		}
		/**
		* A helper function to pack an object
		*
		* @returns offset of obj
		*/
		createObjectOffset(obj) {
			if (obj === null) return 0;
			if (typeof obj === "string") return this.createString(obj);
			else return obj.pack(this);
		}
		/**
		* A helper function to pack a list of object
		*
		* @returns list of offsets of each non null object
		*/
		createObjectOffsetList(list) {
			const ret = [];
			for (let i = 0; i < list.length; ++i) {
				const val = list[i];
				if (val !== null) ret.push(this.createObjectOffset(val));
				else throw new TypeError("FlatBuffers: Argument for createObjectOffsetList cannot contain null.");
			}
			return ret;
		}
		createStructOffsetList(list, startFunc) {
			startFunc(this, list.length);
			this.createObjectOffsetList(list.slice().reverse());
			return this.endVector();
		}
	};
}));
// node_modules/flatbuffers/js/flatbuffers.js
var require_flatbuffers = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Encoding = exports.ByteBuffer = exports.Builder = exports.isLittleEndian = exports.int32 = exports.float64 = exports.float32 = exports.SIZE_PREFIX_LENGTH = exports.SIZEOF_SHORT = exports.SIZEOF_INT = exports.FILE_IDENTIFIER_LENGTH = void 0;
	var constants_js_1 = require_constants();
	Object.defineProperty(exports, "FILE_IDENTIFIER_LENGTH", {
		enumerable: true,
		get: function() {
			return constants_js_1.FILE_IDENTIFIER_LENGTH;
		}
	});
	Object.defineProperty(exports, "SIZEOF_INT", {
		enumerable: true,
		get: function() {
			return constants_js_1.SIZEOF_INT;
		}
	});
	Object.defineProperty(exports, "SIZEOF_SHORT", {
		enumerable: true,
		get: function() {
			return constants_js_1.SIZEOF_SHORT;
		}
	});
	Object.defineProperty(exports, "SIZE_PREFIX_LENGTH", {
		enumerable: true,
		get: function() {
			return constants_js_1.SIZE_PREFIX_LENGTH;
		}
	});
	var utils_js_1 = require_utils();
	Object.defineProperty(exports, "float32", {
		enumerable: true,
		get: function() {
			return utils_js_1.float32;
		}
	});
	Object.defineProperty(exports, "float64", {
		enumerable: true,
		get: function() {
			return utils_js_1.float64;
		}
	});
	Object.defineProperty(exports, "int32", {
		enumerable: true,
		get: function() {
			return utils_js_1.int32;
		}
	});
	Object.defineProperty(exports, "isLittleEndian", {
		enumerable: true,
		get: function() {
			return utils_js_1.isLittleEndian;
		}
	});
	var builder_js_1 = require_builder();
	Object.defineProperty(exports, "Builder", {
		enumerable: true,
		get: function() {
			return builder_js_1.Builder;
		}
	});
	var byte_buffer_js_1 = require_byte_buffer();
	Object.defineProperty(exports, "ByteBuffer", {
		enumerable: true,
		get: function() {
			return byte_buffer_js_1.ByteBuffer;
		}
	});
	var encoding_js_1 = require_encoding();
	Object.defineProperty(exports, "Encoding", {
		enumerable: true,
		get: function() {
			return encoding_js_1.Encoding;
		}
	});
}));
// node_modules/apache-arrow/fb/body-compression-method.mjs
var BodyCompressionMethod;
var init_body_compression_method = __esmMin((() => {
	(function(BodyCompressionMethod) {
		/**
		* Each constituent buffer is first compressed with the indicated
		* compressor, and then written with the uncompressed length in the first 8
		* bytes as a 64-bit little-endian signed integer followed by the compressed
		* buffer bytes (and then padding as required by the protocol). The
		* uncompressed length may be set to -1 to indicate that the data that
		* follows is not compressed, which can be useful for cases where
		* compression does not yield appreciable savings.
		*/
		BodyCompressionMethod[BodyCompressionMethod["BUFFER"] = 0] = "BUFFER";
	})(BodyCompressionMethod || (BodyCompressionMethod = {}));
}));
// node_modules/apache-arrow/fb/compression-type.mjs
var CompressionType;
var init_compression_type = __esmMin((() => {
	(function(CompressionType) {
		CompressionType[CompressionType["LZ4_FRAME"] = 0] = "LZ4_FRAME";
		CompressionType[CompressionType["ZSTD"] = 1] = "ZSTD";
	})(CompressionType || (CompressionType = {}));
}));
// node_modules/apache-arrow/fb/body-compression.mjs
var import_flatbuffers$35, BodyCompression$1;
var init_body_compression = __esmMin((() => {
	import_flatbuffers$35 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_body_compression_method();
	init_compression_type();
	BodyCompression$1 = class BodyCompression$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsBodyCompression(bb, obj) {
			return (obj || new BodyCompression$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsBodyCompression(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$35.SIZE_PREFIX_LENGTH);
			return (obj || new BodyCompression$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* Compressor library.
		* For LZ4_FRAME, each compressed buffer must consist of a single frame.
		*/
		codec() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt8(this.bb_pos + offset) : CompressionType.LZ4_FRAME;
		}
		/**
		* Indicates the way the record batch body was compressed
		*/
		method() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.readInt8(this.bb_pos + offset) : BodyCompressionMethod.BUFFER;
		}
		static startBodyCompression(builder) {
			builder.startObject(2);
		}
		static addCodec(builder, codec) {
			builder.addFieldInt8(0, codec, CompressionType.LZ4_FRAME);
		}
		static addMethod(builder, method) {
			builder.addFieldInt8(1, method, BodyCompressionMethod.BUFFER);
		}
		static endBodyCompression(builder) {
			return builder.endObject();
		}
		static createBodyCompression(builder, codec, method) {
			BodyCompression$1.startBodyCompression(builder);
			BodyCompression$1.addCodec(builder, codec);
			BodyCompression$1.addMethod(builder, method);
			return BodyCompression$1.endBodyCompression(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/buffer.mjs
var Buffer;
var init_buffer = __esmMin((() => {
	Buffer = class {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		/**
		* The relative offset into the shared memory page where the bytes for this
		* buffer starts
		*/
		offset() {
			return this.bb.readInt64(this.bb_pos);
		}
		/**
		* The absolute length (in bytes) of the memory buffer. The memory is found
		* from offset (inclusive) to offset + length (non-inclusive). When building
		* messages using the encapsulated IPC message, padding bytes may be written
		* after a buffer, but such padding bytes do not need to be accounted for in
		* the size here.
		*/
		length() {
			return this.bb.readInt64(this.bb_pos + 8);
		}
		static sizeOf() {
			return 16;
		}
		static createBuffer(builder, offset, length) {
			builder.prep(8, 16);
			builder.writeInt64(BigInt(length !== null && length !== void 0 ? length : 0));
			builder.writeInt64(BigInt(offset !== null && offset !== void 0 ? offset : 0));
			return builder.offset();
		}
	};
}));
// node_modules/apache-arrow/fb/field-node.mjs
var FieldNode$1;
var init_field_node = __esmMin((() => {
	FieldNode$1 = class {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		/**
		* The number of value slots in the Arrow array at this level of a nested
		* tree
		*/
		length() {
			return this.bb.readInt64(this.bb_pos);
		}
		/**
		* The number of observed nulls. Fields with null_count == 0 may choose not
		* to write their physical validity bitmap out as a materialized buffer,
		* instead setting the length of the bitmap buffer to 0.
		*/
		nullCount() {
			return this.bb.readInt64(this.bb_pos + 8);
		}
		static sizeOf() {
			return 16;
		}
		static createFieldNode(builder, length, null_count) {
			builder.prep(8, 16);
			builder.writeInt64(BigInt(null_count !== null && null_count !== void 0 ? null_count : 0));
			builder.writeInt64(BigInt(length !== null && length !== void 0 ? length : 0));
			return builder.offset();
		}
	};
}));
// node_modules/apache-arrow/fb/record-batch.mjs
var import_flatbuffers$34, RecordBatch$2;
var init_record_batch = __esmMin((() => {
	import_flatbuffers$34 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_body_compression();
	init_buffer();
	init_field_node();
	RecordBatch$2 = class RecordBatch$2 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsRecordBatch(bb, obj) {
			return (obj || new RecordBatch$2()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsRecordBatch(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$34.SIZE_PREFIX_LENGTH);
			return (obj || new RecordBatch$2()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* number of records / rows. The arrays in the batch should all have this
		* length
		*/
		length() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt64(this.bb_pos + offset) : BigInt("0");
		}
		/**
		* Nodes correspond to the pre-ordered flattened logical schema
		*/
		nodes(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? (obj || new FieldNode$1()).__init(this.bb.__vector(this.bb_pos + offset) + index * 16, this.bb) : null;
		}
		nodesLength() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		/**
		* Buffers correspond to the pre-ordered flattened buffer tree
		*
		* The number of buffers appended to this list depends on the schema. For
		* example, most primitive arrays will have 2 buffers, 1 for the validity
		* bitmap and 1 for the values. For struct arrays, there will only be a
		* single buffer for the validity (nulls) bitmap
		*/
		buffers(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? (obj || new Buffer()).__init(this.bb.__vector(this.bb_pos + offset) + index * 16, this.bb) : null;
		}
		buffersLength() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		/**
		* Optional compression of the message body
		*/
		compression(obj) {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? (obj || new BodyCompression$1()).__init(this.bb.__indirect(this.bb_pos + offset), this.bb) : null;
		}
		/**
		* Some types such as Utf8View are represented using a variable number of buffers.
		* For each such Field in the pre-ordered flattened logical schema, there will be
		* an entry in variadicBufferCounts to indicate the number of number of variadic
		* buffers which belong to that Field in the current RecordBatch.
		*
		* For example, the schema
		*     col1: Struct<alpha: Int32, beta: BinaryView, gamma: Float64>
		*     col2: Utf8View
		* contains two Fields with variadic buffers so variadicBufferCounts will have
		* two entries, the first counting the variadic buffers of `col1.beta` and the
		* second counting `col2`'s.
		*
		* This field may be omitted if and only if the schema contains no Fields with
		* a variable number of buffers, such as BinaryView and Utf8View.
		*/
		variadicBufferCounts(index) {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? this.bb.readInt64(this.bb.__vector(this.bb_pos + offset) + index * 8) : BigInt(0);
		}
		variadicBufferCountsLength() {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		static startRecordBatch(builder) {
			builder.startObject(5);
		}
		static addLength(builder, length) {
			builder.addFieldInt64(0, length, BigInt("0"));
		}
		static addNodes(builder, nodesOffset) {
			builder.addFieldOffset(1, nodesOffset, 0);
		}
		static startNodesVector(builder, numElems) {
			builder.startVector(16, numElems, 8);
		}
		static addBuffers(builder, buffersOffset) {
			builder.addFieldOffset(2, buffersOffset, 0);
		}
		static startBuffersVector(builder, numElems) {
			builder.startVector(16, numElems, 8);
		}
		static addCompression(builder, compressionOffset) {
			builder.addFieldOffset(3, compressionOffset, 0);
		}
		static addVariadicBufferCounts(builder, variadicBufferCountsOffset) {
			builder.addFieldOffset(4, variadicBufferCountsOffset, 0);
		}
		static createVariadicBufferCountsVector(builder, data) {
			builder.startVector(8, data.length, 8);
			for (let i = data.length - 1; i >= 0; i--) builder.addInt64(data[i]);
			return builder.endVector();
		}
		static startVariadicBufferCountsVector(builder, numElems) {
			builder.startVector(8, numElems, 8);
		}
		static endRecordBatch(builder) {
			return builder.endObject();
		}
	};
}));
// node_modules/apache-arrow/fb/dictionary-batch.mjs
var import_flatbuffers$33, DictionaryBatch$1;
var init_dictionary_batch = __esmMin((() => {
	import_flatbuffers$33 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_record_batch();
	DictionaryBatch$1 = class DictionaryBatch$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsDictionaryBatch(bb, obj) {
			return (obj || new DictionaryBatch$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsDictionaryBatch(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$33.SIZE_PREFIX_LENGTH);
			return (obj || new DictionaryBatch$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		id() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt64(this.bb_pos + offset) : BigInt("0");
		}
		data(obj) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? (obj || new RecordBatch$2()).__init(this.bb.__indirect(this.bb_pos + offset), this.bb) : null;
		}
		/**
		* If isDelta is true the values in the dictionary are to be appended to a
		* dictionary with the indicated id. If isDelta is false this dictionary
		* should replace the existing dictionary.
		*/
		isDelta() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? !!this.bb.readInt8(this.bb_pos + offset) : false;
		}
		static startDictionaryBatch(builder) {
			builder.startObject(3);
		}
		static addId(builder, id) {
			builder.addFieldInt64(0, id, BigInt("0"));
		}
		static addData(builder, dataOffset) {
			builder.addFieldOffset(1, dataOffset, 0);
		}
		static addIsDelta(builder, isDelta) {
			builder.addFieldInt8(2, +isDelta, 0);
		}
		static endDictionaryBatch(builder) {
			return builder.endObject();
		}
	};
}));
// node_modules/apache-arrow/fb/endianness.mjs
var Endianness;
var init_endianness = __esmMin((() => {
	(function(Endianness) {
		Endianness[Endianness["Little"] = 0] = "Little";
		Endianness[Endianness["Big"] = 1] = "Big";
	})(Endianness || (Endianness = {}));
}));
// node_modules/apache-arrow/fb/dictionary-kind.mjs
var DictionaryKind;
var init_dictionary_kind = __esmMin((() => {
	(function(DictionaryKind) {
		DictionaryKind[DictionaryKind["DenseArray"] = 0] = "DenseArray";
	})(DictionaryKind || (DictionaryKind = {}));
}));
// node_modules/apache-arrow/fb/int.mjs
var import_flatbuffers$32, Int;
var init_int$1 = __esmMin((() => {
	import_flatbuffers$32 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Int = class Int {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsInt(bb, obj) {
			return (obj || new Int()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsInt(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$32.SIZE_PREFIX_LENGTH);
			return (obj || new Int()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		bitWidth() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 0;
		}
		isSigned() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? !!this.bb.readInt8(this.bb_pos + offset) : false;
		}
		static startInt(builder) {
			builder.startObject(2);
		}
		static addBitWidth(builder, bitWidth) {
			builder.addFieldInt32(0, bitWidth, 0);
		}
		static addIsSigned(builder, isSigned) {
			builder.addFieldInt8(1, +isSigned, 0);
		}
		static endInt(builder) {
			return builder.endObject();
		}
		static createInt(builder, bitWidth, isSigned) {
			Int.startInt(builder);
			Int.addBitWidth(builder, bitWidth);
			Int.addIsSigned(builder, isSigned);
			return Int.endInt(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/dictionary-encoding.mjs
var import_flatbuffers$31, DictionaryEncoding;
var init_dictionary_encoding = __esmMin((() => {
	import_flatbuffers$31 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_dictionary_kind();
	init_int$1();
	DictionaryEncoding = class DictionaryEncoding {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsDictionaryEncoding(bb, obj) {
			return (obj || new DictionaryEncoding()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsDictionaryEncoding(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$31.SIZE_PREFIX_LENGTH);
			return (obj || new DictionaryEncoding()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* The known dictionary id in the application where this data is used. In
		* the file or streaming formats, the dictionary ids are found in the
		* DictionaryBatch messages
		*/
		id() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt64(this.bb_pos + offset) : BigInt("0");
		}
		/**
		* The dictionary indices are constrained to be non-negative integers. If
		* this field is null, the indices must be signed int32. To maximize
		* cross-language compatibility and performance, implementations are
		* recommended to prefer signed integer types over unsigned integer types
		* and to avoid uint64 indices unless they are required by an application.
		*/
		indexType(obj) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? (obj || new Int()).__init(this.bb.__indirect(this.bb_pos + offset), this.bb) : null;
		}
		/**
		* By default, dictionaries are not ordered, or the order does not have
		* semantic meaning. In some statistical, applications, dictionary-encoding
		* is used to represent ordered categorical data, and we provide a way to
		* preserve that metadata here
		*/
		isOrdered() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? !!this.bb.readInt8(this.bb_pos + offset) : false;
		}
		dictionaryKind() {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : DictionaryKind.DenseArray;
		}
		static startDictionaryEncoding(builder) {
			builder.startObject(4);
		}
		static addId(builder, id) {
			builder.addFieldInt64(0, id, BigInt("0"));
		}
		static addIndexType(builder, indexTypeOffset) {
			builder.addFieldOffset(1, indexTypeOffset, 0);
		}
		static addIsOrdered(builder, isOrdered) {
			builder.addFieldInt8(2, +isOrdered, 0);
		}
		static addDictionaryKind(builder, dictionaryKind) {
			builder.addFieldInt16(3, dictionaryKind, DictionaryKind.DenseArray);
		}
		static endDictionaryEncoding(builder) {
			return builder.endObject();
		}
	};
}));
// node_modules/apache-arrow/fb/key-value.mjs
var import_flatbuffers$30, KeyValue;
var init_key_value = __esmMin((() => {
	import_flatbuffers$30 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	KeyValue = class KeyValue {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsKeyValue(bb, obj) {
			return (obj || new KeyValue()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsKeyValue(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$30.SIZE_PREFIX_LENGTH);
			return (obj || new KeyValue()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		key(optionalEncoding) {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.__string(this.bb_pos + offset, optionalEncoding) : null;
		}
		value(optionalEncoding) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.__string(this.bb_pos + offset, optionalEncoding) : null;
		}
		static startKeyValue(builder) {
			builder.startObject(2);
		}
		static addKey(builder, keyOffset) {
			builder.addFieldOffset(0, keyOffset, 0);
		}
		static addValue(builder, valueOffset) {
			builder.addFieldOffset(1, valueOffset, 0);
		}
		static endKeyValue(builder) {
			return builder.endObject();
		}
		static createKeyValue(builder, keyOffset, valueOffset) {
			KeyValue.startKeyValue(builder);
			KeyValue.addKey(builder, keyOffset);
			KeyValue.addValue(builder, valueOffset);
			return KeyValue.endKeyValue(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/binary.mjs
var import_flatbuffers$29, Binary$1;
var init_binary = __esmMin((() => {
	import_flatbuffers$29 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Binary$1 = class Binary$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsBinary(bb, obj) {
			return (obj || new Binary$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsBinary(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$29.SIZE_PREFIX_LENGTH);
			return (obj || new Binary$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startBinary(builder) {
			builder.startObject(0);
		}
		static endBinary(builder) {
			return builder.endObject();
		}
		static createBinary(builder) {
			Binary$1.startBinary(builder);
			return Binary$1.endBinary(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/binary-view.mjs
var import_flatbuffers$28, BinaryView$1;
var init_binary_view = __esmMin((() => {
	import_flatbuffers$28 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	BinaryView$1 = class BinaryView$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsBinaryView(bb, obj) {
			return (obj || new BinaryView$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsBinaryView(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$28.SIZE_PREFIX_LENGTH);
			return (obj || new BinaryView$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startBinaryView(builder) {
			builder.startObject(0);
		}
		static endBinaryView(builder) {
			return builder.endObject();
		}
		static createBinaryView(builder) {
			BinaryView$1.startBinaryView(builder);
			return BinaryView$1.endBinaryView(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/bool.mjs
var import_flatbuffers$27, Bool$1;
var init_bool = __esmMin((() => {
	import_flatbuffers$27 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Bool$1 = class Bool$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsBool(bb, obj) {
			return (obj || new Bool$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsBool(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$27.SIZE_PREFIX_LENGTH);
			return (obj || new Bool$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startBool(builder) {
			builder.startObject(0);
		}
		static endBool(builder) {
			return builder.endObject();
		}
		static createBool(builder) {
			Bool$1.startBool(builder);
			return Bool$1.endBool(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/date.mjs
var import_flatbuffers$26, Date$1;
var init_date = __esmMin((() => {
	import_flatbuffers$26 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_date_unit();
	Date$1 = class Date$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsDate(bb, obj) {
			return (obj || new Date$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsDate(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$26.SIZE_PREFIX_LENGTH);
			return (obj || new Date$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		unit() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : DateUnit.MILLISECOND;
		}
		static startDate(builder) {
			builder.startObject(1);
		}
		static addUnit(builder, unit) {
			builder.addFieldInt16(0, unit, DateUnit.MILLISECOND);
		}
		static endDate(builder) {
			return builder.endObject();
		}
		static createDate(builder, unit) {
			Date$1.startDate(builder);
			Date$1.addUnit(builder, unit);
			return Date$1.endDate(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/decimal.mjs
var import_flatbuffers$25, Decimal$1;
var init_decimal = __esmMin((() => {
	import_flatbuffers$25 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Decimal$1 = class Decimal$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsDecimal(bb, obj) {
			return (obj || new Decimal$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsDecimal(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$25.SIZE_PREFIX_LENGTH);
			return (obj || new Decimal$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* Total number of decimal digits
		*/
		precision() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 0;
		}
		/**
		* Number of digits after the decimal point "."
		*/
		scale() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 0;
		}
		/**
		* Number of bits per value. The only accepted widths are 128 and 256.
		* We use bitWidth for consistency with Int::bitWidth.
		*/
		bitWidth() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 128;
		}
		static startDecimal(builder) {
			builder.startObject(3);
		}
		static addPrecision(builder, precision) {
			builder.addFieldInt32(0, precision, 0);
		}
		static addScale(builder, scale) {
			builder.addFieldInt32(1, scale, 0);
		}
		static addBitWidth(builder, bitWidth) {
			builder.addFieldInt32(2, bitWidth, 128);
		}
		static endDecimal(builder) {
			return builder.endObject();
		}
		static createDecimal(builder, precision, scale, bitWidth) {
			Decimal$1.startDecimal(builder);
			Decimal$1.addPrecision(builder, precision);
			Decimal$1.addScale(builder, scale);
			Decimal$1.addBitWidth(builder, bitWidth);
			return Decimal$1.endDecimal(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/duration.mjs
var import_flatbuffers$24, Duration$1;
var init_duration = __esmMin((() => {
	import_flatbuffers$24 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_time_unit();
	Duration$1 = class Duration$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsDuration(bb, obj) {
			return (obj || new Duration$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsDuration(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$24.SIZE_PREFIX_LENGTH);
			return (obj || new Duration$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		unit() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : TimeUnit.MILLISECOND;
		}
		static startDuration(builder) {
			builder.startObject(1);
		}
		static addUnit(builder, unit) {
			builder.addFieldInt16(0, unit, TimeUnit.MILLISECOND);
		}
		static endDuration(builder) {
			return builder.endObject();
		}
		static createDuration(builder, unit) {
			Duration$1.startDuration(builder);
			Duration$1.addUnit(builder, unit);
			return Duration$1.endDuration(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/fixed-size-binary.mjs
var import_flatbuffers$23, FixedSizeBinary$1;
var init_fixed_size_binary = __esmMin((() => {
	import_flatbuffers$23 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	FixedSizeBinary$1 = class FixedSizeBinary$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsFixedSizeBinary(bb, obj) {
			return (obj || new FixedSizeBinary$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsFixedSizeBinary(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$23.SIZE_PREFIX_LENGTH);
			return (obj || new FixedSizeBinary$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* Number of bytes per value
		*/
		byteWidth() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 0;
		}
		static startFixedSizeBinary(builder) {
			builder.startObject(1);
		}
		static addByteWidth(builder, byteWidth) {
			builder.addFieldInt32(0, byteWidth, 0);
		}
		static endFixedSizeBinary(builder) {
			return builder.endObject();
		}
		static createFixedSizeBinary(builder, byteWidth) {
			FixedSizeBinary$1.startFixedSizeBinary(builder);
			FixedSizeBinary$1.addByteWidth(builder, byteWidth);
			return FixedSizeBinary$1.endFixedSizeBinary(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/fixed-size-list.mjs
var import_flatbuffers$22, FixedSizeList$1;
var init_fixed_size_list = __esmMin((() => {
	import_flatbuffers$22 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	FixedSizeList$1 = class FixedSizeList$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsFixedSizeList(bb, obj) {
			return (obj || new FixedSizeList$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsFixedSizeList(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$22.SIZE_PREFIX_LENGTH);
			return (obj || new FixedSizeList$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* Number of list items per value
		*/
		listSize() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 0;
		}
		static startFixedSizeList(builder) {
			builder.startObject(1);
		}
		static addListSize(builder, listSize) {
			builder.addFieldInt32(0, listSize, 0);
		}
		static endFixedSizeList(builder) {
			return builder.endObject();
		}
		static createFixedSizeList(builder, listSize) {
			FixedSizeList$1.startFixedSizeList(builder);
			FixedSizeList$1.addListSize(builder, listSize);
			return FixedSizeList$1.endFixedSizeList(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/floating-point.mjs
var import_flatbuffers$21, FloatingPoint;
var init_floating_point = __esmMin((() => {
	import_flatbuffers$21 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_precision();
	FloatingPoint = class FloatingPoint {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsFloatingPoint(bb, obj) {
			return (obj || new FloatingPoint()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsFloatingPoint(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$21.SIZE_PREFIX_LENGTH);
			return (obj || new FloatingPoint()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		precision() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : Precision.HALF;
		}
		static startFloatingPoint(builder) {
			builder.startObject(1);
		}
		static addPrecision(builder, precision) {
			builder.addFieldInt16(0, precision, Precision.HALF);
		}
		static endFloatingPoint(builder) {
			return builder.endObject();
		}
		static createFloatingPoint(builder, precision) {
			FloatingPoint.startFloatingPoint(builder);
			FloatingPoint.addPrecision(builder, precision);
			return FloatingPoint.endFloatingPoint(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/interval.mjs
var import_flatbuffers$20, Interval;
var init_interval$1 = __esmMin((() => {
	import_flatbuffers$20 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_interval_unit();
	Interval = class Interval {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsInterval(bb, obj) {
			return (obj || new Interval()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsInterval(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$20.SIZE_PREFIX_LENGTH);
			return (obj || new Interval()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		unit() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : IntervalUnit.YEAR_MONTH;
		}
		static startInterval(builder) {
			builder.startObject(1);
		}
		static addUnit(builder, unit) {
			builder.addFieldInt16(0, unit, IntervalUnit.YEAR_MONTH);
		}
		static endInterval(builder) {
			return builder.endObject();
		}
		static createInterval(builder, unit) {
			Interval.startInterval(builder);
			Interval.addUnit(builder, unit);
			return Interval.endInterval(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/large-binary.mjs
var import_flatbuffers$19, LargeBinary$1;
var init_large_binary = __esmMin((() => {
	import_flatbuffers$19 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	LargeBinary$1 = class LargeBinary$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsLargeBinary(bb, obj) {
			return (obj || new LargeBinary$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsLargeBinary(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$19.SIZE_PREFIX_LENGTH);
			return (obj || new LargeBinary$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startLargeBinary(builder) {
			builder.startObject(0);
		}
		static endLargeBinary(builder) {
			return builder.endObject();
		}
		static createLargeBinary(builder) {
			LargeBinary$1.startLargeBinary(builder);
			return LargeBinary$1.endLargeBinary(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/large-list.mjs
var import_flatbuffers$18, LargeList$1;
var init_large_list = __esmMin((() => {
	import_flatbuffers$18 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	LargeList$1 = class LargeList$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsLargeList(bb, obj) {
			return (obj || new LargeList$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsLargeList(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$18.SIZE_PREFIX_LENGTH);
			return (obj || new LargeList$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startLargeList(builder) {
			builder.startObject(0);
		}
		static endLargeList(builder) {
			return builder.endObject();
		}
		static createLargeList(builder) {
			LargeList$1.startLargeList(builder);
			return LargeList$1.endLargeList(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/large-utf8.mjs
var import_flatbuffers$17, LargeUtf8$1;
var init_large_utf8 = __esmMin((() => {
	import_flatbuffers$17 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	LargeUtf8$1 = class LargeUtf8$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsLargeUtf8(bb, obj) {
			return (obj || new LargeUtf8$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsLargeUtf8(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$17.SIZE_PREFIX_LENGTH);
			return (obj || new LargeUtf8$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startLargeUtf8(builder) {
			builder.startObject(0);
		}
		static endLargeUtf8(builder) {
			return builder.endObject();
		}
		static createLargeUtf8(builder) {
			LargeUtf8$1.startLargeUtf8(builder);
			return LargeUtf8$1.endLargeUtf8(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/list.mjs
var import_flatbuffers$16, List$1;
var init_list = __esmMin((() => {
	import_flatbuffers$16 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	List$1 = class List$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsList(bb, obj) {
			return (obj || new List$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsList(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$16.SIZE_PREFIX_LENGTH);
			return (obj || new List$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startList(builder) {
			builder.startObject(0);
		}
		static endList(builder) {
			return builder.endObject();
		}
		static createList(builder) {
			List$1.startList(builder);
			return List$1.endList(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/map.mjs
var import_flatbuffers$15, Map$1;
var init_map$1 = __esmMin((() => {
	import_flatbuffers$15 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Map$1 = class Map$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsMap(bb, obj) {
			return (obj || new Map$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsMap(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$15.SIZE_PREFIX_LENGTH);
			return (obj || new Map$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* Set to true if the keys within each value are sorted
		*/
		keysSorted() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? !!this.bb.readInt8(this.bb_pos + offset) : false;
		}
		static startMap(builder) {
			builder.startObject(1);
		}
		static addKeysSorted(builder, keysSorted) {
			builder.addFieldInt8(0, +keysSorted, 0);
		}
		static endMap(builder) {
			return builder.endObject();
		}
		static createMap(builder, keysSorted) {
			Map$1.startMap(builder);
			Map$1.addKeysSorted(builder, keysSorted);
			return Map$1.endMap(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/null.mjs
var import_flatbuffers$14, Null$1;
var init_null = __esmMin((() => {
	import_flatbuffers$14 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Null$1 = class Null$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsNull(bb, obj) {
			return (obj || new Null$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsNull(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$14.SIZE_PREFIX_LENGTH);
			return (obj || new Null$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startNull(builder) {
			builder.startObject(0);
		}
		static endNull(builder) {
			return builder.endObject();
		}
		static createNull(builder) {
			Null$1.startNull(builder);
			return Null$1.endNull(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/struct-.mjs
var import_flatbuffers$13, Struct_;
var init_struct_ = __esmMin((() => {
	import_flatbuffers$13 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Struct_ = class Struct_ {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsStruct_(bb, obj) {
			return (obj || new Struct_()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsStruct_(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$13.SIZE_PREFIX_LENGTH);
			return (obj || new Struct_()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startStruct_(builder) {
			builder.startObject(0);
		}
		static endStruct_(builder) {
			return builder.endObject();
		}
		static createStruct_(builder) {
			Struct_.startStruct_(builder);
			return Struct_.endStruct_(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/time.mjs
var import_flatbuffers$12, Time;
var init_time = __esmMin((() => {
	import_flatbuffers$12 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_time_unit();
	Time = class Time {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsTime(bb, obj) {
			return (obj || new Time()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsTime(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$12.SIZE_PREFIX_LENGTH);
			return (obj || new Time()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		unit() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : TimeUnit.MILLISECOND;
		}
		bitWidth() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.readInt32(this.bb_pos + offset) : 32;
		}
		static startTime(builder) {
			builder.startObject(2);
		}
		static addUnit(builder, unit) {
			builder.addFieldInt16(0, unit, TimeUnit.MILLISECOND);
		}
		static addBitWidth(builder, bitWidth) {
			builder.addFieldInt32(1, bitWidth, 32);
		}
		static endTime(builder) {
			return builder.endObject();
		}
		static createTime(builder, unit, bitWidth) {
			Time.startTime(builder);
			Time.addUnit(builder, unit);
			Time.addBitWidth(builder, bitWidth);
			return Time.endTime(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/timestamp.mjs
var import_flatbuffers$11, Timestamp;
var init_timestamp = __esmMin((() => {
	import_flatbuffers$11 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_time_unit();
	Timestamp = class Timestamp {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsTimestamp(bb, obj) {
			return (obj || new Timestamp()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsTimestamp(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$11.SIZE_PREFIX_LENGTH);
			return (obj || new Timestamp()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		unit() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : TimeUnit.SECOND;
		}
		timezone(optionalEncoding) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.__string(this.bb_pos + offset, optionalEncoding) : null;
		}
		static startTimestamp(builder) {
			builder.startObject(2);
		}
		static addUnit(builder, unit) {
			builder.addFieldInt16(0, unit, TimeUnit.SECOND);
		}
		static addTimezone(builder, timezoneOffset) {
			builder.addFieldOffset(1, timezoneOffset, 0);
		}
		static endTimestamp(builder) {
			return builder.endObject();
		}
		static createTimestamp(builder, unit, timezoneOffset) {
			Timestamp.startTimestamp(builder);
			Timestamp.addUnit(builder, unit);
			Timestamp.addTimezone(builder, timezoneOffset);
			return Timestamp.endTimestamp(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/union.mjs
var import_flatbuffers$10, Union;
var init_union = __esmMin((() => {
	import_flatbuffers$10 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_union_mode();
	Union = class Union {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsUnion(bb, obj) {
			return (obj || new Union()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsUnion(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$10.SIZE_PREFIX_LENGTH);
			return (obj || new Union()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		mode() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : UnionMode.Sparse;
		}
		typeIds(index) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.readInt32(this.bb.__vector(this.bb_pos + offset) + index * 4) : 0;
		}
		typeIdsLength() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		typeIdsArray() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? new Int32Array(this.bb.bytes().buffer, this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + offset), this.bb.__vector_len(this.bb_pos + offset)) : null;
		}
		static startUnion(builder) {
			builder.startObject(2);
		}
		static addMode(builder, mode) {
			builder.addFieldInt16(0, mode, UnionMode.Sparse);
		}
		static addTypeIds(builder, typeIdsOffset) {
			builder.addFieldOffset(1, typeIdsOffset, 0);
		}
		static createTypeIdsVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addInt32(data[i]);
			return builder.endVector();
		}
		static startTypeIdsVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static endUnion(builder) {
			return builder.endObject();
		}
		static createUnion(builder, mode, typeIdsOffset) {
			Union.startUnion(builder);
			Union.addMode(builder, mode);
			Union.addTypeIds(builder, typeIdsOffset);
			return Union.endUnion(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/utf8.mjs
var import_flatbuffers$9, Utf8$1;
var init_utf8 = __esmMin((() => {
	import_flatbuffers$9 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Utf8$1 = class Utf8$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsUtf8(bb, obj) {
			return (obj || new Utf8$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsUtf8(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$9.SIZE_PREFIX_LENGTH);
			return (obj || new Utf8$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startUtf8(builder) {
			builder.startObject(0);
		}
		static endUtf8(builder) {
			return builder.endObject();
		}
		static createUtf8(builder) {
			Utf8$1.startUtf8(builder);
			return Utf8$1.endUtf8(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/utf8-view.mjs
var import_flatbuffers$8, Utf8View$1;
var init_utf8_view = __esmMin((() => {
	import_flatbuffers$8 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	Utf8View$1 = class Utf8View$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsUtf8View(bb, obj) {
			return (obj || new Utf8View$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsUtf8View(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$8.SIZE_PREFIX_LENGTH);
			return (obj || new Utf8View$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static startUtf8View(builder) {
			builder.startObject(0);
		}
		static endUtf8View(builder) {
			return builder.endObject();
		}
		static createUtf8View(builder) {
			Utf8View$1.startUtf8View(builder);
			return Utf8View$1.endUtf8View(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/type.mjs
var Type$1;
var init_type$1 = __esmMin((() => {
	(function(Type) {
		Type[Type["NONE"] = 0] = "NONE";
		Type[Type["Null"] = 1] = "Null";
		Type[Type["Int"] = 2] = "Int";
		Type[Type["FloatingPoint"] = 3] = "FloatingPoint";
		Type[Type["Binary"] = 4] = "Binary";
		Type[Type["Utf8"] = 5] = "Utf8";
		Type[Type["Bool"] = 6] = "Bool";
		Type[Type["Decimal"] = 7] = "Decimal";
		Type[Type["Date"] = 8] = "Date";
		Type[Type["Time"] = 9] = "Time";
		Type[Type["Timestamp"] = 10] = "Timestamp";
		Type[Type["Interval"] = 11] = "Interval";
		Type[Type["List"] = 12] = "List";
		Type[Type["Struct_"] = 13] = "Struct_";
		Type[Type["Union"] = 14] = "Union";
		Type[Type["FixedSizeBinary"] = 15] = "FixedSizeBinary";
		Type[Type["FixedSizeList"] = 16] = "FixedSizeList";
		Type[Type["Map"] = 17] = "Map";
		Type[Type["Duration"] = 18] = "Duration";
		Type[Type["LargeBinary"] = 19] = "LargeBinary";
		Type[Type["LargeUtf8"] = 20] = "LargeUtf8";
		Type[Type["LargeList"] = 21] = "LargeList";
		Type[Type["RunEndEncoded"] = 22] = "RunEndEncoded";
		Type[Type["BinaryView"] = 23] = "BinaryView";
		Type[Type["Utf8View"] = 24] = "Utf8View";
		Type[Type["ListView"] = 25] = "ListView";
		Type[Type["LargeListView"] = 26] = "LargeListView";
	})(Type$1 || (Type$1 = {}));
}));
// node_modules/apache-arrow/fb/field.mjs
var import_flatbuffers$7, Field$1;
var init_field = __esmMin((() => {
	import_flatbuffers$7 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_dictionary_encoding();
	init_key_value();
	init_type$1();
	Field$1 = class Field$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsField(bb, obj) {
			return (obj || new Field$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsField(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$7.SIZE_PREFIX_LENGTH);
			return (obj || new Field$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		name(optionalEncoding) {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.__string(this.bb_pos + offset, optionalEncoding) : null;
		}
		/**
		* Whether or not this field can contain nulls. Should be true in general.
		*/
		nullable() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? !!this.bb.readInt8(this.bb_pos + offset) : false;
		}
		typeType() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? this.bb.readUint8(this.bb_pos + offset) : Type$1.NONE;
		}
		/**
		* This is the type of the decoded value if the field is dictionary encoded.
		*/
		type(obj) {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? this.bb.__union(obj, this.bb_pos + offset) : null;
		}
		/**
		* Present only if the field is dictionary encoded.
		*/
		dictionary(obj) {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? (obj || new DictionaryEncoding()).__init(this.bb.__indirect(this.bb_pos + offset), this.bb) : null;
		}
		/**
		* children apply only to nested data types like Struct, List and Union. For
		* primitive types children will have length 0.
		*/
		children(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 14);
			return offset ? (obj || new Field$1()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + offset) + index * 4), this.bb) : null;
		}
		childrenLength() {
			const offset = this.bb.__offset(this.bb_pos, 14);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		/**
		* User-defined metadata
		*/
		customMetadata(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 16);
			return offset ? (obj || new KeyValue()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + offset) + index * 4), this.bb) : null;
		}
		customMetadataLength() {
			const offset = this.bb.__offset(this.bb_pos, 16);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		static startField(builder) {
			builder.startObject(7);
		}
		static addName(builder, nameOffset) {
			builder.addFieldOffset(0, nameOffset, 0);
		}
		static addNullable(builder, nullable) {
			builder.addFieldInt8(1, +nullable, 0);
		}
		static addTypeType(builder, typeType) {
			builder.addFieldInt8(2, typeType, Type$1.NONE);
		}
		static addType(builder, typeOffset) {
			builder.addFieldOffset(3, typeOffset, 0);
		}
		static addDictionary(builder, dictionaryOffset) {
			builder.addFieldOffset(4, dictionaryOffset, 0);
		}
		static addChildren(builder, childrenOffset) {
			builder.addFieldOffset(5, childrenOffset, 0);
		}
		static createChildrenVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addOffset(data[i]);
			return builder.endVector();
		}
		static startChildrenVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static addCustomMetadata(builder, customMetadataOffset) {
			builder.addFieldOffset(6, customMetadataOffset, 0);
		}
		static createCustomMetadataVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addOffset(data[i]);
			return builder.endVector();
		}
		static startCustomMetadataVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static endField(builder) {
			return builder.endObject();
		}
	};
}));
// node_modules/apache-arrow/fb/schema.mjs
var import_flatbuffers$6, Schema$1;
var init_schema$1 = __esmMin((() => {
	import_flatbuffers$6 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_endianness();
	init_field();
	init_key_value();
	Schema$1 = class Schema$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsSchema(bb, obj) {
			return (obj || new Schema$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsSchema(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$6.SIZE_PREFIX_LENGTH);
			return (obj || new Schema$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		/**
		* endianness of the buffer
		* it is Little Endian by default
		* if endianness doesn't match the underlying system then the vectors need to be converted
		*/
		endianness() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : Endianness.Little;
		}
		fields(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? (obj || new Field$1()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + offset) + index * 4), this.bb) : null;
		}
		fieldsLength() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		customMetadata(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? (obj || new KeyValue()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + offset) + index * 4), this.bb) : null;
		}
		customMetadataLength() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		/**
		* Features used in the stream/file.
		*/
		features(index) {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? this.bb.readInt64(this.bb.__vector(this.bb_pos + offset) + index * 8) : BigInt(0);
		}
		featuresLength() {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		static startSchema(builder) {
			builder.startObject(4);
		}
		static addEndianness(builder, endianness) {
			builder.addFieldInt16(0, endianness, Endianness.Little);
		}
		static addFields(builder, fieldsOffset) {
			builder.addFieldOffset(1, fieldsOffset, 0);
		}
		static createFieldsVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addOffset(data[i]);
			return builder.endVector();
		}
		static startFieldsVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static addCustomMetadata(builder, customMetadataOffset) {
			builder.addFieldOffset(2, customMetadataOffset, 0);
		}
		static createCustomMetadataVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addOffset(data[i]);
			return builder.endVector();
		}
		static startCustomMetadataVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static addFeatures(builder, featuresOffset) {
			builder.addFieldOffset(3, featuresOffset, 0);
		}
		static createFeaturesVector(builder, data) {
			builder.startVector(8, data.length, 8);
			for (let i = data.length - 1; i >= 0; i--) builder.addInt64(data[i]);
			return builder.endVector();
		}
		static startFeaturesVector(builder, numElems) {
			builder.startVector(8, numElems, 8);
		}
		static endSchema(builder) {
			return builder.endObject();
		}
		static createSchema(builder, endianness, fieldsOffset, customMetadataOffset, featuresOffset) {
			Schema$1.startSchema(builder);
			Schema$1.addEndianness(builder, endianness);
			Schema$1.addFields(builder, fieldsOffset);
			Schema$1.addCustomMetadata(builder, customMetadataOffset);
			Schema$1.addFeatures(builder, featuresOffset);
			return Schema$1.endSchema(builder);
		}
	};
}));
// node_modules/apache-arrow/fb/message-header.mjs
var MessageHeader;
var init_message_header = __esmMin((() => {
	(function(MessageHeader) {
		MessageHeader[MessageHeader["NONE"] = 0] = "NONE";
		MessageHeader[MessageHeader["Schema"] = 1] = "Schema";
		MessageHeader[MessageHeader["DictionaryBatch"] = 2] = "DictionaryBatch";
		MessageHeader[MessageHeader["RecordBatch"] = 3] = "RecordBatch";
		MessageHeader[MessageHeader["Tensor"] = 4] = "Tensor";
		MessageHeader[MessageHeader["SparseTensor"] = 5] = "SparseTensor";
	})(MessageHeader || (MessageHeader = {}));
}));
// node_modules/apache-arrow/enum.mjs
var Type, BufferType;
var init_enum = __esmMin((() => {
	init_metadata_version();
	init_union_mode();
	init_precision();
	init_date_unit();
	init_time_unit();
	init_interval_unit();
	init_message_header();
	(function(Type) {
		Type[Type["NONE"] = 0] = "NONE";
		Type[Type["Null"] = 1] = "Null";
		Type[Type["Int"] = 2] = "Int";
		Type[Type["Float"] = 3] = "Float";
		Type[Type["Binary"] = 4] = "Binary";
		Type[Type["Utf8"] = 5] = "Utf8";
		Type[Type["Bool"] = 6] = "Bool";
		Type[Type["Decimal"] = 7] = "Decimal";
		Type[Type["Date"] = 8] = "Date";
		Type[Type["Time"] = 9] = "Time";
		Type[Type["Timestamp"] = 10] = "Timestamp";
		Type[Type["Interval"] = 11] = "Interval";
		Type[Type["List"] = 12] = "List";
		Type[Type["Struct"] = 13] = "Struct";
		Type[Type["Union"] = 14] = "Union";
		Type[Type["FixedSizeBinary"] = 15] = "FixedSizeBinary";
		Type[Type["FixedSizeList"] = 16] = "FixedSizeList";
		Type[Type["Map"] = 17] = "Map";
		Type[Type["Duration"] = 18] = "Duration";
		Type[Type["LargeBinary"] = 19] = "LargeBinary";
		Type[Type["LargeUtf8"] = 20] = "LargeUtf8";
		Type[Type["LargeList"] = 21] = "LargeList";
		Type[Type["BinaryView"] = 23] = "BinaryView";
		Type[Type["Utf8View"] = 24] = "Utf8View";
		Type[Type["Dictionary"] = -1] = "Dictionary";
		Type[Type["Int8"] = -2] = "Int8";
		Type[Type["Int16"] = -3] = "Int16";
		Type[Type["Int32"] = -4] = "Int32";
		Type[Type["Int64"] = -5] = "Int64";
		Type[Type["Uint8"] = -6] = "Uint8";
		Type[Type["Uint16"] = -7] = "Uint16";
		Type[Type["Uint32"] = -8] = "Uint32";
		Type[Type["Uint64"] = -9] = "Uint64";
		Type[Type["Float16"] = -10] = "Float16";
		Type[Type["Float32"] = -11] = "Float32";
		Type[Type["Float64"] = -12] = "Float64";
		Type[Type["DateDay"] = -13] = "DateDay";
		Type[Type["DateMillisecond"] = -14] = "DateMillisecond";
		Type[Type["TimestampSecond"] = -15] = "TimestampSecond";
		Type[Type["TimestampMillisecond"] = -16] = "TimestampMillisecond";
		Type[Type["TimestampMicrosecond"] = -17] = "TimestampMicrosecond";
		Type[Type["TimestampNanosecond"] = -18] = "TimestampNanosecond";
		Type[Type["TimeSecond"] = -19] = "TimeSecond";
		Type[Type["TimeMillisecond"] = -20] = "TimeMillisecond";
		Type[Type["TimeMicrosecond"] = -21] = "TimeMicrosecond";
		Type[Type["TimeNanosecond"] = -22] = "TimeNanosecond";
		Type[Type["DenseUnion"] = -23] = "DenseUnion";
		Type[Type["SparseUnion"] = -24] = "SparseUnion";
		Type[Type["IntervalDayTime"] = -25] = "IntervalDayTime";
		Type[Type["IntervalYearMonth"] = -26] = "IntervalYearMonth";
		Type[Type["DurationSecond"] = -27] = "DurationSecond";
		Type[Type["DurationMillisecond"] = -28] = "DurationMillisecond";
		Type[Type["DurationMicrosecond"] = -29] = "DurationMicrosecond";
		Type[Type["DurationNanosecond"] = -30] = "DurationNanosecond";
		Type[Type["IntervalMonthDayNano"] = -31] = "IntervalMonthDayNano";
	})(Type || (Type = {}));
	(function(BufferType) {
		/**
		* used in List type, Dense Union and variable length primitive types (String, Binary)
		*/
		BufferType[BufferType["OFFSET"] = 0] = "OFFSET";
		/**
		* actual data, either fixed width primitive types in slots or variable width delimited by an OFFSET vector
		*/
		BufferType[BufferType["DATA"] = 1] = "DATA";
		/**
		* Bit vector indicating if each value is null
		*/
		BufferType[BufferType["VALIDITY"] = 2] = "VALIDITY";
		/**
		* Type vector used in Union type
		*/
		BufferType[BufferType["TYPE"] = 3] = "TYPE";
	})(BufferType || (BufferType = {}));
}));
// node_modules/apache-arrow/util/pretty.mjs
/** @ignore */
function valueToString(x) {
	if (x === null) return "null";
	if (x === undf) return "undefined";
	switch (typeof x) {
		case "number": return `${x}`;
		case "bigint": return `${x}`;
		case "string": return `"${x}"`;
	}
	if (typeof x[Symbol.toPrimitive] === "function") return x[Symbol.toPrimitive]("string");
	if (ArrayBuffer.isView(x)) {
		if (x instanceof BigInt64Array || x instanceof BigUint64Array) return `[${[...x].map((x) => valueToString(x))}]`;
		return `[${x}]`;
	}
	return ArrayBuffer.isView(x) ? `[${x}]` : JSON.stringify(x, (_, y) => typeof y === "bigint" ? `${y}` : y);
}
var undf;
var init_pretty = __esmMin((() => {
	undf = void 0;
}));
// node_modules/apache-arrow/util/bigint.mjs
/**
* Converts an integer as a number or bigint to a number, throwing an error if the input cannot safely be represented as a number.
*/
function bigIntToNumber(number) {
	if (typeof number === "bigint" && (number < Number.MIN_SAFE_INTEGER || number > Number.MAX_SAFE_INTEGER)) throw new TypeError(`${number} is not safe to convert to a number.`);
	return Number(number);
}
/**
* Duivides the bigint number by the divisor and returns the result as a number.
* Dividing bigints always results in bigints so we don't get the remainder.
* This function gives us the remainder but assumes that the result fits into a number.
*
* @param number The number to divide.
* @param divisor The divisor.
* @returns The result of the division as a number.
*/
function divideBigInts(number, divisor) {
	return bigIntToNumber(number / divisor) + bigIntToNumber(number % divisor) / bigIntToNumber(divisor);
}
__esmMin((() => {}));
// node_modules/apache-arrow/util/bn.mjs
/** @ignore */
function BigNum(x, ...xs) {
	if (xs.length === 0) return Object.setPrototypeOf(toArrayBufferView(this["TypedArray"], x), this.constructor.prototype);
	return Object.setPrototypeOf(new this["TypedArray"](x, ...xs), this.constructor.prototype);
}
/** @ignore */
function SignedBigNum(...args) {
	return BigNum.apply(this, args);
}
/** @ignore */
function UnsignedBigNum(...args) {
	return BigNum.apply(this, args);
}
/** @ignore */
function DecimalBigNum(...args) {
	return BigNum.apply(this, args);
}
/** @ignore */
function bigNumToNumber(bn, scale) {
	const { buffer, byteOffset, byteLength, "signed": signed } = bn;
	const words = new BigUint64Array(buffer, byteOffset, byteLength / 8);
	const negative = signed && words.at(-1) & BigInt(1) << BigInt(63);
	let number = BigInt(0);
	let i = 0;
	if (negative) {
		for (const word of words) number |= (word ^ TWO_TO_THE_64_MINUS_1) * (BigInt(1) << BigInt(64 * i++));
		number *= BigInt(-1);
		number -= BigInt(1);
	} else for (const word of words) number |= word * (BigInt(1) << BigInt(64 * i++));
	if (typeof scale === "number" && scale > 0) {
		const denominator = BigInt("1".padEnd(scale + 1, "0"));
		const quotient = number / denominator;
		const remainder = negative ? -(number % denominator) : number % denominator;
		const integerPart = bigIntToNumber(quotient);
		const fractionPart = `${remainder}`.padStart(scale, "0");
		return +`${negative && integerPart === 0 ? "-" : ""}${integerPart}.${fractionPart}`;
	}
	return bigIntToNumber(number);
}
/** @ignore */
function bigNumToString(a) {
	if (a.byteLength === 8) return `${new a["BigIntArray"](a.buffer, a.byteOffset, 1)[0]}`;
	if (!a["signed"]) return unsignedBigNumToString(a);
	let array = new Uint16Array(a.buffer, a.byteOffset, a.byteLength / 2);
	if (new Int16Array([array.at(-1)])[0] >= 0) return unsignedBigNumToString(a);
	array = array.slice();
	let carry = 1;
	for (let i = 0; i < array.length; i++) {
		const elem = array[i];
		const updated = ~elem + carry;
		array[i] = updated;
		carry &= elem === 0 ? 1 : 0;
	}
	return `-${unsignedBigNumToString(array)}`;
}
/** @ignore */
function bigNumToBigInt(a) {
	if (a.byteLength === 8) return new a["BigIntArray"](a.buffer, a.byteOffset, 1)[0];
	else return bigNumToString(a);
}
/** @ignore */
function unsignedBigNumToString(a) {
	let digits = "";
	const base64 = /* @__PURE__ */ new Uint32Array(2);
	let base32 = new Uint16Array(a.buffer, a.byteOffset, a.byteLength / 2);
	const checks = new Uint32Array((base32 = new Uint16Array(base32).reverse()).buffer);
	let i = -1;
	const n = base32.length - 1;
	do {
		for (base64[0] = base32[i = 0]; i < n;) {
			base32[i++] = base64[1] = base64[0] / 10;
			base64[0] = (base64[0] - base64[1] * 10 << 16) + base32[i];
		}
		base32[i] = base64[1] = base64[0] / 10;
		base64[0] = base64[0] - base64[1] * 10;
		digits = `${base64[0]}${digits}`;
	} while (checks[0] || checks[1] || checks[2] || checks[3]);
	return digits !== null && digits !== void 0 ? digits : `0`;
}
var isArrowBigNumSymbol, TWO_TO_THE_64_MINUS_1, BN;
var init_bn = __esmMin((() => {
	init_buffer$1();
	isArrowBigNumSymbol = Symbol.for("isArrowBigNum");
	BigNum.prototype[isArrowBigNumSymbol] = true;
	BigNum.prototype.toJSON = function() {
		return `"${bigNumToString(this)}"`;
	};
	BigNum.prototype.valueOf = function(scale) {
		return bigNumToNumber(this, scale);
	};
	BigNum.prototype.toString = function() {
		return bigNumToString(this);
	};
	BigNum.prototype[Symbol.toPrimitive] = function(hint = "default") {
		switch (hint) {
			case "number": return bigNumToNumber(this);
			case "string": return bigNumToString(this);
			case "default": return bigNumToBigInt(this);
		}
		return bigNumToString(this);
	};
	Object.setPrototypeOf(SignedBigNum.prototype, Object.create(Int32Array.prototype));
	Object.setPrototypeOf(UnsignedBigNum.prototype, Object.create(Uint32Array.prototype));
	Object.setPrototypeOf(DecimalBigNum.prototype, Object.create(Uint32Array.prototype));
	Object.assign(SignedBigNum.prototype, BigNum.prototype, {
		"constructor": SignedBigNum,
		"signed": true,
		"TypedArray": Int32Array,
		"BigIntArray": BigInt64Array
	});
	Object.assign(UnsignedBigNum.prototype, BigNum.prototype, {
		"constructor": UnsignedBigNum,
		"signed": false,
		"TypedArray": Uint32Array,
		"BigIntArray": BigUint64Array
	});
	Object.assign(DecimalBigNum.prototype, BigNum.prototype, {
		"constructor": DecimalBigNum,
		"signed": true,
		"TypedArray": Uint32Array,
		"BigIntArray": BigUint64Array
	});
	TWO_TO_THE_64_MINUS_1 = BigInt(4294967296) * BigInt(4294967296) - BigInt(1);
	BN = class BN {
		/** @nocollapse */
		static new(num, isSigned) {
			switch (isSigned) {
				case true: return new SignedBigNum(num);
				case false: return new UnsignedBigNum(num);
			}
			switch (num.constructor) {
				case Int8Array:
				case Int16Array:
				case Int32Array:
				case BigInt64Array: return new SignedBigNum(num);
			}
			if (num.byteLength === 16) return new DecimalBigNum(num);
			return new UnsignedBigNum(num);
		}
		/** @nocollapse */
		static signed(num) {
			return new SignedBigNum(num);
		}
		/** @nocollapse */
		static unsigned(num) {
			return new UnsignedBigNum(num);
		}
		/** @nocollapse */
		static decimal(num) {
			return new DecimalBigNum(num);
		}
		constructor(num, isSigned) {
			return BN.new(num, isSigned);
		}
	};
}));
// node_modules/apache-arrow/type.mjs
/** @ignore */
function strideForType(type) {
	const t = type;
	switch (type.typeId) {
		case Type.Decimal: return type.bitWidth / 32;
		case Type.Interval:
			if (t.unit === IntervalUnit.MONTH_DAY_NANO) return 4;
			return 1 + t.unit;
		case Type.BinaryView:
		case Type.Utf8View: return 16;
		case Type.FixedSizeList: return t.listSize;
		case Type.FixedSizeBinary: return t.byteWidth;
		default: return 1;
	}
}
var _a$3, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, kDataTypeSymbol, DataType, Null, Int_, Int8, Int16, Int32, Int64$1, Uint8, Uint16, Uint32, Uint64$1, Float, Float16, Float32, Float64, Binary, BinaryView, LargeBinary, Utf8, Utf8View, LargeUtf8, Bool, Decimal, Date_, Time_, Timestamp_, Interval_, Duration, List, LargeList, Struct, Union_, FixedSizeBinary, FixedSizeList, Map_, getId, Dictionary;
var init_type = __esmMin((() => {
	init_enum();
	kDataTypeSymbol = Symbol.for("apache-arrow/DataType");
	DataType = class DataType {
		/**
		* Check if an object is an instance of DataType.
		* This works across different instances of the Arrow library.
		*
		* Note: We intentionally do NOT implement Symbol.hasInstance here because
		* it would break instanceof checks for subclasses like Struct, Dictionary, etc.
		* Use DataType.isDataType() for cross-library type checking instead.
		* @nocollapse
		*/
		static isDataType(x) {
			return (x === null || x === void 0 ? void 0 : x[kDataTypeSymbol]) === true;
		}
		/** @nocollapse */ static isNull(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Null;
		}
		/** @nocollapse */ static isInt(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Int;
		}
		/** @nocollapse */ static isFloat(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Float;
		}
		/** @nocollapse */ static isBinary(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Binary;
		}
		/** @nocollapse */ static isBinaryView(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.BinaryView;
		}
		/** @nocollapse */ static isLargeBinary(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.LargeBinary;
		}
		/** @nocollapse */ static isUtf8(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Utf8;
		}
		/** @nocollapse */ static isUtf8View(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Utf8View;
		}
		/** @nocollapse */ static isLargeUtf8(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.LargeUtf8;
		}
		/** @nocollapse */ static isBool(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Bool;
		}
		/** @nocollapse */ static isDecimal(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Decimal;
		}
		/** @nocollapse */ static isDate(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Date;
		}
		/** @nocollapse */ static isTime(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Time;
		}
		/** @nocollapse */ static isTimestamp(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Timestamp;
		}
		/** @nocollapse */ static isInterval(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Interval;
		}
		/** @nocollapse */ static isDuration(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Duration;
		}
		/** @nocollapse */ static isList(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.List;
		}
		/** @nocollapse */ static isLargeList(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.LargeList;
		}
		/** @nocollapse */ static isStruct(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Struct;
		}
		/** @nocollapse */ static isUnion(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Union;
		}
		/** @nocollapse */ static isFixedSizeBinary(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.FixedSizeBinary;
		}
		/** @nocollapse */ static isFixedSizeList(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.FixedSizeList;
		}
		/** @nocollapse */ static isMap(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Map;
		}
		/** @nocollapse */ static isDictionary(x) {
			return (x === null || x === void 0 ? void 0 : x.typeId) === Type.Dictionary;
		}
		/** @nocollapse */ static isDenseUnion(x) {
			return DataType.isUnion(x) && x.mode === UnionMode.Dense;
		}
		/** @nocollapse */ static isSparseUnion(x) {
			return DataType.isUnion(x) && x.mode === UnionMode.Sparse;
		}
		constructor(typeId) {
			this.typeId = typeId;
		}
	};
	_a$3 = Symbol.toStringTag;
	DataType[_a$3] = ((proto) => {
		proto.children = null;
		proto.ArrayType = Array;
		proto.OffsetArrayType = Int32Array;
		proto[kDataTypeSymbol] = true;
		return proto[Symbol.toStringTag] = "DataType";
	})(DataType.prototype);
	Null = class extends DataType {
		constructor() {
			super(Type.Null);
		}
		toString() {
			return `Null`;
		}
	};
	_b = Symbol.toStringTag;
	Null[_b] = ((proto) => proto[Symbol.toStringTag] = "Null")(Null.prototype);
	Int_ = class extends DataType {
		constructor(isSigned, bitWidth) {
			super(Type.Int);
			this.isSigned = isSigned;
			this.bitWidth = bitWidth;
		}
		get ArrayType() {
			switch (this.bitWidth) {
				case 8: return this.isSigned ? Int8Array : Uint8Array;
				case 16: return this.isSigned ? Int16Array : Uint16Array;
				case 32: return this.isSigned ? Int32Array : Uint32Array;
				case 64: return this.isSigned ? BigInt64Array : BigUint64Array;
			}
			throw new Error(`Unrecognized ${this[Symbol.toStringTag]} type`);
		}
		toString() {
			return `${this.isSigned ? `I` : `Ui`}nt${this.bitWidth}`;
		}
	};
	_c = Symbol.toStringTag;
	Int_[_c] = ((proto) => {
		proto.isSigned = null;
		proto.bitWidth = null;
		return proto[Symbol.toStringTag] = "Int";
	})(Int_.prototype);
	Int8 = class extends Int_ {
		constructor() {
			super(true, 8);
		}
		get ArrayType() {
			return Int8Array;
		}
	};
	Int16 = class extends Int_ {
		constructor() {
			super(true, 16);
		}
		get ArrayType() {
			return Int16Array;
		}
	};
	Int32 = class extends Int_ {
		constructor() {
			super(true, 32);
		}
		get ArrayType() {
			return Int32Array;
		}
	};
	Int64$1 = class extends Int_ {
		constructor() {
			super(true, 64);
		}
		get ArrayType() {
			return BigInt64Array;
		}
	};
	Uint8 = class extends Int_ {
		constructor() {
			super(false, 8);
		}
		get ArrayType() {
			return Uint8Array;
		}
	};
	Uint16 = class extends Int_ {
		constructor() {
			super(false, 16);
		}
		get ArrayType() {
			return Uint16Array;
		}
	};
	Uint32 = class extends Int_ {
		constructor() {
			super(false, 32);
		}
		get ArrayType() {
			return Uint32Array;
		}
	};
	Uint64$1 = class extends Int_ {
		constructor() {
			super(false, 64);
		}
		get ArrayType() {
			return BigUint64Array;
		}
	};
	Object.defineProperty(Int8.prototype, "ArrayType", { value: Int8Array });
	Object.defineProperty(Int16.prototype, "ArrayType", { value: Int16Array });
	Object.defineProperty(Int32.prototype, "ArrayType", { value: Int32Array });
	Object.defineProperty(Int64$1.prototype, "ArrayType", { value: BigInt64Array });
	Object.defineProperty(Uint8.prototype, "ArrayType", { value: Uint8Array });
	Object.defineProperty(Uint16.prototype, "ArrayType", { value: Uint16Array });
	Object.defineProperty(Uint32.prototype, "ArrayType", { value: Uint32Array });
	Object.defineProperty(Uint64$1.prototype, "ArrayType", { value: BigUint64Array });
	Float = class extends DataType {
		constructor(precision) {
			super(Type.Float);
			this.precision = precision;
		}
		get ArrayType() {
			switch (this.precision) {
				case Precision.HALF: return Uint16Array;
				case Precision.SINGLE: return Float32Array;
				case Precision.DOUBLE: return Float64Array;
			}
			throw new Error(`Unrecognized ${this[Symbol.toStringTag]} type`);
		}
		toString() {
			return `Float${this.precision << 5 || 16}`;
		}
	};
	_d = Symbol.toStringTag;
	Float[_d] = ((proto) => {
		proto.precision = null;
		return proto[Symbol.toStringTag] = "Float";
	})(Float.prototype);
	Float16 = class extends Float {
		constructor() {
			super(Precision.HALF);
		}
	};
	Float32 = class extends Float {
		constructor() {
			super(Precision.SINGLE);
		}
	};
	Float64 = class extends Float {
		constructor() {
			super(Precision.DOUBLE);
		}
	};
	Object.defineProperty(Float16.prototype, "ArrayType", { value: Uint16Array });
	Object.defineProperty(Float32.prototype, "ArrayType", { value: Float32Array });
	Object.defineProperty(Float64.prototype, "ArrayType", { value: Float64Array });
	Binary = class extends DataType {
		constructor() {
			super(Type.Binary);
		}
		toString() {
			return `Binary`;
		}
	};
	_e = Symbol.toStringTag;
	Binary[_e] = ((proto) => {
		proto.ArrayType = Uint8Array;
		return proto[Symbol.toStringTag] = "Binary";
	})(Binary.prototype);
	BinaryView = class extends DataType {
		constructor() {
			super(Type.BinaryView);
		}
		toString() {
			return `BinaryView`;
		}
	};
	_f = Symbol.toStringTag;
	BinaryView.ELEMENT_WIDTH = 16;
	BinaryView.INLINE_CAPACITY = 12;
	BinaryView.LENGTH_OFFSET = 0;
	BinaryView.INLINE_OFFSET = 4;
	BinaryView.BUFFER_INDEX_OFFSET = 8;
	BinaryView.BUFFER_OFFSET_OFFSET = 12;
	BinaryView[_f] = ((proto) => {
		proto.ArrayType = Uint8Array;
		return proto[Symbol.toStringTag] = "BinaryView";
	})(BinaryView.prototype);
	LargeBinary = class extends DataType {
		constructor() {
			super(Type.LargeBinary);
		}
		toString() {
			return `LargeBinary`;
		}
	};
	_g = Symbol.toStringTag;
	LargeBinary[_g] = ((proto) => {
		proto.ArrayType = Uint8Array;
		proto.OffsetArrayType = BigInt64Array;
		return proto[Symbol.toStringTag] = "LargeBinary";
	})(LargeBinary.prototype);
	Utf8 = class extends DataType {
		constructor() {
			super(Type.Utf8);
		}
		toString() {
			return `Utf8`;
		}
	};
	_h = Symbol.toStringTag;
	Utf8[_h] = ((proto) => {
		proto.ArrayType = Uint8Array;
		return proto[Symbol.toStringTag] = "Utf8";
	})(Utf8.prototype);
	Utf8View = class extends DataType {
		constructor() {
			super(Type.Utf8View);
		}
		toString() {
			return `Utf8View`;
		}
	};
	_j = Symbol.toStringTag;
	Utf8View.ELEMENT_WIDTH = BinaryView.ELEMENT_WIDTH;
	Utf8View.INLINE_CAPACITY = BinaryView.INLINE_CAPACITY;
	Utf8View[_j] = ((proto) => {
		proto.ArrayType = Uint8Array;
		return proto[Symbol.toStringTag] = "Utf8View";
	})(Utf8View.prototype);
	LargeUtf8 = class extends DataType {
		constructor() {
			super(Type.LargeUtf8);
		}
		toString() {
			return `LargeUtf8`;
		}
	};
	_k = Symbol.toStringTag;
	LargeUtf8[_k] = ((proto) => {
		proto.ArrayType = Uint8Array;
		proto.OffsetArrayType = BigInt64Array;
		return proto[Symbol.toStringTag] = "LargeUtf8";
	})(LargeUtf8.prototype);
	Bool = class extends DataType {
		constructor() {
			super(Type.Bool);
		}
		toString() {
			return `Bool`;
		}
	};
	_l = Symbol.toStringTag;
	Bool[_l] = ((proto) => {
		proto.ArrayType = Uint8Array;
		return proto[Symbol.toStringTag] = "Bool";
	})(Bool.prototype);
	Decimal = class extends DataType {
		constructor(scale, precision, bitWidth = 128) {
			super(Type.Decimal);
			this.scale = scale;
			this.precision = precision;
			this.bitWidth = bitWidth;
		}
		toString() {
			return `Decimal[${this.precision}e${this.scale > 0 ? `+` : ``}${this.scale}]`;
		}
	};
	_m = Symbol.toStringTag;
	Decimal[_m] = ((proto) => {
		proto.scale = null;
		proto.precision = null;
		proto.ArrayType = Uint32Array;
		return proto[Symbol.toStringTag] = "Decimal";
	})(Decimal.prototype);
	Date_ = class extends DataType {
		constructor(unit) {
			super(Type.Date);
			this.unit = unit;
		}
		toString() {
			return `Date${(this.unit + 1) * 32}<${DateUnit[this.unit]}>`;
		}
		get ArrayType() {
			return this.unit === DateUnit.DAY ? Int32Array : BigInt64Array;
		}
	};
	_o = Symbol.toStringTag;
	Date_[_o] = ((proto) => {
		proto.unit = null;
		return proto[Symbol.toStringTag] = "Date";
	})(Date_.prototype);
	Time_ = class extends DataType {
		constructor(unit, bitWidth) {
			super(Type.Time);
			this.unit = unit;
			this.bitWidth = bitWidth;
		}
		toString() {
			return `Time${this.bitWidth}<${TimeUnit[this.unit]}>`;
		}
		get ArrayType() {
			switch (this.bitWidth) {
				case 32: return Int32Array;
				case 64: return BigInt64Array;
			}
			throw new Error(`Unrecognized ${this[Symbol.toStringTag]} type`);
		}
	};
	_p = Symbol.toStringTag;
	Time_[_p] = ((proto) => {
		proto.unit = null;
		proto.bitWidth = null;
		return proto[Symbol.toStringTag] = "Time";
	})(Time_.prototype);
	Timestamp_ = class extends DataType {
		constructor(unit, timezone) {
			super(Type.Timestamp);
			this.unit = unit;
			this.timezone = timezone;
		}
		toString() {
			return `Timestamp<${TimeUnit[this.unit]}${this.timezone ? `, ${this.timezone}` : ``}>`;
		}
	};
	_q = Symbol.toStringTag;
	Timestamp_[_q] = ((proto) => {
		proto.unit = null;
		proto.timezone = null;
		proto.ArrayType = BigInt64Array;
		return proto[Symbol.toStringTag] = "Timestamp";
	})(Timestamp_.prototype);
	Interval_ = class extends DataType {
		constructor(unit) {
			super(Type.Interval);
			this.unit = unit;
		}
		toString() {
			return `Interval<${IntervalUnit[this.unit]}>`;
		}
	};
	_r = Symbol.toStringTag;
	Interval_[_r] = ((proto) => {
		proto.unit = null;
		proto.ArrayType = Int32Array;
		return proto[Symbol.toStringTag] = "Interval";
	})(Interval_.prototype);
	Duration = class extends DataType {
		constructor(unit) {
			super(Type.Duration);
			this.unit = unit;
		}
		toString() {
			return `Duration<${TimeUnit[this.unit]}>`;
		}
	};
	_s = Symbol.toStringTag;
	Duration[_s] = ((proto) => {
		proto.unit = null;
		proto.ArrayType = BigInt64Array;
		return proto[Symbol.toStringTag] = "Duration";
	})(Duration.prototype);
	List = class extends DataType {
		constructor(child) {
			super(Type.List);
			this.children = [child];
		}
		toString() {
			return `List<${this.valueType}>`;
		}
		get valueType() {
			return this.children[0].type;
		}
		get valueField() {
			return this.children[0];
		}
		get ArrayType() {
			return this.valueType.ArrayType;
		}
	};
	_t = Symbol.toStringTag;
	List[_t] = ((proto) => {
		proto.children = null;
		return proto[Symbol.toStringTag] = "List";
	})(List.prototype);
	LargeList = class extends DataType {
		constructor(child) {
			super(Type.LargeList);
			this.children = [child];
		}
		toString() {
			return `LargeList<${this.valueType}>`;
		}
		get valueType() {
			return this.children[0].type;
		}
		get valueField() {
			return this.children[0];
		}
		get ArrayType() {
			return this.valueType.ArrayType;
		}
	};
	_u = Symbol.toStringTag;
	LargeList[_u] = ((proto) => {
		proto.children = null;
		proto.OffsetArrayType = BigInt64Array;
		return proto[Symbol.toStringTag] = "LargeList";
	})(LargeList.prototype);
	Struct = class extends DataType {
		constructor(children) {
			super(Type.Struct);
			this.children = children;
		}
		toString() {
			return `Struct<{${this.children.map((f) => `${f.name}:${f.type}`).join(`, `)}}>`;
		}
	};
	_v = Symbol.toStringTag;
	Struct[_v] = ((proto) => {
		proto.children = null;
		return proto[Symbol.toStringTag] = "Struct";
	})(Struct.prototype);
	Union_ = class extends DataType {
		constructor(mode, typeIds, children) {
			super(Type.Union);
			this.mode = mode;
			this.children = children;
			this.typeIds = typeIds = Int32Array.from(typeIds);
			this.typeIdToChildIndex = typeIds.reduce((typeIdToChildIndex, typeId, idx) => (typeIdToChildIndex[typeId] = idx) && typeIdToChildIndex || typeIdToChildIndex, Object.create(null));
		}
		toString() {
			return `${this[Symbol.toStringTag]}<${this.children.map((x) => `${x.type}`).join(` | `)}>`;
		}
	};
	_w = Symbol.toStringTag;
	Union_[_w] = ((proto) => {
		proto.mode = null;
		proto.typeIds = null;
		proto.children = null;
		proto.typeIdToChildIndex = null;
		proto.ArrayType = Int8Array;
		return proto[Symbol.toStringTag] = "Union";
	})(Union_.prototype);
	FixedSizeBinary = class extends DataType {
		constructor(byteWidth) {
			super(Type.FixedSizeBinary);
			this.byteWidth = byteWidth;
		}
		toString() {
			return `FixedSizeBinary[${this.byteWidth}]`;
		}
	};
	_x = Symbol.toStringTag;
	FixedSizeBinary[_x] = ((proto) => {
		proto.byteWidth = null;
		proto.ArrayType = Uint8Array;
		return proto[Symbol.toStringTag] = "FixedSizeBinary";
	})(FixedSizeBinary.prototype);
	FixedSizeList = class extends DataType {
		constructor(listSize, child) {
			super(Type.FixedSizeList);
			this.listSize = listSize;
			this.children = [child];
		}
		get valueType() {
			return this.children[0].type;
		}
		get valueField() {
			return this.children[0];
		}
		get ArrayType() {
			return this.valueType.ArrayType;
		}
		toString() {
			return `FixedSizeList[${this.listSize}]<${this.valueType}>`;
		}
	};
	_y = Symbol.toStringTag;
	FixedSizeList[_y] = ((proto) => {
		proto.children = null;
		proto.listSize = null;
		return proto[Symbol.toStringTag] = "FixedSizeList";
	})(FixedSizeList.prototype);
	Map_ = class extends DataType {
		constructor(entries, keysSorted = false) {
			var _1, _2, _3;
			super(Type.Map);
			this.children = [entries];
			this.keysSorted = keysSorted;
			if (entries) {
				entries["name"] = "entries";
				if ((_1 = entries === null || entries === void 0 ? void 0 : entries.type) === null || _1 === void 0 ? void 0 : _1.children) {
					const key = (_2 = entries === null || entries === void 0 ? void 0 : entries.type) === null || _2 === void 0 ? void 0 : _2.children[0];
					if (key) key["name"] = "key";
					const val = (_3 = entries === null || entries === void 0 ? void 0 : entries.type) === null || _3 === void 0 ? void 0 : _3.children[1];
					if (val) val["name"] = "value";
				}
			}
		}
		get keyType() {
			return this.children[0].type.children[0].type;
		}
		get valueType() {
			return this.children[0].type.children[1].type;
		}
		get childType() {
			return this.children[0].type;
		}
		toString() {
			return `Map<{${this.children[0].type.children.map((f) => `${f.name}:${f.type}`).join(`, `)}}>`;
		}
	};
	_z = Symbol.toStringTag;
	Map_[_z] = ((proto) => {
		proto.children = null;
		proto.keysSorted = null;
		return proto[Symbol.toStringTag] = "Map_";
	})(Map_.prototype);
	getId = ((atomicDictionaryId) => () => ++atomicDictionaryId)(-1);
	Dictionary = class extends DataType {
		constructor(dictionary, indices, id, isOrdered) {
			super(Type.Dictionary);
			this.indices = indices;
			this.dictionary = dictionary;
			this.isOrdered = isOrdered || false;
			this.id = id == null ? getId() : bigIntToNumber(id);
		}
		get children() {
			return this.dictionary.children;
		}
		get valueType() {
			return this.dictionary;
		}
		get ArrayType() {
			return this.dictionary.ArrayType;
		}
		toString() {
			return `Dictionary<${this.indices}, ${this.dictionary}>`;
		}
	};
	_0 = Symbol.toStringTag;
	Dictionary[_0] = ((proto) => {
		proto.id = null;
		proto.indices = null;
		proto.isOrdered = null;
		proto.dictionary = null;
		return proto[Symbol.toStringTag] = "Dictionary";
	})(Dictionary.prototype);
}));
// node_modules/apache-arrow/visitor.mjs
/** @ignore */
function getVisitFn(visitor, node, throwIfNotFound = true) {
	if (typeof node === "number") return getVisitFnByTypeId(visitor, node, throwIfNotFound);
	if (typeof node === "string" && node in Type) return getVisitFnByTypeId(visitor, Type[node], throwIfNotFound);
	if (node && node instanceof DataType) return getVisitFnByTypeId(visitor, inferDType(node), throwIfNotFound);
	if ((node === null || node === void 0 ? void 0 : node.type) && node.type instanceof DataType) return getVisitFnByTypeId(visitor, inferDType(node.type), throwIfNotFound);
	return getVisitFnByTypeId(visitor, Type.NONE, throwIfNotFound);
}
/** @ignore */
function getVisitFnByTypeId(visitor, dtype, throwIfNotFound = true) {
	let fn = null;
	switch (dtype) {
		case Type.Null:
			fn = visitor.visitNull;
			break;
		case Type.Bool:
			fn = visitor.visitBool;
			break;
		case Type.Int:
			fn = visitor.visitInt;
			break;
		case Type.Int8:
			fn = visitor.visitInt8 || visitor.visitInt;
			break;
		case Type.Int16:
			fn = visitor.visitInt16 || visitor.visitInt;
			break;
		case Type.Int32:
			fn = visitor.visitInt32 || visitor.visitInt;
			break;
		case Type.Int64:
			fn = visitor.visitInt64 || visitor.visitInt;
			break;
		case Type.Uint8:
			fn = visitor.visitUint8 || visitor.visitInt;
			break;
		case Type.Uint16:
			fn = visitor.visitUint16 || visitor.visitInt;
			break;
		case Type.Uint32:
			fn = visitor.visitUint32 || visitor.visitInt;
			break;
		case Type.Uint64:
			fn = visitor.visitUint64 || visitor.visitInt;
			break;
		case Type.Float:
			fn = visitor.visitFloat;
			break;
		case Type.Float16:
			fn = visitor.visitFloat16 || visitor.visitFloat;
			break;
		case Type.Float32:
			fn = visitor.visitFloat32 || visitor.visitFloat;
			break;
		case Type.Float64:
			fn = visitor.visitFloat64 || visitor.visitFloat;
			break;
		case Type.Utf8:
			fn = visitor.visitUtf8;
			break;
		case Type.LargeUtf8:
			fn = visitor.visitLargeUtf8;
			break;
		case Type.Utf8View:
			fn = visitor.visitUtf8View || visitor.visitUtf8;
			break;
		case Type.Binary:
			fn = visitor.visitBinary;
			break;
		case Type.LargeBinary:
			fn = visitor.visitLargeBinary;
			break;
		case Type.BinaryView:
			fn = visitor.visitBinaryView || visitor.visitBinary;
			break;
		case Type.FixedSizeBinary:
			fn = visitor.visitFixedSizeBinary;
			break;
		case Type.Date:
			fn = visitor.visitDate;
			break;
		case Type.DateDay:
			fn = visitor.visitDateDay || visitor.visitDate;
			break;
		case Type.DateMillisecond:
			fn = visitor.visitDateMillisecond || visitor.visitDate;
			break;
		case Type.Timestamp:
			fn = visitor.visitTimestamp;
			break;
		case Type.TimestampSecond:
			fn = visitor.visitTimestampSecond || visitor.visitTimestamp;
			break;
		case Type.TimestampMillisecond:
			fn = visitor.visitTimestampMillisecond || visitor.visitTimestamp;
			break;
		case Type.TimestampMicrosecond:
			fn = visitor.visitTimestampMicrosecond || visitor.visitTimestamp;
			break;
		case Type.TimestampNanosecond:
			fn = visitor.visitTimestampNanosecond || visitor.visitTimestamp;
			break;
		case Type.Time:
			fn = visitor.visitTime;
			break;
		case Type.TimeSecond:
			fn = visitor.visitTimeSecond || visitor.visitTime;
			break;
		case Type.TimeMillisecond:
			fn = visitor.visitTimeMillisecond || visitor.visitTime;
			break;
		case Type.TimeMicrosecond:
			fn = visitor.visitTimeMicrosecond || visitor.visitTime;
			break;
		case Type.TimeNanosecond:
			fn = visitor.visitTimeNanosecond || visitor.visitTime;
			break;
		case Type.Decimal:
			fn = visitor.visitDecimal;
			break;
		case Type.List:
			fn = visitor.visitList;
			break;
		case Type.LargeList:
			fn = visitor.visitLargeList;
			break;
		case Type.Struct:
			fn = visitor.visitStruct;
			break;
		case Type.Union:
			fn = visitor.visitUnion;
			break;
		case Type.DenseUnion:
			fn = visitor.visitDenseUnion || visitor.visitUnion;
			break;
		case Type.SparseUnion:
			fn = visitor.visitSparseUnion || visitor.visitUnion;
			break;
		case Type.Dictionary:
			fn = visitor.visitDictionary;
			break;
		case Type.Interval:
			fn = visitor.visitInterval;
			break;
		case Type.IntervalDayTime:
			fn = visitor.visitIntervalDayTime || visitor.visitInterval;
			break;
		case Type.IntervalYearMonth:
			fn = visitor.visitIntervalYearMonth || visitor.visitInterval;
			break;
		case Type.IntervalMonthDayNano:
			fn = visitor.visitIntervalMonthDayNano || visitor.visitInterval;
			break;
		case Type.Duration:
			fn = visitor.visitDuration;
			break;
		case Type.DurationSecond:
			fn = visitor.visitDurationSecond || visitor.visitDuration;
			break;
		case Type.DurationMillisecond:
			fn = visitor.visitDurationMillisecond || visitor.visitDuration;
			break;
		case Type.DurationMicrosecond:
			fn = visitor.visitDurationMicrosecond || visitor.visitDuration;
			break;
		case Type.DurationNanosecond:
			fn = visitor.visitDurationNanosecond || visitor.visitDuration;
			break;
		case Type.FixedSizeList:
			fn = visitor.visitFixedSizeList;
			break;
		case Type.Map: fn = visitor.visitMap;
	}
	if (typeof fn === "function") return fn;
	if (!throwIfNotFound) return () => null;
	throw new Error(`Unrecognized type '${Type[dtype]}'`);
}
/** @ignore */
function inferDType(type) {
	switch (type.typeId) {
		case Type.Null: return Type.Null;
		case Type.Int: {
			const { bitWidth, isSigned } = type;
			switch (bitWidth) {
				case 8: return isSigned ? Type.Int8 : Type.Uint8;
				case 16: return isSigned ? Type.Int16 : Type.Uint16;
				case 32: return isSigned ? Type.Int32 : Type.Uint32;
				case 64: return isSigned ? Type.Int64 : Type.Uint64;
			}
			return Type.Int;
		}
		case Type.Float:
			switch (type.precision) {
				case Precision.HALF: return Type.Float16;
				case Precision.SINGLE: return Type.Float32;
				case Precision.DOUBLE: return Type.Float64;
			}
			return Type.Float;
		case Type.Binary: return Type.Binary;
		case Type.LargeBinary: return Type.LargeBinary;
		case Type.BinaryView: return Type.BinaryView;
		case Type.Utf8: return Type.Utf8;
		case Type.LargeUtf8: return Type.LargeUtf8;
		case Type.Utf8View: return Type.Utf8View;
		case Type.Bool: return Type.Bool;
		case Type.Decimal: return Type.Decimal;
		case Type.Time:
			switch (type.unit) {
				case TimeUnit.SECOND: return Type.TimeSecond;
				case TimeUnit.MILLISECOND: return Type.TimeMillisecond;
				case TimeUnit.MICROSECOND: return Type.TimeMicrosecond;
				case TimeUnit.NANOSECOND: return Type.TimeNanosecond;
			}
			return Type.Time;
		case Type.Timestamp:
			switch (type.unit) {
				case TimeUnit.SECOND: return Type.TimestampSecond;
				case TimeUnit.MILLISECOND: return Type.TimestampMillisecond;
				case TimeUnit.MICROSECOND: return Type.TimestampMicrosecond;
				case TimeUnit.NANOSECOND: return Type.TimestampNanosecond;
			}
			return Type.Timestamp;
		case Type.Date:
			switch (type.unit) {
				case DateUnit.DAY: return Type.DateDay;
				case DateUnit.MILLISECOND: return Type.DateMillisecond;
			}
			return Type.Date;
		case Type.Interval:
			switch (type.unit) {
				case IntervalUnit.DAY_TIME: return Type.IntervalDayTime;
				case IntervalUnit.YEAR_MONTH: return Type.IntervalYearMonth;
				case IntervalUnit.MONTH_DAY_NANO: return Type.IntervalMonthDayNano;
			}
			return Type.Interval;
		case Type.Duration:
			switch (type.unit) {
				case TimeUnit.SECOND: return Type.DurationSecond;
				case TimeUnit.MILLISECOND: return Type.DurationMillisecond;
				case TimeUnit.MICROSECOND: return Type.DurationMicrosecond;
				case TimeUnit.NANOSECOND: return Type.DurationNanosecond;
			}
			return Type.Duration;
		case Type.Map: return Type.Map;
		case Type.List: return Type.List;
		case Type.LargeList: return Type.LargeList;
		case Type.Struct: return Type.Struct;
		case Type.Union:
			switch (type.mode) {
				case UnionMode.Dense: return Type.DenseUnion;
				case UnionMode.Sparse: return Type.SparseUnion;
			}
			return Type.Union;
		case Type.FixedSizeBinary: return Type.FixedSizeBinary;
		case Type.FixedSizeList: return Type.FixedSizeList;
		case Type.Dictionary: return Type.Dictionary;
	}
	throw new Error(`Unrecognized type '${Type[type.typeId]}'`);
}
var Visitor;
var init_visitor = __esmMin((() => {
	init_enum();
	init_type();
	Visitor = class {
		visitMany(nodes, ...args) {
			return nodes.map((node, i) => this.visit(node, ...args.map((x) => x[i])));
		}
		visit(...args) {
			return this.getVisitFn(args[0], false).apply(this, args);
		}
		getVisitFn(node, throwIfNotFound = true) {
			return getVisitFn(this, node, throwIfNotFound);
		}
		getVisitFnByTypeId(typeId, throwIfNotFound = true) {
			return getVisitFnByTypeId(this, typeId, throwIfNotFound);
		}
		visitNull(_node, ..._args) {
			return null;
		}
		visitBool(_node, ..._args) {
			return null;
		}
		visitInt(_node, ..._args) {
			return null;
		}
		visitFloat(_node, ..._args) {
			return null;
		}
		visitUtf8(_node, ..._args) {
			return null;
		}
		visitLargeUtf8(_node, ..._args) {
			return null;
		}
		visitUtf8View(_node, ..._args) {
			return null;
		}
		visitBinary(_node, ..._args) {
			return null;
		}
		visitLargeBinary(_node, ..._args) {
			return null;
		}
		visitBinaryView(_node, ..._args) {
			return null;
		}
		visitFixedSizeBinary(_node, ..._args) {
			return null;
		}
		visitDate(_node, ..._args) {
			return null;
		}
		visitTimestamp(_node, ..._args) {
			return null;
		}
		visitTime(_node, ..._args) {
			return null;
		}
		visitDecimal(_node, ..._args) {
			return null;
		}
		visitList(_node, ..._args) {
			return null;
		}
		visitLargeList(_node, ..._args) {
			return null;
		}
		visitStruct(_node, ..._args) {
			return null;
		}
		visitUnion(_node, ..._args) {
			return null;
		}
		visitDictionary(_node, ..._args) {
			return null;
		}
		visitInterval(_node, ..._args) {
			return null;
		}
		visitDuration(_node, ..._args) {
			return null;
		}
		visitFixedSizeList(_node, ..._args) {
			return null;
		}
		visitMap(_node, ..._args) {
			return null;
		}
	};
	Visitor.prototype.visitInt8 = null;
	Visitor.prototype.visitInt16 = null;
	Visitor.prototype.visitInt32 = null;
	Visitor.prototype.visitInt64 = null;
	Visitor.prototype.visitUint8 = null;
	Visitor.prototype.visitUint16 = null;
	Visitor.prototype.visitUint32 = null;
	Visitor.prototype.visitUint64 = null;
	Visitor.prototype.visitFloat16 = null;
	Visitor.prototype.visitFloat32 = null;
	Visitor.prototype.visitFloat64 = null;
	Visitor.prototype.visitDateDay = null;
	Visitor.prototype.visitDateMillisecond = null;
	Visitor.prototype.visitTimestampSecond = null;
	Visitor.prototype.visitTimestampMillisecond = null;
	Visitor.prototype.visitTimestampMicrosecond = null;
	Visitor.prototype.visitTimestampNanosecond = null;
	Visitor.prototype.visitTimeSecond = null;
	Visitor.prototype.visitTimeMillisecond = null;
	Visitor.prototype.visitTimeMicrosecond = null;
	Visitor.prototype.visitTimeNanosecond = null;
	Visitor.prototype.visitDenseUnion = null;
	Visitor.prototype.visitSparseUnion = null;
	Visitor.prototype.visitIntervalDayTime = null;
	Visitor.prototype.visitIntervalYearMonth = null;
	Visitor.prototype.visitIntervalMonthDayNano = null;
	Visitor.prototype.visitDuration = null;
	Visitor.prototype.visitDurationSecond = null;
	Visitor.prototype.visitDurationMillisecond = null;
	Visitor.prototype.visitDurationMicrosecond = null;
	Visitor.prototype.visitDurationNanosecond = null;
}));
// node_modules/apache-arrow/util/math.mjs
/**
* Convert uint16 (logically a float16) to a JS float64. Inspired by numpy's `npy_half_to_double`:
* https://github.com/numpy/numpy/blob/5a5987291dc95376bb098be8d8e5391e89e77a2c/numpy/core/src/npymath/halffloat.c#L29
* @param h {number} the uint16 to convert
* @private
* @ignore
*/
function uint16ToFloat64(h) {
	const expo = (h & 31744) >> 10;
	const sigf = (h & 1023) / 1024;
	const sign = Math.pow(-1, (h & 32768) >> 15);
	switch (expo) {
		case 31: return sign * (sigf ? NaN : 1 / 0);
		case 0: return sign * (sigf ? 6103515625e-14 * sigf : 0);
	}
	return sign * Math.pow(2, expo - 15) * (1 + sigf);
}
/**
* Convert a float64 to uint16 (assuming the float64 is logically a float16). Inspired by numpy's `npy_double_to_half`:
* https://github.com/numpy/numpy/blob/5a5987291dc95376bb098be8d8e5391e89e77a2c/numpy/core/src/npymath/halffloat.c#L43
* @param d {number} The float64 to convert
* @private
* @ignore
*/
function float64ToUint16(d) {
	if (d !== d) return 32256;
	f64[0] = d;
	const sign = (u32[1] & 0x80000000) >> 16 & 65535;
	let expo = u32[1] & 0x7ff00000, sigf = 0;
	if (expo >= 0x40f00000) {
		if (u32[0] > 0) expo = 31744;
		else {
			expo = (expo & 0x7c000000) >> 16;
			sigf = (u32[1] & 0xfffff) >> 10;
		}
	} else if (expo <= 0x3f000000) {
		sigf = 1048576 + (u32[1] & 0xfffff);
		sigf = 1048576 + (sigf << (expo >> 20) - 998) >> 21;
		expo = 0;
	} else {
		expo = expo - 0x3f000000 >> 10;
		sigf = (u32[1] & 0xfffff) + 512 >> 10;
	}
	return sign | expo | sigf & 65535;
}
var f64, u32;
var init_math = __esmMin((() => {
	f64 = /* @__PURE__ */ new Float64Array(1);
	u32 = new Uint32Array(f64.buffer);
}));
// node_modules/apache-arrow/visitor/set.mjs
/** @ignore */
function wrapSet(fn) {
	return (data, _1, _2) => {
		if (data.setValid(_1, _2 != null)) return fn(data, _1, _2);
	};
}
var SetVisitor, setEpochMsToDays, setVariableWidthBytes, setBool, setInt, setFloat, setFloat16, setAnyFloat, setDateDay, setDateMillisecond, setFixedSizeBinary, setBinary, ensureWritableVariadicBuffers, setBinaryViewBytes, setBinaryView, setUtf8, setUtf8View, setDate, setTimestampSecond, setTimestampMillisecond, setTimestampMicrosecond, setTimestampNanosecond, setTimestamp, setTimeSecond, setTimeMillisecond, setTimeMicrosecond, setTimeNanosecond, setTime, setDecimal, setList, setMap, _setStructArrayValue, _setStructVectorValue, _setStructMapValue, _setStructObjectValue, setStruct, setUnion, setDenseUnion, setSparseUnion, setDictionary, setIntervalValue, setIntervalDayTime, setIntervalYearMonth, setIntervalMonthDayNano, setDurationSecond, setDurationMillisecond, setDurationMicrosecond, setDurationNanosecond, setDuration, setFixedSizeList, instance$5;
var init_set = __esmMin((() => {
	init_vector();
	init_visitor();
	init_utf8$1();
	init_math();
	init_enum();
	init_type();
	SetVisitor = class extends Visitor {};
	setEpochMsToDays = (data, index, epochMs) => {
		data[index] = Math.floor(epochMs / 864e5);
	};
	setVariableWidthBytes = (values, valueOffsets, index, value) => {
		if (index + 1 < valueOffsets.length) {
			const x = bigIntToNumber(valueOffsets[index]);
			const y = bigIntToNumber(valueOffsets[index + 1]);
			values.set(value.subarray(0, y - x), x);
		}
	};
	setBool = ({ offset, values }, index, val) => {
		const idx = offset + index;
		val ? values[idx >> 3] |= 1 << idx % 8 : values[idx >> 3] &= ~(1 << idx % 8);
	};
	setInt = ({ values }, index, value) => {
		values[index] = value;
	};
	setFloat = ({ values }, index, value) => {
		values[index] = value;
	};
	setFloat16 = ({ values }, index, value) => {
		values[index] = float64ToUint16(value);
	};
	setAnyFloat = (data, index, value) => {
		switch (data.type.precision) {
			case Precision.HALF: return setFloat16(data, index, value);
			case Precision.SINGLE:
			case Precision.DOUBLE: return setFloat(data, index, value);
		}
	};
	setDateDay = ({ values }, index, value) => {
		setEpochMsToDays(values, index, value.valueOf());
	};
	setDateMillisecond = ({ values }, index, value) => {
		values[index] = BigInt(value);
	};
	setFixedSizeBinary = ({ stride, values }, index, value) => {
		values.set(value.subarray(0, stride), stride * index);
	};
	setBinary = ({ values, valueOffsets }, index, value) => setVariableWidthBytes(values, valueOffsets, index, value);
	ensureWritableVariadicBuffers = (data) => {
		let buffers = data.variadicBuffers;
		if (!Array.isArray(buffers) || Object.isFrozen(buffers)) {
			buffers = Array.from(buffers);
			data.variadicBuffers = buffers;
		}
		return buffers;
	};
	setBinaryViewBytes = (data, index, bytes) => {
		var _a, _b, _c, _d;
		const views = data.values;
		if (!views) throw new Error("BinaryView data is missing view buffer");
		const elementWidth = BinaryView.ELEMENT_WIDTH;
		const viewOffset = index * elementWidth;
		const end = viewOffset + elementWidth;
		if (viewOffset < 0 || end > views.length) throw new RangeError(`BinaryView index ${index} out of bounds`);
		views.fill(0, viewOffset, end);
		const view = new DataView(views.buffer, views.byteOffset + viewOffset, elementWidth);
		const length = bytes.length;
		view.setInt32(BinaryView.LENGTH_OFFSET, length, true);
		if (length <= BinaryView.INLINE_CAPACITY) {
			views.set(bytes, viewOffset + BinaryView.INLINE_OFFSET);
			return;
		}
		const prefix = ((_a = bytes[0]) !== null && _a !== void 0 ? _a : 0) | ((_b = bytes[1]) !== null && _b !== void 0 ? _b : 0) << 8 | ((_c = bytes[2]) !== null && _c !== void 0 ? _c : 0) << 16 | ((_d = bytes[3]) !== null && _d !== void 0 ? _d : 0) << 24;
		view.setUint32(BinaryView.INLINE_OFFSET, prefix >>> 0, true);
		const buffers = ensureWritableVariadicBuffers(data);
		const copy = bytes.slice();
		const bufferIndex = buffers.push(copy) - 1;
		view.setInt32(BinaryView.BUFFER_INDEX_OFFSET, bufferIndex, true);
		view.setInt32(BinaryView.BUFFER_OFFSET_OFFSET, 0, true);
	};
	setBinaryView = (data, index, value) => {
		const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
		setBinaryViewBytes(data, index, bytes);
	};
	setUtf8 = ({ values, valueOffsets }, index, value) => setVariableWidthBytes(values, valueOffsets, index, encodeUtf8(value));
	setUtf8View = (data, index, value) => {
		const bytes = encodeUtf8(value);
		setBinaryViewBytes(data, index, bytes);
	};
	setDate = (data, index, value) => {
		data.type.unit === DateUnit.DAY ? setDateDay(data, index, value) : setDateMillisecond(data, index, value);
	};
	setTimestampSecond = ({ values }, index, value) => {
		values[index] = BigInt(value / 1e3);
	};
	setTimestampMillisecond = ({ values }, index, value) => {
		values[index] = BigInt(value);
	};
	setTimestampMicrosecond = ({ values }, index, value) => {
		values[index] = BigInt(value * 1e3);
	};
	setTimestampNanosecond = ({ values }, index, value) => {
		values[index] = BigInt(value * 1e6);
	};
	setTimestamp = (data, index, value) => {
		switch (data.type.unit) {
			case TimeUnit.SECOND: return setTimestampSecond(data, index, value);
			case TimeUnit.MILLISECOND: return setTimestampMillisecond(data, index, value);
			case TimeUnit.MICROSECOND: return setTimestampMicrosecond(data, index, value);
			case TimeUnit.NANOSECOND: return setTimestampNanosecond(data, index, value);
		}
	};
	setTimeSecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setTimeMillisecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setTimeMicrosecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setTimeNanosecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setTime = (data, index, value) => {
		switch (data.type.unit) {
			case TimeUnit.SECOND: return setTimeSecond(data, index, value);
			case TimeUnit.MILLISECOND: return setTimeMillisecond(data, index, value);
			case TimeUnit.MICROSECOND: return setTimeMicrosecond(data, index, value);
			case TimeUnit.NANOSECOND: return setTimeNanosecond(data, index, value);
		}
	};
	setDecimal = ({ values, stride }, index, value) => {
		values.set(value.subarray(0, stride), stride * index);
	};
	setList = (data, index, value) => {
		const values = data.children[0];
		const valueOffsets = data.valueOffsets;
		const set = instance$5.getVisitFn(values);
		const begin = bigIntToNumber(valueOffsets[index]);
		const end = bigIntToNumber(valueOffsets[index + 1]);
		if (Array.isArray(value)) for (let idx = -1, itr = begin; itr < end;) set(values, itr++, value[++idx]);
		else for (let idx = -1, itr = begin; itr < end;) set(values, itr++, value.get(++idx));
	};
	setMap = (data, index, value) => {
		const values = data.children[0];
		const { valueOffsets } = data;
		const set = instance$5.getVisitFn(values);
		let { [index]: idx, [index + 1]: end } = valueOffsets;
		const entries = value instanceof Map ? value.entries() : Object.entries(value);
		for (const val of entries) {
			set(values, idx, val);
			if (++idx >= end) break;
		}
	};
	_setStructArrayValue = (o, v) => (set, c, _, i) => c && set(c, o, v[i]);
	_setStructVectorValue = (o, v) => (set, c, _, i) => c && set(c, o, v.get(i));
	_setStructMapValue = (o, v) => (set, c, f, _) => c && set(c, o, v.get(f.name));
	_setStructObjectValue = (o, v) => (set, c, f, _) => c && set(c, o, v[f.name]);
	setStruct = (data, index, value) => {
		const childSetters = data.type.children.map((f) => instance$5.getVisitFn(f.type));
		const set = value instanceof Map ? _setStructMapValue(index, value) : value instanceof Vector ? _setStructVectorValue(index, value) : Array.isArray(value) ? _setStructArrayValue(index, value) : _setStructObjectValue(index, value);
		data.type.children.forEach((f, i) => set(childSetters[i], data.children[i], f, i));
	};
	setUnion = (data, index, value) => {
		data.type.mode === UnionMode.Dense ? setDenseUnion(data, index, value) : setSparseUnion(data, index, value);
	};
	setDenseUnion = (data, index, value) => {
		const childIndex = data.type.typeIdToChildIndex[data.typeIds[index]];
		const child = data.children[childIndex];
		instance$5.visit(child, data.valueOffsets[index], value);
	};
	setSparseUnion = (data, index, value) => {
		const childIndex = data.type.typeIdToChildIndex[data.typeIds[index]];
		const child = data.children[childIndex];
		instance$5.visit(child, index, value);
	};
	setDictionary = (data, index, value) => {
		var _a;
		(_a = data.dictionary) === null || _a === void 0 || _a.set(data.values[index], value);
	};
	setIntervalValue = (data, index, value) => {
		switch (data.type.unit) {
			case IntervalUnit.YEAR_MONTH: return setIntervalYearMonth(data, index, value);
			case IntervalUnit.DAY_TIME: return setIntervalDayTime(data, index, value);
			case IntervalUnit.MONTH_DAY_NANO: return setIntervalMonthDayNano(data, index, value);
		}
	};
	setIntervalDayTime = ({ values }, index, value) => {
		values.set(value.subarray(0, 2), 2 * index);
	};
	setIntervalYearMonth = ({ values }, index, value) => {
		values[index] = value[0] * 12 + value[1] % 12;
	};
	setIntervalMonthDayNano = ({ values, stride }, index, value) => {
		values.set(value.subarray(0, stride), stride * index);
	};
	setDurationSecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setDurationMillisecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setDurationMicrosecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setDurationNanosecond = ({ values }, index, value) => {
		values[index] = value;
	};
	setDuration = (data, index, value) => {
		switch (data.type.unit) {
			case TimeUnit.SECOND: return setDurationSecond(data, index, value);
			case TimeUnit.MILLISECOND: return setDurationMillisecond(data, index, value);
			case TimeUnit.MICROSECOND: return setDurationMicrosecond(data, index, value);
			case TimeUnit.NANOSECOND: return setDurationNanosecond(data, index, value);
		}
	};
	setFixedSizeList = (data, index, value) => {
		const { stride } = data;
		const child = data.children[0];
		const set = instance$5.getVisitFn(child);
		if (Array.isArray(value)) for (let idx = -1, offset = index * stride; ++idx < stride;) set(child, offset + idx, value[idx]);
		else for (let idx = -1, offset = index * stride; ++idx < stride;) set(child, offset + idx, value.get(idx));
	};
	SetVisitor.prototype.visitBool = wrapSet(setBool);
	SetVisitor.prototype.visitInt = wrapSet(setInt);
	SetVisitor.prototype.visitInt8 = wrapSet(setInt);
	SetVisitor.prototype.visitInt16 = wrapSet(setInt);
	SetVisitor.prototype.visitInt32 = wrapSet(setInt);
	SetVisitor.prototype.visitInt64 = wrapSet(setInt);
	SetVisitor.prototype.visitUint8 = wrapSet(setInt);
	SetVisitor.prototype.visitUint16 = wrapSet(setInt);
	SetVisitor.prototype.visitUint32 = wrapSet(setInt);
	SetVisitor.prototype.visitUint64 = wrapSet(setInt);
	SetVisitor.prototype.visitFloat = wrapSet(setAnyFloat);
	SetVisitor.prototype.visitFloat16 = wrapSet(setFloat16);
	SetVisitor.prototype.visitFloat32 = wrapSet(setFloat);
	SetVisitor.prototype.visitFloat64 = wrapSet(setFloat);
	SetVisitor.prototype.visitUtf8 = wrapSet(setUtf8);
	SetVisitor.prototype.visitLargeUtf8 = wrapSet(setUtf8);
	SetVisitor.prototype.visitUtf8View = wrapSet(setUtf8View);
	SetVisitor.prototype.visitBinary = wrapSet(setBinary);
	SetVisitor.prototype.visitLargeBinary = wrapSet(setBinary);
	SetVisitor.prototype.visitBinaryView = wrapSet(setBinaryView);
	SetVisitor.prototype.visitFixedSizeBinary = wrapSet(setFixedSizeBinary);
	SetVisitor.prototype.visitDate = wrapSet(setDate);
	SetVisitor.prototype.visitDateDay = wrapSet(setDateDay);
	SetVisitor.prototype.visitDateMillisecond = wrapSet(setDateMillisecond);
	SetVisitor.prototype.visitTimestamp = wrapSet(setTimestamp);
	SetVisitor.prototype.visitTimestampSecond = wrapSet(setTimestampSecond);
	SetVisitor.prototype.visitTimestampMillisecond = wrapSet(setTimestampMillisecond);
	SetVisitor.prototype.visitTimestampMicrosecond = wrapSet(setTimestampMicrosecond);
	SetVisitor.prototype.visitTimestampNanosecond = wrapSet(setTimestampNanosecond);
	SetVisitor.prototype.visitTime = wrapSet(setTime);
	SetVisitor.prototype.visitTimeSecond = wrapSet(setTimeSecond);
	SetVisitor.prototype.visitTimeMillisecond = wrapSet(setTimeMillisecond);
	SetVisitor.prototype.visitTimeMicrosecond = wrapSet(setTimeMicrosecond);
	SetVisitor.prototype.visitTimeNanosecond = wrapSet(setTimeNanosecond);
	SetVisitor.prototype.visitDecimal = wrapSet(setDecimal);
	SetVisitor.prototype.visitList = wrapSet(setList);
	SetVisitor.prototype.visitLargeList = wrapSet(setList);
	SetVisitor.prototype.visitStruct = wrapSet(setStruct);
	SetVisitor.prototype.visitUnion = wrapSet(setUnion);
	SetVisitor.prototype.visitDenseUnion = wrapSet(setDenseUnion);
	SetVisitor.prototype.visitSparseUnion = wrapSet(setSparseUnion);
	SetVisitor.prototype.visitDictionary = wrapSet(setDictionary);
	SetVisitor.prototype.visitInterval = wrapSet(setIntervalValue);
	SetVisitor.prototype.visitIntervalDayTime = wrapSet(setIntervalDayTime);
	SetVisitor.prototype.visitIntervalYearMonth = wrapSet(setIntervalYearMonth);
	SetVisitor.prototype.visitIntervalMonthDayNano = wrapSet(setIntervalMonthDayNano);
	SetVisitor.prototype.visitDuration = wrapSet(setDuration);
	SetVisitor.prototype.visitDurationSecond = wrapSet(setDurationSecond);
	SetVisitor.prototype.visitDurationMillisecond = wrapSet(setDurationMillisecond);
	SetVisitor.prototype.visitDurationMicrosecond = wrapSet(setDurationMicrosecond);
	SetVisitor.prototype.visitDurationNanosecond = wrapSet(setDurationNanosecond);
	SetVisitor.prototype.visitFixedSizeList = wrapSet(setFixedSizeList);
	SetVisitor.prototype.visitMap = wrapSet(setMap);
	instance$5 = new SetVisitor();
}));
// node_modules/apache-arrow/row/struct.mjs
var kParent, kRowIndex, StructRow, StructRowIterator, StructRowProxyHandler, structRowProxyHandler;
var init_struct = __esmMin((() => {
	init_pretty();
	init_get();
	init_set();
	kParent = Symbol.for("parent");
	kRowIndex = Symbol.for("rowIndex");
	StructRow = class {
		constructor(parent, rowIndex) {
			this[kParent] = parent;
			this[kRowIndex] = rowIndex;
			return new Proxy(this, structRowProxyHandler);
		}
		toArray() {
			return Object.values(this.toJSON());
		}
		toJSON() {
			const i = this[kRowIndex];
			const parent = this[kParent];
			const keys = parent.type.children;
			const json = {};
			for (let j = -1, n = keys.length; ++j < n;) json[keys[j].name] = instance$4.visit(parent.children[j], i);
			return json;
		}
		toString() {
			return `{${[...this].map(([key, val]) => `${valueToString(key)}: ${valueToString(val)}`).join(", ")}}`;
		}
		[Symbol.for("nodejs.util.inspect.custom")]() {
			return this.toString();
		}
		[Symbol.iterator]() {
			return new StructRowIterator(this[kParent], this[kRowIndex]);
		}
	};
	StructRowIterator = class {
		constructor(data, rowIndex) {
			this.childIndex = 0;
			this.children = data.children;
			this.rowIndex = rowIndex;
			this.childFields = data.type.children;
			this.numChildren = this.childFields.length;
		}
		[Symbol.iterator]() {
			return this;
		}
		next() {
			const i = this.childIndex;
			if (i < this.numChildren) {
				this.childIndex = i + 1;
				return {
					done: false,
					value: [this.childFields[i].name, instance$4.visit(this.children[i], this.rowIndex)]
				};
			}
			return {
				done: true,
				value: null
			};
		}
	};
	Object.defineProperties(StructRow.prototype, {
		[Symbol.toStringTag]: {
			enumerable: false,
			configurable: false,
			value: "Row"
		},
		[kParent]: {
			writable: true,
			enumerable: false,
			configurable: false,
			value: null
		},
		[kRowIndex]: {
			writable: true,
			enumerable: false,
			configurable: false,
			value: -1
		}
	});
	StructRowProxyHandler = class {
		isExtensible() {
			return false;
		}
		deleteProperty() {
			return false;
		}
		preventExtensions() {
			return true;
		}
		ownKeys(row) {
			return row[kParent].type.children.map((f) => f.name);
		}
		has(row, key) {
			return row[kParent].type.children.some((f) => f.name === key);
		}
		getOwnPropertyDescriptor(row, key) {
			if (row[kParent].type.children.some((f) => f.name === key)) return {
				writable: true,
				enumerable: true,
				configurable: true
			};
		}
		get(row, key) {
			if (Reflect.has(row, key)) return row[key];
			const idx = row[kParent].type.children.findIndex((f) => f.name === key);
			if (idx !== -1) {
				const val = instance$4.visit(row[kParent].children[idx], row[kRowIndex]);
				Reflect.set(row, key, val);
				return val;
			}
		}
		set(row, key, val) {
			const idx = row[kParent].type.children.findIndex((f) => f.name === key);
			if (idx !== -1) {
				instance$5.visit(row[kParent].children[idx], row[kRowIndex], val);
				return Reflect.set(row, key, val);
			} else if (Reflect.has(row, key) || typeof key === "symbol") return Reflect.set(row, key, val);
			return false;
		}
	};
	structRowProxyHandler = new StructRowProxyHandler();
}));
// node_modules/apache-arrow/visitor/get.mjs
/** @ignore */
function wrapGet(fn) {
	return (data, _1) => data.getValid(_1) ? fn(data, _1) : null;
}
var GetVisitor, epochDaysToMs, BINARY_VIEW_SIZE, BINARY_VIEW_INLINE_CAPACITY, getNull, getVariableWidthBytes, getBool$1, getDateDay, getDateMillisecond, getNumeric, getFloat16, getBigInts, getFixedSizeBinary, getBinary, getBinaryViewBytes, getBinaryViewValue, getUtf8, getUtf8ViewValue, getInt, getFloat, getDate, getTimestampSecond, getTimestampMillisecond, getTimestampMicrosecond, getTimestampNanosecond, getTimestamp, getTimeSecond, getTimeMillisecond, getTimeMicrosecond, getTimeNanosecond, getTime, getDecimal, getList, getMap, getStruct, getUnion, getDenseUnion, getSparseUnion, getDictionary, getInterval, getIntervalDayTime, getIntervalYearMonth, getIntervalMonthDayNano, getDurationSecond, getDurationMillisecond, getDurationMicrosecond, getDurationNanosecond, getDuration, getFixedSizeList, instance$4;
var init_get = __esmMin((() => {
	init_bn();
	init_vector();
	init_visitor();
	init_map();
	init_struct();
	init_utf8$1();
	init_math();
	init_enum();
	GetVisitor = class extends Visitor {};
	epochDaysToMs = (data, index) => 864e5 * data[index];
	BINARY_VIEW_SIZE = 16;
	BINARY_VIEW_INLINE_CAPACITY = 12;
	getNull = (_data, _index) => null;
	getVariableWidthBytes = (values, valueOffsets, index) => {
		if (index + 1 >= valueOffsets.length) return null;
		const x = bigIntToNumber(valueOffsets[index]);
		const y = bigIntToNumber(valueOffsets[index + 1]);
		return values.subarray(x, y);
	};
	getBool$1 = ({ offset, values }, index) => {
		const idx = offset + index;
		return (values[idx >> 3] & 1 << idx % 8) !== 0;
	};
	getDateDay = ({ values }, index) => epochDaysToMs(values, index);
	getDateMillisecond = ({ values }, index) => bigIntToNumber(values[index]);
	getNumeric = ({ stride, values }, index) => values[stride * index];
	getFloat16 = ({ stride, values }, index) => uint16ToFloat64(values[stride * index]);
	getBigInts = ({ values }, index) => values[index];
	getFixedSizeBinary = ({ stride, values }, index) => values.subarray(stride * index, stride * (index + 1));
	getBinary = ({ values, valueOffsets }, index) => getVariableWidthBytes(values, valueOffsets, index);
	getBinaryViewBytes = (data, index) => {
		var _a;
		const values = data.values;
		if (!values) throw new Error("BinaryView data is missing view buffer");
		const viewOffset = index * BINARY_VIEW_SIZE;
		const end = viewOffset + BINARY_VIEW_SIZE;
		if (viewOffset < 0 || end > values.length) throw new Error(`BinaryView data buffer is too short: expected ${BINARY_VIEW_SIZE} bytes, got ${Math.max(0, values.length - viewOffset)}`);
		const viewStruct = values.subarray(viewOffset, end);
		if (viewStruct.length < BINARY_VIEW_SIZE) throw new Error(`BinaryView data buffer is too short: expected ${BINARY_VIEW_SIZE} bytes, got ${viewStruct.length}`);
		const view = new DataView(values.buffer, viewStruct.byteOffset, BINARY_VIEW_SIZE);
		const size = view.getInt32(0, true);
		if (size <= 0) return /* @__PURE__ */ new Uint8Array(0);
		if (size <= BINARY_VIEW_INLINE_CAPACITY) return viewStruct.subarray(4, 4 + size);
		const bufferIndex = view.getInt32(8, true);
		const offset = view.getInt32(12, true);
		const variadicBuffer = (_a = data.variadicBuffers) === null || _a === void 0 ? void 0 : _a[bufferIndex];
		if (!variadicBuffer) throw new Error(`BinaryView variadic buffer ${bufferIndex} is missing`);
		return variadicBuffer.subarray(offset, offset + size);
	};
	getBinaryViewValue = (data, index) => {
		return getBinaryViewBytes(data, index);
	};
	getUtf8 = ({ values, valueOffsets }, index) => {
		const bytes = getVariableWidthBytes(values, valueOffsets, index);
		return bytes !== null ? decodeUtf8(bytes) : null;
	};
	getUtf8ViewValue = (data, index) => {
		const bytes = getBinaryViewBytes(data, index);
		return decodeUtf8(bytes);
	};
	getInt = ({ values }, index) => values[index];
	getFloat = ({ type, values }, index) => type.precision !== Precision.HALF ? values[index] : uint16ToFloat64(values[index]);
	getDate = (data, index) => data.type.unit === DateUnit.DAY ? getDateDay(data, index) : getDateMillisecond(data, index);
	getTimestampSecond = ({ values }, index) => 1e3 * bigIntToNumber(values[index]);
	getTimestampMillisecond = ({ values }, index) => bigIntToNumber(values[index]);
	getTimestampMicrosecond = ({ values }, index) => divideBigInts(values[index], BigInt(1e3));
	getTimestampNanosecond = ({ values }, index) => divideBigInts(values[index], BigInt(1e6));
	getTimestamp = (data, index) => {
		switch (data.type.unit) {
			case TimeUnit.SECOND: return getTimestampSecond(data, index);
			case TimeUnit.MILLISECOND: return getTimestampMillisecond(data, index);
			case TimeUnit.MICROSECOND: return getTimestampMicrosecond(data, index);
			case TimeUnit.NANOSECOND: return getTimestampNanosecond(data, index);
		}
	};
	getTimeSecond = ({ values }, index) => values[index];
	getTimeMillisecond = ({ values }, index) => values[index];
	getTimeMicrosecond = ({ values }, index) => values[index];
	getTimeNanosecond = ({ values }, index) => values[index];
	getTime = (data, index) => {
		switch (data.type.unit) {
			case TimeUnit.SECOND: return getTimeSecond(data, index);
			case TimeUnit.MILLISECOND: return getTimeMillisecond(data, index);
			case TimeUnit.MICROSECOND: return getTimeMicrosecond(data, index);
			case TimeUnit.NANOSECOND: return getTimeNanosecond(data, index);
		}
	};
	getDecimal = ({ values, stride }, index) => BN.decimal(values.subarray(stride * index, stride * (index + 1)));
	getList = (data, index) => {
		const { valueOffsets, stride, children } = data;
		const begin = bigIntToNumber(valueOffsets[index * stride]);
		const end = bigIntToNumber(valueOffsets[index * stride + 1]);
		const slice = children[0].slice(begin, end - begin);
		return new Vector([slice]);
	};
	getMap = (data, index) => {
		const { valueOffsets, children } = data;
		const { [index]: begin, [index + 1]: end } = valueOffsets;
		const child = children[0];
		return new MapRow(child.slice(begin, end - begin));
	};
	getStruct = (data, index) => {
		return new StructRow(data, index);
	};
	getUnion = (data, index) => {
		return data.type.mode === UnionMode.Dense ? getDenseUnion(data, index) : getSparseUnion(data, index);
	};
	getDenseUnion = (data, index) => {
		const childIndex = data.type.typeIdToChildIndex[data.typeIds[index]];
		const child = data.children[childIndex];
		return instance$4.visit(child, data.valueOffsets[index]);
	};
	getSparseUnion = (data, index) => {
		const childIndex = data.type.typeIdToChildIndex[data.typeIds[index]];
		const child = data.children[childIndex];
		return instance$4.visit(child, index);
	};
	getDictionary = (data, index) => {
		var _a;
		return (_a = data.dictionary) === null || _a === void 0 ? void 0 : _a.get(data.values[index]);
	};
	getInterval = (data, index) => data.type.unit === IntervalUnit.MONTH_DAY_NANO ? getIntervalMonthDayNano(data, index) : data.type.unit === IntervalUnit.DAY_TIME ? getIntervalDayTime(data, index) : getIntervalYearMonth(data, index);
	getIntervalDayTime = ({ values }, index) => values.subarray(2 * index, 2 * (index + 1));
	getIntervalYearMonth = ({ values }, index) => {
		const interval = values[index];
		const int32s = /* @__PURE__ */ new Int32Array(2);
		int32s[0] = Math.trunc(interval / 12);
		int32s[1] = Math.trunc(interval % 12);
		return int32s;
	};
	getIntervalMonthDayNano = ({ values }, index) => values.subarray(4 * index, 4 * (index + 1));
	getDurationSecond = ({ values }, index) => values[index];
	getDurationMillisecond = ({ values }, index) => values[index];
	getDurationMicrosecond = ({ values }, index) => values[index];
	getDurationNanosecond = ({ values }, index) => values[index];
	getDuration = (data, index) => {
		switch (data.type.unit) {
			case TimeUnit.SECOND: return getDurationSecond(data, index);
			case TimeUnit.MILLISECOND: return getDurationMillisecond(data, index);
			case TimeUnit.MICROSECOND: return getDurationMicrosecond(data, index);
			case TimeUnit.NANOSECOND: return getDurationNanosecond(data, index);
		}
	};
	getFixedSizeList = (data, index) => {
		const { stride, children } = data;
		const slice = children[0].slice(index * stride, stride);
		return new Vector([slice]);
	};
	GetVisitor.prototype.visitNull = wrapGet(getNull);
	GetVisitor.prototype.visitBool = wrapGet(getBool$1);
	GetVisitor.prototype.visitInt = wrapGet(getInt);
	GetVisitor.prototype.visitInt8 = wrapGet(getNumeric);
	GetVisitor.prototype.visitInt16 = wrapGet(getNumeric);
	GetVisitor.prototype.visitInt32 = wrapGet(getNumeric);
	GetVisitor.prototype.visitInt64 = wrapGet(getBigInts);
	GetVisitor.prototype.visitUint8 = wrapGet(getNumeric);
	GetVisitor.prototype.visitUint16 = wrapGet(getNumeric);
	GetVisitor.prototype.visitUint32 = wrapGet(getNumeric);
	GetVisitor.prototype.visitUint64 = wrapGet(getBigInts);
	GetVisitor.prototype.visitFloat = wrapGet(getFloat);
	GetVisitor.prototype.visitFloat16 = wrapGet(getFloat16);
	GetVisitor.prototype.visitFloat32 = wrapGet(getNumeric);
	GetVisitor.prototype.visitFloat64 = wrapGet(getNumeric);
	GetVisitor.prototype.visitUtf8 = wrapGet(getUtf8);
	GetVisitor.prototype.visitLargeUtf8 = wrapGet(getUtf8);
	GetVisitor.prototype.visitUtf8View = wrapGet(getUtf8ViewValue);
	GetVisitor.prototype.visitBinary = wrapGet(getBinary);
	GetVisitor.prototype.visitLargeBinary = wrapGet(getBinary);
	GetVisitor.prototype.visitBinaryView = wrapGet(getBinaryViewValue);
	GetVisitor.prototype.visitFixedSizeBinary = wrapGet(getFixedSizeBinary);
	GetVisitor.prototype.visitDate = wrapGet(getDate);
	GetVisitor.prototype.visitDateDay = wrapGet(getDateDay);
	GetVisitor.prototype.visitDateMillisecond = wrapGet(getDateMillisecond);
	GetVisitor.prototype.visitTimestamp = wrapGet(getTimestamp);
	GetVisitor.prototype.visitTimestampSecond = wrapGet(getTimestampSecond);
	GetVisitor.prototype.visitTimestampMillisecond = wrapGet(getTimestampMillisecond);
	GetVisitor.prototype.visitTimestampMicrosecond = wrapGet(getTimestampMicrosecond);
	GetVisitor.prototype.visitTimestampNanosecond = wrapGet(getTimestampNanosecond);
	GetVisitor.prototype.visitTime = wrapGet(getTime);
	GetVisitor.prototype.visitTimeSecond = wrapGet(getTimeSecond);
	GetVisitor.prototype.visitTimeMillisecond = wrapGet(getTimeMillisecond);
	GetVisitor.prototype.visitTimeMicrosecond = wrapGet(getTimeMicrosecond);
	GetVisitor.prototype.visitTimeNanosecond = wrapGet(getTimeNanosecond);
	GetVisitor.prototype.visitDecimal = wrapGet(getDecimal);
	GetVisitor.prototype.visitList = wrapGet(getList);
	GetVisitor.prototype.visitLargeList = wrapGet(getList);
	GetVisitor.prototype.visitStruct = wrapGet(getStruct);
	GetVisitor.prototype.visitUnion = wrapGet(getUnion);
	GetVisitor.prototype.visitDenseUnion = wrapGet(getDenseUnion);
	GetVisitor.prototype.visitSparseUnion = wrapGet(getSparseUnion);
	GetVisitor.prototype.visitDictionary = wrapGet(getDictionary);
	GetVisitor.prototype.visitInterval = wrapGet(getInterval);
	GetVisitor.prototype.visitIntervalDayTime = wrapGet(getIntervalDayTime);
	GetVisitor.prototype.visitIntervalYearMonth = wrapGet(getIntervalYearMonth);
	GetVisitor.prototype.visitIntervalMonthDayNano = wrapGet(getIntervalMonthDayNano);
	GetVisitor.prototype.visitDuration = wrapGet(getDuration);
	GetVisitor.prototype.visitDurationSecond = wrapGet(getDurationSecond);
	GetVisitor.prototype.visitDurationMillisecond = wrapGet(getDurationMillisecond);
	GetVisitor.prototype.visitDurationMicrosecond = wrapGet(getDurationMicrosecond);
	GetVisitor.prototype.visitDurationNanosecond = wrapGet(getDurationNanosecond);
	GetVisitor.prototype.visitFixedSizeList = wrapGet(getFixedSizeList);
	GetVisitor.prototype.visitMap = wrapGet(getMap);
	instance$4 = new GetVisitor();
}));
// node_modules/apache-arrow/row/map.mjs
var kKeys, kVals, kKeysAsStrings, _kKeysAsStrings, MapRow, MapRowIterator, MapRowProxyHandler;
var init_map = __esmMin((() => {
	init_vector();
	init_pretty();
	init_get();
	init_set();
	kKeys = Symbol.for("keys");
	kVals = Symbol.for("vals");
	kKeysAsStrings = Symbol.for("kKeysAsStrings");
	_kKeysAsStrings = Symbol.for("_kKeysAsStrings");
	MapRow = class {
		constructor(slice) {
			this[kKeys] = new Vector([slice.children[0]]).memoize();
			this[kVals] = slice.children[1];
			return new Proxy(this, new MapRowProxyHandler());
		}
		/** @ignore */
		get [kKeysAsStrings]() {
			return this[_kKeysAsStrings] || (this[_kKeysAsStrings] = Array.from(this[kKeys].toArray(), String));
		}
		[Symbol.iterator]() {
			return new MapRowIterator(this[kKeys], this[kVals]);
		}
		get size() {
			return this[kKeys].length;
		}
		toArray() {
			return Object.values(this.toJSON());
		}
		toJSON() {
			const keys = this[kKeys];
			const vals = this[kVals];
			const json = {};
			for (let i = -1, n = keys.length; ++i < n;) json[keys.get(i)] = instance$4.visit(vals, i);
			return json;
		}
		toString() {
			return `{${[...this].map(([key, val]) => `${valueToString(key)}: ${valueToString(val)}`).join(", ")}}`;
		}
		[Symbol.for("nodejs.util.inspect.custom")]() {
			return this.toString();
		}
	};
	MapRowIterator = class {
		constructor(keys, vals) {
			this.keys = keys;
			this.vals = vals;
			this.keyIndex = 0;
			this.numKeys = keys.length;
		}
		[Symbol.iterator]() {
			return this;
		}
		next() {
			const i = this.keyIndex;
			if (i === this.numKeys) return {
				done: true,
				value: null
			};
			this.keyIndex++;
			return {
				done: false,
				value: [this.keys.get(i), instance$4.visit(this.vals, i)]
			};
		}
	};
	MapRowProxyHandler = class {
		isExtensible() {
			return false;
		}
		deleteProperty() {
			return false;
		}
		preventExtensions() {
			return true;
		}
		ownKeys(row) {
			return row[kKeysAsStrings];
		}
		has(row, key) {
			return row[kKeysAsStrings].includes(key);
		}
		getOwnPropertyDescriptor(row, key) {
			if (row[kKeysAsStrings].indexOf(key) !== -1) return {
				writable: true,
				enumerable: true,
				configurable: true
			};
		}
		get(row, key) {
			if (Reflect.has(row, key)) return row[key];
			const idx = row[kKeysAsStrings].indexOf(key);
			if (idx !== -1) {
				const val = instance$4.visit(Reflect.get(row, kVals), idx);
				Reflect.set(row, key, val);
				return val;
			}
		}
		set(row, key, val) {
			const idx = row[kKeysAsStrings].indexOf(key);
			if (idx !== -1) {
				instance$5.visit(Reflect.get(row, kVals), idx, val);
				return Reflect.set(row, key, val);
			} else if (Reflect.has(row, key)) return Reflect.set(row, key, val);
			return false;
		}
	};
	Object.defineProperties(MapRow.prototype, {
		[Symbol.toStringTag]: {
			enumerable: false,
			configurable: false,
			value: "Row"
		},
		[kKeys]: {
			writable: true,
			enumerable: false,
			configurable: false,
			value: null
		},
		[kVals]: {
			writable: true,
			enumerable: false,
			configurable: false,
			value: null
		},
		[_kKeysAsStrings]: {
			writable: true,
			enumerable: false,
			configurable: false,
			value: null
		}
	});
}));
// node_modules/apache-arrow/util/vector.mjs
/** @ignore */
function clampRange(source, begin, end, then) {
	const { length: len = 0 } = source;
	let lhs = typeof begin !== "number" ? 0 : begin;
	let rhs = typeof end !== "number" ? len : end;
	lhs < 0 && (lhs = (lhs % len + len) % len);
	rhs < 0 && (rhs = (rhs % len + len) % len);
	rhs < lhs && (tmp = lhs, lhs = rhs, rhs = tmp);
	rhs > len && (rhs = len);
	return then ? then(source, lhs, rhs) : [lhs, rhs];
}
/** @ignore */
function createElementComparator(search) {
	if (typeof search !== "object" || search === null) {
		if (isNaNFast(search)) return isNaNFast;
		return (value) => value === search;
	}
	if (search instanceof Date) {
		const valueOfSearch = search.valueOf();
		return (value) => value instanceof Date ? value.valueOf() === valueOfSearch : false;
	}
	if (ArrayBuffer.isView(search)) return (value) => value ? compareArrayLike(search, value) : false;
	if (search instanceof Map) return createMapComparator(search);
	if (Array.isArray(search)) return createArrayLikeComparator(search);
	if (search instanceof Vector) return createVectorComparator(search);
	return createObjectComparator(search, true);
}
/** @ignore */
function createArrayLikeComparator(lhs) {
	const comparators = [];
	for (let i = -1, n = lhs.length; ++i < n;) comparators[i] = createElementComparator(lhs[i]);
	return createSubElementsComparator(comparators);
}
/** @ignore */
function createMapComparator(lhs) {
	let i = -1;
	const comparators = [];
	for (const v of lhs.values()) comparators[++i] = createElementComparator(v);
	return createSubElementsComparator(comparators);
}
/** @ignore */
function createVectorComparator(lhs) {
	const comparators = [];
	for (let i = -1, n = lhs.length; ++i < n;) comparators[i] = createElementComparator(lhs.get(i));
	return createSubElementsComparator(comparators);
}
/** @ignore */
function createObjectComparator(lhs, allowEmpty = false) {
	const keys = Object.keys(lhs);
	if (!allowEmpty && keys.length === 0) return () => false;
	const comparators = [];
	for (let i = -1, n = keys.length; ++i < n;) comparators[i] = createElementComparator(lhs[keys[i]]);
	return createSubElementsComparator(comparators, keys);
}
function createSubElementsComparator(comparators, keys) {
	return (rhs) => {
		if (!rhs || typeof rhs !== "object") return false;
		switch (rhs.constructor) {
			case Array: return compareArray(comparators, rhs);
			case Map: return compareObject(comparators, rhs, rhs.keys());
			case MapRow:
			case StructRow:
			case Object:
			case void 0: return compareObject(comparators, rhs, keys || Object.keys(rhs));
		}
		return rhs instanceof Vector ? compareVector(comparators, rhs) : false;
	};
}
function compareArray(comparators, arr) {
	const n = comparators.length;
	if (arr.length !== n) return false;
	for (let i = -1; ++i < n;) if (!comparators[i](arr[i])) return false;
	return true;
}
function compareVector(comparators, vec) {
	const n = comparators.length;
	if (vec.length !== n) return false;
	for (let i = -1; ++i < n;) if (!comparators[i](vec.get(i))) return false;
	return true;
}
function compareObject(comparators, obj, keys) {
	const lKeyItr = keys[Symbol.iterator]();
	const rKeyItr = obj instanceof Map ? obj.keys() : Object.keys(obj)[Symbol.iterator]();
	const rValItr = obj instanceof Map ? obj.values() : Object.values(obj)[Symbol.iterator]();
	let i = 0;
	const n = comparators.length;
	let rVal = rValItr.next();
	let lKey = lKeyItr.next();
	let rKey = rKeyItr.next();
	for (; i < n && !lKey.done && !rKey.done && !rVal.done; ++i, lKey = lKeyItr.next(), rKey = rKeyItr.next(), rVal = rValItr.next()) if (lKey.value !== rKey.value || !comparators[i](rVal.value)) break;
	if (i === n && lKey.done && rKey.done && rVal.done) return true;
	lKeyItr.return && lKeyItr.return();
	rKeyItr.return && rKeyItr.return();
	rValItr.return && rValItr.return();
	return false;
}
var tmp, wrapIndex, isNaNFast;
var init_vector$1 = __esmMin((() => {
	init_vector();
	init_map();
	init_struct();
	init_buffer$1();
	wrapIndex = (index, len) => index < 0 ? len + index : index;
	isNaNFast = (value) => value !== value;
}));
// node_modules/apache-arrow/util/bit.mjs
/** @ignore */
function getBool(_data, _index, byte, bit) {
	return (byte & 1 << bit) !== 0;
}
/** @ignore */
function getBit(_data, _index, byte, bit) {
	return (byte & 1 << bit) >> bit;
}
/** @ignore */
function truncateBitmap(offset, length, bitmap) {
	const alignedSize = bitmap.byteLength + 7 & -8;
	if (offset > 0 || bitmap.byteLength < alignedSize) {
		const bytes = new Uint8Array(alignedSize);
		bytes.set(offset % 8 === 0 ? bitmap.subarray(offset >> 3) : packBools(new BitIterator(bitmap, offset, length, null, getBool)).subarray(0, alignedSize));
		return bytes;
	}
	return bitmap;
}
/** @ignore */
function packBools(values) {
	const xs = [];
	let i = 0, bit = 0, byte = 0;
	for (const value of values) {
		value && (byte |= 1 << bit);
		if (++bit === 8) {
			xs[i++] = byte;
			byte = bit = 0;
		}
	}
	if (i === 0 || bit > 0) xs[i++] = byte;
	const b = new Uint8Array(xs.length + 7 & -8);
	b.set(xs);
	return b;
}
/**
* Compute the population count (the number of bits set to 1) for a range of bits in a Uint8Array.
* @param vector The Uint8Array of bits for which to compute the population count.
* @param lhs The range's left-hand side (or start) bit
* @param rhs The range's right-hand side (or end) bit
*/
/** @ignore */
function popcnt_bit_range(data, lhs, rhs) {
	if (rhs - lhs <= 0) return 0;
	if (rhs - lhs < 8) {
		let sum = 0;
		for (const bit of new BitIterator(data, lhs, rhs - lhs, data, getBit)) sum += bit;
		return sum;
	}
	const rhsInside = rhs >> 3 << 3;
	const lhsInside = lhs + (lhs % 8 === 0 ? 0 : 8 - lhs % 8);
	return popcnt_bit_range(data, lhs, lhsInside) + popcnt_bit_range(data, rhsInside, rhs) + popcnt_array(data, lhsInside >> 3, rhsInside - lhsInside >> 3);
}
/** @ignore */
function popcnt_array(arr, byteOffset, byteLength) {
	let cnt = 0, pos = Math.trunc(byteOffset);
	const view = new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
	const len = byteLength === void 0 ? arr.byteLength : pos + byteLength;
	while (len - pos >= 4) {
		cnt += popcnt_uint32(view.getUint32(pos));
		pos += 4;
	}
	while (len - pos >= 2) {
		cnt += popcnt_uint32(view.getUint16(pos));
		pos += 2;
	}
	while (len - pos >= 1) {
		cnt += popcnt_uint32(view.getUint8(pos));
		pos += 1;
	}
	return cnt;
}
/** @ignore */
function popcnt_uint32(uint32) {
	let i = Math.trunc(uint32);
	i = i - (i >>> 1 & 0x55555555);
	i = (i & 858993459) + (i >>> 2 & 858993459);
	return (i + (i >>> 4) & 0xf0f0f0f) * 16843009 >>> 24;
}
var BitIterator;
var init_bit = __esmMin((() => {
	BitIterator = class {
		constructor(bytes, begin, length, context, get) {
			this.bytes = bytes;
			this.length = length;
			this.context = context;
			this.get = get;
			this.bit = begin % 8;
			this.byteIndex = begin >> 3;
			this.byte = bytes[this.byteIndex++];
			this.index = 0;
		}
		next() {
			if (this.index < this.length) {
				if (this.bit === 8) {
					this.bit = 0;
					this.byte = this.bytes[this.byteIndex++];
				}
				return { value: this.get(this.context, this.index++, this.byte, this.bit++) };
			}
			return {
				done: true,
				value: null
			};
		}
		[Symbol.iterator]() {
			return this;
		}
	};
}));
// node_modules/apache-arrow/data.mjs
function makeData(props) {
	return makeDataVisitor.visit(props);
}
var kDataSymbol, Data, MakeDataVisitor, makeDataVisitor;
var init_data = __esmMin((() => {
	init_vector();
	init_enum();
	init_type();
	init_bit();
	init_visitor();
	init_buffer$1();
	kDataSymbol = Symbol.for("apache-arrow/Data");
	Data = class Data {
		/**
		* Check if an object is an instance of Data.
		* This works across different instances of the Arrow library.
		*/
		/** @nocollapse */ static isData(x) {
			return (x === null || x === void 0 ? void 0 : x[kDataSymbol]) === true;
		}
		get typeId() {
			return this.type.typeId;
		}
		get ArrayType() {
			return this.type.ArrayType;
		}
		get buffers() {
			return [
				this.valueOffsets,
				this.values,
				this.nullBitmap,
				this.typeIds
			];
		}
		get nullable() {
			if (this._nullCount !== 0) {
				const { type } = this;
				if (DataType.isSparseUnion(type)) return this.children.some((child) => child.nullable);
				else if (DataType.isDenseUnion(type)) return this.children.some((child) => child.nullable);
				return this.nullBitmap && this.nullBitmap.byteLength > 0;
			}
			return true;
		}
		get byteLength() {
			let byteLength = 0;
			const { valueOffsets, values, nullBitmap, typeIds } = this;
			valueOffsets && (byteLength += valueOffsets.byteLength);
			values && (byteLength += values.byteLength);
			nullBitmap && (byteLength += nullBitmap.byteLength);
			typeIds && (byteLength += typeIds.byteLength);
			byteLength += this.variadicBuffers.reduce((size, data) => {
				var _a;
				return size + ((_a = data === null || data === void 0 ? void 0 : data.byteLength) !== null && _a !== void 0 ? _a : 0);
			}, 0);
			return this.children.reduce((byteLength, child) => byteLength + child.byteLength, byteLength);
		}
		get nullCount() {
			if (DataType.isUnion(this.type)) return this.children.reduce((nullCount, child) => nullCount + child.nullCount, 0);
			let nullCount = this._nullCount;
			let nullBitmap;
			if (nullCount <= -1 && (nullBitmap = this.nullBitmap)) this._nullCount = nullCount = nullBitmap.length === 0 ? 0 : this.length - popcnt_bit_range(nullBitmap, this.offset, this.offset + this.length);
			return nullCount;
		}
		constructor(type, offset, length, nullCount, buffers, children = [], dictionary, variadicBuffers = []) {
			var _a;
			this.type = type;
			this.children = children;
			this.dictionary = dictionary;
			this.offset = Math.floor(Math.max(offset || 0, 0));
			this.length = Math.floor(Math.max(length || 0, 0));
			this._nullCount = Math.floor(Math.max(nullCount || 0, -1));
			let buffer;
			if (buffers instanceof Data) {
				this.stride = buffers.stride;
				this.values = buffers.values;
				this.typeIds = buffers.typeIds;
				this.nullBitmap = buffers.nullBitmap;
				this.valueOffsets = buffers.valueOffsets;
				this.variadicBuffers = buffers.variadicBuffers;
			} else {
				this.stride = strideForType(type);
				if (buffers) {
					(buffer = buffers[0]) && (this.valueOffsets = buffer);
					(buffer = buffers[1]) && (this.values = buffer);
					(buffer = buffers[2]) && (this.nullBitmap = buffer);
					(buffer = buffers[3]) && (this.typeIds = buffer);
				}
				this.variadicBuffers = variadicBuffers;
			}
			(_a = this.variadicBuffers) !== null && _a !== void 0 || (this.variadicBuffers = []);
		}
		getValid(index) {
			const { type } = this;
			if (DataType.isUnion(type)) {
				const union = type;
				const typeId = this.typeIds[index];
				const childIndex = union.typeIdToChildIndex[typeId];
				const child = this.children[childIndex];
				const valueOffsets = this.valueOffsets;
				const indexInChild = union.mode === UnionMode.Dense && valueOffsets ? Number(valueOffsets[index]) : index;
				return child.getValid(indexInChild);
			}
			if (this.nullable && this.nullCount > 0) {
				const pos = this.offset + index;
				return (this.nullBitmap[pos >> 3] & 1 << pos % 8) !== 0;
			}
			return true;
		}
		setValid(index, value) {
			let prev;
			const { type } = this;
			if (DataType.isUnion(type)) {
				const union = type;
				const typeId = this.typeIds[index];
				const childIndex = union.typeIdToChildIndex[typeId];
				const child = this.children[childIndex];
				const valueOffsets = this.valueOffsets;
				const indexInChild = union.mode === UnionMode.Dense && valueOffsets ? Number(valueOffsets[index]) : index;
				prev = child.getValid(indexInChild);
				child.setValid(indexInChild, value);
			} else {
				let { nullBitmap } = this;
				const { offset, length } = this;
				const idx = offset + index;
				const mask = 1 << idx % 8;
				const byteOffset = idx >> 3;
				if (!nullBitmap || nullBitmap.byteLength <= byteOffset) {
					nullBitmap = new Uint8Array((offset + length + 63 & -64) >> 3).fill(255);
					if (this.nullCount > 0) {
						nullBitmap.set(truncateBitmap(offset, length, this.nullBitmap), 0);
						Object.assign(this, { nullBitmap });
					} else Object.assign(this, {
						nullBitmap,
						_nullCount: 0
					});
				}
				const byte = nullBitmap[byteOffset];
				prev = (byte & mask) !== 0;
				nullBitmap[byteOffset] = value ? byte | mask : byte & ~mask;
			}
			if (prev !== !!value) this._nullCount = this.nullCount + (value ? -1 : 1);
			return value;
		}
		clone(type = this.type, offset = this.offset, length = this.length, nullCount = this._nullCount, buffers = this, children = this.children, variadicBuffers = this.variadicBuffers) {
			return new Data(type, offset, length, nullCount, buffers, children, this.dictionary, variadicBuffers);
		}
		slice(offset, length) {
			const { stride, typeId, children } = this;
			const nullCount = +(this._nullCount === 0) - 1;
			const childStride = typeId === 16 ? stride : 1;
			const buffers = this._sliceBuffers(offset, length, stride, typeId);
			return this.clone(this.type, this.offset + offset, length, nullCount, buffers, children.length === 0 || this.valueOffsets ? children : this._sliceChildren(children, childStride * offset, childStride * length), this.variadicBuffers);
		}
		_changeLengthAndBackfillNullBitmap(newLength) {
			if (this.typeId === Type.Null) return this.clone(this.type, 0, newLength, 0, this.buffers, this.children, this.variadicBuffers);
			const { length, nullCount } = this;
			const bitmap = new Uint8Array((newLength + 63 & -64) >> 3).fill(255, 0, length >> 3);
			bitmap[length >> 3] = (1 << length - (length & -8)) - 1;
			if (nullCount > 0) bitmap.set(truncateBitmap(this.offset, length, this.nullBitmap), 0);
			const buffers = this.buffers;
			buffers[BufferType.VALIDITY] = bitmap;
			return this.clone(this.type, 0, newLength, nullCount + (newLength - length), buffers, this.children, this.variadicBuffers);
		}
		_sliceBuffers(offset, length, stride, typeId) {
			let arr;
			const { buffers } = this;
			(arr = buffers[BufferType.TYPE]) && (buffers[BufferType.TYPE] = arr.subarray(offset, offset + length));
			if (DataType.isBinaryView(this.type) || DataType.isUtf8View(this.type)) {
				const width = BinaryView.ELEMENT_WIDTH;
				(arr = buffers[BufferType.DATA]) && (buffers[BufferType.DATA] = arr.subarray(offset * width, (offset + length) * width));
			} else (arr = buffers[BufferType.OFFSET]) && (buffers[BufferType.OFFSET] = arr.subarray(offset, offset + length + 1)) || (arr = buffers[BufferType.DATA]) && (buffers[BufferType.DATA] = typeId === 6 ? arr : arr.subarray(stride * offset, stride * (offset + length)));
			return buffers;
		}
		_sliceChildren(children, offset, length) {
			return children.map((child) => child.slice(offset, length));
		}
	};
	Data.prototype.children = Object.freeze([]);
	Data.prototype[kDataSymbol] = true;
	Object.defineProperty(Data, Symbol.hasInstance, { value: function isDataInstance(instance) {
		return Function.prototype[Symbol.hasInstance].call(this, instance) || this === Data && Data.isData(instance);
	} });
	MakeDataVisitor = class MakeDataVisitor extends Visitor {
		visit(props) {
			return this.getVisitFn(props["type"]).call(this, props);
		}
		visitNull(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["length"]: length = 0 } = props;
			return new Data(type, offset, length, length);
		}
		visitBool(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length >> 3, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitInt(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitFloat(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitUtf8(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const data = toUint8Array(props["data"]);
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toInt32Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				data,
				nullBitmap
			]);
		}
		visitUtf8View(props) {
			var _a;
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const views = toArrayBufferView(type.ArrayType, props["views"]);
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const variadicBuffers = (props["variadicBuffers"] || []).map((buffer) => toUint8Array(buffer));
			const length = (_a = props["length"]) !== null && _a !== void 0 ? _a : Math.trunc(views.length / Utf8View.ELEMENT_WIDTH);
			const nullCount = props["nullBitmap"] ? -1 : 0;
			return new Data(type, offset, length, nullCount, [
				void 0,
				views,
				nullBitmap
			], [], void 0, variadicBuffers);
		}
		visitLargeUtf8(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const data = toUint8Array(props["data"]);
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toBigInt64Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				data,
				nullBitmap
			]);
		}
		visitBinary(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const data = toUint8Array(props["data"]);
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toInt32Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				data,
				nullBitmap
			]);
		}
		visitBinaryView(props) {
			var _a;
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const views = toArrayBufferView(type.ArrayType, props["views"]);
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const variadicBuffers = (props["variadicBuffers"] || []).map((buffer) => toUint8Array(buffer));
			const length = (_a = props["length"]) !== null && _a !== void 0 ? _a : Math.trunc(views.length / BinaryView.ELEMENT_WIDTH);
			const nullCount = props["nullBitmap"] ? -1 : 0;
			return new Data(type, offset, length, nullCount, [
				void 0,
				views,
				nullBitmap
			], [], void 0, variadicBuffers);
		}
		visitLargeBinary(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const data = toUint8Array(props["data"]);
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toBigInt64Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				data,
				nullBitmap
			]);
		}
		visitFixedSizeBinary(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitDate(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitTimestamp(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitTime(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitDecimal(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitList(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["child"]: child } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toInt32Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				void 0,
				nullBitmap
			], [child]);
		}
		visitLargeList(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["child"]: child } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toBigInt64Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				void 0,
				nullBitmap
			], [child]);
		}
		visitStruct(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["children"]: children = [] } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const { length = children.reduce((len, { length }) => Math.max(len, length), 0), nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				void 0,
				nullBitmap
			], children);
		}
		visitUnion(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["children"]: children = [] } = props;
			const typeIds = toArrayBufferView(type.ArrayType, props["typeIds"]);
			const { ["length"]: length = typeIds.length, ["nullCount"]: nullCount = -1 } = props;
			if (DataType.isSparseUnion(type)) return new Data(type, offset, length, nullCount, [
				void 0,
				void 0,
				void 0,
				typeIds
			], children);
			const valueOffsets = toInt32Array(props["valueOffsets"]);
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				void 0,
				void 0,
				typeIds
			], children);
		}
		visitDictionary(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.indices.ArrayType, props["data"]);
			const { ["dictionary"]: dictionary = new Vector([new MakeDataVisitor().visit({ type: type.dictionary })]) } = props;
			const { ["length"]: length = data.length, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			], [], dictionary);
		}
		visitInterval(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitDuration(props) {
			const { ["type"]: type, ["offset"]: offset = 0 } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const data = toArrayBufferView(type.ArrayType, props["data"]);
			const { ["length"]: length = data.length, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				data,
				nullBitmap
			]);
		}
		visitFixedSizeList(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["child"]: child = new MakeDataVisitor().visit({ type: type.valueType }) } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const { ["length"]: length = child.length / strideForType(type), ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				void 0,
				void 0,
				nullBitmap
			], [child]);
		}
		visitMap(props) {
			const { ["type"]: type, ["offset"]: offset = 0, ["child"]: child = new MakeDataVisitor().visit({ type: type.childType }) } = props;
			const nullBitmap = toUint8Array(props["nullBitmap"]);
			const valueOffsets = toInt32Array(props["valueOffsets"]);
			const { ["length"]: length = valueOffsets.length - 1, ["nullCount"]: nullCount = props["nullBitmap"] ? -1 : 0 } = props;
			return new Data(type, offset, length, nullCount, [
				valueOffsets,
				void 0,
				nullBitmap
			], [child]);
		}
	};
	makeDataVisitor = new MakeDataVisitor();
}));
// node_modules/apache-arrow/util/chunk.mjs
/** @ignore */
function computeChunkNullable(chunks) {
	return chunks.some((chunk) => chunk.nullable);
}
/** @ignore */
function computeChunkNullCounts(chunks) {
	return chunks.reduce((nullCount, chunk) => nullCount + chunk.nullCount, 0);
}
/** @ignore */
function computeChunkOffsets(chunks) {
	return chunks.reduce((offsets, chunk, index) => {
		offsets[index + 1] = offsets[index] + chunk.length;
		return offsets;
	}, new Uint32Array(chunks.length + 1));
}
/** @ignore */
function sliceChunks(chunks, offsets, begin, end) {
	const slices = [];
	for (let i = -1, n = chunks.length; ++i < n;) {
		const chunk = chunks[i];
		const offset = offsets[i];
		const { length } = chunk;
		if (offset >= end) break;
		if (begin >= offset + length) continue;
		if (offset >= begin && offset + length <= end) {
			slices.push(chunk);
			continue;
		}
		const from = Math.max(0, begin - offset);
		const to = Math.min(end - offset, length);
		slices.push(chunk.slice(from, to - from));
	}
	if (slices.length === 0) slices.push(chunks[0].slice(0, 0));
	return slices;
}
/** @ignore */
function binarySearch(chunks, offsets, idx, fn) {
	let lhs = 0, mid = 0, rhs = offsets.length - 1;
	do {
		if (lhs >= rhs - 1) return idx < offsets[rhs] ? fn(chunks, lhs, idx - offsets[lhs]) : null;
		mid = lhs + Math.trunc((rhs - lhs) * .5);
		idx < offsets[mid] ? rhs = mid : lhs = mid;
	} while (lhs < rhs);
}
/** @ignore */
function isChunkedValid(data, index) {
	return data.getValid(index);
}
/** @ignore */
function wrapChunkedCall1(fn) {
	function chunkedFn(chunks, i, j) {
		return fn(chunks[i], j);
	}
	return function(index) {
		return binarySearch(this.data, this._offsets, index, chunkedFn);
	};
}
/** @ignore */
function wrapChunkedCall2(fn) {
	let _2;
	function chunkedFn(chunks, i, j) {
		return fn(chunks[i], j, _2);
	}
	return function(index, value) {
		const data = this.data;
		_2 = value;
		const result = binarySearch(data, this._offsets, index, chunkedFn);
		_2 = void 0;
		return result;
	};
}
/** @ignore */
function wrapChunkedIndexOf(indexOf) {
	let _1;
	function chunkedIndexOf(data, chunkIndex, fromIndex) {
		let begin = fromIndex, index = 0, total = 0;
		for (let i = chunkIndex - 1, n = data.length; ++i < n;) {
			const chunk = data[i];
			if (~(index = indexOf(chunk, _1, begin))) return total + index;
			begin = 0;
			total += chunk.length;
		}
		return -1;
	}
	return function(element, offset) {
		_1 = element;
		const data = this.data;
		const result = typeof offset !== "number" ? chunkedIndexOf(data, 0, 0) : binarySearch(data, this._offsets, offset, chunkedIndexOf);
		_1 = void 0;
		return result;
	};
}
var ChunkedIterator;
var init_chunk = __esmMin((() => {
	ChunkedIterator = class {
		constructor(numChunks = 0, getChunkIterator) {
			this.numChunks = numChunks;
			this.getChunkIterator = getChunkIterator;
			this.chunkIndex = 0;
			this.chunkIterator = this.getChunkIterator(0);
		}
		next() {
			while (this.chunkIndex < this.numChunks) {
				const next = this.chunkIterator.next();
				if (!next.done) return next;
				if (++this.chunkIndex < this.numChunks) this.chunkIterator = this.getChunkIterator(this.chunkIndex);
			}
			return {
				done: true,
				value: null
			};
		}
		[Symbol.iterator]() {
			return this;
		}
	};
}));
// node_modules/apache-arrow/visitor/indexof.mjs
/** @ignore */
function nullIndexOf(data, searchElement) {
	return searchElement === null && data.length > 0 ? 0 : -1;
}
/** @ignore */
function indexOfNull(data, fromIndex) {
	const { nullBitmap } = data;
	if (!nullBitmap || data.nullCount <= 0) return -1;
	let i = 0;
	for (const isValid of new BitIterator(nullBitmap, data.offset + (fromIndex || 0), data.length, nullBitmap, getBool)) {
		if (!isValid) return i;
		++i;
	}
	return -1;
}
/** @ignore */
function indexOfValue(data, searchElement, fromIndex) {
	if (searchElement === void 0) return -1;
	if (searchElement === null) switch (data.typeId) {
		case Type.Union: break;
		case Type.Dictionary: break;
		default: return indexOfNull(data, fromIndex);
	}
	const get = instance$4.getVisitFn(data);
	const compare = createElementComparator(searchElement);
	for (let i = (fromIndex || 0) - 1, n = data.length; ++i < n;) if (compare(get(data, i))) return i;
	return -1;
}
/** @ignore */
function indexOfUnion(data, searchElement, fromIndex) {
	const get = instance$4.getVisitFn(data);
	const compare = createElementComparator(searchElement);
	for (let i = (fromIndex || 0) - 1, n = data.length; ++i < n;) if (compare(get(data, i))) return i;
	return -1;
}
var IndexOfVisitor, instance$3;
var init_indexof = __esmMin((() => {
	init_enum();
	init_visitor();
	init_get();
	init_bit();
	init_vector$1();
	IndexOfVisitor = class extends Visitor {};
	IndexOfVisitor.prototype.visitNull = nullIndexOf;
	IndexOfVisitor.prototype.visitBool = indexOfValue;
	IndexOfVisitor.prototype.visitInt = indexOfValue;
	IndexOfVisitor.prototype.visitInt8 = indexOfValue;
	IndexOfVisitor.prototype.visitInt16 = indexOfValue;
	IndexOfVisitor.prototype.visitInt32 = indexOfValue;
	IndexOfVisitor.prototype.visitInt64 = indexOfValue;
	IndexOfVisitor.prototype.visitUint8 = indexOfValue;
	IndexOfVisitor.prototype.visitUint16 = indexOfValue;
	IndexOfVisitor.prototype.visitUint32 = indexOfValue;
	IndexOfVisitor.prototype.visitUint64 = indexOfValue;
	IndexOfVisitor.prototype.visitFloat = indexOfValue;
	IndexOfVisitor.prototype.visitFloat16 = indexOfValue;
	IndexOfVisitor.prototype.visitFloat32 = indexOfValue;
	IndexOfVisitor.prototype.visitFloat64 = indexOfValue;
	IndexOfVisitor.prototype.visitUtf8 = indexOfValue;
	IndexOfVisitor.prototype.visitLargeUtf8 = indexOfValue;
	IndexOfVisitor.prototype.visitUtf8View = indexOfValue;
	IndexOfVisitor.prototype.visitBinary = indexOfValue;
	IndexOfVisitor.prototype.visitLargeBinary = indexOfValue;
	IndexOfVisitor.prototype.visitBinaryView = indexOfValue;
	IndexOfVisitor.prototype.visitFixedSizeBinary = indexOfValue;
	IndexOfVisitor.prototype.visitDate = indexOfValue;
	IndexOfVisitor.prototype.visitDateDay = indexOfValue;
	IndexOfVisitor.prototype.visitDateMillisecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimestamp = indexOfValue;
	IndexOfVisitor.prototype.visitTimestampSecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimestampMillisecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimestampMicrosecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimestampNanosecond = indexOfValue;
	IndexOfVisitor.prototype.visitTime = indexOfValue;
	IndexOfVisitor.prototype.visitTimeSecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimeMillisecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimeMicrosecond = indexOfValue;
	IndexOfVisitor.prototype.visitTimeNanosecond = indexOfValue;
	IndexOfVisitor.prototype.visitDecimal = indexOfValue;
	IndexOfVisitor.prototype.visitList = indexOfValue;
	IndexOfVisitor.prototype.visitLargeList = indexOfValue;
	IndexOfVisitor.prototype.visitStruct = indexOfValue;
	IndexOfVisitor.prototype.visitUnion = indexOfValue;
	IndexOfVisitor.prototype.visitDenseUnion = indexOfUnion;
	IndexOfVisitor.prototype.visitSparseUnion = indexOfUnion;
	IndexOfVisitor.prototype.visitDictionary = indexOfValue;
	IndexOfVisitor.prototype.visitInterval = indexOfValue;
	IndexOfVisitor.prototype.visitIntervalDayTime = indexOfValue;
	IndexOfVisitor.prototype.visitIntervalYearMonth = indexOfValue;
	IndexOfVisitor.prototype.visitIntervalMonthDayNano = indexOfValue;
	IndexOfVisitor.prototype.visitDuration = indexOfValue;
	IndexOfVisitor.prototype.visitDurationSecond = indexOfValue;
	IndexOfVisitor.prototype.visitDurationMillisecond = indexOfValue;
	IndexOfVisitor.prototype.visitDurationMicrosecond = indexOfValue;
	IndexOfVisitor.prototype.visitDurationNanosecond = indexOfValue;
	IndexOfVisitor.prototype.visitFixedSizeList = indexOfValue;
	IndexOfVisitor.prototype.visitMap = indexOfValue;
	instance$3 = new IndexOfVisitor();
}));
// node_modules/apache-arrow/visitor/iterator.mjs
/** @ignore */
function vectorIterator(vector) {
	const { type } = vector;
	if (vector.nullCount === 0 && vector.stride === 1 && (DataType.isInt(type) && type.bitWidth !== 64 || DataType.isTime(type) && type.bitWidth !== 64 || DataType.isFloat(type) && type.precision !== Precision.HALF)) return new ChunkedIterator(vector.data.length, (chunkIndex) => {
		const data = vector.data[chunkIndex];
		return data.values.subarray(0, data.length)[Symbol.iterator]();
	});
	let offset = 0;
	return new ChunkedIterator(vector.data.length, (chunkIndex) => {
		const length = vector.data[chunkIndex].length;
		const inner = vector.slice(offset, offset + length);
		offset += length;
		return new VectorIterator(inner);
	});
}
var IteratorVisitor, VectorIterator, instance$2;
var init_iterator = __esmMin((() => {
	init_visitor();
	init_enum();
	init_type();
	init_chunk();
	IteratorVisitor = class extends Visitor {};
	VectorIterator = class {
		constructor(vector) {
			this.vector = vector;
			this.index = 0;
		}
		next() {
			if (this.index < this.vector.length) return { value: this.vector.get(this.index++) };
			return {
				done: true,
				value: null
			};
		}
		[Symbol.iterator]() {
			return this;
		}
	};
	IteratorVisitor.prototype.visitNull = vectorIterator;
	IteratorVisitor.prototype.visitBool = vectorIterator;
	IteratorVisitor.prototype.visitInt = vectorIterator;
	IteratorVisitor.prototype.visitInt8 = vectorIterator;
	IteratorVisitor.prototype.visitInt16 = vectorIterator;
	IteratorVisitor.prototype.visitInt32 = vectorIterator;
	IteratorVisitor.prototype.visitInt64 = vectorIterator;
	IteratorVisitor.prototype.visitUint8 = vectorIterator;
	IteratorVisitor.prototype.visitUint16 = vectorIterator;
	IteratorVisitor.prototype.visitUint32 = vectorIterator;
	IteratorVisitor.prototype.visitUint64 = vectorIterator;
	IteratorVisitor.prototype.visitFloat = vectorIterator;
	IteratorVisitor.prototype.visitFloat16 = vectorIterator;
	IteratorVisitor.prototype.visitFloat32 = vectorIterator;
	IteratorVisitor.prototype.visitFloat64 = vectorIterator;
	IteratorVisitor.prototype.visitUtf8 = vectorIterator;
	IteratorVisitor.prototype.visitLargeUtf8 = vectorIterator;
	IteratorVisitor.prototype.visitUtf8View = vectorIterator;
	IteratorVisitor.prototype.visitBinary = vectorIterator;
	IteratorVisitor.prototype.visitLargeBinary = vectorIterator;
	IteratorVisitor.prototype.visitBinaryView = vectorIterator;
	IteratorVisitor.prototype.visitFixedSizeBinary = vectorIterator;
	IteratorVisitor.prototype.visitDate = vectorIterator;
	IteratorVisitor.prototype.visitDateDay = vectorIterator;
	IteratorVisitor.prototype.visitDateMillisecond = vectorIterator;
	IteratorVisitor.prototype.visitTimestamp = vectorIterator;
	IteratorVisitor.prototype.visitTimestampSecond = vectorIterator;
	IteratorVisitor.prototype.visitTimestampMillisecond = vectorIterator;
	IteratorVisitor.prototype.visitTimestampMicrosecond = vectorIterator;
	IteratorVisitor.prototype.visitTimestampNanosecond = vectorIterator;
	IteratorVisitor.prototype.visitTime = vectorIterator;
	IteratorVisitor.prototype.visitTimeSecond = vectorIterator;
	IteratorVisitor.prototype.visitTimeMillisecond = vectorIterator;
	IteratorVisitor.prototype.visitTimeMicrosecond = vectorIterator;
	IteratorVisitor.prototype.visitTimeNanosecond = vectorIterator;
	IteratorVisitor.prototype.visitDecimal = vectorIterator;
	IteratorVisitor.prototype.visitList = vectorIterator;
	IteratorVisitor.prototype.visitLargeList = vectorIterator;
	IteratorVisitor.prototype.visitStruct = vectorIterator;
	IteratorVisitor.prototype.visitUnion = vectorIterator;
	IteratorVisitor.prototype.visitDenseUnion = vectorIterator;
	IteratorVisitor.prototype.visitSparseUnion = vectorIterator;
	IteratorVisitor.prototype.visitDictionary = vectorIterator;
	IteratorVisitor.prototype.visitInterval = vectorIterator;
	IteratorVisitor.prototype.visitIntervalDayTime = vectorIterator;
	IteratorVisitor.prototype.visitIntervalYearMonth = vectorIterator;
	IteratorVisitor.prototype.visitIntervalMonthDayNano = vectorIterator;
	IteratorVisitor.prototype.visitDuration = vectorIterator;
	IteratorVisitor.prototype.visitDurationSecond = vectorIterator;
	IteratorVisitor.prototype.visitDurationMillisecond = vectorIterator;
	IteratorVisitor.prototype.visitDurationMicrosecond = vectorIterator;
	IteratorVisitor.prototype.visitDurationNanosecond = vectorIterator;
	IteratorVisitor.prototype.visitFixedSizeList = vectorIterator;
	IteratorVisitor.prototype.visitMap = vectorIterator;
	instance$2 = new IteratorVisitor();
}));
// node_modules/apache-arrow/vector.mjs
var _a$2, kVectorSymbol, visitorsByTypeId, vectorPrototypesByTypeId, Vector, MemoizedVector;
var init_vector = __esmMin((() => {
	init_enum();
	init_vector$1();
	init_type();
	init_data();
	init_chunk();
	init_get();
	init_set();
	init_indexof();
	init_iterator();
	kVectorSymbol = Symbol.for("apache-arrow/Vector");
	visitorsByTypeId = {};
	vectorPrototypesByTypeId = {};
	Vector = class Vector {
		/**
		* Check if an object is an instance of Vector.
		* This works across different instances of the Arrow library.
		*/
		/** @nocollapse */ static isVector(x) {
			return (x === null || x === void 0 ? void 0 : x[kVectorSymbol]) === true;
		}
		constructor(input) {
			var _b, _c, _d;
			const data = input[0] instanceof Vector ? input.flatMap((x) => x.data) : input;
			if (data.length === 0 || data.some((x) => !(x instanceof Data))) throw new TypeError("Vector constructor expects an Array of Data instances.");
			const type = (_b = data[0]) === null || _b === void 0 ? void 0 : _b.type;
			switch (data.length) {
				case 0:
					this._offsets = [0];
					break;
				case 1: {
					const { get, set, indexOf } = visitorsByTypeId[type.typeId];
					const unchunkedData = data[0];
					this.isValid = (index) => isChunkedValid(unchunkedData, index);
					this.get = (index) => get(unchunkedData, index);
					this.set = (index, value) => set(unchunkedData, index, value);
					this.indexOf = (index) => indexOf(unchunkedData, index);
					this._offsets = [0, unchunkedData.length];
					break;
				}
				default:
					Object.setPrototypeOf(this, vectorPrototypesByTypeId[type.typeId]);
					this._offsets = computeChunkOffsets(data);
			}
			this.data = data;
			this.type = type;
			this.stride = strideForType(type);
			this.numChildren = (_d = (_c = type.children) === null || _c === void 0 ? void 0 : _c.length) !== null && _d !== void 0 ? _d : 0;
			this.length = this._offsets.at(-1);
		}
		/**
		* The aggregate size (in bytes) of this Vector's buffers and/or child Vectors.
		*/
		get byteLength() {
			return this.data.reduce((byteLength, data) => byteLength + data.byteLength, 0);
		}
		/**
		* Whether this Vector's elements can contain null values.
		*/
		get nullable() {
			return computeChunkNullable(this.data);
		}
		/**
		* The number of null elements in this Vector.
		*/
		get nullCount() {
			return computeChunkNullCounts(this.data);
		}
		/**
		* The Array or TypedArray constructor used for the JS representation
		*  of the element's values in {@link Vector.prototype.toArray `toArray()`}.
		*/
		get ArrayType() {
			return this.type.ArrayType;
		}
		/**
		* The name that should be printed when the Vector is logged in a message.
		*/
		get [Symbol.toStringTag]() {
			return `${this.VectorName}<${this.type[Symbol.toStringTag]}>`;
		}
		/**
		* The name of this Vector.
		*/
		get VectorName() {
			return `${Type[this.type.typeId]}Vector`;
		}
		/**
		* Check whether an element is null.
		* @param index The index at which to read the validity bitmap.
		*/
		isValid(index) {
			return false;
		}
		/**
		* Get an element value by position.
		* @param index The index of the element to read.
		*/
		get(index) {
			return null;
		}
		/**
		* Get an element value by position.
		* @param index The index of the element to read. A negative index will count back from the last element.
		*/
		at(index) {
			return this.get(wrapIndex(index, this.length));
		}
		/**
		* Set an element value by position.
		* @param index The index of the element to write.
		* @param value The value to set.
		*/
		set(index, value) {}
		/**
		* Retrieve the index of the first occurrence of a value in an Vector.
		* @param element The value to locate in the Vector.
		* @param offset The index at which to begin the search. If offset is omitted, the search starts at index 0.
		*/
		indexOf(element, offset) {
			return -1;
		}
		includes(element, offset) {
			return this.indexOf(element, offset) > -1;
		}
		/**
		* Iterator for the Vector's elements.
		*/
		[Symbol.iterator]() {
			return instance$2.visit(this);
		}
		/**
		* Combines two or more Vectors of the same type.
		* @param others Additional Vectors to add to the end of this Vector.
		*/
		concat(...others) {
			return new Vector(this.data.concat(others.flatMap((x) => x.data).flat(Number.POSITIVE_INFINITY)));
		}
		/**
		* Return a zero-copy sub-section of this Vector.
		* @param start The beginning of the specified portion of the Vector.
		* @param end The end of the specified portion of the Vector. This is exclusive of the element at the index 'end'.
		*/
		slice(begin, end) {
			return new Vector(clampRange(this, begin, end, ({ data, _offsets }, begin, end) => sliceChunks(data, _offsets, begin, end)));
		}
		toJSON() {
			return [...this];
		}
		/**
		* Return a JavaScript Array or TypedArray of the Vector's elements.
		*
		* @note If this Vector contains a single Data chunk and the Vector's type is a
		*  primitive numeric type corresponding to one of the JavaScript TypedArrays, this
		*  method returns a zero-copy slice of the underlying TypedArray values. If there's
		*  more than one chunk, the resulting TypedArray will be a copy of the data from each
		*  chunk's underlying TypedArray values.
		*
		* @returns An Array or TypedArray of the Vector's elements, based on the Vector's DataType.
		*/
		toArray() {
			const { type, data, length, stride, ArrayType } = this;
			switch (type.typeId) {
				case Type.Int:
				case Type.Float:
				case Type.Decimal:
				case Type.Time:
				case Type.Timestamp: switch (data.length) {
					case 0: return new ArrayType();
					case 1: return data[0].values.subarray(0, length * stride);
					default: return data.reduce((memo, { values, length: chunk_length }) => {
						memo.array.set(values.subarray(0, chunk_length * stride), memo.offset);
						memo.offset += chunk_length * stride;
						return memo;
					}, {
						array: new ArrayType(length * stride),
						offset: 0
					}).array;
				}
			}
			return [...this];
		}
		/**
		* Returns a string representation of the Vector.
		*
		* @returns A string representation of the Vector.
		*/
		toString() {
			return `[${[...this].join(",")}]`;
		}
		/**
		* Returns a child Vector by name, or null if this Vector has no child with the given name.
		* @param name The name of the child to retrieve.
		*/
		getChild(name) {
			var _b;
			return this.getChildAt((_b = this.type.children) === null || _b === void 0 ? void 0 : _b.findIndex((f) => f.name === name));
		}
		/**
		* Returns a child Vector by index, or null if this Vector has no child at the supplied index.
		* @param index The index of the child to retrieve.
		*/
		getChildAt(index) {
			if (index > -1 && index < this.numChildren) return new Vector(this.data.map(({ children }) => children[index]));
			return null;
		}
		get isMemoized() {
			if (DataType.isDictionary(this.type)) return this.data[0].dictionary.isMemoized;
			return false;
		}
		/**
		* Adds memoization to the Vector's {@link get} method. For dictionary
		* vectors, this method return a vector that memoizes only the dictionary
		* values.
		*
		* Memoization is very useful when decoding a value is expensive such as
		* Utf8. The memoization creates a cache of the size of the Vector and
		* therefore increases memory usage.
		*
		* @returns A new vector that memoizes calls to {@link get}.
		*/
		memoize() {
			if (DataType.isDictionary(this.type)) {
				const dictionary = new MemoizedVector(this.data[0].dictionary);
				const newData = this.data.map((data) => {
					const cloned = data.clone();
					cloned.dictionary = dictionary;
					return cloned;
				});
				return new Vector(newData);
			}
			return new MemoizedVector(this);
		}
		/**
		* Returns a vector without memoization of the {@link get} method. If this
		* vector is not memoized, this method returns this vector.
		*
		* @returns A new vector without memoization.
		*/
		unmemoize() {
			if (DataType.isDictionary(this.type) && this.isMemoized) {
				const dictionary = this.data[0].dictionary.unmemoize();
				const newData = this.data.map((data) => {
					const newData = data.clone();
					newData.dictionary = dictionary;
					return newData;
				});
				return new Vector(newData);
			}
			return this;
		}
	};
	_a$2 = Symbol.toStringTag;
	Vector[_a$2] = ((proto) => {
		proto.type = DataType.prototype;
		proto.data = [];
		proto.length = 0;
		proto.stride = 1;
		proto.numChildren = 0;
		proto._offsets = new Uint32Array([0]);
		proto[Symbol.isConcatSpreadable] = true;
		proto[kVectorSymbol] = true;
		const typeIds = Object.keys(Type).map((T) => Type[T]).filter((T) => typeof T === "number" && T !== Type.NONE);
		for (const typeId of typeIds) {
			const get = instance$4.getVisitFnByTypeId(typeId);
			const set = instance$5.getVisitFnByTypeId(typeId);
			const indexOf = instance$3.getVisitFnByTypeId(typeId);
			visitorsByTypeId[typeId] = {
				get,
				set,
				indexOf
			};
			vectorPrototypesByTypeId[typeId] = Object.create(proto, {
				["isValid"]: { value: wrapChunkedCall1(isChunkedValid) },
				["get"]: { value: wrapChunkedCall1(instance$4.getVisitFnByTypeId(typeId)) },
				["set"]: { value: wrapChunkedCall2(instance$5.getVisitFnByTypeId(typeId)) },
				["indexOf"]: { value: wrapChunkedIndexOf(instance$3.getVisitFnByTypeId(typeId)) }
			});
		}
		return "Vector";
	})(Vector.prototype);
	Object.defineProperty(Vector, Symbol.hasInstance, { value: function isVectorInstance(instance) {
		return Function.prototype[Symbol.hasInstance].call(this, instance) || this === Vector && Vector.isVector(instance);
	} });
	MemoizedVector = class MemoizedVector extends Vector {
		constructor(vector) {
			super(vector.data);
			const get = this.get;
			const set = this.set;
			const slice = this.slice;
			const cache = new Array(this.length);
			Object.defineProperty(this, "get", { value(index) {
				const cachedValue = cache[index];
				if (cachedValue !== void 0) return cachedValue;
				const value = get.call(this, index);
				cache[index] = value;
				return value;
			} });
			Object.defineProperty(this, "set", { value(index, value) {
				set.call(this, index, value);
				cache[index] = value;
			} });
			Object.defineProperty(this, "slice", { value: (begin, end) => new MemoizedVector(slice.call(this, begin, end)) });
			Object.defineProperty(this, "isMemoized", { value: true });
			Object.defineProperty(this, "unmemoize", { value: () => new Vector(this.data) });
			Object.defineProperty(this, "memoize", { value: () => this });
		}
	};
}));
// node_modules/apache-arrow/fb/block.mjs
var Block;
var init_block = __esmMin((() => {
	Block = class {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		/**
		* Index to the start of the RecordBlock (note this is past the Message header)
		*/
		offset() {
			return this.bb.readInt64(this.bb_pos);
		}
		/**
		* Length of the metadata
		*/
		metaDataLength() {
			return this.bb.readInt32(this.bb_pos + 8);
		}
		/**
		* Length of the data (this is aligned so there can be a gap between this and
		* the metadata).
		*/
		bodyLength() {
			return this.bb.readInt64(this.bb_pos + 16);
		}
		static sizeOf() {
			return 24;
		}
		static createBlock(builder, offset, metaDataLength, bodyLength) {
			builder.prep(8, 24);
			builder.writeInt64(BigInt(bodyLength !== null && bodyLength !== void 0 ? bodyLength : 0));
			builder.pad(4);
			builder.writeInt32(metaDataLength);
			builder.writeInt64(BigInt(offset !== null && offset !== void 0 ? offset : 0));
			return builder.offset();
		}
	};
}));
// node_modules/apache-arrow/fb/footer.mjs
var import_flatbuffers$5, Footer;
var init_footer = __esmMin((() => {
	import_flatbuffers$5 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_block();
	init_key_value();
	init_metadata_version();
	init_schema$1();
	Footer = class Footer {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsFooter(bb, obj) {
			return (obj || new Footer()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsFooter(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$5.SIZE_PREFIX_LENGTH);
			return (obj || new Footer()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		version() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : MetadataVersion.V1;
		}
		schema(obj) {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? (obj || new Schema$1()).__init(this.bb.__indirect(this.bb_pos + offset), this.bb) : null;
		}
		dictionaries(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? (obj || new Block()).__init(this.bb.__vector(this.bb_pos + offset) + index * 24, this.bb) : null;
		}
		dictionariesLength() {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		recordBatches(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? (obj || new Block()).__init(this.bb.__vector(this.bb_pos + offset) + index * 24, this.bb) : null;
		}
		recordBatchesLength() {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		/**
		* User-defined metadata
		*/
		customMetadata(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? (obj || new KeyValue()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + offset) + index * 4), this.bb) : null;
		}
		customMetadataLength() {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		static startFooter(builder) {
			builder.startObject(5);
		}
		static addVersion(builder, version) {
			builder.addFieldInt16(0, version, MetadataVersion.V1);
		}
		static addSchema(builder, schemaOffset) {
			builder.addFieldOffset(1, schemaOffset, 0);
		}
		static addDictionaries(builder, dictionariesOffset) {
			builder.addFieldOffset(2, dictionariesOffset, 0);
		}
		static startDictionariesVector(builder, numElems) {
			builder.startVector(24, numElems, 8);
		}
		static addRecordBatches(builder, recordBatchesOffset) {
			builder.addFieldOffset(3, recordBatchesOffset, 0);
		}
		static startRecordBatchesVector(builder, numElems) {
			builder.startVector(24, numElems, 8);
		}
		static addCustomMetadata(builder, customMetadataOffset) {
			builder.addFieldOffset(4, customMetadataOffset, 0);
		}
		static createCustomMetadataVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addOffset(data[i]);
			return builder.endVector();
		}
		static startCustomMetadataVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static endFooter(builder) {
			return builder.endObject();
		}
		static finishFooterBuffer(builder, offset) {
			builder.finish(offset);
		}
		static finishSizePrefixedFooterBuffer(builder, offset) {
			builder.finish(offset, void 0, true);
		}
	};
}));
// node_modules/apache-arrow/schema.mjs
/** @ignore */
function mergeMaps(m1, m2) {
	return new Map([...m1 || /* @__PURE__ */ new Map(), ...m2 || /* @__PURE__ */ new Map()]);
}
/** @ignore */
function generateDictionaryMap(fields, dictionaries = /* @__PURE__ */ new Map()) {
	for (let i = -1, n = fields.length; ++i < n;) {
		const type = fields[i].type;
		if (DataType.isDictionary(type)) {
			if (!dictionaries.has(type.id)) dictionaries.set(type.id, type.dictionary);
			else if (dictionaries.get(type.id) !== type.dictionary) throw new Error(`Cannot create Schema containing two different dictionaries with the same Id`);
		}
		if (type.children && type.children.length > 0) generateDictionaryMap(type.children, dictionaries);
	}
	return dictionaries;
}
var kSchemaSymbol, kFieldSymbol, Schema, Field;
var init_schema = __esmMin((() => {
	init_enum();
	init_type();
	kSchemaSymbol = Symbol.for("apache-arrow/Schema");
	kFieldSymbol = Symbol.for("apache-arrow/Field");
	Schema = class Schema {
		/**
		* Check if an object is an instance of Schema.
		* This works across different instances of the Arrow library.
		*/
		/** @nocollapse */ static isSchema(x) {
			return (x === null || x === void 0 ? void 0 : x[kSchemaSymbol]) === true;
		}
		constructor(fields = [], metadata, dictionaries, metadataVersion = MetadataVersion.V5) {
			this.fields = fields || [];
			this.metadata = metadata || /* @__PURE__ */ new Map();
			if (!dictionaries) dictionaries = generateDictionaryMap(this.fields);
			this.dictionaries = dictionaries;
			this.metadataVersion = metadataVersion;
		}
		get [Symbol.toStringTag]() {
			return "Schema";
		}
		get names() {
			return this.fields.map((f) => f.name);
		}
		toString() {
			return `Schema<{ ${this.fields.map((f, i) => `${i}: ${f}`).join(", ")} }>`;
		}
		/**
		* Construct a new Schema containing only specified fields.
		*
		* @param fieldNames Names of fields to keep.
		* @returns A new Schema of fields matching the specified names.
		*/
		select(fieldNames) {
			const names = new Set(fieldNames);
			const fields = this.fields.filter((f) => names.has(f.name));
			return new Schema(fields, this.metadata);
		}
		/**
		* Construct a new Schema containing only fields at the specified indices.
		*
		* @param fieldIndices Indices of fields to keep.
		* @returns A new Schema of fields at the specified indices.
		*/
		selectAt(fieldIndices) {
			const fields = fieldIndices.map((i) => this.fields[i]).filter(Boolean);
			return new Schema(fields, this.metadata);
		}
		assign(...args) {
			const other = args[0] instanceof Schema ? args[0] : Array.isArray(args[0]) ? new Schema(args[0]) : new Schema(args);
			const curFields = [...this.fields];
			const metadata = mergeMaps(mergeMaps(/* @__PURE__ */ new Map(), this.metadata), other.metadata);
			const newFields = other.fields.filter((f2) => {
				const i = curFields.findIndex((f) => f.name === f2.name);
				return ~i ? (curFields[i] = f2.clone({ metadata: mergeMaps(mergeMaps(/* @__PURE__ */ new Map(), curFields[i].metadata), f2.metadata) })) && false : true;
			});
			const newDictionaries = generateDictionaryMap(newFields, /* @__PURE__ */ new Map());
			return new Schema([...curFields, ...newFields], metadata, new Map([...this.dictionaries, ...newDictionaries]));
		}
	};
	Schema.prototype.fields = null;
	Schema.prototype.metadata = null;
	Schema.prototype.dictionaries = null;
	Schema.prototype[kSchemaSymbol] = true;
	Object.defineProperty(Schema, Symbol.hasInstance, { value: function isSchemaInstance(instance) {
		return Function.prototype[Symbol.hasInstance].call(this, instance) || this === Schema && Schema.isSchema(instance);
	} });
	Field = class Field {
		/**
		* Check if an object is an instance of Field.
		* This works across different instances of the Arrow library.
		*/
		/** @nocollapse */ static isField(x) {
			return (x === null || x === void 0 ? void 0 : x[kFieldSymbol]) === true;
		}
		/** @nocollapse */
		static new(...args) {
			let [name, type, nullable, metadata] = args;
			if (args[0] && typeof args[0] === "object") {
				({name} = args[0]);
				type === void 0 && (type = args[0].type);
				nullable === void 0 && (nullable = args[0].nullable);
				metadata === void 0 && (metadata = args[0].metadata);
			}
			return new Field(`${name}`, type, nullable, metadata);
		}
		constructor(name, type, nullable = false, metadata) {
			this.name = name;
			this.type = type;
			this.nullable = nullable;
			this.metadata = metadata || /* @__PURE__ */ new Map();
		}
		get typeId() {
			return this.type.typeId;
		}
		get [Symbol.toStringTag]() {
			return "Field";
		}
		toString() {
			return `${this.name}: ${this.type}`;
		}
		clone(...args) {
			let [name, type, nullable, metadata] = args;
			!args[0] || typeof args[0] !== "object" ? [name = this.name, type = this.type, nullable = this.nullable, metadata = this.metadata] = args : {name = this.name, type = this.type, nullable = this.nullable, metadata = this.metadata} = args[0];
			return Field.new(name, type, nullable, metadata);
		}
	};
	Field.prototype.type = null;
	Field.prototype.name = null;
	Field.prototype.nullable = null;
	Field.prototype.metadata = null;
	Field.prototype[kFieldSymbol] = true;
	Object.defineProperty(Field, Symbol.hasInstance, { value: function isFieldInstance(instance) {
		return Function.prototype[Symbol.hasInstance].call(this, instance) || this === Field && Field.isField(instance);
	} });
}));
// node_modules/apache-arrow/ipc/metadata/file.mjs
var import_flatbuffers$4, Builder$1, ByteBuffer$2, Footer_, OffHeapFooter, FileBlock;
var init_file$1 = __esmMin((() => {
	init_block();
	init_footer();
	import_flatbuffers$4 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_schema();
	init_enum();
	init_buffer$1();
	Builder$1 = import_flatbuffers$4.Builder;
	ByteBuffer$2 = import_flatbuffers$4.ByteBuffer;
	Footer_ = class {
		/** @nocollapse */
		static decode(buf) {
			buf = new ByteBuffer$2(toUint8Array(buf));
			const footer = Footer.getRootAsFooter(buf);
			const schema = Schema.decode(footer.schema(), /* @__PURE__ */ new Map(), footer.version());
			return new OffHeapFooter(schema, footer);
		}
		/** @nocollapse */
		static encode(footer) {
			const b = new Builder$1();
			const schemaOffset = Schema.encode(b, footer.schema);
			Footer.startRecordBatchesVector(b, footer.numRecordBatches);
			for (const rb of [...footer.recordBatches()].slice().reverse()) FileBlock.encode(b, rb);
			const recordBatchesOffset = b.endVector();
			Footer.startDictionariesVector(b, footer.numDictionaries);
			for (const db of [...footer.dictionaryBatches()].slice().reverse()) FileBlock.encode(b, db);
			const dictionaryBatchesOffset = b.endVector();
			Footer.startFooter(b);
			Footer.addSchema(b, schemaOffset);
			Footer.addVersion(b, MetadataVersion.V5);
			Footer.addRecordBatches(b, recordBatchesOffset);
			Footer.addDictionaries(b, dictionaryBatchesOffset);
			Footer.finishFooterBuffer(b, Footer.endFooter(b));
			return b.asUint8Array();
		}
		get numRecordBatches() {
			return this._recordBatches.length;
		}
		get numDictionaries() {
			return this._dictionaryBatches.length;
		}
		constructor(schema, version = MetadataVersion.V5, recordBatches, dictionaryBatches) {
			this.schema = schema;
			this.version = version;
			recordBatches && (this._recordBatches = recordBatches);
			dictionaryBatches && (this._dictionaryBatches = dictionaryBatches);
		}
		*recordBatches() {
			for (let block, i = -1, n = this.numRecordBatches; ++i < n;) if (block = this.getRecordBatch(i)) yield block;
		}
		*dictionaryBatches() {
			for (let block, i = -1, n = this.numDictionaries; ++i < n;) if (block = this.getDictionaryBatch(i)) yield block;
		}
		getRecordBatch(index) {
			return index >= 0 && index < this.numRecordBatches && this._recordBatches[index] || null;
		}
		getDictionaryBatch(index) {
			return index >= 0 && index < this.numDictionaries && this._dictionaryBatches[index] || null;
		}
	};
	OffHeapFooter = class extends Footer_ {
		get numRecordBatches() {
			return this._footer.recordBatchesLength();
		}
		get numDictionaries() {
			return this._footer.dictionariesLength();
		}
		constructor(schema, _footer) {
			super(schema, _footer.version());
			this._footer = _footer;
		}
		getRecordBatch(index) {
			if (index >= 0 && index < this.numRecordBatches) {
				const fileBlock = this._footer.recordBatches(index);
				if (fileBlock) return FileBlock.decode(fileBlock);
			}
			return null;
		}
		getDictionaryBatch(index) {
			if (index >= 0 && index < this.numDictionaries) {
				const fileBlock = this._footer.dictionaries(index);
				if (fileBlock) return FileBlock.decode(fileBlock);
			}
			return null;
		}
	};
	FileBlock = class FileBlock {
		/** @nocollapse */
		static decode(block) {
			return new FileBlock(block.metaDataLength(), block.bodyLength(), block.offset());
		}
		/** @nocollapse */
		static encode(b, fileBlock) {
			const { metaDataLength } = fileBlock;
			const offset = BigInt(fileBlock.offset);
			const bodyLength = BigInt(fileBlock.bodyLength);
			return Block.createBlock(b, offset, metaDataLength, bodyLength);
		}
		constructor(metaDataLength, bodyLength, offset) {
			this.metaDataLength = metaDataLength;
			this.offset = bigIntToNumber(offset);
			this.bodyLength = bigIntToNumber(bodyLength);
		}
	};
}));
// node_modules/apache-arrow/fb/message.mjs
var import_flatbuffers$3, Message$1;
var init_message$2 = __esmMin((() => {
	import_flatbuffers$3 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_key_value();
	init_message_header();
	init_metadata_version();
	Message$1 = class Message$1 {
		constructor() {
			this.bb = null;
			this.bb_pos = 0;
		}
		__init(i, bb) {
			this.bb_pos = i;
			this.bb = bb;
			return this;
		}
		static getRootAsMessage(bb, obj) {
			return (obj || new Message$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		static getSizePrefixedRootAsMessage(bb, obj) {
			bb.setPosition(bb.position() + import_flatbuffers$3.SIZE_PREFIX_LENGTH);
			return (obj || new Message$1()).__init(bb.readInt32(bb.position()) + bb.position(), bb);
		}
		version() {
			const offset = this.bb.__offset(this.bb_pos, 4);
			return offset ? this.bb.readInt16(this.bb_pos + offset) : MetadataVersion.V1;
		}
		headerType() {
			const offset = this.bb.__offset(this.bb_pos, 6);
			return offset ? this.bb.readUint8(this.bb_pos + offset) : MessageHeader.NONE;
		}
		header(obj) {
			const offset = this.bb.__offset(this.bb_pos, 8);
			return offset ? this.bb.__union(obj, this.bb_pos + offset) : null;
		}
		bodyLength() {
			const offset = this.bb.__offset(this.bb_pos, 10);
			return offset ? this.bb.readInt64(this.bb_pos + offset) : BigInt("0");
		}
		customMetadata(index, obj) {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? (obj || new KeyValue()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + offset) + index * 4), this.bb) : null;
		}
		customMetadataLength() {
			const offset = this.bb.__offset(this.bb_pos, 12);
			return offset ? this.bb.__vector_len(this.bb_pos + offset) : 0;
		}
		static startMessage(builder) {
			builder.startObject(5);
		}
		static addVersion(builder, version) {
			builder.addFieldInt16(0, version, MetadataVersion.V1);
		}
		static addHeaderType(builder, headerType) {
			builder.addFieldInt8(1, headerType, MessageHeader.NONE);
		}
		static addHeader(builder, headerOffset) {
			builder.addFieldOffset(2, headerOffset, 0);
		}
		static addBodyLength(builder, bodyLength) {
			builder.addFieldInt64(3, bodyLength, BigInt("0"));
		}
		static addCustomMetadata(builder, customMetadataOffset) {
			builder.addFieldOffset(4, customMetadataOffset, 0);
		}
		static createCustomMetadataVector(builder, data) {
			builder.startVector(4, data.length, 4);
			for (let i = data.length - 1; i >= 0; i--) builder.addOffset(data[i]);
			return builder.endVector();
		}
		static startCustomMetadataVector(builder, numElems) {
			builder.startVector(4, numElems, 4);
		}
		static endMessage(builder) {
			return builder.endObject();
		}
		static finishMessageBuffer(builder, offset) {
			builder.finish(offset);
		}
		static finishSizePrefixedMessageBuffer(builder, offset) {
			builder.finish(offset, void 0, true);
		}
		static createMessage(builder, version, headerType, headerOffset, bodyLength, customMetadataOffset) {
			Message$1.startMessage(builder);
			Message$1.addVersion(builder, version);
			Message$1.addHeaderType(builder, headerType);
			Message$1.addHeader(builder, headerOffset);
			Message$1.addBodyLength(builder, bodyLength);
			Message$1.addCustomMetadata(builder, customMetadataOffset);
			return Message$1.endMessage(builder);
		}
	};
}));
// node_modules/apache-arrow/visitor/typeassembler.mjs
var TypeAssembler, instance$1;
var init_typeassembler = __esmMin((() => {
	init_visitor();
	init_null();
	init_int$1();
	init_floating_point();
	init_binary();
	init_binary_view();
	init_large_binary();
	init_bool();
	init_utf8();
	init_utf8_view();
	init_large_utf8();
	init_decimal();
	init_date();
	init_time();
	init_timestamp();
	init_interval$1();
	init_duration();
	init_list();
	init_large_list();
	init_struct_();
	init_union();
	init_dictionary_encoding();
	init_fixed_size_binary();
	init_fixed_size_list();
	init_map$1();
	TypeAssembler = class extends Visitor {
		visit(node, builder) {
			return node == null || builder == null ? void 0 : super.visit(node, builder);
		}
		visitNull(_node, b) {
			Null$1.startNull(b);
			return Null$1.endNull(b);
		}
		visitInt(node, b) {
			Int.startInt(b);
			Int.addBitWidth(b, node.bitWidth);
			Int.addIsSigned(b, node.isSigned);
			return Int.endInt(b);
		}
		visitFloat(node, b) {
			FloatingPoint.startFloatingPoint(b);
			FloatingPoint.addPrecision(b, node.precision);
			return FloatingPoint.endFloatingPoint(b);
		}
		visitBinary(_node, b) {
			Binary$1.startBinary(b);
			return Binary$1.endBinary(b);
		}
		visitBinaryView(_node, b) {
			BinaryView$1.startBinaryView(b);
			return BinaryView$1.endBinaryView(b);
		}
		visitLargeBinary(_node, b) {
			LargeBinary$1.startLargeBinary(b);
			return LargeBinary$1.endLargeBinary(b);
		}
		visitBool(_node, b) {
			Bool$1.startBool(b);
			return Bool$1.endBool(b);
		}
		visitUtf8(_node, b) {
			Utf8$1.startUtf8(b);
			return Utf8$1.endUtf8(b);
		}
		visitUtf8View(_node, b) {
			Utf8View$1.startUtf8View(b);
			return Utf8View$1.endUtf8View(b);
		}
		visitLargeUtf8(_node, b) {
			LargeUtf8$1.startLargeUtf8(b);
			return LargeUtf8$1.endLargeUtf8(b);
		}
		visitDecimal(node, b) {
			Decimal$1.startDecimal(b);
			Decimal$1.addScale(b, node.scale);
			Decimal$1.addPrecision(b, node.precision);
			Decimal$1.addBitWidth(b, node.bitWidth);
			return Decimal$1.endDecimal(b);
		}
		visitDate(node, b) {
			Date$1.startDate(b);
			Date$1.addUnit(b, node.unit);
			return Date$1.endDate(b);
		}
		visitTime(node, b) {
			Time.startTime(b);
			Time.addUnit(b, node.unit);
			Time.addBitWidth(b, node.bitWidth);
			return Time.endTime(b);
		}
		visitTimestamp(node, b) {
			const timezone = node.timezone && b.createString(node.timezone) || void 0;
			Timestamp.startTimestamp(b);
			Timestamp.addUnit(b, node.unit);
			if (timezone !== void 0) Timestamp.addTimezone(b, timezone);
			return Timestamp.endTimestamp(b);
		}
		visitInterval(node, b) {
			Interval.startInterval(b);
			Interval.addUnit(b, node.unit);
			return Interval.endInterval(b);
		}
		visitDuration(node, b) {
			Duration$1.startDuration(b);
			Duration$1.addUnit(b, node.unit);
			return Duration$1.endDuration(b);
		}
		visitList(_node, b) {
			List$1.startList(b);
			return List$1.endList(b);
		}
		visitLargeList(_node, b) {
			LargeList$1.startLargeList(b);
			return LargeList$1.endLargeList(b);
		}
		visitStruct(_node, b) {
			Struct_.startStruct_(b);
			return Struct_.endStruct_(b);
		}
		visitUnion(node, b) {
			Union.startTypeIdsVector(b, node.typeIds.length);
			const typeIds = Union.createTypeIdsVector(b, node.typeIds);
			Union.startUnion(b);
			Union.addMode(b, node.mode);
			Union.addTypeIds(b, typeIds);
			return Union.endUnion(b);
		}
		visitDictionary(node, b) {
			const indexType = this.visit(node.indices, b);
			DictionaryEncoding.startDictionaryEncoding(b);
			DictionaryEncoding.addId(b, BigInt(node.id));
			DictionaryEncoding.addIsOrdered(b, node.isOrdered);
			if (indexType !== void 0) DictionaryEncoding.addIndexType(b, indexType);
			return DictionaryEncoding.endDictionaryEncoding(b);
		}
		visitFixedSizeBinary(node, b) {
			FixedSizeBinary$1.startFixedSizeBinary(b);
			FixedSizeBinary$1.addByteWidth(b, node.byteWidth);
			return FixedSizeBinary$1.endFixedSizeBinary(b);
		}
		visitFixedSizeList(node, b) {
			FixedSizeList$1.startFixedSizeList(b);
			FixedSizeList$1.addListSize(b, node.listSize);
			return FixedSizeList$1.endFixedSizeList(b);
		}
		visitMap(node, b) {
			Map$1.startMap(b);
			Map$1.addKeysSorted(b, node.keysSorted);
			return Map$1.endMap(b);
		}
	};
	instance$1 = new TypeAssembler();
}));
// node_modules/apache-arrow/ipc/metadata/json.mjs
/** @ignore */
function schemaFromJSON(_schema, dictionaries = /* @__PURE__ */ new Map()) {
	return new Schema(schemaFieldsFromJSON(_schema, dictionaries), customMetadataFromJSON(_schema["metadata"]), dictionaries);
}
/** @ignore */
function recordBatchFromJSON(b) {
	return new RecordBatch$1(b["count"], fieldNodesFromJSON(b["columns"]), buffersFromJSON(b["columns"]), null, variadicBufferCountsFromJSON(b["columns"]));
}
/** @ignore */
function dictionaryBatchFromJSON(b) {
	return new DictionaryBatch(recordBatchFromJSON(b["data"]), b["id"], b["isDelta"]);
}
/** @ignore */
function schemaFieldsFromJSON(_schema, dictionaries) {
	return (_schema["fields"] || []).filter(Boolean).map((f) => Field.fromJSON(f, dictionaries));
}
/** @ignore */
function fieldChildrenFromJSON(_field, dictionaries) {
	return (_field["children"] || []).filter(Boolean).map((f) => Field.fromJSON(f, dictionaries));
}
/** @ignore */
function fieldNodesFromJSON(xs) {
	return (xs || []).reduce((fieldNodes, column) => [
		...fieldNodes,
		new FieldNode(column["count"], nullCountFromJSON(column["VALIDITY"])),
		...fieldNodesFromJSON(column["children"])
	], []);
}
/** @ignore */
function buffersFromJSON(xs, buffers = []) {
	for (let i = -1, n = (xs || []).length; ++i < n;) {
		const column = xs[i];
		column["VALIDITY"] && buffers.push(new BufferRegion(buffers.length, column["VALIDITY"].length));
		column["TYPE_ID"] && buffers.push(new BufferRegion(buffers.length, column["TYPE_ID"].length));
		column["OFFSET"] && buffers.push(new BufferRegion(buffers.length, column["OFFSET"].length));
		column["DATA"] && buffers.push(new BufferRegion(buffers.length, column["DATA"].length));
		column["VIEWS"] && buffers.push(new BufferRegion(buffers.length, column["VIEWS"].length));
		if (column["VARIADIC_DATA_BUFFERS"]) for (const buf of column["VARIADIC_DATA_BUFFERS"]) buffers.push(new BufferRegion(buffers.length, buf.length));
		buffers = buffersFromJSON(column["children"], buffers);
	}
	return buffers;
}
/** @ignore */
function nullCountFromJSON(validity) {
	return (validity || []).reduce((sum, val) => sum + +(val === 0), 0);
}
/** @ignore */
function variadicBufferCountsFromJSON(xs) {
	return (xs || []).reduce((counts, column) => [
		...counts,
		...column["VARIADIC_DATA_BUFFERS"] ? [column["VARIADIC_DATA_BUFFERS"].length] : [],
		...variadicBufferCountsFromJSON(column["children"])
	], []);
}
/** @ignore */
function fieldFromJSON(_field, dictionaries) {
	let id;
	let keys;
	let field;
	let dictMeta;
	let type;
	let dictType;
	if (!dictionaries || !(dictMeta = _field["dictionary"])) {
		type = typeFromJSON(_field, fieldChildrenFromJSON(_field, dictionaries));
		field = new Field(_field["name"], type, _field["nullable"], customMetadataFromJSON(_field["metadata"]));
	} else if (!dictionaries.has(id = dictMeta["id"])) {
		keys = (keys = dictMeta["indexType"]) ? indexTypeFromJSON(keys) : new Int32();
		dictionaries.set(id, type = typeFromJSON(_field, fieldChildrenFromJSON(_field, dictionaries)));
		dictType = new Dictionary(type, keys, id, dictMeta["isOrdered"]);
		field = new Field(_field["name"], dictType, _field["nullable"], customMetadataFromJSON(_field["metadata"]));
	} else {
		keys = (keys = dictMeta["indexType"]) ? indexTypeFromJSON(keys) : new Int32();
		dictType = new Dictionary(dictionaries.get(id), keys, id, dictMeta["isOrdered"]);
		field = new Field(_field["name"], dictType, _field["nullable"], customMetadataFromJSON(_field["metadata"]));
	}
	return field || null;
}
/** @ignore */
function customMetadataFromJSON(metadata = []) {
	return new Map(metadata.map(({ key, value }) => [key, value]));
}
/** @ignore */
function indexTypeFromJSON(_type) {
	return new Int_(_type["isSigned"], _type["bitWidth"]);
}
/** @ignore */
function typeFromJSON(f, children) {
	const typeId = f["type"]["name"];
	switch (typeId) {
		case "NONE": return new Null();
		case "null": return new Null();
		case "binary": return new Binary();
		case "largebinary": return new LargeBinary();
		case "binaryview": return new BinaryView();
		case "utf8": return new Utf8();
		case "largeutf8": return new LargeUtf8();
		case "utf8view": return new Utf8View();
		case "bool": return new Bool();
		case "list": return new List((children || [])[0]);
		case "largelist": return new LargeList((children || [])[0]);
		case "struct": return new Struct(children || []);
		case "struct_": return new Struct(children || []);
	}
	switch (typeId) {
		case "int": {
			const t = f["type"];
			return new Int_(t["isSigned"], t["bitWidth"]);
		}
		case "floatingpoint": {
			const t = f["type"];
			return new Float(Precision[t["precision"]]);
		}
		case "decimal": {
			const t = f["type"];
			return new Decimal(t["scale"], t["precision"], t["bitWidth"]);
		}
		case "date": {
			const t = f["type"];
			return new Date_(DateUnit[t["unit"]]);
		}
		case "time": {
			const t = f["type"];
			return new Time_(TimeUnit[t["unit"]], t["bitWidth"]);
		}
		case "timestamp": {
			const t = f["type"];
			return new Timestamp_(TimeUnit[t["unit"]], t["timezone"]);
		}
		case "interval": {
			const t = f["type"];
			return new Interval_(IntervalUnit[t["unit"]]);
		}
		case "duration": {
			const t = f["type"];
			return new Duration(TimeUnit[t["unit"]]);
		}
		case "union": {
			const t = f["type"];
			const [m, ...ms] = (t["mode"] + "").toLowerCase();
			const mode = m.toUpperCase() + ms.join("");
			return new Union_(UnionMode[mode], t["typeIds"] || [], children || []);
		}
		case "fixedsizebinary": {
			const t = f["type"];
			return new FixedSizeBinary(t["byteWidth"]);
		}
		case "fixedsizelist": {
			const t = f["type"];
			return new FixedSizeList(t["listSize"], (children || [])[0]);
		}
		case "map": {
			const t = f["type"];
			return new Map_((children || [])[0], t["keysSorted"]);
		}
	}
	throw new Error(`Unrecognized type: "${typeId}"`);
}
var init_json = __esmMin((() => {
	init_schema();
	init_type();
	init_message$1();
	init_enum();
}));
// node_modules/apache-arrow/ipc/metadata/message.mjs
/** @ignore */
function messageHeaderFromJSON(message, type) {
	return (() => {
		switch (type) {
			case MessageHeader.Schema: return Schema.fromJSON(message);
			case MessageHeader.RecordBatch: return RecordBatch$1.fromJSON(message);
			case MessageHeader.DictionaryBatch: return DictionaryBatch.fromJSON(message);
		}
		throw new Error(`Unrecognized Message type: { name: ${MessageHeader[type]}, type: ${type} }`);
	});
}
/** @ignore */
function decodeMessageHeader(message, type) {
	return (() => {
		switch (type) {
			case MessageHeader.Schema: return Schema.decode(message.header(new Schema$1()), /* @__PURE__ */ new Map(), message.version());
			case MessageHeader.RecordBatch: return RecordBatch$1.decode(message.header(new RecordBatch$2()), message.version());
			case MessageHeader.DictionaryBatch: return DictionaryBatch.decode(message.header(new DictionaryBatch$1()), message.version());
		}
		throw new Error(`Unrecognized Message type: { name: ${MessageHeader[type]}, type: ${type} }`);
	});
}
/** @ignore */
function decodeSchema(_schema, dictionaries = /* @__PURE__ */ new Map(), version = MetadataVersion.V5) {
	const fields = decodeSchemaFields(_schema, dictionaries);
	return new Schema(fields, decodeCustomMetadata(_schema), dictionaries, version);
}
/** @ignore */
function decodeRecordBatch(batch, version = MetadataVersion.V5) {
	return new RecordBatch$1(batch.length(), decodeFieldNodes(batch), decodeBuffers(batch, version), decodeBodyCompression(batch.compression()), decodeVariadicBufferCounts(batch));
}
/** @ignore */
function decodeDictionaryBatch(batch, version = MetadataVersion.V5) {
	return new DictionaryBatch(RecordBatch$1.decode(batch.data(), version), batch.id(), batch.isDelta());
}
/** @ignore */
function decodeBufferRegion(b) {
	return new BufferRegion(b.offset(), b.length());
}
/** @ignore */
function decodeFieldNode(f) {
	return new FieldNode(f.length(), f.nullCount());
}
/** @ignore */
function decodeFieldNodes(batch) {
	const nodes = [];
	for (let f, i = -1, j = -1, n = batch.nodesLength(); ++i < n;) if (f = batch.nodes(i)) nodes[++j] = FieldNode.decode(f);
	return nodes;
}
/** @ignore */
function decodeBuffers(batch, version) {
	const bufferRegions = [];
	for (let b, i = -1, j = -1, n = batch.buffersLength(); ++i < n;) if (b = batch.buffers(i)) {
		if (version < MetadataVersion.V4) b.bb_pos += 8 * (i + 1);
		bufferRegions[++j] = BufferRegion.decode(b);
	}
	return bufferRegions;
}
/** @ignore */
function decodeVariadicBufferCounts(batch) {
	const counts = [];
	const length = Math.trunc(batch.variadicBufferCountsLength());
	for (let i = 0; i < length; ++i) counts.push(bigIntToNumber(batch.variadicBufferCounts(i)));
	return counts;
}
/** @ignore */
function decodeSchemaFields(schema, dictionaries) {
	const fields = [];
	for (let f, i = -1, j = -1, n = schema.fieldsLength(); ++i < n;) if (f = schema.fields(i)) fields[++j] = Field.decode(f, dictionaries);
	return fields;
}
/** @ignore */
function decodeFieldChildren(field, dictionaries) {
	const children = [];
	for (let f, i = -1, j = -1, n = field.childrenLength(); ++i < n;) if (f = field.children(i)) children[++j] = Field.decode(f, dictionaries);
	return children;
}
/** @ignore */
function decodeField(f, dictionaries) {
	let id;
	let field;
	let type;
	let keys;
	let dictType;
	let dictMeta;
	if (!dictionaries || !(dictMeta = f.dictionary())) {
		type = decodeFieldType(f, decodeFieldChildren(f, dictionaries));
		field = new Field(f.name(), type, f.nullable(), decodeCustomMetadata(f));
	} else if (!dictionaries.has(id = bigIntToNumber(dictMeta.id()))) {
		keys = (keys = dictMeta.indexType()) ? decodeIndexType(keys) : new Int32();
		dictionaries.set(id, type = decodeFieldType(f, decodeFieldChildren(f, dictionaries)));
		dictType = new Dictionary(type, keys, id, dictMeta.isOrdered());
		field = new Field(f.name(), dictType, f.nullable(), decodeCustomMetadata(f));
	} else {
		keys = (keys = dictMeta.indexType()) ? decodeIndexType(keys) : new Int32();
		dictType = new Dictionary(dictionaries.get(id), keys, id, dictMeta.isOrdered());
		field = new Field(f.name(), dictType, f.nullable(), decodeCustomMetadata(f));
	}
	return field || null;
}
/** @ignore */
function decodeCustomMetadata(parent) {
	const data = /* @__PURE__ */ new Map();
	if (parent) {
		for (let entry, key, i = -1, n = Math.trunc(parent.customMetadataLength()); ++i < n;) if ((entry = parent.customMetadata(i)) && (key = entry.key()) != null) data.set(key, entry.value());
	}
	return data;
}
/** @ignore */
function decodeMessageCustomMetadata(message) {
	const data = /* @__PURE__ */ new Map();
	for (let entry, key, i = -1, n = Math.trunc(message.customMetadataLength()); ++i < n;) if ((entry = message.customMetadata(i)) && (key = entry.key()) != null) data.set(key, entry.value());
	return data;
}
/** @ignore */
function decodeIndexType(_type) {
	return new Int_(_type.isSigned(), _type.bitWidth());
}
/** @ignore */
function decodeFieldType(f, children) {
	const typeId = f.typeType();
	switch (typeId) {
		case Type$1["NONE"]: return new Null();
		case Type$1["Null"]: return new Null();
		case Type$1["Binary"]: return new Binary();
		case Type$1["LargeBinary"]: return new LargeBinary();
		case Type$1["BinaryView"]: return new BinaryView();
		case Type$1["Utf8"]: return new Utf8();
		case Type$1["LargeUtf8"]: return new LargeUtf8();
		case Type$1["Utf8View"]: return new Utf8View();
		case Type$1["Bool"]: return new Bool();
		case Type$1["List"]: return new List((children || [])[0]);
		case Type$1["LargeList"]: return new LargeList((children || [])[0]);
		case Type$1["Struct_"]: return new Struct(children || []);
	}
	switch (typeId) {
		case Type$1["Int"]: {
			const t = f.type(new Int());
			return new Int_(t.isSigned(), t.bitWidth());
		}
		case Type$1["FloatingPoint"]: {
			const t = f.type(new FloatingPoint());
			return new Float(t.precision());
		}
		case Type$1["Decimal"]: {
			const t = f.type(new Decimal$1());
			return new Decimal(t.scale(), t.precision(), t.bitWidth());
		}
		case Type$1["Date"]: {
			const t = f.type(new Date$1());
			return new Date_(t.unit());
		}
		case Type$1["Time"]: {
			const t = f.type(new Time());
			return new Time_(t.unit(), t.bitWidth());
		}
		case Type$1["Timestamp"]: {
			const t = f.type(new Timestamp());
			return new Timestamp_(t.unit(), t.timezone());
		}
		case Type$1["Interval"]: {
			const t = f.type(new Interval());
			return new Interval_(t.unit());
		}
		case Type$1["Duration"]: {
			const t = f.type(new Duration$1());
			return new Duration(t.unit());
		}
		case Type$1["Union"]: {
			const t = f.type(new Union());
			return new Union_(t.mode(), t.typeIdsArray() || [], children || []);
		}
		case Type$1["FixedSizeBinary"]: {
			const t = f.type(new FixedSizeBinary$1());
			return new FixedSizeBinary(t.byteWidth());
		}
		case Type$1["FixedSizeList"]: {
			const t = f.type(new FixedSizeList$1());
			return new FixedSizeList(t.listSize(), (children || [])[0]);
		}
		case Type$1["Map"]: {
			const t = f.type(new Map$1());
			return new Map_((children || [])[0], t.keysSorted());
		}
	}
	throw new Error(`Unrecognized type: "${Type$1[typeId]}" (${typeId})`);
}
/** @ignore */
function decodeBodyCompression(b) {
	return b ? new BodyCompression(b.codec(), b.method()) : null;
}
/** @ignore */
function encodeSchema(b, schema) {
	const fieldOffsets = schema.fields.map((f) => Field.encode(b, f));
	Schema$1.startFieldsVector(b, fieldOffsets.length);
	const fieldsVectorOffset = Schema$1.createFieldsVector(b, fieldOffsets);
	const metadataOffset = !(schema.metadata && schema.metadata.size > 0) ? -1 : Schema$1.createCustomMetadataVector(b, [...schema.metadata].map(([k, v]) => {
		const key = b.createString(`${k}`);
		const val = b.createString(`${v}`);
		KeyValue.startKeyValue(b);
		KeyValue.addKey(b, key);
		KeyValue.addValue(b, val);
		return KeyValue.endKeyValue(b);
	}));
	Schema$1.startSchema(b);
	Schema$1.addFields(b, fieldsVectorOffset);
	Schema$1.addEndianness(b, platformIsLittleEndian ? Endianness.Little : Endianness.Big);
	if (metadataOffset !== -1) Schema$1.addCustomMetadata(b, metadataOffset);
	return Schema$1.endSchema(b);
}
/** @ignore */
function encodeField(b, field) {
	let nameOffset = -1;
	let typeOffset = -1;
	let dictionaryOffset = -1;
	const type = field.type;
	let typeId = field.typeId;
	if (!DataType.isDictionary(type)) typeOffset = instance$1.visit(type, b);
	else {
		typeId = type.dictionary.typeId;
		dictionaryOffset = instance$1.visit(type, b);
		typeOffset = instance$1.visit(type.dictionary, b);
	}
	const childOffsets = (type.children || []).map((f) => Field.encode(b, f));
	const childrenVectorOffset = Field$1.createChildrenVector(b, childOffsets);
	const metadataOffset = !(field.metadata && field.metadata.size > 0) ? -1 : Field$1.createCustomMetadataVector(b, [...field.metadata].map(([k, v]) => {
		const key = b.createString(`${k}`);
		const val = b.createString(`${v}`);
		KeyValue.startKeyValue(b);
		KeyValue.addKey(b, key);
		KeyValue.addValue(b, val);
		return KeyValue.endKeyValue(b);
	}));
	if (field.name) nameOffset = b.createString(field.name);
	Field$1.startField(b);
	Field$1.addType(b, typeOffset);
	Field$1.addTypeType(b, typeId);
	Field$1.addChildren(b, childrenVectorOffset);
	Field$1.addNullable(b, !!field.nullable);
	if (nameOffset !== -1) Field$1.addName(b, nameOffset);
	if (dictionaryOffset !== -1) Field$1.addDictionary(b, dictionaryOffset);
	if (metadataOffset !== -1) Field$1.addCustomMetadata(b, metadataOffset);
	return Field$1.endField(b);
}
/** @ignore */
function encodeRecordBatch(b, recordBatch) {
	const nodes = recordBatch.nodes || [];
	const buffers = recordBatch.buffers || [];
	const variadicBufferCounts = recordBatch.variadicBufferCounts || [];
	RecordBatch$2.startNodesVector(b, nodes.length);
	for (const n of nodes.slice().reverse()) FieldNode.encode(b, n);
	const nodesVectorOffset = b.endVector();
	RecordBatch$2.startBuffersVector(b, buffers.length);
	for (const b_ of buffers.slice().reverse()) BufferRegion.encode(b, b_);
	const buffersVectorOffset = b.endVector();
	let bodyCompressionOffset = null;
	if (recordBatch.compression !== null) bodyCompressionOffset = encodeBodyCompression(b, recordBatch.compression);
	let variadicBufferCountsOffset = -1;
	if (variadicBufferCounts.length > 0) variadicBufferCountsOffset = RecordBatch$2.createVariadicBufferCountsVector(b, variadicBufferCounts.map(BigInt));
	RecordBatch$2.startRecordBatch(b);
	RecordBatch$2.addLength(b, BigInt(recordBatch.length));
	RecordBatch$2.addNodes(b, nodesVectorOffset);
	RecordBatch$2.addBuffers(b, buffersVectorOffset);
	if (recordBatch.compression !== null && bodyCompressionOffset) RecordBatch$2.addCompression(b, bodyCompressionOffset);
	if (variadicBufferCountsOffset !== -1) RecordBatch$2.addVariadicBufferCounts(b, variadicBufferCountsOffset);
	return RecordBatch$2.endRecordBatch(b);
}
/** @ignore */
function encodeBodyCompression(b, node) {
	BodyCompression$1.startBodyCompression(b);
	BodyCompression$1.addCodec(b, node.type);
	BodyCompression$1.addMethod(b, node.method);
	return BodyCompression$1.endBodyCompression(b);
}
/** @ignore */
function encodeDictionaryBatch(b, dictionaryBatch) {
	const dataOffset = RecordBatch$1.encode(b, dictionaryBatch.data);
	DictionaryBatch$1.startDictionaryBatch(b);
	DictionaryBatch$1.addId(b, BigInt(dictionaryBatch.id));
	DictionaryBatch$1.addIsDelta(b, dictionaryBatch.isDelta);
	DictionaryBatch$1.addData(b, dataOffset);
	return DictionaryBatch$1.endDictionaryBatch(b);
}
/** @ignore */
function encodeFieldNode(b, node) {
	return FieldNode$1.createFieldNode(b, BigInt(node.length), BigInt(node.nullCount));
}
/** @ignore */
function encodeBufferRegion(b, node) {
	return Buffer.createBuffer(b, BigInt(node.offset), BigInt(node.length));
}
var import_flatbuffers$2, Builder, ByteBuffer$1, Message, RecordBatch$1, DictionaryBatch, BufferRegion, FieldNode, BodyCompression, platformIsLittleEndian;
var init_message$1 = __esmMin((() => {
	import_flatbuffers$2 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_schema$1();
	init_int$1();
	init_record_batch();
	init_dictionary_batch();
	init_buffer();
	init_field();
	init_field_node();
	init_type$1();
	init_key_value();
	init_endianness();
	init_floating_point();
	init_decimal();
	init_date();
	init_time();
	init_timestamp();
	init_interval$1();
	init_duration();
	init_union();
	init_fixed_size_binary();
	init_fixed_size_list();
	init_map$1();
	init_message$2();
	init_body_compression();
	init_body_compression_method();
	init_schema();
	init_buffer$1();
	init_enum();
	init_typeassembler();
	init_json();
	init_type();
	Builder = import_flatbuffers$2.Builder;
	ByteBuffer$1 = import_flatbuffers$2.ByteBuffer;
	Message = class Message {
		/** @nocollapse */
		static fromJSON(msg, headerType) {
			const message = new Message(0, MetadataVersion.V5, headerType);
			message._createHeader = messageHeaderFromJSON(msg, headerType);
			return message;
		}
		/** @nocollapse */
		static decode(buf) {
			buf = new ByteBuffer$1(toUint8Array(buf));
			const _message = Message$1.getRootAsMessage(buf);
			const bodyLength = _message.bodyLength();
			const version = _message.version();
			const headerType = _message.headerType();
			const metadata = decodeMessageCustomMetadata(_message);
			const message = new Message(bodyLength, version, headerType, void 0, metadata);
			message._createHeader = decodeMessageHeader(_message, headerType);
			return message;
		}
		/** @nocollapse */
		static encode(message) {
			const b = new Builder();
			let headerOffset = -1;
			if (message.isSchema()) headerOffset = Schema.encode(b, message.header());
			else if (message.isRecordBatch()) headerOffset = RecordBatch$1.encode(b, message.header());
			else if (message.isDictionaryBatch()) headerOffset = DictionaryBatch.encode(b, message.header());
			const customMetadataOffset = !(message.metadata && message.metadata.size > 0) ? -1 : Message$1.createCustomMetadataVector(b, [...message.metadata].map(([k, v]) => {
				const key = b.createString(`${k}`);
				const val = b.createString(`${v}`);
				KeyValue.startKeyValue(b);
				KeyValue.addKey(b, key);
				KeyValue.addValue(b, val);
				return KeyValue.endKeyValue(b);
			}));
			Message$1.startMessage(b);
			Message$1.addVersion(b, MetadataVersion.V5);
			Message$1.addHeader(b, headerOffset);
			Message$1.addHeaderType(b, message.headerType);
			Message$1.addBodyLength(b, BigInt(message.bodyLength));
			if (customMetadataOffset !== -1) Message$1.addCustomMetadata(b, customMetadataOffset);
			Message$1.finishMessageBuffer(b, Message$1.endMessage(b));
			return b.asUint8Array();
		}
		/** @nocollapse */
		static from(header, bodyLength = 0) {
			if (header instanceof Schema) return new Message(0, MetadataVersion.V5, MessageHeader.Schema, header);
			if (header instanceof RecordBatch$1) return new Message(bodyLength, MetadataVersion.V5, MessageHeader.RecordBatch, header, header.metadata);
			if (header instanceof DictionaryBatch) return new Message(bodyLength, MetadataVersion.V5, MessageHeader.DictionaryBatch, header);
			throw new Error(`Unrecognized Message header: ${header}`);
		}
		get type() {
			return this.headerType;
		}
		get version() {
			return this._version;
		}
		get headerType() {
			return this._headerType;
		}
		get compression() {
			return this._compression;
		}
		get bodyLength() {
			return this._bodyLength;
		}
		get metadata() {
			return this._metadata;
		}
		header() {
			return this._createHeader();
		}
		isSchema() {
			return this.headerType === MessageHeader.Schema;
		}
		isRecordBatch() {
			return this.headerType === MessageHeader.RecordBatch;
		}
		isDictionaryBatch() {
			return this.headerType === MessageHeader.DictionaryBatch;
		}
		constructor(bodyLength, version, headerType, header, metadata) {
			this._version = version;
			this._headerType = headerType;
			this.body = /* @__PURE__ */ new Uint8Array(0);
			this._compression = header === null || header === void 0 ? void 0 : header.compression;
			header && (this._createHeader = () => header);
			this._bodyLength = bigIntToNumber(bodyLength);
			this._metadata = metadata || /* @__PURE__ */ new Map();
		}
	};
	RecordBatch$1 = class {
		get nodes() {
			return this._nodes;
		}
		get length() {
			return this._length;
		}
		get buffers() {
			return this._buffers;
		}
		get compression() {
			return this._compression;
		}
		get variadicBufferCounts() {
			return this._variadicBufferCounts;
		}
		get metadata() {
			return this._metadata;
		}
		constructor(length, nodes, buffers, compression, variadicBufferCounts = [], metadata) {
			this._nodes = nodes;
			this._buffers = buffers;
			this._length = bigIntToNumber(length);
			this._compression = compression;
			this._variadicBufferCounts = variadicBufferCounts;
			this._metadata = metadata || /* @__PURE__ */ new Map();
		}
	};
	DictionaryBatch = class {
		get id() {
			return this._id;
		}
		get data() {
			return this._data;
		}
		get isDelta() {
			return this._isDelta;
		}
		get length() {
			return this.data.length;
		}
		get nodes() {
			return this.data.nodes;
		}
		get buffers() {
			return this.data.buffers;
		}
		constructor(data, id, isDelta = false) {
			this._data = data;
			this._isDelta = isDelta;
			this._id = bigIntToNumber(id);
		}
	};
	BufferRegion = class {
		constructor(offset, length) {
			this.offset = bigIntToNumber(offset);
			this.length = bigIntToNumber(length);
		}
	};
	FieldNode = class {
		constructor(length, nullCount) {
			this.length = bigIntToNumber(length);
			this.nullCount = bigIntToNumber(nullCount);
		}
	};
	BodyCompression = class {
		constructor(type, method = BodyCompressionMethod.BUFFER) {
			this.type = type;
			this.method = method;
		}
	};
	Field["encode"] = encodeField;
	Field["decode"] = decodeField;
	Field["fromJSON"] = fieldFromJSON;
	Schema["encode"] = encodeSchema;
	Schema["decode"] = decodeSchema;
	Schema["fromJSON"] = schemaFromJSON;
	RecordBatch$1["encode"] = encodeRecordBatch;
	RecordBatch$1["decode"] = decodeRecordBatch;
	RecordBatch$1["fromJSON"] = recordBatchFromJSON;
	DictionaryBatch["encode"] = encodeDictionaryBatch;
	DictionaryBatch["decode"] = decodeDictionaryBatch;
	DictionaryBatch["fromJSON"] = dictionaryBatchFromJSON;
	FieldNode["encode"] = encodeFieldNode;
	FieldNode["decode"] = decodeFieldNode;
	BufferRegion["encode"] = encodeBufferRegion;
	BufferRegion["decode"] = decodeBufferRegion;
	BodyCompression["encode"] = encodeBodyCompression;
	BodyCompression["decode"] = decodeBodyCompression;
	platformIsLittleEndian = (() => {
		const buffer = /* @__PURE__ */ new ArrayBuffer(2);
		new DataView(buffer).setInt16(0, 256, true);
		return new Int16Array(buffer)[0] === 256;
	})();
}));
// node_modules/apache-arrow/io/interfaces.mjs
var ITERATOR_DONE, ArrowJSON, ReadableInterop, AsyncQueue;
var init_interfaces = __esmMin((() => {
	init_tslib_es6();
	init_adapters();
	ITERATOR_DONE = Object.freeze({
		done: true,
		value: void 0
	});
	ArrowJSON = class {
		constructor(_json) {
			this._json = _json;
		}
		get schema() {
			return this._json["schema"];
		}
		get batches() {
			return this._json["batches"] || [];
		}
		get dictionaries() {
			return this._json["dictionaries"] || [];
		}
	};
	ReadableInterop = class {
		tee() {
			return this._getDOMStream().tee();
		}
		pipe(writable, options) {
			return this._getNodeStream().pipe(writable, options);
		}
		pipeTo(writable, options) {
			return this._getDOMStream().pipeTo(writable, options);
		}
		pipeThrough(duplex, options) {
			return this._getDOMStream().pipeThrough(duplex, options);
		}
		_getDOMStream() {
			return this._DOMStream || (this._DOMStream = this.toDOMStream());
		}
		_getNodeStream() {
			return this._nodeStream || (this._nodeStream = this.toNodeStream());
		}
	};
	AsyncQueue = class extends ReadableInterop {
		constructor() {
			super();
			this._values = [];
			this.resolvers = [];
			this._closedPromise = new Promise((r) => this._closedPromiseResolve = r);
		}
		get closed() {
			return this._closedPromise;
		}
		cancel(reason) {
			return __awaiter(this, void 0, void 0, function* () {
				yield this.return(reason);
			});
		}
		write(value) {
			if (this._ensureOpen()) this.resolvers.length <= 0 ? this._values.push(value) : this.resolvers.shift().resolve({
				done: false,
				value
			});
		}
		abort(value) {
			if (this._closedPromiseResolve) this.resolvers.length <= 0 ? this._error = { error: value } : this.resolvers.shift().reject({
				done: true,
				value
			});
		}
		close() {
			if (this._closedPromiseResolve) {
				const { resolvers } = this;
				while (resolvers.length > 0) resolvers.shift().resolve(ITERATOR_DONE);
				this._closedPromiseResolve();
				this._closedPromiseResolve = void 0;
			}
		}
		[Symbol.asyncIterator]() {
			return this;
		}
		toDOMStream(options) {
			return adapters_default.toDOMStream(this._closedPromiseResolve || this._error ? this : this._values, options);
		}
		toNodeStream(options) {
			return adapters_default.toNodeStream(this._closedPromiseResolve || this._error ? this : this._values, options);
		}
		throw(_) {
			return __awaiter(this, void 0, void 0, function* () {
				yield this.abort(_);
				return ITERATOR_DONE;
			});
		}
		return(_) {
			return __awaiter(this, void 0, void 0, function* () {
				yield this.close();
				return ITERATOR_DONE;
			});
		}
		read(size) {
			return __awaiter(this, void 0, void 0, function* () {
				return (yield this.next(size, "read")).value;
			});
		}
		peek(size) {
			return __awaiter(this, void 0, void 0, function* () {
				return (yield this.next(size, "peek")).value;
			});
		}
		next(..._args) {
			if (this._values.length > 0) return Promise.resolve({
				done: false,
				value: this._values.shift()
			});
			else if (this._error) return Promise.reject({
				done: true,
				value: this._error.error
			});
			else if (!this._closedPromiseResolve) return Promise.resolve(ITERATOR_DONE);
			else return new Promise((resolve, reject) => {
				this.resolvers.push({
					resolve,
					reject
				});
			});
		}
		_ensureOpen() {
			if (this._closedPromiseResolve) return true;
			throw new Error(`AsyncQueue is closed`);
		}
	};
}));
// node_modules/apache-arrow/io/stream.mjs
var AsyncByteQueue, ByteStream, AsyncByteStream, ByteStreamSource, AsyncByteStreamSource;
var init_stream = __esmMin((() => {
	init_tslib_es6();
	init_adapters();
	init_utf8$1();
	init_interfaces();
	init_buffer$1();
	init_compat();
	AsyncByteQueue = class extends AsyncQueue {
		write(value) {
			if ((value = toUint8Array(value)).byteLength > 0) return super.write(value);
		}
		toString(sync = false) {
			return sync ? decodeUtf8(this.toUint8Array(true)) : this.toUint8Array(false).then(decodeUtf8);
		}
		toUint8Array(sync = false) {
			return sync ? joinUint8Arrays(this._values)[0] : (() => __awaiter(this, void 0, void 0, function* () {
				var _a, e_1, _b, _c;
				const buffers = [];
				let byteLength = 0;
				try {
					for (var _d = true, _e = __asyncValues(this), _f; _f = yield _e.next(), _a = _f.done, !_a; _d = true) {
						_c = _f.value;
						_d = false;
						const chunk = _c;
						buffers.push(chunk);
						byteLength += chunk.byteLength;
					}
				} catch (e_1_1) {
					e_1 = { error: e_1_1 };
				} finally {
					try {
						if (!_d && !_a && (_b = _e.return)) yield _b.call(_e);
					} finally {
						if (e_1) throw e_1.error;
					}
				}
				return joinUint8Arrays(buffers, byteLength)[0];
			}))();
		}
	};
	ByteStream = class {
		constructor(source) {
			if (source) this.source = new ByteStreamSource(adapters_default.fromIterable(source));
		}
		[Symbol.iterator]() {
			return this;
		}
		next(value) {
			return this.source.next(value);
		}
		throw(value) {
			return this.source.throw(value);
		}
		return(value) {
			return this.source.return(value);
		}
		peek(size) {
			return this.source.peek(size);
		}
		read(size) {
			return this.source.read(size);
		}
	};
	AsyncByteStream = class AsyncByteStream {
		constructor(source) {
			if (source instanceof AsyncByteStream) this.source = source.source;
			else if (source instanceof AsyncByteQueue) this.source = new AsyncByteStreamSource(adapters_default.fromAsyncIterable(source));
			else if (isReadableNodeStream(source)) this.source = new AsyncByteStreamSource(adapters_default.fromNodeStream(source));
			else if (isReadableDOMStream(source)) this.source = new AsyncByteStreamSource(adapters_default.fromDOMStream(source));
			else if (isFetchResponse(source)) this.source = new AsyncByteStreamSource(adapters_default.fromDOMStream(source.body));
			else if (isIterable(source)) this.source = new AsyncByteStreamSource(adapters_default.fromIterable(source));
			else if (isPromise(source)) this.source = new AsyncByteStreamSource(adapters_default.fromAsyncIterable(source));
			else if (isAsyncIterable(source)) this.source = new AsyncByteStreamSource(adapters_default.fromAsyncIterable(source));
		}
		[Symbol.asyncIterator]() {
			return this;
		}
		next(value) {
			return this.source.next(value);
		}
		throw(value) {
			return this.source.throw(value);
		}
		return(value) {
			return this.source.return(value);
		}
		get closed() {
			return this.source.closed;
		}
		cancel(reason) {
			return this.source.cancel(reason);
		}
		peek(size) {
			return this.source.peek(size);
		}
		read(size) {
			return this.source.read(size);
		}
	};
	ByteStreamSource = class {
		constructor(source) {
			this.source = source;
		}
		cancel(reason) {
			this.return(reason);
		}
		peek(size) {
			return this.next(size, "peek").value;
		}
		read(size) {
			return this.next(size, "read").value;
		}
		next(size, cmd = "read") {
			return this.source.next({
				cmd,
				size
			});
		}
		throw(value) {
			return Object.create(this.source.throw && this.source.throw(value) || ITERATOR_DONE);
		}
		return(value) {
			return Object.create(this.source.return && this.source.return(value) || ITERATOR_DONE);
		}
	};
	AsyncByteStreamSource = class {
		constructor(source) {
			this.source = source;
			this._closedPromise = new Promise((r) => this._closedPromiseResolve = r);
		}
		cancel(reason) {
			return __awaiter(this, void 0, void 0, function* () {
				yield this.return(reason);
			});
		}
		get closed() {
			return this._closedPromise;
		}
		read(size) {
			return __awaiter(this, void 0, void 0, function* () {
				return (yield this.next(size, "read")).value;
			});
		}
		peek(size) {
			return __awaiter(this, void 0, void 0, function* () {
				return (yield this.next(size, "peek")).value;
			});
		}
		next(size_1) {
			return __awaiter(this, arguments, void 0, function* (size, cmd = "read") {
				return yield this.source.next({
					cmd,
					size
				});
			});
		}
		throw(value) {
			return __awaiter(this, void 0, void 0, function* () {
				const result = this.source.throw && (yield this.source.throw(value)) || ITERATOR_DONE;
				this._closedPromiseResolve && this._closedPromiseResolve();
				this._closedPromiseResolve = void 0;
				return Object.create(result);
			});
		}
		return(value) {
			return __awaiter(this, void 0, void 0, function* () {
				const result = this.source.return && (yield this.source.return(value)) || ITERATOR_DONE;
				this._closedPromiseResolve && this._closedPromiseResolve();
				this._closedPromiseResolve = void 0;
				return Object.create(result);
			});
		}
	};
}));
// node_modules/apache-arrow/io/file.mjs
var RandomAccessFile, AsyncRandomAccessFile;
var init_file = __esmMin((() => {
	init_tslib_es6();
	init_stream();
	init_buffer$1();
	RandomAccessFile = class extends ByteStream {
		constructor(buffer, byteLength) {
			super();
			this.position = 0;
			this.buffer = toUint8Array(buffer);
			this.size = byteLength === void 0 ? this.buffer.byteLength : byteLength;
		}
		readInt32(position) {
			const { buffer, byteOffset } = this.readAt(position, 4);
			return new DataView(buffer, byteOffset).getInt32(0, true);
		}
		seek(position) {
			this.position = Math.min(position, this.size);
			return position < this.size;
		}
		read(nBytes) {
			const { buffer, size, position } = this;
			if (buffer && position < size) {
				if (typeof nBytes !== "number") nBytes = Number.POSITIVE_INFINITY;
				this.position = Math.min(size, position + Math.min(size - position, nBytes));
				return buffer.subarray(position, this.position);
			}
			return null;
		}
		readAt(position, nBytes) {
			const buf = this.buffer;
			const end = Math.min(this.size, position + nBytes);
			return buf ? buf.subarray(position, end) : new Uint8Array(nBytes);
		}
		close() {
			this.buffer && (this.buffer = null);
		}
		throw(value) {
			this.close();
			return {
				done: true,
				value
			};
		}
		return(value) {
			this.close();
			return {
				done: true,
				value
			};
		}
	};
	AsyncRandomAccessFile = class extends AsyncByteStream {
		constructor(file, byteLength) {
			super();
			this.position = 0;
			this._handle = file;
			if (typeof byteLength === "number") this.size = byteLength;
			else this._pending = (() => __awaiter(this, void 0, void 0, function* () {
				this.size = (yield file.stat()).size;
				delete this._pending;
			}))();
		}
		readInt32(position) {
			return __awaiter(this, void 0, void 0, function* () {
				const { buffer, byteOffset } = yield this.readAt(position, 4);
				return new DataView(buffer, byteOffset).getInt32(0, true);
			});
		}
		seek(position) {
			return __awaiter(this, void 0, void 0, function* () {
				this._pending && (yield this._pending);
				this.position = Math.min(position, this.size);
				return position < this.size;
			});
		}
		read(nBytes) {
			return __awaiter(this, void 0, void 0, function* () {
				this._pending && (yield this._pending);
				const { _handle: file, size, position } = this;
				if (file && position < size) {
					if (typeof nBytes !== "number") nBytes = Number.POSITIVE_INFINITY;
					let pos = position, offset = 0, bytesRead = 0;
					const end = Math.min(size, pos + Math.min(size - pos, nBytes));
					const buffer = new Uint8Array(Math.max(0, (this.position = end) - pos));
					while ((pos += bytesRead) < end && (offset += bytesRead) < buffer.byteLength) ({bytesRead} = yield file.read(buffer, offset, buffer.byteLength - offset, pos));
					return buffer;
				}
				return null;
			});
		}
		readAt(position, nBytes) {
			return __awaiter(this, void 0, void 0, function* () {
				this._pending && (yield this._pending);
				const { _handle: file, size } = this;
				if (file && position + nBytes < size) {
					const end = Math.min(size, position + nBytes);
					const buffer = new Uint8Array(end - position);
					return (yield file.read(buffer, 0, nBytes, position)).buffer;
				}
				return new Uint8Array(nBytes);
			});
		}
		close() {
			return __awaiter(this, void 0, void 0, function* () {
				const f = this._handle;
				this._handle = null;
				f && (yield f.close());
			});
		}
		throw(value) {
			return __awaiter(this, void 0, void 0, function* () {
				yield this.close();
				return {
					done: true,
					value
				};
			});
		}
		return(value) {
			return __awaiter(this, void 0, void 0, function* () {
				yield this.close();
				return {
					done: true,
					value
				};
			});
		}
	};
}));
// node_modules/apache-arrow/util/int.mjs
/** @ignore */
function intAsHex(value) {
	if (value < 0) value = 0xffffffff + value + 1;
	return `0x${value.toString(16)}`;
}
var carryBit16, kInt32DecimalDigits, kPowersOfTen, BaseInt64, Uint64, Int64, Int128;
var init_int = __esmMin((() => {
	carryBit16 = 65536;
	kInt32DecimalDigits = 8;
	kPowersOfTen = [
		1,
		10,
		100,
		1e3,
		1e4,
		1e5,
		1e6,
		1e7,
		1e8
	];
	BaseInt64 = class {
		constructor(buffer) {
			this.buffer = buffer;
		}
		high() {
			return this.buffer[1];
		}
		low() {
			return this.buffer[0];
		}
		_times(other) {
			const L = new Uint32Array([
				this.buffer[1] >>> 16,
				this.buffer[1] & 65535,
				this.buffer[0] >>> 16,
				this.buffer[0] & 65535
			]);
			const R = new Uint32Array([
				other.buffer[1] >>> 16,
				other.buffer[1] & 65535,
				other.buffer[0] >>> 16,
				other.buffer[0] & 65535
			]);
			let product = L[3] * R[3];
			this.buffer[0] = product & 65535;
			let sum = product >>> 16;
			product = L[2] * R[3];
			sum += product;
			product = L[3] * R[2] >>> 0;
			sum += product;
			this.buffer[0] += sum << 16;
			this.buffer[1] = sum >>> 0 < product ? carryBit16 : 0;
			this.buffer[1] += sum >>> 16;
			this.buffer[1] += L[1] * R[3] + L[2] * R[2] + L[3] * R[1];
			this.buffer[1] += L[0] * R[3] + L[1] * R[2] + L[2] * R[1] + L[3] * R[0] << 16;
			return this;
		}
		_plus(other) {
			const sum = this.buffer[0] + other.buffer[0] >>> 0;
			this.buffer[1] += other.buffer[1];
			if (sum < this.buffer[0] >>> 0) ++this.buffer[1];
			this.buffer[0] = sum;
		}
		lessThan(other) {
			return this.buffer[1] < other.buffer[1] || this.buffer[1] === other.buffer[1] && this.buffer[0] < other.buffer[0];
		}
		equals(other) {
			return this.buffer[1] === other.buffer[1] && this.buffer[0] == other.buffer[0];
		}
		greaterThan(other) {
			return other.lessThan(this);
		}
		hex() {
			return `${intAsHex(this.buffer[1])} ${intAsHex(this.buffer[0])}`;
		}
	};
	Uint64 = class Uint64 extends BaseInt64 {
		times(other) {
			this._times(other);
			return this;
		}
		plus(other) {
			this._plus(other);
			return this;
		}
		/** @nocollapse */
		static from(val, out_buffer = /* @__PURE__ */ new Uint32Array(2)) {
			return Uint64.fromString(typeof val === "string" ? val : val.toString(), out_buffer);
		}
		/** @nocollapse */
		static fromNumber(num, out_buffer = /* @__PURE__ */ new Uint32Array(2)) {
			return Uint64.fromString(num.toString(), out_buffer);
		}
		/** @nocollapse */
		static fromString(str, out_buffer = /* @__PURE__ */ new Uint32Array(2)) {
			const length = str.length;
			const out = new Uint64(out_buffer);
			for (let posn = 0; posn < length;) {
				const group = kInt32DecimalDigits < length - posn ? kInt32DecimalDigits : length - posn;
				const chunk = new Uint64(new Uint32Array([Number.parseInt(str.slice(posn, posn + group), 10), 0]));
				const multiple = new Uint64(new Uint32Array([kPowersOfTen[group], 0]));
				out.times(multiple);
				out.plus(chunk);
				posn += group;
			}
			return out;
		}
		/** @nocollapse */
		static convertArray(values) {
			const data = new Uint32Array(values.length * 2);
			for (let i = -1, n = values.length; ++i < n;) Uint64.from(values[i], new Uint32Array(data.buffer, data.byteOffset + 2 * i * 4, 2));
			return data;
		}
		/** @nocollapse */
		static multiply(left, right) {
			return new Uint64(new Uint32Array(left.buffer)).times(right);
		}
		/** @nocollapse */
		static add(left, right) {
			return new Uint64(new Uint32Array(left.buffer)).plus(right);
		}
	};
	Int64 = class Int64 extends BaseInt64 {
		negate() {
			this.buffer[0] = ~this.buffer[0] + 1;
			this.buffer[1] = ~this.buffer[1];
			if (this.buffer[0] == 0) ++this.buffer[1];
			return this;
		}
		times(other) {
			this._times(other);
			return this;
		}
		plus(other) {
			this._plus(other);
			return this;
		}
		lessThan(other) {
			const this_high = this.buffer[1] << 0;
			const other_high = other.buffer[1] << 0;
			return this_high < other_high || this_high === other_high && this.buffer[0] < other.buffer[0];
		}
		/** @nocollapse */
		static from(val, out_buffer = /* @__PURE__ */ new Uint32Array(2)) {
			return Int64.fromString(typeof val === "string" ? val : val.toString(), out_buffer);
		}
		/** @nocollapse */
		static fromNumber(num, out_buffer = /* @__PURE__ */ new Uint32Array(2)) {
			return Int64.fromString(num.toString(), out_buffer);
		}
		/** @nocollapse */
		static fromString(str, out_buffer = /* @__PURE__ */ new Uint32Array(2)) {
			const negate = str.startsWith("-");
			const length = str.length;
			const out = new Int64(out_buffer);
			for (let posn = negate ? 1 : 0; posn < length;) {
				const group = kInt32DecimalDigits < length - posn ? kInt32DecimalDigits : length - posn;
				const chunk = new Int64(new Uint32Array([Number.parseInt(str.slice(posn, posn + group), 10), 0]));
				const multiple = new Int64(new Uint32Array([kPowersOfTen[group], 0]));
				out.times(multiple);
				out.plus(chunk);
				posn += group;
			}
			return negate ? out.negate() : out;
		}
		/** @nocollapse */
		static convertArray(values) {
			const data = new Uint32Array(values.length * 2);
			for (let i = -1, n = values.length; ++i < n;) Int64.from(values[i], new Uint32Array(data.buffer, data.byteOffset + 2 * i * 4, 2));
			return data;
		}
		/** @nocollapse */
		static multiply(left, right) {
			return new Int64(new Uint32Array(left.buffer)).times(right);
		}
		/** @nocollapse */
		static add(left, right) {
			return new Int64(new Uint32Array(left.buffer)).plus(right);
		}
	};
	Int128 = class Int128 {
		constructor(buffer) {
			this.buffer = buffer;
		}
		high() {
			return new Int64(new Uint32Array(this.buffer.buffer, this.buffer.byteOffset + 8, 2));
		}
		low() {
			return new Int64(new Uint32Array(this.buffer.buffer, this.buffer.byteOffset, 2));
		}
		negate() {
			this.buffer[0] = ~this.buffer[0] + 1;
			this.buffer[1] = ~this.buffer[1];
			this.buffer[2] = ~this.buffer[2];
			this.buffer[3] = ~this.buffer[3];
			if (this.buffer[0] == 0) ++this.buffer[1];
			if (this.buffer[1] == 0) ++this.buffer[2];
			if (this.buffer[2] == 0) ++this.buffer[3];
			return this;
		}
		times(other) {
			const L0 = new Uint64(new Uint32Array([this.buffer[3], 0]));
			const L1 = new Uint64(new Uint32Array([this.buffer[2], 0]));
			const L2 = new Uint64(new Uint32Array([this.buffer[1], 0]));
			const L3 = new Uint64(new Uint32Array([this.buffer[0], 0]));
			const R0 = new Uint64(new Uint32Array([other.buffer[3], 0]));
			const R1 = new Uint64(new Uint32Array([other.buffer[2], 0]));
			const R2 = new Uint64(new Uint32Array([other.buffer[1], 0]));
			const R3 = new Uint64(new Uint32Array([other.buffer[0], 0]));
			let product = Uint64.multiply(L3, R3);
			this.buffer[0] = product.low();
			const sum = new Uint64(new Uint32Array([product.high(), 0]));
			product = Uint64.multiply(L2, R3);
			sum.plus(product);
			product = Uint64.multiply(L3, R2);
			sum.plus(product);
			this.buffer[1] = sum.low();
			this.buffer[3] = sum.lessThan(product) ? 1 : 0;
			this.buffer[2] = sum.high();
			new Uint64(new Uint32Array(this.buffer.buffer, this.buffer.byteOffset + 8, 2)).plus(Uint64.multiply(L1, R3)).plus(Uint64.multiply(L2, R2)).plus(Uint64.multiply(L3, R1));
			this.buffer[3] += Uint64.multiply(L0, R3).plus(Uint64.multiply(L1, R2)).plus(Uint64.multiply(L2, R1)).plus(Uint64.multiply(L3, R0)).low();
			return this;
		}
		plus(other) {
			const sums = /* @__PURE__ */ new Uint32Array(4);
			sums[3] = this.buffer[3] + other.buffer[3] >>> 0;
			sums[2] = this.buffer[2] + other.buffer[2] >>> 0;
			sums[1] = this.buffer[1] + other.buffer[1] >>> 0;
			sums[0] = this.buffer[0] + other.buffer[0] >>> 0;
			if (sums[0] < this.buffer[0] >>> 0) ++sums[1];
			if (sums[1] < this.buffer[1] >>> 0) ++sums[2];
			if (sums[2] < this.buffer[2] >>> 0) ++sums[3];
			this.buffer[3] = sums[3];
			this.buffer[2] = sums[2];
			this.buffer[1] = sums[1];
			this.buffer[0] = sums[0];
			return this;
		}
		hex() {
			return `${intAsHex(this.buffer[3])} ${intAsHex(this.buffer[2])} ${intAsHex(this.buffer[1])} ${intAsHex(this.buffer[0])}`;
		}
		/** @nocollapse */
		static multiply(left, right) {
			return new Int128(new Uint32Array(left.buffer)).times(right);
		}
		/** @nocollapse */
		static add(left, right) {
			return new Int128(new Uint32Array(left.buffer)).plus(right);
		}
		/** @nocollapse */
		static from(val, out_buffer = /* @__PURE__ */ new Uint32Array(4)) {
			return Int128.fromString(typeof val === "string" ? val : val.toString(), out_buffer);
		}
		/** @nocollapse */
		static fromNumber(num, out_buffer = /* @__PURE__ */ new Uint32Array(4)) {
			return Int128.fromString(num.toString(), out_buffer);
		}
		/** @nocollapse */
		static fromString(str, out_buffer = /* @__PURE__ */ new Uint32Array(4)) {
			const negate = str.startsWith("-");
			const length = str.length;
			const out = new Int128(out_buffer);
			for (let posn = negate ? 1 : 0; posn < length;) {
				const group = kInt32DecimalDigits < length - posn ? kInt32DecimalDigits : length - posn;
				const chunk = new Int128(new Uint32Array([
					Number.parseInt(str.slice(posn, posn + group), 10),
					0,
					0,
					0
				]));
				const multiple = new Int128(new Uint32Array([
					kPowersOfTen[group],
					0,
					0,
					0
				]));
				out.times(multiple);
				out.plus(chunk);
				posn += group;
			}
			return negate ? out.negate() : out;
		}
		/** @nocollapse */
		static convertArray(values) {
			const data = new Uint32Array(values.length * 4);
			for (let i = -1, n = values.length; ++i < n;) Int128.from(values[i], new Uint32Array(data.buffer, data.byteOffset + 16 * i, 4));
			return data;
		}
	};
}));
// node_modules/apache-arrow/util/interval.mjs
function toIntervalDayTimeInt32Array(objects) {
	var _a, _b;
	const length = objects.length;
	const array = new Int32Array(length * 2);
	for (let oi = 0, ai = 0; oi < length; oi++) {
		const interval = objects[oi];
		array[ai++] = (_a = interval["days"]) !== null && _a !== void 0 ? _a : 0;
		array[ai++] = (_b = interval["milliseconds"]) !== null && _b !== void 0 ? _b : 0;
	}
	return array;
}
function toIntervalMonthDayNanoInt32Array(objects) {
	var _a, _b;
	const length = objects.length;
	const data = new Int32Array(length * 4);
	for (let oi = 0, ai = 0; oi < length; oi++) {
		const interval = objects[oi];
		data[ai++] = (_a = interval["months"]) !== null && _a !== void 0 ? _a : 0;
		data[ai++] = (_b = interval["days"]) !== null && _b !== void 0 ? _b : 0;
		const nanoseconds = interval["nanoseconds"];
		if (nanoseconds) {
			const ns = BigInt(nanoseconds);
			data[ai++] = Number(ns & BigInt(0xffffffff)) >>> 0;
			data[ai++] = Number(ns >> BigInt(32)) >>> 0;
		} else ai += 2;
	}
	return data;
}
__esmMin((() => {}));
// node_modules/apache-arrow/visitor/vectorloader.mjs
/** @ignore */
function hexStringToBytes(hexString) {
	const data = new Uint8Array(hexString.length / 2);
	for (let i = 0; i < hexString.length; i += 2) data[i >> 1] = Number.parseInt(hexString.slice(i, i + 2), 16);
	return data;
}
/** @ignore */
function binaryDataFromJSON(values) {
	return hexStringToBytes(values.join(""));
}
/** @ignore */
function parseViewDataFromJSON(views, parseInlined) {
	const data = new Uint8Array(views.length * 16);
	const dataView = new DataView(data.buffer);
	for (const [i, view] of views.entries()) {
		const offset = i * 16;
		const size = view["SIZE"];
		dataView.setInt32(offset, size, true);
		if (view["INLINED"] !== void 0) {
			const bytes = parseInlined(view["INLINED"]);
			for (let j = 0; j < bytes.length && j < 12; j++) data[offset + 4 + j] = bytes[j];
		} else {
			const prefix = view["PREFIX_HEX"];
			for (let j = 0; j < 8 && j < prefix.length; j += 2) data[offset + 4 + (j >> 1)] = Number.parseInt(prefix.slice(j, j + 2), 16);
			dataView.setInt32(offset + 8, view["BUFFER_INDEX"], true);
			dataView.setInt32(offset + 12, view["OFFSET"], true);
		}
	}
	return data;
}
/** @ignore */
function binaryViewDataFromJSON(views) {
	return parseViewDataFromJSON(views, (inlined) => {
		const bytes = new Uint8Array(inlined.length / 2);
		for (let i = 0; i < inlined.length; i += 2) bytes[i >> 1] = Number.parseInt(inlined.slice(i, i + 2), 16);
		return bytes;
	});
}
/** @ignore */
function utf8ViewDataFromJSON(views) {
	return parseViewDataFromJSON(views, (inlined) => {
		return new TextEncoder().encode(inlined);
	});
}
var VectorLoader, JSONVectorLoader, CompressedVectorLoader;
var init_vectorloader = __esmMin((() => {
	init_data();
	init_schema();
	init_type();
	init_visitor();
	init_bit();
	init_utf8$1();
	init_int();
	init_enum();
	init_buffer$1();
	VectorLoader = class extends Visitor {
		constructor(bytes, nodes, buffers, dictionaries, metadataVersion = MetadataVersion.V5, variadicBufferCounts = []) {
			super();
			this.nodesIndex = -1;
			this.buffersIndex = -1;
			this.variadicBufferIndex = -1;
			this.bytes = bytes;
			this.nodes = nodes;
			this.buffers = buffers;
			this.dictionaries = dictionaries;
			this.metadataVersion = metadataVersion;
			this.variadicBufferCounts = variadicBufferCounts;
		}
		visit(node) {
			return super.visit(node instanceof Field ? node.type : node);
		}
		visitNull(type, { length } = this.nextFieldNode()) {
			return makeData({
				type,
				length
			});
		}
		visitBool(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitInt(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitFloat(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitUtf8(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				data: this.readData(type)
			});
		}
		visitLargeUtf8(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				data: this.readData(type)
			});
		}
		visitUtf8View(type, { length, nullCount } = this.nextFieldNode()) {
			const nullBitmap = this.readNullBitmap(type, nullCount);
			const views = this.readData(type);
			const variadicBuffers = this.readVariadicBuffers(this.nextVariadicBufferCount());
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap,
				["views"]: views,
				["variadicBuffers"]: variadicBuffers
			});
		}
		visitBinary(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				data: this.readData(type)
			});
		}
		visitLargeBinary(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				data: this.readData(type)
			});
		}
		visitBinaryView(type, { length, nullCount } = this.nextFieldNode()) {
			const nullBitmap = this.readNullBitmap(type, nullCount);
			const views = this.readData(type);
			const variadicBuffers = this.readVariadicBuffers(this.nextVariadicBufferCount());
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap,
				["views"]: views,
				["variadicBuffers"]: variadicBuffers
			});
		}
		visitFixedSizeBinary(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitDate(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitTimestamp(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitTime(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitDecimal(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitList(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				"child": this.visit(type.children[0])
			});
		}
		visitLargeList(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				"child": this.visit(type.children[0])
			});
		}
		visitStruct(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				children: this.visitMany(type.children)
			});
		}
		visitUnion(type, { length, nullCount } = this.nextFieldNode()) {
			if (this.metadataVersion < MetadataVersion.V5) this.readNullBitmap(type, nullCount);
			return type.mode === UnionMode.Sparse ? this.visitSparseUnion(type, {
				length,
				nullCount
			}) : this.visitDenseUnion(type, {
				length,
				nullCount
			});
		}
		visitDenseUnion(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				typeIds: this.readTypeIds(type),
				valueOffsets: this.readOffsets(type),
				children: this.visitMany(type.children)
			});
		}
		visitSparseUnion(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				typeIds: this.readTypeIds(type),
				children: this.visitMany(type.children)
			});
		}
		visitDictionary(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type.indices),
				dictionary: this.readDictionary(type)
			});
		}
		visitInterval(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitDuration(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				data: this.readData(type)
			});
		}
		visitFixedSizeList(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				"child": this.visit(type.children[0])
			});
		}
		visitMap(type, { length, nullCount } = this.nextFieldNode()) {
			return makeData({
				type,
				length,
				nullCount,
				nullBitmap: this.readNullBitmap(type, nullCount),
				valueOffsets: this.readOffsets(type),
				"child": this.visit(type.children[0])
			});
		}
		nextFieldNode() {
			return this.nodes[++this.nodesIndex];
		}
		nextBufferRange() {
			return this.buffers[++this.buffersIndex];
		}
		readNullBitmap(type, nullCount, buffer = this.nextBufferRange()) {
			return nullCount > 0 && this.readData(type, buffer) || /* @__PURE__ */ new Uint8Array(0);
		}
		readOffsets(type, buffer) {
			return this.readData(type, buffer);
		}
		readTypeIds(type, buffer) {
			return this.readData(type, buffer);
		}
		readData(_type, { length, offset } = this.nextBufferRange()) {
			return this.bytes.subarray(offset, offset + length);
		}
		readVariadicBuffers(length) {
			return Array.from({ length }, () => this.readData(null));
		}
		nextVariadicBufferCount() {
			var _a;
			return (_a = this.variadicBufferCounts[++this.variadicBufferIndex]) !== null && _a !== void 0 ? _a : 0;
		}
		readDictionary(type) {
			return this.dictionaries.get(type.id);
		}
	};
	JSONVectorLoader = class extends VectorLoader {
		constructor(sources, nodes, buffers, dictionaries, metadataVersion, variadicBufferCounts = []) {
			super(/* @__PURE__ */ new Uint8Array(0), nodes, buffers, dictionaries, metadataVersion, variadicBufferCounts);
			this.sources = sources;
		}
		readNullBitmap(_type, nullCount, { offset } = this.nextBufferRange()) {
			return nullCount <= 0 ? /* @__PURE__ */ new Uint8Array(0) : packBools(this.sources[offset]);
		}
		readOffsets(_type, { offset } = this.nextBufferRange()) {
			return toArrayBufferView(Uint8Array, toArrayBufferView(_type.OffsetArrayType, this.sources[offset]));
		}
		readTypeIds(type, { offset } = this.nextBufferRange()) {
			return toArrayBufferView(Uint8Array, toArrayBufferView(type.ArrayType, this.sources[offset]));
		}
		readData(type, { offset } = this.nextBufferRange()) {
			const { sources } = this;
			if (DataType.isTimestamp(type)) return toArrayBufferView(Uint8Array, Int64.convertArray(sources[offset]));
			else if ((DataType.isInt(type) || DataType.isTime(type)) && type.bitWidth === 64 || DataType.isDuration(type)) return toArrayBufferView(Uint8Array, Int64.convertArray(sources[offset]));
			else if (DataType.isDate(type) && type.unit === DateUnit.MILLISECOND) return toArrayBufferView(Uint8Array, Int64.convertArray(sources[offset]));
			else if (DataType.isDecimal(type)) return toArrayBufferView(Uint8Array, Int128.convertArray(sources[offset]));
			else if (DataType.isBinary(type) || DataType.isLargeBinary(type) || DataType.isFixedSizeBinary(type)) return binaryDataFromJSON(sources[offset]);
			else if (DataType.isBinaryView(type)) return binaryViewDataFromJSON(sources[offset]);
			else if (DataType.isUtf8View(type)) return utf8ViewDataFromJSON(sources[offset]);
			else if (DataType.isBool(type)) return packBools(sources[offset]);
			else if (DataType.isUtf8(type) || DataType.isLargeUtf8(type)) return encodeUtf8(sources[offset].join(""));
			else if (DataType.isInterval(type)) switch (type.unit) {
				case IntervalUnit.DAY_TIME: return toIntervalDayTimeInt32Array(sources[offset]);
				case IntervalUnit.MONTH_DAY_NANO: return toIntervalMonthDayNanoInt32Array(sources[offset]);
			}
			return toArrayBufferView(Uint8Array, toArrayBufferView(type.ArrayType, sources[offset].map((x) => +x)));
		}
		readVariadicBuffers(length) {
			const buffers = [];
			for (let i = 0; i < length; i++) {
				const { offset } = this.nextBufferRange();
				const hexString = this.sources[offset];
				buffers.push(hexStringToBytes(hexString));
			}
			return buffers;
		}
	};
	CompressedVectorLoader = class extends VectorLoader {
		constructor(bodyChunks, nodes, buffers, dictionaries, metadataVersion, variadicBufferCounts = []) {
			super(/* @__PURE__ */ new Uint8Array(0), nodes, buffers, dictionaries, metadataVersion, variadicBufferCounts);
			this.bodyChunks = bodyChunks;
		}
		readData(_type, _buffer = this.nextBufferRange()) {
			return this.bodyChunks[this.buffersIndex];
		}
	};
}));
// node_modules/apache-arrow/visitor/typecomparator.mjs
function compareConstructor(type, other) {
	return other instanceof type.constructor;
}
function compareAny(type, other) {
	return type === other || compareConstructor(type, other);
}
function compareInt(type, other) {
	return type === other || compareConstructor(type, other) && type.bitWidth === other.bitWidth && type.isSigned === other.isSigned;
}
function compareFloat(type, other) {
	return type === other || compareConstructor(type, other) && type.precision === other.precision;
}
function compareFixedSizeBinary(type, other) {
	return type === other || compareConstructor(type, other) && type.byteWidth === other.byteWidth;
}
function compareDate(type, other) {
	return type === other || compareConstructor(type, other) && type.unit === other.unit;
}
function compareTimestamp(type, other) {
	return type === other || compareConstructor(type, other) && type.unit === other.unit && type.timezone === other.timezone;
}
function compareTime(type, other) {
	return type === other || compareConstructor(type, other) && type.unit === other.unit && type.bitWidth === other.bitWidth;
}
function compareList(type, other) {
	return type === other || compareConstructor(type, other) && type.children.length === other.children.length && instance.compareManyFields(type.children, other.children);
}
function compareStruct(type, other) {
	return type === other || compareConstructor(type, other) && type.children.length === other.children.length && instance.compareManyFields(type.children, other.children);
}
function compareUnion(type, other) {
	return type === other || compareConstructor(type, other) && type.mode === other.mode && type.typeIds.every((x, i) => x === other.typeIds[i]) && instance.compareManyFields(type.children, other.children);
}
function compareDictionary(type, other) {
	return type === other || compareConstructor(type, other) && type.id === other.id && type.isOrdered === other.isOrdered && instance.visit(type.indices, other.indices) && instance.visit(type.dictionary, other.dictionary);
}
function compareInterval(type, other) {
	return type === other || compareConstructor(type, other) && type.unit === other.unit;
}
function compareDuration(type, other) {
	return type === other || compareConstructor(type, other) && type.unit === other.unit;
}
function compareFixedSizeList(type, other) {
	return type === other || compareConstructor(type, other) && type.listSize === other.listSize && type.children.length === other.children.length && instance.compareManyFields(type.children, other.children);
}
function compareMap(type, other) {
	return type === other || compareConstructor(type, other) && type.keysSorted === other.keysSorted && type.children.length === other.children.length && instance.compareManyFields(type.children, other.children);
}
function compareSchemas(schema, other) {
	return instance.compareSchemas(schema, other);
}
var TypeComparator, instance;
var init_typecomparator = __esmMin((() => {
	init_visitor();
	TypeComparator = class extends Visitor {
		compareSchemas(schema, other) {
			return schema === other || other instanceof schema.constructor && this.compareManyFields(schema.fields, other.fields);
		}
		compareManyFields(fields, others) {
			return fields === others || Array.isArray(fields) && Array.isArray(others) && fields.length === others.length && fields.every((f, i) => this.compareFields(f, others[i]));
		}
		compareFields(field, other) {
			return field === other || other instanceof field.constructor && field.name === other.name && field.nullable === other.nullable && this.visit(field.type, other.type);
		}
	};
	TypeComparator.prototype.visitNull = compareAny;
	TypeComparator.prototype.visitBool = compareAny;
	TypeComparator.prototype.visitInt = compareInt;
	TypeComparator.prototype.visitInt8 = compareInt;
	TypeComparator.prototype.visitInt16 = compareInt;
	TypeComparator.prototype.visitInt32 = compareInt;
	TypeComparator.prototype.visitInt64 = compareInt;
	TypeComparator.prototype.visitUint8 = compareInt;
	TypeComparator.prototype.visitUint16 = compareInt;
	TypeComparator.prototype.visitUint32 = compareInt;
	TypeComparator.prototype.visitUint64 = compareInt;
	TypeComparator.prototype.visitFloat = compareFloat;
	TypeComparator.prototype.visitFloat16 = compareFloat;
	TypeComparator.prototype.visitFloat32 = compareFloat;
	TypeComparator.prototype.visitFloat64 = compareFloat;
	TypeComparator.prototype.visitUtf8 = compareAny;
	TypeComparator.prototype.visitLargeUtf8 = compareAny;
	TypeComparator.prototype.visitUtf8View = compareAny;
	TypeComparator.prototype.visitBinary = compareAny;
	TypeComparator.prototype.visitLargeBinary = compareAny;
	TypeComparator.prototype.visitBinaryView = compareAny;
	TypeComparator.prototype.visitFixedSizeBinary = compareFixedSizeBinary;
	TypeComparator.prototype.visitDate = compareDate;
	TypeComparator.prototype.visitDateDay = compareDate;
	TypeComparator.prototype.visitDateMillisecond = compareDate;
	TypeComparator.prototype.visitTimestamp = compareTimestamp;
	TypeComparator.prototype.visitTimestampSecond = compareTimestamp;
	TypeComparator.prototype.visitTimestampMillisecond = compareTimestamp;
	TypeComparator.prototype.visitTimestampMicrosecond = compareTimestamp;
	TypeComparator.prototype.visitTimestampNanosecond = compareTimestamp;
	TypeComparator.prototype.visitTime = compareTime;
	TypeComparator.prototype.visitTimeSecond = compareTime;
	TypeComparator.prototype.visitTimeMillisecond = compareTime;
	TypeComparator.prototype.visitTimeMicrosecond = compareTime;
	TypeComparator.prototype.visitTimeNanosecond = compareTime;
	TypeComparator.prototype.visitDecimal = compareAny;
	TypeComparator.prototype.visitList = compareList;
	TypeComparator.prototype.visitLargeList = compareList;
	TypeComparator.prototype.visitStruct = compareStruct;
	TypeComparator.prototype.visitUnion = compareUnion;
	TypeComparator.prototype.visitDenseUnion = compareUnion;
	TypeComparator.prototype.visitSparseUnion = compareUnion;
	TypeComparator.prototype.visitDictionary = compareDictionary;
	TypeComparator.prototype.visitInterval = compareInterval;
	TypeComparator.prototype.visitIntervalDayTime = compareInterval;
	TypeComparator.prototype.visitIntervalYearMonth = compareInterval;
	TypeComparator.prototype.visitIntervalMonthDayNano = compareInterval;
	TypeComparator.prototype.visitDuration = compareDuration;
	TypeComparator.prototype.visitDurationSecond = compareDuration;
	TypeComparator.prototype.visitDurationMillisecond = compareDuration;
	TypeComparator.prototype.visitDurationMicrosecond = compareDuration;
	TypeComparator.prototype.visitDurationNanosecond = compareDuration;
	TypeComparator.prototype.visitFixedSizeList = compareFixedSizeList;
	TypeComparator.prototype.visitMap = compareMap;
	instance = new TypeComparator();
}));
// node_modules/apache-arrow/util/recordbatch.mjs
/** @ignore */
function distributeVectorsIntoRecordBatches(schema, vecs) {
	return uniformlyDistributeChunksAcrossRecordBatches(schema, vecs.map((v) => v.data.concat()));
}
/** @ignore */
function uniformlyDistributeChunksAcrossRecordBatches(schema, cols) {
	const fields = [...schema.fields];
	const batches = [];
	const memo = { numBatches: cols.reduce((n, c) => Math.max(n, c.length), 0) };
	let numBatches = 0, batchLength = 0;
	let i = -1;
	const numColumns = cols.length;
	let child, children = [];
	while (memo.numBatches-- > 0) {
		for (batchLength = Number.POSITIVE_INFINITY, i = -1; ++i < numColumns;) {
			children[i] = child = cols[i].shift();
			batchLength = Math.min(batchLength, child ? child.length : batchLength);
		}
		if (Number.isFinite(batchLength)) {
			children = distributeChildren(fields, batchLength, children, cols, memo);
			if (batchLength > 0) batches[numBatches++] = makeData({
				type: new Struct(fields),
				length: batchLength,
				nullCount: 0,
				children: children.slice()
			});
		}
	}
	return [schema = schema.assign(fields), batches.map((data) => new RecordBatch(schema, data))];
}
/** @ignore */
function distributeChildren(fields, batchLength, children, columns, memo) {
	var _a;
	const nullBitmapSize = (batchLength + 63 & -64) >> 3;
	for (let i = -1, n = columns.length; ++i < n;) {
		const child = children[i];
		const length = child === null || child === void 0 ? void 0 : child.length;
		if (length >= batchLength) {
			if (length === batchLength) children[i] = child;
			else {
				children[i] = child.slice(0, batchLength);
				memo.numBatches = Math.max(memo.numBatches, columns[i].unshift(child.slice(batchLength, length - batchLength)));
			}
		} else {
			const field = fields[i];
			fields[i] = field.clone({ nullable: true });
			children[i] = (_a = child === null || child === void 0 ? void 0 : child._changeLengthAndBackfillNullBitmap(batchLength)) !== null && _a !== void 0 ? _a : makeData({
				type: field.type,
				length: batchLength,
				nullCount: batchLength,
				nullBitmap: new Uint8Array(nullBitmapSize)
			});
		}
	}
	return children;
}
var init_recordbatch$1 = __esmMin((() => {
	init_data();
	init_type();
	init_recordbatch();
}));
// node_modules/apache-arrow/table.mjs
var _a$1, kTableSymbol, Table;
var init_table = __esmMin((() => {
	init_enum();
	init_data();
	init_vector();
	init_schema();
	init_type();
	init_typecomparator();
	init_recordbatch$1();
	init_chunk();
	init_get();
	init_set();
	init_indexof();
	init_iterator();
	init_vector$1();
	init_recordbatch();
	kTableSymbol = Symbol.for("apache-arrow/Table");
	Table = class Table {
		/**
		* Check if an object is an instance of Table.
		* This works across different instances of the Arrow library.
		*/
		/** @nocollapse */ static isTable(x) {
			return (x === null || x === void 0 ? void 0 : x[kTableSymbol]) === true;
		}
		constructor(...args) {
			var _b, _c;
			if (args.length === 0) {
				this.batches = [];
				this.schema = new Schema([]);
				this._offsets = [0];
				return this;
			}
			let schema;
			let offsets;
			if (args[0] instanceof Schema) schema = args.shift();
			if (args.at(-1) instanceof Uint32Array) offsets = args.pop();
			const unwrap = (x) => {
				if (x) {
					if (x instanceof RecordBatch) return [x];
					else if (x instanceof Table) return x.batches;
					else if (x instanceof Data) {
						if (x.type instanceof Struct) return [new RecordBatch(new Schema(x.type.children), x)];
					} else if (Array.isArray(x)) return x.flatMap((v) => unwrap(v));
					else if (typeof x[Symbol.iterator] === "function") return [...x].flatMap((v) => unwrap(v));
					else if (typeof x === "object") {
						const keys = Object.keys(x);
						const vecs = keys.map((k) => new Vector([x[k]]));
						const [, batches] = distributeVectorsIntoRecordBatches(schema !== null && schema !== void 0 ? schema : new Schema(keys.map((k, i) => new Field(String(k), vecs[i].type, vecs[i].nullable))), vecs);
						return batches.length === 0 ? [new RecordBatch(x)] : batches;
					}
				}
				return [];
			};
			const batches = args.flatMap((v) => unwrap(v));
			schema = (_c = schema !== null && schema !== void 0 ? schema : (_b = batches[0]) === null || _b === void 0 ? void 0 : _b.schema) !== null && _c !== void 0 ? _c : new Schema([]);
			if (!(schema instanceof Schema)) throw new TypeError("Table constructor expects a [Schema, RecordBatch[]] pair.");
			for (const batch of batches) {
				if (!(batch instanceof RecordBatch)) throw new TypeError("Table constructor expects a [Schema, RecordBatch[]] pair.");
				if (!compareSchemas(schema, batch.schema)) throw new TypeError("Table and inner RecordBatch schemas must be equivalent.");
			}
			this.schema = schema;
			this.batches = batches;
			this._offsets = offsets !== null && offsets !== void 0 ? offsets : computeChunkOffsets(this.data);
		}
		/**
		* The contiguous {@link RecordBatch `RecordBatch`} chunks of the Table rows.
		*/
		get data() {
			return this.batches.map(({ data }) => data);
		}
		/**
		* The number of columns in this Table.
		*/
		get numCols() {
			return this.schema.fields.length;
		}
		/**
		* The number of rows in this Table.
		*/
		get numRows() {
			return this.data.reduce((numRows, data) => numRows + data.length, 0);
		}
		/**
		* The number of null rows in this Table.
		*/
		get nullCount() {
			if (this._nullCount === -1) this._nullCount = computeChunkNullCounts(this.data);
			return this._nullCount;
		}
		/**
		* Check whether an element is null.
		*
		* @param index The index at which to read the validity bitmap.
		*/
		isValid(index) {
			return false;
		}
		/**
		* Get an element value by position.
		*
		* @param index The index of the element to read.
		*/
		get(index) {
			return null;
		}
		/**
		* Get an element value by position.
		* @param index The index of the element to read. A negative index will count back from the last element.
		*/
		at(index) {
			return this.get(wrapIndex(index, this.numRows));
		}
		/**
		* Set an element value by position.
		*
		* @param index The index of the element to write.
		* @param value The value to set.
		*/
		set(index, value) {}
		/**
		* Retrieve the index of the first occurrence of a value in an Vector.
		*
		* @param element The value to locate in the Vector.
		* @param offset The index at which to begin the search. If offset is omitted, the search starts at index 0.
		*/
		indexOf(element, offset) {
			return -1;
		}
		/**
		* Iterator for rows in this Table.
		*/
		[Symbol.iterator]() {
			if (this.batches.length > 0) return instance$2.visit(new Vector(this.data));
			return new Array(0)[Symbol.iterator]();
		}
		/**
		* Return a JavaScript Array of the Table rows.
		*
		* @returns An Array of Table rows.
		*/
		toArray() {
			return [...this];
		}
		/**
		* Returns a string representation of the Table rows.
		*
		* @returns A string representation of the Table rows.
		*/
		toString() {
			return `[\n  ${this.toArray().join(",\n  ")}\n]`;
		}
		/**
		* Combines two or more Tables of the same schema.
		*
		* @param others Additional Tables to add to the end of this Tables.
		*/
		concat(...others) {
			const schema = this.schema;
			const data = this.data.concat(others.flatMap(({ data }) => data));
			return new Table(schema, data.map((data) => new RecordBatch(schema, data)));
		}
		/**
		* Return a zero-copy sub-section of this Table.
		*
		* @param begin The beginning of the specified portion of the Table.
		* @param end The end of the specified portion of the Table. This is exclusive of the element at the index 'end'.
		*/
		slice(begin, end) {
			const schema = this.schema;
			[begin, end] = clampRange({ length: this.numRows }, begin, end);
			const data = sliceChunks(this.data, this._offsets, begin, end);
			return new Table(schema, data.map((chunk) => new RecordBatch(schema, chunk)));
		}
		/**
		* Returns a child Vector by name, or null if this Vector has no child with the given name.
		*
		* @param name The name of the child to retrieve.
		*/
		getChild(name) {
			return this.getChildAt(this.schema.fields.findIndex((f) => f.name === name));
		}
		/**
		* Returns a child Vector by index, or null if this Vector has no child at the supplied index.
		*
		* @param index The index of the child to retrieve.
		*/
		getChildAt(index) {
			if (index > -1 && index < this.schema.fields.length) {
				const data = this.data.map((data) => data.children[index]);
				if (data.length === 0) {
					const { type } = this.schema.fields[index];
					const empty = makeData({
						type,
						length: 0,
						nullCount: 0
					});
					data.push(empty._changeLengthAndBackfillNullBitmap(this.numRows));
				}
				return new Vector(data);
			}
			return null;
		}
		/**
		* Sets a child Vector by name.
		*
		* @param name The name of the child to overwrite.
		* @returns A new Table with the supplied child for the specified name.
		*/
		setChild(name, child) {
			var _b;
			return this.setChildAt((_b = this.schema.fields) === null || _b === void 0 ? void 0 : _b.findIndex((f) => f.name === name), child);
		}
		setChildAt(index, child) {
			let schema = this.schema;
			let batches = [...this.batches];
			if (index > -1 && index < this.numCols) {
				if (!child) child = new Vector([makeData({
					type: new Null(),
					length: this.numRows
				})]);
				const fields = schema.fields.slice();
				const field = fields[index].clone({ type: child.type });
				const children = this.schema.fields.map((_, i) => this.getChildAt(i));
				[fields[index], children[index]] = [field, child];
				[schema, batches] = distributeVectorsIntoRecordBatches(schema, children);
			}
			return new Table(schema, batches);
		}
		/**
		* Construct a new Table containing only specified columns.
		*
		* @param columnNames Names of columns to keep.
		* @returns A new Table of columns matching the specified names.
		*/
		select(columnNames) {
			const nameToIndex = this.schema.fields.reduce((m, f, i) => m.set(f.name, i), /* @__PURE__ */ new Map());
			return this.selectAt(columnNames.map((columnName) => nameToIndex.get(columnName)).filter((x) => x > -1));
		}
		/**
		* Construct a new Table containing only columns at the specified indices.
		*
		* @param columnIndices Indices of columns to keep.
		* @returns A new Table of columns at the specified indices.
		*/
		selectAt(columnIndices) {
			const schema = this.schema.selectAt(columnIndices);
			const data = this.batches.map((batch) => batch.selectAt(columnIndices));
			return new Table(schema, data);
		}
		assign(other) {
			const fields = this.schema.fields;
			const [indices, oldToNew] = other.schema.fields.reduce((memo, f2, newIdx) => {
				const [indices, oldToNew] = memo;
				const i = fields.findIndex((f) => f.name === f2.name);
				~i ? oldToNew[i] = newIdx : indices.push(newIdx);
				return memo;
			}, [[], []]);
			const schema = this.schema.assign(other.schema);
			const columns = [...fields.map((_, i) => [i, oldToNew[i]]).map(([i, j]) => j === void 0 ? this.getChildAt(i) : other.getChildAt(j)), ...indices.map((i) => other.getChildAt(i))].filter(Boolean);
			return new Table(...distributeVectorsIntoRecordBatches(schema, columns));
		}
	};
	_a$1 = Symbol.toStringTag;
	Table[_a$1] = ((proto) => {
		proto.schema = null;
		proto.batches = [];
		proto._offsets = new Uint32Array([0]);
		proto._nullCount = -1;
		proto[Symbol.isConcatSpreadable] = true;
		proto[kTableSymbol] = true;
		proto["isValid"] = wrapChunkedCall1(isChunkedValid);
		proto["get"] = wrapChunkedCall1(instance$4.getVisitFn(Type.Struct));
		proto["set"] = wrapChunkedCall2(instance$5.getVisitFn(Type.Struct));
		proto["indexOf"] = wrapChunkedIndexOf(instance$3.getVisitFn(Type.Struct));
		return "Table";
	})(Table.prototype);
	Object.defineProperty(Table, Symbol.hasInstance, { value: function isTableInstance(instance) {
		return Function.prototype[Symbol.hasInstance].call(this, instance) || this === Table && Table.isTable(instance);
	} });
}));
// node_modules/apache-arrow/recordbatch.mjs
/** @ignore */
function ensureSameLengthData(schema, chunks, maxLength = chunks.reduce((max, col) => Math.max(max, col.length), 0)) {
	var _b;
	const fields = [...schema.fields];
	const children = [...chunks];
	const nullBitmapSize = (maxLength + 63 & -64) >> 3;
	for (const [idx, field] of schema.fields.entries()) {
		const chunk = chunks[idx];
		if (!chunk || chunk.length !== maxLength) {
			fields[idx] = field.clone({ nullable: true });
			children[idx] = (_b = chunk === null || chunk === void 0 ? void 0 : chunk._changeLengthAndBackfillNullBitmap(maxLength)) !== null && _b !== void 0 ? _b : makeData({
				type: field.type,
				length: maxLength,
				nullCount: maxLength,
				nullBitmap: new Uint8Array(nullBitmapSize)
			});
		}
	}
	return [schema.assign(fields), makeData({
		type: new Struct(fields),
		length: maxLength,
		children
	})];
}
/** @ignore */
function collectDictionaries(fields, children, dictionaries = /* @__PURE__ */ new Map()) {
	var _b, _c;
	if (((_b = fields === null || fields === void 0 ? void 0 : fields.length) !== null && _b !== void 0 ? _b : 0) > 0 && (fields === null || fields === void 0 ? void 0 : fields.length) === (children === null || children === void 0 ? void 0 : children.length)) for (let i = -1, n = fields.length; ++i < n;) {
		const { type } = fields[i];
		const data = children[i];
		for (const next of [data, ...((_c = data === null || data === void 0 ? void 0 : data.dictionary) === null || _c === void 0 ? void 0 : _c.data) || []]) collectDictionaries(type.children, next === null || next === void 0 ? void 0 : next.children, dictionaries);
		if (DataType.isDictionary(type)) {
			const { id } = type;
			if (!dictionaries.has(id)) {
				if (data === null || data === void 0 ? void 0 : data.dictionary) dictionaries.set(id, data.dictionary);
			} else if (dictionaries.get(id) !== data.dictionary) throw new Error(`Cannot create Schema containing two different dictionaries with the same Id`);
		}
	}
	return dictionaries;
}
var _a, kRecordBatchSymbol, RecordBatch, _InternalEmptyPlaceholderRecordBatch;
var init_recordbatch = __esmMin((() => {
	init_data();
	init_table();
	init_vector();
	init_schema();
	init_type();
	init_vector$1();
	init_get();
	init_set();
	init_indexof();
	init_iterator();
	kRecordBatchSymbol = Symbol.for("apache-arrow/RecordBatch");
	RecordBatch = class RecordBatch {
		/**
		* Check if an object is an instance of RecordBatch.
		* This works across different instances of the Arrow library.
		*/
		/** @nocollapse */ static isRecordBatch(x) {
			return (x === null || x === void 0 ? void 0 : x[kRecordBatchSymbol]) === true;
		}
		constructor(...args) {
			switch (args.length) {
				case 3:
				case 2:
					[this.schema] = args;
					if (!(this.schema instanceof Schema)) throw new TypeError("RecordBatch constructor expects a [Schema, Data] pair.");
					[, this.data = makeData({
						nullCount: 0,
						type: new Struct(this.schema.fields),
						children: this.schema.fields.map((f) => makeData({
							type: f.type,
							nullCount: 0
						}))
					}), this._metadata = /* @__PURE__ */ new Map()] = args;
					if (!(this.data instanceof Data)) throw new TypeError("RecordBatch constructor expects a [Schema, Data] pair.");
					[this.schema, this.data] = ensureSameLengthData(this.schema, this.data.children, this.data.length);
					break;
				case 1: {
					const [obj] = args;
					const { fields, children, length } = Object.keys(obj).reduce((memo, name, i) => {
						memo.children[i] = obj[name];
						memo.length = Math.max(memo.length, obj[name].length);
						memo.fields[i] = Field.new({
							name,
							type: obj[name].type,
							nullable: true
						});
						return memo;
					}, {
						length: 0,
						fields: new Array(),
						children: new Array()
					});
					const schema = new Schema(fields);
					const data = makeData({
						type: new Struct(fields),
						length,
						children,
						nullCount: 0
					});
					[this.schema, this.data] = ensureSameLengthData(schema, data.children, length);
					this._metadata = /* @__PURE__ */ new Map();
					break;
				}
				default: throw new TypeError("RecordBatch constructor expects an Object mapping names to child Data, or a [Schema, Data] pair.");
			}
		}
		/**
		* Custom metadata for this RecordBatch.
		*/
		get metadata() {
			return this._metadata;
		}
		get dictionaries() {
			return this._dictionaries || (this._dictionaries = collectDictionaries(this.schema.fields, this.data.children));
		}
		/**
		* The number of columns in this RecordBatch.
		*/
		get numCols() {
			return this.schema.fields.length;
		}
		/**
		* The number of rows in this RecordBatch.
		*/
		get numRows() {
			return this.data.length;
		}
		/**
		* The number of null rows in this RecordBatch.
		*/
		get nullCount() {
			return this.data.nullCount;
		}
		/**
		* Check whether an row is null.
		* @param index The index at which to read the validity bitmap.
		*/
		isValid(index) {
			return this.data.getValid(index);
		}
		/**
		* Get a row by position.
		* @param index The index of the row to read.
		*/
		get(index) {
			return instance$4.visit(this.data, index);
		}
		/**
		* Get a row value by position.
		* @param index The index of the row to read. A negative index will count back from the last row.
		*/
		at(index) {
			return this.get(wrapIndex(index, this.numRows));
		}
		/**
		* Set a row by position.
		* @param index The index of the row to write.
		* @param value The value to set.
		*/
		set(index, value) {
			return instance$5.visit(this.data, index, value);
		}
		/**
		* Retrieve the index of the first occurrence of a row in an RecordBatch.
		* @param element The row to locate in the RecordBatch.
		* @param offset The index at which to begin the search. If offset is omitted, the search starts at index 0.
		*/
		indexOf(element, offset) {
			return instance$3.visit(this.data, element, offset);
		}
		/**
		* Iterator for rows in this RecordBatch.
		*/
		[Symbol.iterator]() {
			return instance$2.visit(new Vector([this.data]));
		}
		/**
		* Return a JavaScript Array of the RecordBatch rows.
		* @returns An Array of RecordBatch rows.
		*/
		toArray() {
			return [...this];
		}
		/**
		* Combines two or more RecordBatch of the same schema.
		* @param others Additional RecordBatch to add to the end of this RecordBatch.
		*/
		concat(...others) {
			return new Table(this.schema, [this, ...others]);
		}
		/**
		* Return a zero-copy sub-section of this RecordBatch.
		* @param start The beginning of the specified portion of the RecordBatch.
		* @param end The end of the specified portion of the RecordBatch. This is exclusive of the row at the index 'end'.
		*/
		slice(begin, end) {
			const [slice] = new Vector([this.data]).slice(begin, end).data;
			return new RecordBatch(this.schema, slice, this._metadata);
		}
		/**
		* Returns a child Vector by name, or null if this Vector has no child with the given name.
		* @param name The name of the child to retrieve.
		*/
		getChild(name) {
			var _b;
			return this.getChildAt((_b = this.schema.fields) === null || _b === void 0 ? void 0 : _b.findIndex((f) => f.name === name));
		}
		/**
		* Returns a child Vector by index, or null if this Vector has no child at the supplied index.
		* @param index The index of the child to retrieve.
		*/
		getChildAt(index) {
			if (index > -1 && index < this.schema.fields.length) return new Vector([this.data.children[index]]);
			return null;
		}
		/**
		* Sets a child Vector by name.
		* @param name The name of the child to overwrite.
		* @returns A new RecordBatch with the new child for the specified name.
		*/
		setChild(name, child) {
			var _b;
			return this.setChildAt((_b = this.schema.fields) === null || _b === void 0 ? void 0 : _b.findIndex((f) => f.name === name), child);
		}
		setChildAt(index, child) {
			let schema = this.schema;
			let data = this.data;
			if (index > -1 && index < this.numCols) {
				if (!child) child = new Vector([makeData({
					type: new Null(),
					length: this.numRows
				})]);
				const fields = schema.fields.slice();
				const children = data.children.slice();
				const field = fields[index].clone({ type: child.type });
				[fields[index], children[index]] = [field, child.data[0]];
				schema = new Schema(fields, new Map(this.schema.metadata));
				data = makeData({
					type: new Struct(fields),
					length: data.length,
					children
				});
			}
			return new RecordBatch(schema, data, this._metadata);
		}
		/**
		* Construct a new RecordBatch containing only specified columns.
		*
		* @param columnNames Names of columns to keep.
		* @returns A new RecordBatch of columns matching the specified names.
		*/
		select(columnNames) {
			const schema = this.schema.select(columnNames);
			const type = new Struct(schema.fields);
			const children = [];
			for (const name of columnNames) {
				const index = this.schema.fields.findIndex((f) => f.name === name);
				if (~index) children[index] = this.data.children[index];
			}
			return new RecordBatch(schema, makeData({
				type,
				length: this.numRows,
				children
			}), this._metadata);
		}
		/**
		* Construct a new RecordBatch containing only columns at the specified indices.
		*
		* @param columnIndices Indices of columns to keep.
		* @returns A new RecordBatch of columns matching at the specified indices.
		*/
		selectAt(columnIndices) {
			const schema = this.schema.selectAt(columnIndices);
			const children = columnIndices.map((i) => this.data.children[i]).filter(Boolean);
			const subset = makeData({
				type: new Struct(schema.fields),
				length: this.numRows,
				children
			});
			return new RecordBatch(schema, subset, this._metadata);
		}
	};
	_a = Symbol.toStringTag;
	RecordBatch[_a] = ((proto) => {
		proto._nullCount = -1;
		proto[Symbol.isConcatSpreadable] = true;
		proto[kRecordBatchSymbol] = true;
		return "RecordBatch";
	})(RecordBatch.prototype);
	Object.defineProperty(RecordBatch, Symbol.hasInstance, { value: function isRecordBatchInstance(instance) {
		return Function.prototype[Symbol.hasInstance].call(this, instance) || this === RecordBatch && RecordBatch.isRecordBatch(instance);
	} });
	_InternalEmptyPlaceholderRecordBatch = class extends RecordBatch {
		constructor(schema, metadata) {
			const children = schema.fields.map((f) => makeData({ type: f.type }));
			const data = makeData({
				type: new Struct(schema.fields),
				length: 0,
				nullCount: 0,
				children
			});
			super(schema, data, metadata || /* @__PURE__ */ new Map());
		}
	};
}));
// node_modules/apache-arrow/ipc/message.mjs
/** @ignore */
function checkForMagicArrowString(buffer, index = 0) {
	for (let i = -1, n = MAGIC.length; ++i < n;) if (MAGIC[i] !== buffer[index + i]) return false;
	return true;
}
var import_flatbuffers$1, invalidMessageType, nullMessage, invalidMessageMetadata, invalidMessageBodyLength, MessageReader, AsyncMessageReader, JSONMessageReader, MAGIC_STR, MAGIC, magicLength, magicAndPadding, magicX2AndPadding;
var init_message = __esmMin((() => {
	init_tslib_es6();
	init_enum();
	import_flatbuffers$1 = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_message$1();
	init_compat();
	init_file();
	init_buffer$1();
	init_stream();
	init_interfaces();
	invalidMessageType = (type) => `Expected ${MessageHeader[type]} Message in stream, but was null or length 0.`;
	nullMessage = (type) => `Header pointer of flatbuffer-encoded ${MessageHeader[type]} Message is null or length 0.`;
	invalidMessageMetadata = (expected, actual) => `Expected to read ${expected} metadata bytes, but only read ${actual}.`;
	invalidMessageBodyLength = (expected, actual) => `Expected to read ${expected} bytes for message body, but only read ${actual}.`;
	MessageReader = class {
		constructor(source) {
			this.source = source instanceof ByteStream ? source : new ByteStream(source);
		}
		[Symbol.iterator]() {
			return this;
		}
		next() {
			let r;
			if ((r = this.readMetadataLength()).done) return ITERATOR_DONE;
			if (r.value === -1 && (r = this.readMetadataLength()).done) return ITERATOR_DONE;
			if ((r = this.readMetadata(r.value)).done) return ITERATOR_DONE;
			return r;
		}
		throw(value) {
			return this.source.throw(value);
		}
		return(value) {
			return this.source.return(value);
		}
		readMessage(type) {
			let r;
			if ((r = this.next()).done) return null;
			if (type != null && r.value.headerType !== type) throw new Error(invalidMessageType(type));
			return r.value;
		}
		readMessageBody(bodyLength) {
			if (bodyLength <= 0) return /* @__PURE__ */ new Uint8Array(0);
			const buf = toUint8Array(this.source.read(bodyLength));
			if (buf.byteLength < bodyLength) throw new Error(invalidMessageBodyLength(bodyLength, buf.byteLength));
			return buf.byteOffset % 8 === 0 && buf.byteOffset + buf.byteLength <= buf.buffer.byteLength ? buf : buf.slice();
		}
		readSchema(throwIfNull = false) {
			const type = MessageHeader.Schema;
			const message = this.readMessage(type);
			const schema = message === null || message === void 0 ? void 0 : message.header();
			if (throwIfNull && !schema) throw new Error(nullMessage(type));
			return schema;
		}
		readMetadataLength() {
			const buf = this.source.read(4);
			const bb = buf && new import_flatbuffers$1.ByteBuffer(buf);
			const len = (bb === null || bb === void 0 ? void 0 : bb.readInt32(0)) || 0;
			return {
				done: len === 0,
				value: len
			};
		}
		readMetadata(metadataLength) {
			const buf = this.source.read(metadataLength);
			if (!buf) return ITERATOR_DONE;
			if (buf.byteLength < metadataLength) throw new Error(invalidMessageMetadata(metadataLength, buf.byteLength));
			return {
				done: false,
				value: Message.decode(buf)
			};
		}
	};
	AsyncMessageReader = class {
		constructor(source, byteLength) {
			this.source = source instanceof AsyncByteStream ? source : isFileHandle(source) ? new AsyncRandomAccessFile(source, byteLength) : new AsyncByteStream(source);
		}
		[Symbol.asyncIterator]() {
			return this;
		}
		next() {
			return __awaiter(this, void 0, void 0, function* () {
				let r;
				if ((r = yield this.readMetadataLength()).done) return ITERATOR_DONE;
				if (r.value === -1 && (r = yield this.readMetadataLength()).done) return ITERATOR_DONE;
				if ((r = yield this.readMetadata(r.value)).done) return ITERATOR_DONE;
				return r;
			});
		}
		throw(value) {
			return __awaiter(this, void 0, void 0, function* () {
				return yield this.source.throw(value);
			});
		}
		return(value) {
			return __awaiter(this, void 0, void 0, function* () {
				return yield this.source.return(value);
			});
		}
		readMessage(type) {
			return __awaiter(this, void 0, void 0, function* () {
				let r;
				if ((r = yield this.next()).done) return null;
				if (type != null && r.value.headerType !== type) throw new Error(invalidMessageType(type));
				return r.value;
			});
		}
		readMessageBody(bodyLength) {
			return __awaiter(this, void 0, void 0, function* () {
				if (bodyLength <= 0) return /* @__PURE__ */ new Uint8Array(0);
				const buf = toUint8Array(yield this.source.read(bodyLength));
				if (buf.byteLength < bodyLength) throw new Error(invalidMessageBodyLength(bodyLength, buf.byteLength));
				return buf.byteOffset % 8 === 0 && buf.byteOffset + buf.byteLength <= buf.buffer.byteLength ? buf : buf.slice();
			});
		}
		readSchema() {
			return __awaiter(this, arguments, void 0, function* (throwIfNull = false) {
				const type = MessageHeader.Schema;
				const message = yield this.readMessage(type);
				const schema = message === null || message === void 0 ? void 0 : message.header();
				if (throwIfNull && !schema) throw new Error(nullMessage(type));
				return schema;
			});
		}
		readMetadataLength() {
			return __awaiter(this, void 0, void 0, function* () {
				const buf = yield this.source.read(4);
				const bb = buf && new import_flatbuffers$1.ByteBuffer(buf);
				const len = (bb === null || bb === void 0 ? void 0 : bb.readInt32(0)) || 0;
				return {
					done: len === 0,
					value: len
				};
			});
		}
		readMetadata(metadataLength) {
			return __awaiter(this, void 0, void 0, function* () {
				const buf = yield this.source.read(metadataLength);
				if (!buf) return ITERATOR_DONE;
				if (buf.byteLength < metadataLength) throw new Error(invalidMessageMetadata(metadataLength, buf.byteLength));
				return {
					done: false,
					value: Message.decode(buf)
				};
			});
		}
	};
	JSONMessageReader = class extends MessageReader {
		constructor(source) {
			super(/* @__PURE__ */ new Uint8Array(0));
			this._schema = false;
			this._body = [];
			this._batchIndex = 0;
			this._dictionaryIndex = 0;
			this._json = source instanceof ArrowJSON ? source : new ArrowJSON(source);
		}
		next() {
			const { _json } = this;
			if (!this._schema) {
				this._schema = true;
				return {
					done: false,
					value: Message.fromJSON(_json.schema, MessageHeader.Schema)
				};
			}
			if (this._dictionaryIndex < _json.dictionaries.length) {
				const batch = _json.dictionaries[this._dictionaryIndex++];
				this._body = batch["data"]["columns"];
				return {
					done: false,
					value: Message.fromJSON(batch, MessageHeader.DictionaryBatch)
				};
			}
			if (this._batchIndex < _json.batches.length) {
				const batch = _json.batches[this._batchIndex++];
				this._body = batch["columns"];
				return {
					done: false,
					value: Message.fromJSON(batch, MessageHeader.RecordBatch)
				};
			}
			this._body = [];
			return ITERATOR_DONE;
		}
		readMessageBody(_bodyLength) {
			return flattenDataSources(this._body);
			function flattenDataSources(xs) {
				return (xs || []).reduce((buffers, column) => [
					...buffers,
					...column["VALIDITY"] && [column["VALIDITY"]] || [],
					...column["TYPE_ID"] && [column["TYPE_ID"]] || [],
					...column["OFFSET"] && [column["OFFSET"]] || [],
					...column["DATA"] && [column["DATA"]] || [],
					...column["VIEWS"] && [column["VIEWS"]] || [],
					...column["VARIADIC_DATA_BUFFERS"] || [],
					...flattenDataSources(column["children"])
				], []);
			}
		}
		readMessage(type) {
			let r;
			if ((r = this.next()).done) return null;
			if (type != null && r.value.headerType !== type) throw new Error(invalidMessageType(type));
			return r.value;
		}
		readSchema() {
			const type = MessageHeader.Schema;
			const message = this.readMessage(type);
			const schema = message === null || message === void 0 ? void 0 : message.header();
			if (!message || !schema) throw new Error(nullMessage(type));
			return schema;
		}
	};
	MAGIC_STR = "ARROW1";
	MAGIC = /* @__PURE__ */ new Uint8Array(6);
	for (let i = 0; i < 6; i += 1) MAGIC[i] = MAGIC_STR.codePointAt(i);
	magicLength = MAGIC.length;
	magicAndPadding = magicLength + 4;
	magicX2AndPadding = magicLength * 2 + 4;
}));
// node_modules/apache-arrow/ipc/compression/validators.mjs
var Lz4FrameValidator, ZstdValidator, compressionValidators;
var init_validators = __esmMin((() => {
	init_compression_type();
	Lz4FrameValidator = class {
		constructor() {
			this.LZ4_FRAME_MAGIC = new Uint8Array([
				4,
				34,
				77,
				24
			]);
			this.MIN_HEADER_LENGTH = 7;
		}
		isValidCodecEncode(codec) {
			const testData = new Uint8Array([
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8
			]);
			const compressed = codec.encode(testData);
			return this._isValidCompressed(compressed);
		}
		_isValidCompressed(buffer) {
			return this._hasMinimumLength(buffer) && this._hasValidMagicNumber(buffer) && this._hasValidVersion(buffer);
		}
		_hasMinimumLength(buffer) {
			return buffer.length >= this.MIN_HEADER_LENGTH;
		}
		_hasValidMagicNumber(buffer) {
			return this.LZ4_FRAME_MAGIC.every((byte, i) => buffer[i] === byte);
		}
		_hasValidVersion(buffer) {
			return (buffer[4] & 192) >> 6 === 1;
		}
	};
	ZstdValidator = class {
		constructor() {
			this.ZSTD_MAGIC = new Uint8Array([
				40,
				181,
				47,
				253
			]);
			this.MIN_HEADER_LENGTH = 6;
		}
		isValidCodecEncode(codec) {
			const testData = new Uint8Array([
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8
			]);
			const compressed = codec.encode(testData);
			return this._isValidCompressed(compressed);
		}
		_isValidCompressed(buffer) {
			return this._hasMinimumLength(buffer) && this._hasValidMagicNumber(buffer);
		}
		_hasMinimumLength(buffer) {
			return buffer.length >= this.MIN_HEADER_LENGTH;
		}
		_hasValidMagicNumber(buffer) {
			return this.ZSTD_MAGIC.every((byte, i) => buffer[i] === byte);
		}
	};
	compressionValidators = {
		[CompressionType.LZ4_FRAME]: new Lz4FrameValidator(),
		[CompressionType.ZSTD]: new ZstdValidator()
	};
}));
// node_modules/apache-arrow/ipc/compression/registry.mjs
var _CompressionRegistry, compressionRegistry;
var init_registry = __esmMin((() => {
	init_compression_type();
	init_validators();
	_CompressionRegistry = class {
		constructor() {
			this.registry = {};
		}
		set(compression, codec) {
			if ((codec === null || codec === void 0 ? void 0 : codec.encode) && typeof codec.encode === "function" && !compressionValidators[compression].isValidCodecEncode(codec)) throw new Error(`Encoder for ${CompressionType[compression]} is not valid.`);
			this.registry[compression] = codec;
		}
		get(compression) {
			var _a;
			return ((_a = this.registry) === null || _a === void 0 ? void 0 : _a[compression]) || null;
		}
	};
	compressionRegistry = new _CompressionRegistry();
}));
// node_modules/apache-arrow/ipc/compression/constants.mjs
var init_constants = __esmMin((() => {}));
// node_modules/apache-arrow/ipc/reader.mjs
/** @ignore */
function shouldAutoDestroy(self, options) {
	return options && typeof options["autoDestroy"] === "boolean" ? options["autoDestroy"] : self["autoDestroy"];
}
/** @ignore */
function* readAllSync(source) {
	const reader = RecordBatchReader.from(source);
	try {
		if (!reader.open({ autoDestroy: false }).closed) do
			yield reader;
		while (!reader.reset().open().closed);
	} finally {
		reader.cancel();
	}
}
/** @ignore */
function readAllAsync(source) {
	return __asyncGenerator(this, arguments, function* readAllAsync_1() {
		const reader = yield __await(RecordBatchReader.from(source));
		try {
			if (!(yield __await(reader.open({ autoDestroy: false }))).closed) do
				yield yield __await(reader);
			while (!(yield __await(reader.reset().open())).closed);
		} finally {
			yield __await(reader.cancel());
		}
	});
}
/** @ignore */
function fromArrowJSON(source) {
	return new RecordBatchStreamReader(new RecordBatchJSONReaderImpl(source));
}
/** @ignore */
function fromByteStream(source) {
	const bytes = source.peek(magicLength + 7 & -8);
	return bytes && bytes.byteLength >= 4 ? !checkForMagicArrowString(bytes) ? new RecordBatchStreamReader(new RecordBatchStreamReaderImpl(source)) : new RecordBatchFileReader(new RecordBatchFileReaderImpl(source.read())) : new RecordBatchStreamReader(new RecordBatchStreamReaderImpl(function* () {}()));
}
/** @ignore */
function fromAsyncByteStream(source) {
	return __awaiter(this, void 0, void 0, function* () {
		const bytes = yield source.peek(magicLength + 7 & -8);
		return bytes && bytes.byteLength >= 4 ? !checkForMagicArrowString(bytes) ? new AsyncRecordBatchStreamReader(new AsyncRecordBatchStreamReaderImpl(source)) : new RecordBatchFileReader(new RecordBatchFileReaderImpl(yield source.read())) : new AsyncRecordBatchStreamReader(new AsyncRecordBatchStreamReaderImpl(function() {
			return __asyncGenerator(this, arguments, function* () {});
		}()));
	});
}
/** @ignore */
function fromFileHandle(source) {
	return __awaiter(this, void 0, void 0, function* () {
		const { size } = yield source.stat();
		const file = new AsyncRandomAccessFile(source, size);
		if (size >= magicX2AndPadding && checkForMagicArrowString(yield file.readAt(0, magicLength + 7 & -8))) return new AsyncRecordBatchFileReader(new AsyncRecordBatchFileReaderImpl(file));
		return new AsyncRecordBatchStreamReader(new AsyncRecordBatchStreamReaderImpl(file));
	});
}
var import_flatbuffers, RecordBatchReader, RecordBatchStreamReader, AsyncRecordBatchStreamReader, RecordBatchFileReader, AsyncRecordBatchFileReader, RecordBatchReaderImpl, RecordBatchStreamReaderImpl, AsyncRecordBatchStreamReaderImpl, RecordBatchFileReaderImpl, AsyncRecordBatchFileReaderImpl, RecordBatchJSONReaderImpl;
var init_reader = __esmMin((() => {
	init_tslib_es6();
	init_data();
	init_vector();
	init_type();
	init_enum();
	init_file$1();
	init_adapters();
	init_message$1();
	init_stream();
	init_file();
	init_vectorloader();
	init_recordbatch();
	init_interfaces();
	init_message();
	init_compat();
	init_registry();
	import_flatbuffers = /* @__PURE__ */ __toESM(require_flatbuffers(), 1);
	init_constants();
	RecordBatchReader = class RecordBatchReader extends ReadableInterop {
		constructor(impl) {
			super();
			this._impl = impl;
		}
		get closed() {
			return this._impl.closed;
		}
		get schema() {
			return this._impl.schema;
		}
		get autoDestroy() {
			return this._impl.autoDestroy;
		}
		get dictionaries() {
			return this._impl.dictionaries;
		}
		get numDictionaries() {
			return this._impl.numDictionaries;
		}
		get numRecordBatches() {
			return this._impl.numRecordBatches;
		}
		get footer() {
			return this._impl.isFile() ? this._impl.footer : null;
		}
		isSync() {
			return this._impl.isSync();
		}
		isAsync() {
			return this._impl.isAsync();
		}
		isFile() {
			return this._impl.isFile();
		}
		isStream() {
			return this._impl.isStream();
		}
		next() {
			return this._impl.next();
		}
		throw(value) {
			return this._impl.throw(value);
		}
		return(value) {
			return this._impl.return(value);
		}
		cancel() {
			return this._impl.cancel();
		}
		reset(schema) {
			this._impl.reset(schema);
			this._DOMStream = void 0;
			this._nodeStream = void 0;
			return this;
		}
		open(options) {
			const opening = this._impl.open(options);
			return isPromise(opening) ? opening.then(() => this) : this;
		}
		readRecordBatch(index) {
			return this._impl.isFile() ? this._impl.readRecordBatch(index) : null;
		}
		[Symbol.iterator]() {
			return this._impl[Symbol.iterator]();
		}
		[Symbol.asyncIterator]() {
			return this._impl[Symbol.asyncIterator]();
		}
		toDOMStream() {
			return adapters_default.toDOMStream(this.isSync() ? { [Symbol.iterator]: () => this } : { [Symbol.asyncIterator]: () => this });
		}
		toNodeStream() {
			return adapters_default.toNodeStream(this.isSync() ? { [Symbol.iterator]: () => this } : { [Symbol.asyncIterator]: () => this }, { objectMode: true });
		}
		/** @nocollapse */
		static throughNode(options) {
			throw new Error(`"throughNode" not available in this environment`);
		}
		/** @nocollapse */
		static throughDOM(writableStrategy, readableStrategy) {
			throw new Error(`"throughDOM" not available in this environment`);
		}
		/** @nocollapse */
		static from(source) {
			if (source instanceof RecordBatchReader) return source;
			else if (isArrowJSON(source)) return fromArrowJSON(source);
			else if (isFileHandle(source)) return fromFileHandle(source);
			else if (isPromise(source)) return (() => __awaiter(this, void 0, void 0, function* () {
				return yield RecordBatchReader.from(yield source);
			}))();
			else if (isFetchResponse(source) || isReadableDOMStream(source) || isReadableNodeStream(source) || isAsyncIterable(source)) return fromAsyncByteStream(new AsyncByteStream(source));
			return fromByteStream(new ByteStream(source));
		}
		/** @nocollapse */
		static readAll(source) {
			if (source instanceof RecordBatchReader) return source.isSync() ? readAllSync(source) : readAllAsync(source);
			else if (isArrowJSON(source) || ArrayBuffer.isView(source) || isIterable(source) || isIteratorResult(source)) return readAllSync(source);
			return readAllAsync(source);
		}
	};
	RecordBatchStreamReader = class extends RecordBatchReader {
		constructor(_impl) {
			super(_impl);
			this._impl = _impl;
		}
		readAll() {
			return [...this];
		}
		[Symbol.iterator]() {
			return this._impl[Symbol.iterator]();
		}
		[Symbol.asyncIterator]() {
			return __asyncGenerator(this, arguments, function* _a() {
				yield __await(yield* __asyncDelegator(__asyncValues(this[Symbol.iterator]())));
			});
		}
	};
	AsyncRecordBatchStreamReader = class extends RecordBatchReader {
		constructor(_impl) {
			super(_impl);
			this._impl = _impl;
		}
		readAll() {
			return __awaiter(this, void 0, void 0, function* () {
				var _a, e_1, _b, _c;
				const batches = new Array();
				try {
					for (var _d = true, _e = __asyncValues(this), _f; _f = yield _e.next(), _a = _f.done, !_a; _d = true) {
						_c = _f.value;
						_d = false;
						const batch = _c;
						batches.push(batch);
					}
				} catch (e_1_1) {
					e_1 = { error: e_1_1 };
				} finally {
					try {
						if (!_d && !_a && (_b = _e.return)) yield _b.call(_e);
					} finally {
						if (e_1) throw e_1.error;
					}
				}
				return batches;
			});
		}
		[Symbol.iterator]() {
			throw new Error(`AsyncRecordBatchStreamReader is not Iterable`);
		}
		[Symbol.asyncIterator]() {
			return this._impl[Symbol.asyncIterator]();
		}
	};
	RecordBatchFileReader = class extends RecordBatchStreamReader {
		constructor(_impl) {
			super(_impl);
			this._impl = _impl;
		}
	};
	AsyncRecordBatchFileReader = class extends AsyncRecordBatchStreamReader {
		constructor(_impl) {
			super(_impl);
			this._impl = _impl;
		}
	};
	RecordBatchReaderImpl = class {
		get numDictionaries() {
			return this._dictionaryIndex;
		}
		get numRecordBatches() {
			return this._recordBatchIndex;
		}
		constructor(dictionaries = /* @__PURE__ */ new Map()) {
			this.closed = false;
			this.autoDestroy = true;
			this._dictionaryIndex = 0;
			this._recordBatchIndex = 0;
			this.dictionaries = dictionaries;
		}
		isSync() {
			return false;
		}
		isAsync() {
			return false;
		}
		isFile() {
			return false;
		}
		isStream() {
			return false;
		}
		reset(schema) {
			this._dictionaryIndex = 0;
			this._recordBatchIndex = 0;
			this.schema = schema;
			this.dictionaries = /* @__PURE__ */ new Map();
			return this;
		}
		_loadRecordBatch(header, body, messageMetadata) {
			let children;
			if (header.compression != null) {
				const codec = compressionRegistry.get(header.compression.type);
				if ((codec === null || codec === void 0 ? void 0 : codec.decode) && typeof codec.decode === "function") {
					const { decommpressedBody, buffers } = this._decompressBuffers(header, body, codec);
					children = this._loadCompressedVectors(header, decommpressedBody, this.schema.fields);
					header = new RecordBatch$1(header.length, header.nodes, buffers, null);
				} else throw new Error("Record batch is compressed but codec not found");
			} else children = this._loadVectors(header, body, this.schema.fields);
			const data = makeData({
				type: new Struct(this.schema.fields),
				length: header.length,
				children
			});
			return new RecordBatch(this.schema, data, messageMetadata);
		}
		_loadDictionaryBatch(header, body) {
			const { id, isDelta } = header;
			const { dictionaries, schema } = this;
			const dictionary = dictionaries.get(id);
			const type = schema.dictionaries.get(id);
			let data;
			if (header.data.compression != null) {
				const codec = compressionRegistry.get(header.data.compression.type);
				if ((codec === null || codec === void 0 ? void 0 : codec.decode) && typeof codec.decode === "function") {
					const { decommpressedBody, buffers } = this._decompressBuffers(header.data, body, codec);
					data = this._loadCompressedVectors(header.data, decommpressedBody, [type]);
					header = new DictionaryBatch(new RecordBatch$1(header.data.length, header.data.nodes, buffers, null, header.data.variadicBufferCounts), id, isDelta);
				} else throw new Error("Dictionary batch is compressed but codec not found");
			} else data = this._loadVectors(header.data, body, [type]);
			return (dictionary && isDelta ? dictionary.concat(new Vector(data)) : new Vector(data)).memoize();
		}
		_loadVectors(header, body, types) {
			return new VectorLoader(body, header.nodes, header.buffers, this.dictionaries, this.schema.metadataVersion, header.variadicBufferCounts).visitMany(types);
		}
		_loadCompressedVectors(header, body, types) {
			return new CompressedVectorLoader(body, header.nodes, header.buffers, this.dictionaries, this.schema.metadataVersion, header.variadicBufferCounts).visitMany(types);
		}
		_decompressBuffers(header, body, codec) {
			const decompressedBuffers = [];
			const newBufferRegions = [];
			let currentOffset = 0;
			for (const { offset, length } of header.buffers) {
				if (length === 0) {
					decompressedBuffers.push(/* @__PURE__ */ new Uint8Array(0));
					newBufferRegions.push(new BufferRegion(currentOffset, 0));
					continue;
				}
				const byteBuf = new import_flatbuffers.ByteBuffer(body.subarray(offset, offset + length));
				const uncompressedLenth = bigIntToNumber(byteBuf.readInt64(0));
				const bytes = byteBuf.bytes().subarray(8);
				const decompressed = uncompressedLenth === -1 ? bytes : codec.decode(bytes);
				decompressedBuffers.push(decompressed);
				const padding = (currentOffset + 7 & -8) - currentOffset;
				currentOffset += padding;
				newBufferRegions.push(new BufferRegion(currentOffset, decompressed.length));
				currentOffset += decompressed.length;
			}
			return {
				decommpressedBody: decompressedBuffers,
				buffers: newBufferRegions
			};
		}
	};
	RecordBatchStreamReaderImpl = class extends RecordBatchReaderImpl {
		constructor(source, dictionaries) {
			super(dictionaries);
			this._reader = !isArrowJSON(source) ? new MessageReader(this._handle = source) : new JSONMessageReader(this._handle = source);
		}
		isSync() {
			return true;
		}
		isStream() {
			return true;
		}
		[Symbol.iterator]() {
			return this;
		}
		cancel() {
			if (!this.closed && (this.closed = true)) {
				this.reset()._reader.return();
				this._reader = null;
				this.dictionaries = null;
			}
		}
		open(options) {
			if (!this.closed) {
				this.autoDestroy = shouldAutoDestroy(this, options);
				if (!(this.schema || (this.schema = this._reader.readSchema()))) this.cancel();
			}
			return this;
		}
		throw(value) {
			if (!this.closed && this.autoDestroy && (this.closed = true)) return this.reset()._reader.throw(value);
			return ITERATOR_DONE;
		}
		return(value) {
			if (!this.closed && this.autoDestroy && (this.closed = true)) return this.reset()._reader.return(value);
			return ITERATOR_DONE;
		}
		next() {
			if (this.closed) return ITERATOR_DONE;
			let message;
			const { _reader: reader } = this;
			while (message = this._readNextMessageAndValidate()) if (message.isSchema()) this.reset(message.header());
			else if (message.isRecordBatch()) {
				this._recordBatchIndex++;
				const header = message.header();
				const buffer = reader.readMessageBody(message.bodyLength);
				return {
					done: false,
					value: this._loadRecordBatch(header, buffer, message.metadata)
				};
			} else if (message.isDictionaryBatch()) {
				this._dictionaryIndex++;
				const header = message.header();
				const buffer = reader.readMessageBody(message.bodyLength);
				const vector = this._loadDictionaryBatch(header, buffer);
				this.dictionaries.set(header.id, vector);
			}
			if (this.schema && this._recordBatchIndex === 0) {
				this._recordBatchIndex++;
				return {
					done: false,
					value: new _InternalEmptyPlaceholderRecordBatch(this.schema)
				};
			}
			return this.return();
		}
		_readNextMessageAndValidate(type) {
			return this._reader.readMessage(type);
		}
	};
	AsyncRecordBatchStreamReaderImpl = class extends RecordBatchReaderImpl {
		constructor(source, dictionaries) {
			super(dictionaries);
			this._reader = new AsyncMessageReader(this._handle = source);
		}
		isAsync() {
			return true;
		}
		isStream() {
			return true;
		}
		[Symbol.asyncIterator]() {
			return this;
		}
		cancel() {
			return __awaiter(this, void 0, void 0, function* () {
				if (!this.closed && (this.closed = true)) {
					yield this.reset()._reader.return();
					this._reader = null;
					this.dictionaries = null;
				}
			});
		}
		open(options) {
			return __awaiter(this, void 0, void 0, function* () {
				if (!this.closed) {
					this.autoDestroy = shouldAutoDestroy(this, options);
					if (!(this.schema || (this.schema = yield this._reader.readSchema()))) yield this.cancel();
				}
				return this;
			});
		}
		throw(value) {
			return __awaiter(this, void 0, void 0, function* () {
				if (!this.closed && this.autoDestroy && (this.closed = true)) return yield this.reset()._reader.throw(value);
				return ITERATOR_DONE;
			});
		}
		return(value) {
			return __awaiter(this, void 0, void 0, function* () {
				if (!this.closed && this.autoDestroy && (this.closed = true)) return yield this.reset()._reader.return(value);
				return ITERATOR_DONE;
			});
		}
		next() {
			return __awaiter(this, void 0, void 0, function* () {
				if (this.closed) return ITERATOR_DONE;
				let message;
				const { _reader: reader } = this;
				while (message = yield this._readNextMessageAndValidate()) if (message.isSchema()) yield this.reset(message.header());
				else if (message.isRecordBatch()) {
					this._recordBatchIndex++;
					const header = message.header();
					const buffer = yield reader.readMessageBody(message.bodyLength);
					return {
						done: false,
						value: this._loadRecordBatch(header, buffer, message.metadata)
					};
				} else if (message.isDictionaryBatch()) {
					this._dictionaryIndex++;
					const header = message.header();
					const buffer = yield reader.readMessageBody(message.bodyLength);
					const vector = this._loadDictionaryBatch(header, buffer);
					this.dictionaries.set(header.id, vector);
				}
				if (this.schema && this._recordBatchIndex === 0) {
					this._recordBatchIndex++;
					return {
						done: false,
						value: new _InternalEmptyPlaceholderRecordBatch(this.schema)
					};
				}
				return yield this.return();
			});
		}
		_readNextMessageAndValidate(type) {
			return __awaiter(this, void 0, void 0, function* () {
				return yield this._reader.readMessage(type);
			});
		}
	};
	RecordBatchFileReaderImpl = class extends RecordBatchStreamReaderImpl {
		get footer() {
			return this._footer;
		}
		get numDictionaries() {
			return this._footer ? this._footer.numDictionaries : 0;
		}
		get numRecordBatches() {
			return this._footer ? this._footer.numRecordBatches : 0;
		}
		constructor(source, dictionaries) {
			super(source instanceof RandomAccessFile ? source : new RandomAccessFile(source), dictionaries);
		}
		isSync() {
			return true;
		}
		isFile() {
			return true;
		}
		open(options) {
			if (!this.closed && !this._footer) {
				this.schema = (this._footer = this._readFooter()).schema;
				for (const block of this._footer.dictionaryBatches()) block && this._readDictionaryBatch(this._dictionaryIndex++);
			}
			return super.open(options);
		}
		readRecordBatch(index) {
			var _a;
			if (this.closed) return null;
			if (!this._footer) this.open();
			const block = (_a = this._footer) === null || _a === void 0 ? void 0 : _a.getRecordBatch(index);
			if (block && this._handle.seek(block.offset)) {
				const message = this._reader.readMessage(MessageHeader.RecordBatch);
				if (message === null || message === void 0 ? void 0 : message.isRecordBatch()) {
					const header = message.header();
					const buffer = this._reader.readMessageBody(message.bodyLength);
					return this._loadRecordBatch(header, buffer, message.metadata);
				}
			}
			return null;
		}
		_readDictionaryBatch(index) {
			var _a;
			const block = (_a = this._footer) === null || _a === void 0 ? void 0 : _a.getDictionaryBatch(index);
			if (block && this._handle.seek(block.offset)) {
				const message = this._reader.readMessage(MessageHeader.DictionaryBatch);
				if (message === null || message === void 0 ? void 0 : message.isDictionaryBatch()) {
					const header = message.header();
					const buffer = this._reader.readMessageBody(message.bodyLength);
					const vector = this._loadDictionaryBatch(header, buffer);
					this.dictionaries.set(header.id, vector);
				}
			}
		}
		_readFooter() {
			const { _handle } = this;
			const offset = _handle.size - magicAndPadding;
			const length = _handle.readInt32(offset);
			const buffer = _handle.readAt(offset - length, length);
			return Footer_.decode(buffer);
		}
		_readNextMessageAndValidate(type) {
			var _a;
			if (!this._footer) this.open();
			if (this._footer && this._recordBatchIndex < this.numRecordBatches) {
				const block = (_a = this._footer) === null || _a === void 0 ? void 0 : _a.getRecordBatch(this._recordBatchIndex);
				if (block && this._handle.seek(block.offset)) return this._reader.readMessage(type);
			}
			return null;
		}
	};
	AsyncRecordBatchFileReaderImpl = class extends AsyncRecordBatchStreamReaderImpl {
		get footer() {
			return this._footer;
		}
		get numDictionaries() {
			return this._footer ? this._footer.numDictionaries : 0;
		}
		get numRecordBatches() {
			return this._footer ? this._footer.numRecordBatches : 0;
		}
		constructor(source, ...rest) {
			const byteLength = typeof rest[0] !== "number" ? rest.shift() : void 0;
			const dictionaries = rest[0] instanceof Map ? rest.shift() : void 0;
			super(source instanceof AsyncRandomAccessFile ? source : new AsyncRandomAccessFile(source, byteLength), dictionaries);
		}
		isFile() {
			return true;
		}
		isAsync() {
			return true;
		}
		open(options) {
			const _super = Object.create(null, { open: { get: () => super.open } });
			return __awaiter(this, void 0, void 0, function* () {
				if (!this.closed && !this._footer) {
					this.schema = (this._footer = yield this._readFooter()).schema;
					for (const block of this._footer.dictionaryBatches()) block && (yield this._readDictionaryBatch(this._dictionaryIndex++));
				}
				return yield _super.open.call(this, options);
			});
		}
		readRecordBatch(index) {
			return __awaiter(this, void 0, void 0, function* () {
				var _a;
				if (this.closed) return null;
				if (!this._footer) yield this.open();
				const block = (_a = this._footer) === null || _a === void 0 ? void 0 : _a.getRecordBatch(index);
				if (block && (yield this._handle.seek(block.offset))) {
					const message = yield this._reader.readMessage(MessageHeader.RecordBatch);
					if (message === null || message === void 0 ? void 0 : message.isRecordBatch()) {
						const header = message.header();
						const buffer = yield this._reader.readMessageBody(message.bodyLength);
						return this._loadRecordBatch(header, buffer, message.metadata);
					}
				}
				return null;
			});
		}
		_readDictionaryBatch(index) {
			return __awaiter(this, void 0, void 0, function* () {
				var _a;
				const block = (_a = this._footer) === null || _a === void 0 ? void 0 : _a.getDictionaryBatch(index);
				if (block && (yield this._handle.seek(block.offset))) {
					const message = yield this._reader.readMessage(MessageHeader.DictionaryBatch);
					if (message === null || message === void 0 ? void 0 : message.isDictionaryBatch()) {
						const header = message.header();
						const buffer = yield this._reader.readMessageBody(message.bodyLength);
						const vector = this._loadDictionaryBatch(header, buffer);
						this.dictionaries.set(header.id, vector);
					}
				}
			});
		}
		_readFooter() {
			return __awaiter(this, void 0, void 0, function* () {
				const { _handle } = this;
				_handle._pending && (yield _handle._pending);
				const offset = _handle.size - magicAndPadding;
				const length = yield _handle.readInt32(offset);
				const buffer = yield _handle.readAt(offset - length, length);
				return Footer_.decode(buffer);
			});
		}
		_readNextMessageAndValidate(type) {
			return __awaiter(this, void 0, void 0, function* () {
				if (!this._footer) yield this.open();
				if (this._footer && this._recordBatchIndex < this.numRecordBatches) {
					const block = this._footer.getRecordBatch(this._recordBatchIndex);
					if (block && (yield this._handle.seek(block.offset))) return yield this._reader.readMessage(type);
				}
				return null;
			});
		}
	};
	RecordBatchJSONReaderImpl = class extends RecordBatchStreamReaderImpl {
		constructor(source, dictionaries) {
			super(source, dictionaries);
		}
		_loadVectors(header, body, types) {
			return new JSONVectorLoader(body, header.nodes, header.buffers, this.dictionaries, this.schema.metadataVersion, header.variadicBufferCounts).visitMany(types);
		}
	};
}));
// node_modules/apache-arrow/ipc/serialization.mjs
function tableFromIPC(input) {
	const reader = RecordBatchReader.from(input);
	if (isPromise(reader)) return reader.then((reader) => tableFromIPC(reader));
	if (reader.isAsync()) return reader.readAll().then((xs) => new Table(xs));
	return new Table(reader.readAll());
}
var init_serialization = __esmMin((() => {
	init_table();
	init_compat();
	init_reader();
}));
// node_modules/apache-arrow/Arrow.mjs
var init_Arrow = __esmMin((() => {
	init_message_header();
	init_compression_type();
	init_enum();
	init_data();
	init_type();
	init_table();
	init_vector();
	init_visitor();
	init_schema();
	init_map();
	init_struct();
	init_pretty();
	init_buffer$1();
	init_set();
	init_math();
	init_utf8$1();
	init_recordbatch();
	init_typecomparator();
	init_stream();
	init_reader();
	init_message();
	init_message$1();
	init_file$1();
	init_bit();
	init_type$1();
	init_bn();
	init_interfaces();
	init_compat();
	init_registry();
	init_constants();
	init_serialization();
}));
// node_modules/apache-arrow/Arrow.dom.mjs
var init_Arrow_dom = __esmMin((() => {
	init_Arrow();
}));
__esmMin((() => {
	init_Arrow_dom();
}))();
export { tableFromIPC };
