var __defProp = Object.defineProperty;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};
var __esm = (fn, res, err) => () => {
  if (fn)
    try {
      res = fn(fn = 0);
    } catch (e) {
      err = [e];
    }
  if (err)
    throw err[0];
  return res;
};

// ignore-node:module
var exports_module = {};
var init_module = () => {};

// node_modules/check-error/index.js
var exports_check_error = {};
__export(exports_check_error, {
  compatibleConstructor: () => compatibleConstructor2,
  compatibleInstance: () => compatibleInstance2,
  compatibleMessage: () => compatibleMessage2,
  getConstructorName: () => getConstructorName2,
  getMessage: () => getMessage3
});

// wasmoon/dist/index.js
var Decoration = class {
  constructor(a, b) {
    this.target = a, this.options = b;
  }
};
var MultiReturn = class extends Array {
};
var Pointer = class extends Number {
};
var LuaReturn = function(a) {
  return a[a.Ok = 0] = "Ok", a[a.Yield = 1] = "Yield", a[a.ErrorRun = 2] = "ErrorRun", a[a.ErrorSyntax = 3] = "ErrorSyntax", a[a.ErrorMem = 4] = "ErrorMem", a[a.ErrorErr = 5] = "ErrorErr", a[a.ErrorFile = 6] = "ErrorFile", a;
}({});
var PointerSize = 4;
var LUA_MULTRET = -1;
var LUAI_MAXSTACK = 1e6;
var LUA_REGISTRYINDEX = -LUAI_MAXSTACK - 1000;
var LuaType = function(a) {
  return a[a.None = -1] = "None", a[a.Nil = 0] = "Nil", a[a.Boolean = 1] = "Boolean", a[a.LightUserdata = 2] = "LightUserdata", a[a.Number = 3] = "Number", a[a.String = 4] = "String", a[a.Table = 5] = "Table", a[a.Function = 6] = "Function", a[a.Userdata = 7] = "Userdata", a[a.Thread = 8] = "Thread", a;
}({});
var LuaEventCodes = function(a) {
  return a[a.Call = 0] = "Call", a[a.Ret = 1] = "Ret", a[a.Line = 2] = "Line", a[a.Count = 3] = "Count", a[a.TailCall = 4] = "TailCall", a;
}({});
var LuaEventMasks = function(a) {
  return a[a.Call = 1] = "Call", a[a.Ret = 2] = "Ret", a[a.Line = 4] = "Line", a[a.Count = 8] = "Count", a;
}({});
var LuaLibraries = function(a) {
  return a.Base = "_G", a.Coroutine = "coroutine", a.Table = "table", a.IO = "io", a.OS = "os", a.String = "string", a.UTF8 = "utf8", a.Math = "math", a.Debug = "debug", a.Package = "package", a;
}({});
var LuaTimeoutError = class extends Error {
};
var INSTRUCTION_HOOK_COUNT = 1000;
var Thread = class a {
  address;
  lua;
  typeExtensions;
  closed = false;
  hookFunctionPointer;
  timeout;
  parent;
  constructor(b, c, d, e) {
    this.lua = b, this.typeExtensions = c, this.address = d, this.parent = e;
  }
  newThread() {
    const b = this.lua.lua_newthread(this.address);
    if (!b)
      throw Error("lua_newthread returned a null pointer");
    return new a(this.lua, this.typeExtensions, b, this.parent || this);
  }
  resetThread() {
    this.assertOk(this.lua.lua_resetthread(this.address));
  }
  loadString(b, c) {
    const d = this.lua.module.lengthBytesUTF8(b), e = d + 1, f = this.lua.module._malloc(e);
    try {
      this.lua.module.stringToUTF8(b, f, e), this.assertOk(this.lua.luaL_loadbufferx(this.address, f, d, c ?? f, null));
    } finally {
      this.lua.module._free(f);
    }
  }
  loadFile(b) {
    this.assertOk(this.lua.luaL_loadfilex(this.address, b, null));
  }
  resume(b = 0) {
    const c = this.lua.module._malloc(PointerSize);
    try {
      this.lua.module.setValue(c, 0, "i32");
      const d = this.lua.lua_resume(this.address, null, b, c);
      return { result: d, resultCount: this.lua.module.getValue(c, "i32") };
    } finally {
      this.lua.module._free(c);
    }
  }
  getTop() {
    return this.lua.lua_gettop(this.address);
  }
  setTop(b) {
    this.lua.lua_settop(this.address, b);
  }
  remove(b) {
    return this.lua.lua_remove(this.address, b);
  }
  setField(b, c, d) {
    b = this.lua.lua_absindex(this.address, b), this.pushValue(d), this.lua.lua_setfield(this.address, b, c);
  }
  async run(b = 0, c) {
    const d = this.timeout;
    try {
      c?.timeout !== undefined && this.setTimeout(Date.now() + c.timeout);
      let e = this.resume(b);
      for (;e.result === LuaReturn.Yield; ) {
        if (this.timeout && Date.now() > this.timeout)
          throw e.resultCount > 0 && this.pop(e.resultCount), new LuaTimeoutError("thread timeout exceeded");
        if (e.resultCount > 0) {
          const f = this.getValue(-1);
          this.pop(e.resultCount), f === Promise.resolve(f) ? await f : await new Promise((g) => setImmediate(g));
        } else
          await new Promise((f) => setImmediate(f));
        e = this.resume(0);
      }
      return this.assertOk(e.result), this.getStackValues();
    } finally {
      c?.timeout !== undefined && this.setTimeout(d);
    }
  }
  runSync(b = 0) {
    const c = this.getTop() - b - 1;
    return this.assertOk(this.lua.lua_pcallk(this.address, b, LUA_MULTRET, 0, 0, null)), this.getStackValues(c);
  }
  pop(b = 1) {
    this.lua.lua_pop(this.address, b);
  }
  call(b, ...c) {
    const d = this.lua.lua_getglobal(this.address, b);
    if (d !== LuaType.Function)
      throw Error(`A function of type '${d}' was pushed, expected is ${LuaType.Function}`);
    for (const f of c)
      this.pushValue(f);
    const e = this.getTop() - c.length - 1;
    return this.lua.lua_callk(this.address, c.length, LUA_MULTRET, 0, null), this.getStackValues(e);
  }
  getStackValues(b = 0) {
    const c = this.getTop() - b, d = new MultiReturn(c);
    for (let e = 0;e < c; e++)
      d[e] = this.getValue(b + e + 1);
    return d;
  }
  stateToThread(b) {
    return b === this.parent?.address ? this.parent : new a(this.lua, this.typeExtensions, b, this.parent || this);
  }
  pushValue(b, c) {
    const d = this.getValueDecorations(b), e = d.target;
    if (e instanceof a) {
      const g = this.lua.lua_pushthread(e.address) === 1;
      g || this.lua.lua_xmove(e.address, this.address, 1);
      return;
    }
    const f = this.getTop();
    switch (typeof e) {
      case "undefined":
        this.lua.lua_pushnil(this.address);
        break;
      case "number":
        Number.isInteger(e) ? this.lua.lua_pushinteger(this.address, BigInt(e)) : this.lua.lua_pushnumber(this.address, e);
        break;
      case "string":
        this.lua.lua_pushstring(this.address, e);
        break;
      case "boolean":
        this.lua.lua_pushboolean(this.address, e ? 1 : 0);
        break;
      default:
        if (this.typeExtensions.find((g) => g.extension.pushValue(this, d, c)))
          break;
        if (e === null) {
          this.lua.lua_pushnil(this.address);
          break;
        }
        throw Error(`The type '${typeof e}' is not supported by Lua`);
    }
    if (d.options.metatable && this.setMetatable(-1, d.options.metatable), this.getTop() !== f + 1)
      throw Error(`pushValue expected stack size ${f + 1}, got ${this.getTop()}`);
  }
  setMetatable(b, c) {
    if (b = this.lua.lua_absindex(this.address, b), this.lua.lua_getmetatable(this.address, b)) {
      this.pop(1);
      const d = this.getMetatableName(b);
      throw Error(`data already has associated metatable: ${d || "unknown name"}`);
    }
    this.pushValue(c), this.lua.lua_setmetatable(this.address, b);
  }
  getMetatableName(b) {
    const c = this.lua.luaL_getmetafield(this.address, b, "__name");
    if (c === LuaType.Nil)
      return;
    if (c !== LuaType.String) {
      this.pop(1);
      return;
    }
    const d = this.lua.lua_tolstring(this.address, -1, null);
    return this.pop(1), d;
  }
  getValue(b, c, d) {
    b = this.lua.lua_absindex(this.address, b);
    const e = c ?? this.lua.lua_type(this.address, b);
    switch (e) {
      case LuaType.None:
        return;
      case LuaType.Nil:
        return null;
      case LuaType.Number:
        return this.lua.lua_tonumberx(this.address, b, null);
      case LuaType.String:
        return this.lua.lua_tolstring(this.address, b, null);
      case LuaType.Boolean:
        return !!this.lua.lua_toboolean(this.address, b);
      case LuaType.Thread:
        return this.stateToThread(this.lua.lua_tothread(this.address, b));
      default: {
        let f;
        (e === LuaType.Table || e === LuaType.Userdata) && (f = this.getMetatableName(b));
        const g = this.typeExtensions.find((h) => h.extension.isType(this, b, e, f));
        return g ? g.extension.getValue(this, b, d) : (console.warn(`The type '${this.lua.lua_typename(this.address, e)}' returned is not supported on JS`), new Pointer(this.lua.lua_topointer(this.address, b)));
      }
    }
  }
  close() {
    if (this.isClosed())
      return;
    this.hookFunctionPointer && this.lua.module.removeFunction(this.hookFunctionPointer), this.closed = true;
  }
  setTimeout(b) {
    b && b > 0 ? (this.hookFunctionPointer || (this.hookFunctionPointer = this.lua.module.addFunction(() => {
      Date.now() > b && (this.pushValue(new LuaTimeoutError("thread timeout exceeded")), this.lua.lua_error(this.address));
    }, "vii")), this.lua.lua_sethook(this.address, this.hookFunctionPointer, LuaEventMasks.Count, INSTRUCTION_HOOK_COUNT), this.timeout = b) : this.hookFunctionPointer && (this.hookFunctionPointer = undefined, this.timeout = undefined, this.lua.lua_sethook(this.address, null, 0, 0));
  }
  getTimeout() {
    return this.timeout;
  }
  getPointer(b) {
    return new Pointer(this.lua.lua_topointer(this.address, b));
  }
  isClosed() {
    return !this.address || this.closed || !!this.parent?.isClosed();
  }
  indexToString(b) {
    const c = this.lua.luaL_tolstring(this.address, b, null);
    return this.pop(), c;
  }
  dumpStack(b = console.log) {
    const c = this.getTop();
    for (let d = 1;d <= c; d++) {
      const e = this.lua.lua_type(this.address, d), f = this.lua.lua_typename(this.address, e), g = this.getPointer(d), h = this.indexToString(d), i = this.getValue(d, e);
      b(d, f, g, h, i);
    }
  }
  assertOk(b) {
    if (b !== LuaReturn.Ok && b !== LuaReturn.Yield) {
      const c = LuaReturn[b], d = Error(`Lua Error(${c}/${b})`);
      if (this.getTop() > 0)
        if (b === LuaReturn.ErrorMem)
          d.message = this.lua.lua_tolstring(this.address, -1, null);
        else {
          const e = this.getValue(-1);
          e instanceof Error && (d.stack = e.stack), d.message = this.indexToString(-1);
        }
      if (b !== LuaReturn.ErrorMem)
        try {
          this.lua.luaL_traceback(this.address, this.address, null, 1);
          const e = this.lua.lua_tolstring(this.address, -1, null);
          e.trim() !== "stack traceback:" && (d.message = `${d.message}
${e}`), this.pop(1);
        } catch (e) {
          console.warn("Failed to generate stack trace", e);
        }
      throw d;
    }
  }
  getValueDecorations(b) {
    return b instanceof Decoration ? b : new Decoration(b, {});
  }
};
var Global = class extends Thread {
  memoryStats;
  allocatorFunctionPointer;
  constructor(a, b) {
    if (b) {
      const c = { memoryUsed: 0 }, d = a.module.addFunction((f, g, h, i) => {
        if (i === 0)
          return g && (c.memoryUsed -= h, a.module._free(g)), 0;
        const j = g ? i - h : i, k = c.memoryUsed + j;
        if (i > h && c.memoryMax && k > c.memoryMax)
          return 0;
        const l = a.module._realloc(g, i);
        return l && (c.memoryUsed = k), l;
      }, "iiiii"), e = a.lua_newstate(d, null);
      if (!e)
        throw a.module.removeFunction(d), Error("lua_newstate returned a null pointer");
      super(a, [], e), this.memoryStats = c, this.allocatorFunctionPointer = d;
    } else
      super(a, [], a.luaL_newstate());
    if (this.isClosed())
      throw Error("Global state could not be created (probably due to lack of memory)");
  }
  close() {
    if (this.isClosed())
      return;
    super.close(), this.lua.lua_close(this.address), this.allocatorFunctionPointer && this.lua.module.removeFunction(this.allocatorFunctionPointer);
    for (const a of this.typeExtensions)
      a.extension.close();
  }
  registerTypeExtension(a, b) {
    this.typeExtensions.push({ extension: b, priority: a }), this.typeExtensions.sort((c, d) => d.priority - c.priority);
  }
  loadLibrary(a) {
    switch (a) {
      case LuaLibraries.Base:
        this.lua.luaopen_base(this.address);
        break;
      case LuaLibraries.Coroutine:
        this.lua.luaopen_coroutine(this.address);
        break;
      case LuaLibraries.Table:
        this.lua.luaopen_table(this.address);
        break;
      case LuaLibraries.IO:
        this.lua.luaopen_io(this.address);
        break;
      case LuaLibraries.OS:
        this.lua.luaopen_os(this.address);
        break;
      case LuaLibraries.String:
        this.lua.luaopen_string(this.address);
        break;
      case LuaLibraries.UTF8:
        this.lua.luaopen_utf8(this.address);
        break;
      case LuaLibraries.Math:
        this.lua.luaopen_math(this.address);
        break;
      case LuaLibraries.Debug:
        this.lua.luaopen_debug(this.address);
        break;
      case LuaLibraries.Package:
        this.lua.luaopen_package(this.address);
        break;
    }
    this.lua.lua_setglobal(this.address, a);
  }
  get(a) {
    const b = this.lua.lua_getglobal(this.address, a), c = this.getValue(-1, b);
    return this.pop(), c;
  }
  set(a, b) {
    this.pushValue(b), this.lua.lua_setglobal(this.address, a);
  }
  getTable(a, b) {
    const c = this.getTop(), d = this.lua.lua_getglobal(this.address, a);
    try {
      if (d !== LuaType.Table)
        throw TypeError(`Unexpected type in ${a}. Expected ${LuaType[LuaType.Table]}. Got ${LuaType[d]}.`);
      b(c + 1);
    } finally {
      this.getTop() !== c + 1 && console.warn(`getTable: expected stack size ${c} got ${this.getTop()}`), this.setTop(c);
    }
  }
  getMemoryUsed() {
    return this.getMemoryStatsRef().memoryUsed;
  }
  getMemoryMax() {
    return this.getMemoryStatsRef().memoryMax;
  }
  setMemoryMax(a) {
    this.getMemoryStatsRef().memoryMax = a;
  }
  getMemoryStatsRef() {
    if (!this.memoryStats)
      throw Error("Memory allocations is not being traced, please build engine with { traceAllocations: true }");
    return this.memoryStats;
  }
};
var LuaTypeExtension = class {
  name;
  thread;
  constructor(a, b) {
    this.thread = a, this.name = b;
  }
  isType(a, b, c, d) {
    return c === LuaType.Userdata && d === this.name;
  }
  getValue(a, b, c) {
    const d = a.lua.luaL_testudata(a.address, b, this.name);
    if (!d)
      throw Error(`data does not have the expected metatable: ${this.name}`);
    const e = a.lua.module.getValue(d, "*");
    return a.lua.getRef(e);
  }
  pushValue(a, b, c) {
    const { target: d } = b, e = a.lua.ref(d), f = a.lua.lua_newuserdatauv(a.address, PointerSize, 0);
    if (a.lua.module.setValue(f, e, "*"), LuaType.Nil === a.lua.luaL_getmetatable(a.address, this.name))
      throw a.pop(2), Error(`metatable not found: ${this.name}`);
    return a.lua.lua_setmetatable(a.address, -2), true;
  }
};
var ErrorTypeExtension = class extends LuaTypeExtension {
  gcPointer;
  constructor(a, b) {
    if (super(a, "js_error"), this.gcPointer = a.lua.module.addFunction((c) => {
      const d = a.lua.luaL_checkudata(c, 1, this.name), e = a.lua.module.getValue(d, "*");
      return a.lua.unref(e), LuaReturn.Ok;
    }, "ii"), a.lua.luaL_newmetatable(a.address, this.name)) {
      const c = a.lua.lua_gettop(a.address);
      a.lua.lua_pushstring(a.address, "protected metatable"), a.lua.lua_setfield(a.address, c, "__metatable"), a.lua.lua_pushcclosure(a.address, this.gcPointer, 0), a.lua.lua_setfield(a.address, c, "__gc"), a.pushValue((d, e) => e === "message" ? d.message : null), a.lua.lua_setfield(a.address, c, "__index"), a.pushValue((d) => d.message), a.lua.lua_setfield(a.address, c, "__tostring");
    }
    a.lua.lua_pop(a.address, 1), b && a.set("Error", { create: (c) => {
      if (c && typeof c != "string")
        throw Error("message must be a string");
      return Error(c);
    } });
  }
  pushValue(a, b) {
    return b.target instanceof Error ? super.pushValue(a, b) : false;
  }
  close() {
    this.thread.lua.module.removeFunction(this.gcPointer);
  }
};
function createTypeExtension$6(a, b) {
  return new ErrorTypeExtension(a, b);
}
var RawResult = class {
  constructor(a) {
    this.count = a;
  }
};
function decorateFunction(a, b) {
  return new Decoration(a, b);
}
var FunctionTypeExtension = class extends LuaTypeExtension {
  functionRegistry = typeof FinalizationRegistry < "u" ? new FinalizationRegistry((a) => {
    this.thread.isClosed() || this.thread.lua.luaL_unref(this.thread.address, LUA_REGISTRYINDEX, a);
  }) : undefined;
  gcPointer;
  functionWrapper;
  callbackContext;
  callbackContextIndex;
  options;
  constructor(a, b) {
    super(a, "js_function"), this.options = b, this.callbackContext = a.newThread(), this.callbackContextIndex = this.thread.lua.luaL_ref(a.address, LUA_REGISTRYINDEX), this.functionRegistry || console.warn("FunctionTypeExtension: FinalizationRegistry not found. Memory leaks likely."), this.gcPointer = a.lua.module.addFunction((c) => {
      a.lua.luaL_checkudata(c, 1, this.name);
      const d = a.lua.luaL_checkudata(c, 1, this.name), e = a.lua.module.getValue(d, "*");
      return a.lua.unref(e), LuaReturn.Ok;
    }, "ii"), a.lua.luaL_newmetatable(a.address, this.name) && (a.lua.lua_pushstring(a.address, "__gc"), a.lua.lua_pushcclosure(a.address, this.gcPointer, 0), a.lua.lua_settable(a.address, -3), a.lua.lua_pushstring(a.address, "__metatable"), a.lua.lua_pushstring(a.address, "protected metatable"), a.lua.lua_settable(a.address, -3)), a.lua.lua_pop(a.address, 1), this.functionWrapper = a.lua.module.addFunction((c) => {
      const d = a.stateToThread(c), e = a.lua.luaL_checkudata(c, a.lua.lua_upvalueindex(1), this.name), f = a.lua.module.getValue(e, "*"), { target: g, options: h } = a.lua.getRef(f), i = d.getTop(), j = [];
      if (h.receiveThread && j.push(d), h.receiveArgsQuantity)
        j.push(i);
      else
        for (let k = 1;k <= i; k++) {
          const l = d.getValue(k);
          (k !== 1 || !h?.self || l !== h.self) && j.push(l);
        }
      try {
        const k = g.apply(h?.self, j);
        if (k === undefined)
          return 0;
        if (k instanceof RawResult)
          return k.count;
        if (k instanceof MultiReturn) {
          for (const l of k)
            d.pushValue(l);
          return k.length;
        }
        return d.pushValue(k), 1;
      } catch (k) {
        if (k === 1 / 0)
          throw k;
        return d.pushValue(k), d.lua.lua_error(d.address);
      }
    }, "ii");
  }
  close() {
    this.thread.lua.module.removeFunction(this.gcPointer), this.thread.lua.module.removeFunction(this.functionWrapper), this.callbackContext.close(), this.callbackContext.lua.luaL_unref(this.callbackContext.address, LUA_REGISTRYINDEX, this.callbackContextIndex);
  }
  isType(a, b, c) {
    return c === LuaType.Function;
  }
  pushValue(a, b) {
    if (typeof b.target != "function")
      return false;
    const c = a.lua.ref(b), d = a.lua.lua_newuserdatauv(a.address, PointerSize, 0);
    if (a.lua.module.setValue(d, c, "*"), LuaType.Nil === a.lua.luaL_getmetatable(a.address, this.name))
      throw a.pop(1), a.lua.unref(c), Error(`metatable not found: ${this.name}`);
    return a.lua.lua_setmetatable(a.address, -2), a.lua.lua_pushcclosure(a.address, this.functionWrapper, 1), true;
  }
  getValue(a, b) {
    a.lua.lua_pushvalue(a.address, b);
    const c = a.lua.luaL_ref(a.address, LUA_REGISTRYINDEX), d = (...e) => {
      if (this.callbackContext.isClosed()) {
        console.warn("Tried to call a function after closing lua state");
        return;
      }
      const f = this.callbackContext.newThread();
      try {
        const g = f.lua.lua_rawgeti(f.address, LUA_REGISTRYINDEX, BigInt(c));
        if (g !== LuaType.Function) {
          const i = f.lua.luaL_getmetafield(f.address, -1, "__call");
          if (f.pop(), i !== LuaType.Function)
            throw Error(`A value of type '${g}' was pushed but it is not callable`);
        }
        for (const i of e)
          f.pushValue(i);
        this.options?.functionTimeout && f.setTimeout(Date.now() + this.options.functionTimeout);
        const h = f.lua.lua_pcallk(f.address, e.length, 1, 0, 0, null);
        if (h === LuaReturn.Yield)
          throw Error("cannot yield in callbacks from javascript");
        if (f.assertOk(h), f.getTop() > 0)
          return f.getValue(-1);
        return;
      } finally {
        f.close(), this.callbackContext.pop();
      }
    };
    return this.functionRegistry?.register(d, c), d;
  }
};
function createTypeExtension$5(a, b) {
  return new FunctionTypeExtension(a, b);
}
var NullTypeExtension = class extends LuaTypeExtension {
  gcPointer;
  constructor(a) {
    if (super(a, "js_null"), this.gcPointer = a.lua.module.addFunction((b) => {
      const c = a.lua.luaL_checkudata(b, 1, this.name), d = a.lua.module.getValue(c, "*");
      return a.lua.unref(d), LuaReturn.Ok;
    }, "ii"), a.lua.luaL_newmetatable(a.address, this.name)) {
      const b = a.lua.lua_gettop(a.address);
      a.lua.lua_pushstring(a.address, "protected metatable"), a.lua.lua_setfield(a.address, b, "__metatable"), a.lua.lua_pushcclosure(a.address, this.gcPointer, 0), a.lua.lua_setfield(a.address, b, "__gc"), a.pushValue(() => null), a.lua.lua_setfield(a.address, b, "__index"), a.pushValue(() => "null"), a.lua.lua_setfield(a.address, b, "__tostring"), a.pushValue((c, d) => c === d), a.lua.lua_setfield(a.address, b, "__eq");
    }
    a.lua.lua_pop(a.address, 1), super.pushValue(a, new Decoration({}, {})), a.lua.lua_setglobal(a.address, "null");
  }
  getValue(a, b) {
    const c = a.lua.luaL_testudata(a.address, b, this.name);
    if (!c)
      throw Error(`data does not have the expected metatable: ${this.name}`);
    return null;
  }
  pushValue(a, b) {
    return b?.target === null ? (a.lua.lua_getglobal(a.address, "null"), true) : false;
  }
  close() {
    this.thread.lua.module.removeFunction(this.gcPointer);
  }
};
function createTypeExtension$4(a) {
  return new NullTypeExtension(a);
}
var isPromise = (a) => a && (Promise.resolve(a) === a || typeof a.then == "function");
var PromiseTypeExtension = class extends LuaTypeExtension {
  gcPointer;
  constructor(a, b) {
    if (super(a, "js_promise"), this.gcPointer = a.lua.module.addFunction((c) => {
      const d = a.lua.luaL_checkudata(c, 1, this.name), e = a.lua.module.getValue(d, "*");
      return a.lua.unref(e), LuaReturn.Ok;
    }, "ii"), a.lua.luaL_newmetatable(a.address, this.name)) {
      const c = a.lua.lua_gettop(a.address);
      a.lua.lua_pushstring(a.address, "protected metatable"), a.lua.lua_setfield(a.address, c, "__metatable"), a.lua.lua_pushcclosure(a.address, this.gcPointer, 0), a.lua.lua_setfield(a.address, c, "__gc");
      const d = (e) => {
        if (!isPromise(e))
          throw Error("self instance is not a promise");
        return true;
      };
      a.pushValue({ next: (e, ...f) => d(e) && e.then(...f), catch: (e, ...f) => d(e) && e.catch(...f), finally: (e, ...f) => d(e) && e.finally(...f), await: decorateFunction((e, f) => {
        if (d(f), e.address === a.address)
          throw Error("cannot await in the main thread");
        let g;
        const h = f.then((j) => {
          g = { status: "fulfilled", value: j };
        }).catch((j) => {
          g = { status: "rejected", value: j };
        }), i = this.thread.lua.module.addFunction((j) => {
          if (!g)
            return a.lua.lua_yieldk(e.address, 0, 0, i);
          this.thread.lua.module.removeFunction(i);
          const k = a.stateToThread(j);
          if (g.status === "rejected")
            return k.pushValue(g.value || Error("promise rejected with no error")), this.thread.lua.lua_error(j);
          if (g.value instanceof RawResult)
            return g.value.count;
          if (g.value instanceof MultiReturn) {
            for (const l of g.value)
              k.pushValue(l);
            return g.value.length;
          }
          return k.pushValue(g.value), 1;
        }, "iiii");
        return e.pushValue(h), new RawResult(a.lua.lua_yieldk(e.address, 1, 0, i));
      }, { receiveThread: true }) }), a.lua.lua_setfield(a.address, c, "__index"), a.pushValue((e, f) => e === f), a.lua.lua_setfield(a.address, c, "__eq");
    }
    a.lua.lua_pop(a.address, 1), b && a.set("Promise", { create: (c) => new Promise(c), all: (c) => {
      if (!Array.isArray(c))
        throw Error("argument must be an array of promises");
      return Promise.all(c.map((d) => Promise.resolve(d)));
    }, resolve: (c) => Promise.resolve(c) });
  }
  close() {
    this.thread.lua.module.removeFunction(this.gcPointer);
  }
  pushValue(a, b) {
    return isPromise(b.target) ? super.pushValue(a, b) : false;
  }
};
function createTypeExtension$3(a, b) {
  return new PromiseTypeExtension(a, b);
}
function decorateProxy(a, b) {
  return new Decoration(a, b || {});
}
var ProxyTypeExtension = class extends LuaTypeExtension {
  gcPointer;
  constructor(a) {
    if (super(a, "js_proxy"), this.gcPointer = a.lua.module.addFunction((b) => {
      const c = a.lua.luaL_checkudata(b, 1, this.name), d = a.lua.module.getValue(c, "*");
      return a.lua.unref(d), LuaReturn.Ok;
    }, "ii"), a.lua.luaL_newmetatable(a.address, this.name)) {
      const b = a.lua.lua_gettop(a.address);
      a.lua.lua_pushstring(a.address, "protected metatable"), a.lua.lua_setfield(a.address, b, "__metatable"), a.lua.lua_pushcclosure(a.address, this.gcPointer, 0), a.lua.lua_setfield(a.address, b, "__gc"), a.pushValue((c, d) => {
        switch (typeof d) {
          case "number":
            --d;
          case "string":
            break;
          default:
            throw Error("Only strings or numbers can index js objects");
        }
        const e = c[d];
        return typeof e == "function" ? decorateFunction(e, { self: c }) : e;
      }), a.lua.lua_setfield(a.address, b, "__index"), a.pushValue((c, d, e) => {
        switch (typeof d) {
          case "number":
            --d;
          case "string":
            break;
          default:
            throw Error("Only strings or numbers can index js objects");
        }
        c[d] = e;
      }), a.lua.lua_setfield(a.address, b, "__newindex"), a.pushValue((c) => c.toString?.() ?? typeof c), a.lua.lua_setfield(a.address, b, "__tostring"), a.pushValue((c) => c.length || 0), a.lua.lua_setfield(a.address, b, "__len"), a.pushValue((c) => {
        const d = Object.getOwnPropertyNames(c);
        let e = 0;
        return MultiReturn.of(() => {
          const f = MultiReturn.of(d[e], c[d[e]]);
          return e++, f;
        }, c, null);
      }), a.lua.lua_setfield(a.address, b, "__pairs"), a.pushValue((c, d) => c === d), a.lua.lua_setfield(a.address, b, "__eq"), a.pushValue((c, ...d) => (d[0] === c && d.shift(), c(...d))), a.lua.lua_setfield(a.address, b, "__call");
    }
    a.lua.lua_pop(a.address, 1);
  }
  isType(a, b, c, d) {
    return c === LuaType.Userdata && d === this.name;
  }
  getValue(a, b) {
    const c = a.lua.lua_touserdata(a.address, b), d = a.lua.module.getValue(c, "*");
    return a.lua.getRef(d);
  }
  pushValue(a, b) {
    const { target: c, options: d } = b;
    if (d.proxy === undefined) {
      if (c == null)
        return false;
      if (typeof c != "object") {
        const e = typeof c == "function" && c.prototype?.constructor === c && c.toString().startsWith("class ");
        if (!e)
          return false;
      }
      if (isPromise(c))
        return false;
    } else if (d.proxy === false)
      return false;
    return d.metatable && !(d.metatable instanceof Decoration) ? (b.options.metatable = decorateProxy(d.metatable, { proxy: false }), false) : super.pushValue(a, b);
  }
  close() {
    this.thread.lua.module.removeFunction(this.gcPointer);
  }
};
function createTypeExtension$2(a) {
  return new ProxyTypeExtension(a);
}
var TableTypeExtension = class extends LuaTypeExtension {
  constructor(a) {
    super(a, "js_table");
  }
  close() {}
  isType(a, b, c) {
    return c === LuaType.Table;
  }
  getValue(a, b, c) {
    const d = c || new Map, e = a.lua.lua_topointer(a.address, b);
    let f = d.get(e);
    if (!f) {
      const g = this.readTableKeys(a, b), h = g.length > 0 && g.every((i, j) => i === String(j + 1));
      f = h ? [] : {}, d.set(e, f), this.readTableValues(a, b, d, f);
    }
    return f;
  }
  pushValue(a, { target: b }, c) {
    if (typeof b != "object" || b === null)
      return false;
    const d = c || new Map, e = d.get(b);
    if (e !== undefined)
      return a.lua.lua_rawgeti(a.address, LUA_REGISTRYINDEX, BigInt(e)), true;
    try {
      const f = a.getTop() + 1, g = (h, i) => {
        a.lua.lua_createtable(a.address, h, i);
        const j = a.lua.luaL_ref(a.address, LUA_REGISTRYINDEX);
        d.set(b, j), a.lua.lua_rawgeti(a.address, LUA_REGISTRYINDEX, BigInt(j));
      };
      if (Array.isArray(b)) {
        g(b.length, 0);
        for (let h = 0;h < b.length; h++)
          a.pushValue(h + 1, d), a.pushValue(b[h], d), a.lua.lua_settable(a.address, f);
      } else
        for (const h in g(0, Object.getOwnPropertyNames(b).length), b)
          a.pushValue(h, d), a.pushValue(b[h], d), a.lua.lua_settable(a.address, f);
    } finally {
      if (c === undefined)
        for (const f of d.values())
          a.lua.luaL_unref(a.address, LUA_REGISTRYINDEX, f);
    }
    return true;
  }
  readTableKeys(a, b) {
    const c = [];
    for (a.lua.lua_pushnil(a.address);a.lua.lua_next(a.address, b); ) {
      const d = a.indexToString(-2);
      c.push(d), a.pop();
    }
    return c;
  }
  readTableValues(a, b, c, d) {
    const e = Array.isArray(d);
    for (a.lua.lua_pushnil(a.address);a.lua.lua_next(a.address, b); ) {
      const f = a.indexToString(-2), g = a.getValue(-1, undefined, c);
      e ? d.push(g) : d[f] = g, a.pop();
    }
  }
};
function createTypeExtension$1(a) {
  return new TableTypeExtension(a);
}
var UserdataTypeExtension = class extends LuaTypeExtension {
  gcPointer;
  constructor(a) {
    if (super(a, "js_userdata"), this.gcPointer = a.lua.module.addFunction((b) => {
      const c = a.lua.luaL_checkudata(b, 1, this.name), d = a.lua.module.getValue(c, "*");
      return a.lua.unref(d), LuaReturn.Ok;
    }, "ii"), a.lua.luaL_newmetatable(a.address, this.name)) {
      const b = a.lua.lua_gettop(a.address);
      a.lua.lua_pushstring(a.address, "protected metatable"), a.lua.lua_setfield(a.address, b, "__metatable"), a.lua.lua_pushcclosure(a.address, this.gcPointer, 0), a.lua.lua_setfield(a.address, b, "__gc");
    }
    a.lua.lua_pop(a.address, 1);
  }
  isType(a, b, c, d) {
    return c === LuaType.Userdata && d === this.name;
  }
  getValue(a, b) {
    const c = a.lua.lua_touserdata(a.address, b), d = a.lua.module.getValue(c, "*");
    return a.lua.getRef(d);
  }
  pushValue(a, b) {
    return b.options.reference ? super.pushValue(a, b) : false;
  }
  close() {
    this.thread.lua.module.removeFunction(this.gcPointer);
  }
};
function createTypeExtension(a) {
  return new UserdataTypeExtension(a);
}
var LuaEngine = class {
  global;
  constructor(a, { openStandardLibs: b = true, injectObjects: c = false, enableProxy: d = true, traceAllocations: e = false, functionTimeout: f = undefined } = {}) {
    this.cmodule = a, this.global = new Global(this.cmodule, e), this.global.registerTypeExtension(0, createTypeExtension$1(this.global)), this.global.registerTypeExtension(0, createTypeExtension$5(this.global, { functionTimeout: f })), this.global.registerTypeExtension(1, createTypeExtension$3(this.global, c)), c && this.global.registerTypeExtension(5, createTypeExtension$4(this.global)), d ? this.global.registerTypeExtension(3, createTypeExtension$2(this.global)) : this.global.registerTypeExtension(1, createTypeExtension$6(this.global, c)), this.global.registerTypeExtension(4, createTypeExtension(this.global)), b && this.cmodule.luaL_openlibs(this.global.address);
  }
  doString(a) {
    return this.callByteCode((b) => b.loadString(a));
  }
  doFile(a) {
    return this.callByteCode((b) => b.loadFile(a));
  }
  doStringSync(a) {
    this.global.loadString(a);
    const b = this.global.runSync();
    return b[0];
  }
  doFileSync(a) {
    this.global.loadFile(a);
    const b = this.global.runSync();
    return b[0];
  }
  async callByteCode(a) {
    const b = this.global.newThread(), c = this.global.getTop();
    try {
      a(b);
      const d = await b.run(0);
      if (d.length > 0)
        return b.getValue(b.getTop() - d.length + 1);
      return;
    } finally {
      this.global.remove(c);
    }
  }
};
var package_version_default = "1.16.0";
var initWasmModule = (() => {
  var a = Object(import.meta).url;
  return async function(b = {}) {
    var c, d = b, e, f, g = new Promise((H, I) => {
      e = H, f = I;
    }), h = typeof window == "object", i = typeof importScripts == "function", j = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string" && process.type != "renderer";
    if (j) {
      const { createRequire: H } = await Promise.resolve().then(() => (init_module(), exports_module));
      let I = Object(import.meta).url;
      I.startsWith("data:") && (I = "/");
      var k = H(I);
    }
    var l = Object.assign({}, d), Ra = [], Sa = "./this.program", Ta = (H, I) => {
      throw I;
    }, m = "";
    function Ua(H) {
      return d.locateFile ? d.locateFile(H, m) : m + H;
    }
    var Va, Wa;
    if (j) {
      var Xa = k("fs");
      var Ya = k("path");
      Object(import.meta).url.startsWith("data:") || (m = Ya.dirname(k("url").fileURLToPath(Object(import.meta).url)) + "/"), Wa = (H) => {
        H = zb(H) ? new URL(H) : Ya.normalize(H);
        var I = Xa.readFileSync(H);
        return I;
      }, Va = (H, I = true) => (H = zb(H) ? new URL(H) : Ya.normalize(H), new Promise((J, K) => {
        Xa.readFile(H, I ? undefined : "utf8", (L, M) => {
          L ? K(L) : J(I ? M.buffer : M);
        });
      })), !d.thisProgram && process.argv.length > 1 && (Sa = process.argv[1].replace(/\\/g, "/")), Ra = process.argv.slice(2), Ta = (H, I) => {
        throw process.exitCode = H, I;
      };
    } else
      (h || i) && (i ? m = self.location.href : typeof document < "u" && document.currentScript && (m = document.currentScript.src), a && (m = a), m = m.startsWith("blob:") ? "" : m.substr(0, m.replace(/[?#].*/, "").lastIndexOf("/") + 1), i && (Wa = (H) => {
        var I = new XMLHttpRequest;
        return I.open("GET", H, false), I.responseType = "arraybuffer", I.send(null), new Uint8Array(I.response);
      }), Va = (H) => fetch(H, { credentials: "same-origin" }).then((I) => I.ok ? I.arrayBuffer() : Promise.reject(Error(I.status + " : " + I.url))));
    var Za = console.log.bind(console), n = console.error.bind(console);
    Object.assign(d, l), l = null;
    var $a, _a, ab = false, bb, o, cb, p, db, q, r, eb, s, fb, gb;
    function hb() {
      var H = _a.buffer;
      o = new Int8Array(H), p = new Int16Array(H), cb = new Uint8Array(H), db = new Uint16Array(H), q = new Int32Array(H), r = new Uint32Array(H), eb = new Float32Array(H), gb = new Float64Array(H), s = new BigInt64Array(H), fb = new BigUint64Array(H);
    }
    var ib = [], jb = [], kb = [], lb = false;
    function mb() {
      var H = d.preRun;
      H && (typeof H == "function" && (H = [H]), H.forEach(pb)), Jb(ib);
    }
    function nb() {
      lb = true, !d.noFSInit && !A.initialized && A.init(), A.ignorePermissions = false, y.init(), Jb(jb);
    }
    function ob() {
      Jb(kb);
    }
    function pb(H) {
      ib.unshift(H);
    }
    function qb(H) {
      jb.unshift(H);
    }
    var rb = 0, sb = null, tb = null;
    function ub(H) {
      return H;
    }
    function vb(H) {
      rb++;
    }
    function wb(H) {
      if (rb--, rb == 0 && (sb !== null && (clearInterval(sb), sb = null), tb)) {
        var I = tb;
        tb = null, I();
      }
    }
    function t(H) {
      H = "Aborted(" + H + ")", n(H), ab = true, H += ". Build with -sASSERTIONS for more info.";
      var I = new WebAssembly.RuntimeError(H);
      throw f(I), I;
    }
    var xb = "data:application/octet-stream;base64,", yb = (H) => H.startsWith(xb), zb = (H) => H.startsWith("file://");
    function Ab() {
      if (d.locateFile) {
        var H = "glue.wasm";
        return yb(H) ? H : Ua(H);
      }
      return new URL("glue.wasm", Object(import.meta).url).href;
    }
    var Bb;
    function Cb(H) {
      if (H == Bb && $a)
        return new Uint8Array($a);
      if (Wa)
        return Wa(H);
      throw "both async and sync fetching of the wasm failed";
    }
    function Db(H) {
      return $a ? Promise.resolve().then(() => Cb(H)) : Va(H).then((I) => new Uint8Array(I), () => Cb(H));
    }
    function Eb(H, I, J) {
      return Db(H).then((K) => WebAssembly.instantiate(K, I)).then(J, (K) => {
        n(`failed to asynchronously prepare wasm: ${K}`), t(K);
      });
    }
    function Fb(H, I, J, K) {
      return !H && typeof WebAssembly.instantiateStreaming == "function" && !yb(I) && !j && typeof fetch == "function" ? fetch(I, { credentials: "same-origin" }).then((L) => {
        var M = WebAssembly.instantiateStreaming(L, J);
        return M.then(K, function(N) {
          return n(`wasm streaming compile failed: ${N}`), n("falling back to ArrayBuffer instantiation"), Eb(I, J, K);
        });
      }) : Eb(I, J, K);
    }
    function Gb() {
      return { a: od };
    }
    function Hb() {
      var H = Gb();
      function I(K, L) {
        return G = K.exports, _a = G.A, hb(), E = G._a, qb(G.B), wb("wasm-instantiate"), G;
      }
      vb("wasm-instantiate");
      function J(K) {
        I(K.instance);
      }
      return Bb ??= Ab(), Fb($a, Bb, H, J).catch(f), {};
    }
    function Ib(H) {
      this.name = "ExitStatus", this.message = `Program terminated with exit(${H})`, this.status = H;
    }
    var Jb = (H) => {
      H.forEach((I) => I(d));
    };
    function Kb(H, I = "i8") {
      switch (I.endsWith("*") && (I = "*"), I) {
        case "i1":
          return o[H];
        case "i8":
          return o[H];
        case "i16":
          return p[H >> 1];
        case "i32":
          return q[H >> 2];
        case "i64":
          return s[H >> 3];
        case "float":
          return eb[H >> 2];
        case "double":
          return gb[H >> 3];
        case "*":
          return r[H >> 2];
        default:
          t(`invalid type for getValue: ${I}`);
      }
    }
    function Lb(H, I, J = "i8") {
      switch (J.endsWith("*") && (J = "*"), J) {
        case "i1":
          o[H] = I;
          break;
        case "i8":
          o[H] = I;
          break;
        case "i16":
          p[H >> 1] = I;
          break;
        case "i32":
          q[H >> 2] = I;
          break;
        case "i64":
          s[H >> 3] = BigInt(I);
          break;
        case "float":
          eb[H >> 2] = I;
          break;
        case "double":
          gb[H >> 3] = I;
          break;
        case "*":
          r[H >> 2] = I;
          break;
        default:
          t(`invalid type for setValue: ${J}`);
      }
    }
    var Mb = (H) => ig(H), Nb = () => kg(), u = { isAbs: (H) => H.charAt(0) === "/", splitPath: (H) => {
      var I = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
      return I.exec(H).slice(1);
    }, normalizeArray: (H, I) => {
      for (var J = 0, K = H.length - 1;K >= 0; K--) {
        var L = H[K];
        L === "." ? H.splice(K, 1) : L === ".." ? (H.splice(K, 1), J++) : J && (H.splice(K, 1), J--);
      }
      if (I)
        for (;J; J--)
          H.unshift("..");
      return H;
    }, normalize: (H) => {
      var I = u.isAbs(H), J = H.substr(-1) === "/";
      return H = u.normalizeArray(H.split("/").filter((K) => !!K), !I).join("/"), !H && !I && (H = "."), H && J && (H += "/"), (I ? "/" : "") + H;
    }, dirname: (H) => {
      var I = u.splitPath(H), J = I[0], K = I[1];
      return !J && !K ? "." : (K &&= K.substr(0, K.length - 1), J + K);
    }, basename: (H) => {
      if (H === "/")
        return "/";
      H = u.normalize(H), H = H.replace(/\/$/, "");
      var I = H.lastIndexOf("/");
      return I === -1 ? H : H.substr(I + 1);
    }, join: (...H) => u.normalize(H.join("/")), join2: (H, I) => u.normalize(H + "/" + I) }, Ob = () => {
      if (typeof crypto == "object" && typeof crypto.getRandomValues == "function")
        return (K) => crypto.getRandomValues(K);
      if (j)
        try {
          var H = k("crypto");
          var I = H.randomFillSync;
          if (I)
            return (K) => H.randomFillSync(K);
          var J = H.randomBytes;
          return (K) => (K.set(J(K.byteLength)), K);
        } catch {}
      t("initRandomDevice");
    }, Pb = (H) => (Pb = Ob())(H), v = { resolve: (...H) => {
      for (var I = "", J = false, K = H.length - 1;K >= -1 && !J; K--) {
        var L = K >= 0 ? H[K] : A.cwd();
        if (typeof L != "string")
          throw TypeError("Arguments to path.resolve must be strings");
        if (!L)
          return "";
        I = L + "/" + I, J = u.isAbs(L);
      }
      return I = u.normalizeArray(I.split("/").filter((M) => !!M), !J).join("/"), (J ? "/" : "") + I || ".";
    }, relative: (H, I) => {
      H = v.resolve(H).substr(1), I = v.resolve(I).substr(1);
      function J(Q) {
        for (var R = 0;R < Q.length; R++)
          if (Q[R] !== "")
            break;
        for (var S = Q.length - 1;S >= 0; S--)
          if (Q[S] !== "")
            break;
        return R > S ? [] : Q.slice(R, S - R + 1);
      }
      for (var K = J(H.split("/")), L = J(I.split("/")), M = Math.min(K.length, L.length), N = M, O = 0;O < M; O++)
        if (K[O] !== L[O]) {
          N = O;
          break;
        }
      for (var P = [], O = N;O < K.length; O++)
        P.push("..");
      return P = P.concat(L.slice(N)), P.join("/");
    } }, Qb = typeof TextDecoder < "u" ? new TextDecoder : undefined, w = (H, I = 0, J = NaN) => {
      for (var K = I + J, L = I;H[L] && !(L >= K); )
        ++L;
      if (L - I > 16 && H.buffer && Qb)
        return Qb.decode(H.subarray(I, L));
      for (var M = "";I < L; ) {
        var N = H[I++];
        if (!(N & 128)) {
          M += String.fromCharCode(N);
          continue;
        }
        var O = H[I++] & 63;
        if ((N & 224) == 192) {
          M += String.fromCharCode((N & 31) << 6 | O);
          continue;
        }
        var P = H[I++] & 63;
        if (N = (N & 240) == 224 ? (N & 15) << 12 | O << 6 | P : (N & 7) << 18 | O << 12 | P << 6 | H[I++] & 63, N < 65536)
          M += String.fromCharCode(N);
        else {
          var Q = N - 65536;
          M += String.fromCharCode(55296 | Q >> 10, 56320 | Q & 1023);
        }
      }
      return M;
    }, Rb = [], x = (H) => {
      for (var I = 0, J = 0;J < H.length; ++J) {
        var K = H.charCodeAt(J);
        K <= 127 ? I++ : K <= 2047 ? I += 2 : K >= 55296 && K <= 57343 ? (I += 4, ++J) : I += 3;
      }
      return I;
    }, Sb = (H, I, J, K) => {
      if (!(K > 0))
        return 0;
      for (var L = J, M = J + K - 1, N = 0;N < H.length; ++N) {
        var O = H.charCodeAt(N);
        if (O >= 55296 && O <= 57343) {
          var P = H.charCodeAt(++N);
          O = 65536 + ((O & 1023) << 10) | P & 1023;
        }
        if (O <= 127) {
          if (J >= M)
            break;
          I[J++] = O;
        } else if (O <= 2047) {
          if (J + 1 >= M)
            break;
          I[J++] = 192 | O >> 6, I[J++] = 128 | O & 63;
        } else if (O <= 65535) {
          if (J + 2 >= M)
            break;
          I[J++] = 224 | O >> 12, I[J++] = 128 | O >> 6 & 63, I[J++] = 128 | O & 63;
        } else {
          if (J + 3 >= M)
            break;
          I[J++] = 240 | O >> 18, I[J++] = 128 | O >> 12 & 63, I[J++] = 128 | O >> 6 & 63, I[J++] = 128 | O & 63;
        }
      }
      return I[J] = 0, J - L;
    };
    function Tb(H, I, J) {
      var K = J > 0 ? J : x(H) + 1, L = Array(K), M = Sb(H, L, 0, L.length);
      return I && (L.length = M), L;
    }
    var Ub = () => {
      if (!Rb.length) {
        var H = null;
        if (j) {
          var I = 256, J = Buffer.alloc(I), K = 0, L = process.stdin.fd;
          try {
            K = Xa.readSync(L, J, 0, I);
          } catch (M) {
            if (M.toString().includes("EOF"))
              K = 0;
            else
              throw M;
          }
          K > 0 && (H = J.slice(0, K).toString("utf-8"));
        } else
          typeof window < "u" && typeof window.prompt == "function" && (H = window.prompt("Input: "), H !== null && (H += `
`));
        if (!H)
          return null;
        Rb = Tb(H, true);
      }
      return Rb.shift();
    }, y = { ttys: [], init() {}, shutdown() {}, register(H, I) {
      y.ttys[H] = { input: [], output: [], ops: I }, A.registerDevice(H, y.stream_ops);
    }, stream_ops: { open(H) {
      var I = y.ttys[H.node.rdev];
      if (!I)
        throw new A.ErrnoError(43);
      H.tty = I, H.seekable = false;
    }, close(H) {
      H.tty.ops.fsync(H.tty);
    }, fsync(H) {
      H.tty.ops.fsync(H.tty);
    }, read(H, I, J, K, L) {
      if (!H.tty || !H.tty.ops.get_char)
        throw new A.ErrnoError(60);
      for (var M = 0, N = 0;N < K; N++) {
        var O;
        try {
          O = H.tty.ops.get_char(H.tty);
        } catch {
          throw new A.ErrnoError(29);
        }
        if (O === undefined && M === 0)
          throw new A.ErrnoError(6);
        if (O == null)
          break;
        M++, I[J + N] = O;
      }
      return M && (H.node.timestamp = Date.now()), M;
    }, write(H, I, J, K, L) {
      if (!H.tty || !H.tty.ops.put_char)
        throw new A.ErrnoError(60);
      try {
        for (var M = 0;M < K; M++)
          H.tty.ops.put_char(H.tty, I[J + M]);
      } catch {
        throw new A.ErrnoError(29);
      }
      return K && (H.node.timestamp = Date.now()), M;
    } }, default_tty_ops: { get_char(H) {
      return Ub();
    }, put_char(H, I) {
      I === null || I === 10 ? (Za(w(H.output)), H.output = []) : I != 0 && H.output.push(I);
    }, fsync(H) {
      H.output && H.output.length > 0 && (Za(w(H.output)), H.output = []);
    }, ioctl_tcgets(H) {
      return { c_iflag: 25856, c_oflag: 5, c_cflag: 191, c_lflag: 35387, c_cc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    }, ioctl_tcsets(H, I, J) {
      return 0;
    }, ioctl_tiocgwinsz(H) {
      return [24, 80];
    } }, default_tty1_ops: { put_char(H, I) {
      I === null || I === 10 ? (n(w(H.output)), H.output = []) : I != 0 && H.output.push(I);
    }, fsync(H) {
      H.output && H.output.length > 0 && (n(w(H.output)), H.output = []);
    } } }, Vb = (H, I) => Math.ceil(H / I) * I, Wb = (H) => {
      t();
    }, z = { ops_table: null, mount(H) {
      return z.createNode(null, "/", 16895, 0);
    }, createNode(H, I, J, K) {
      if (A.isBlkdev(J) || A.isFIFO(J))
        throw new A.ErrnoError(63);
      z.ops_table ||= { dir: { node: { getattr: z.node_ops.getattr, setattr: z.node_ops.setattr, lookup: z.node_ops.lookup, mknod: z.node_ops.mknod, rename: z.node_ops.rename, unlink: z.node_ops.unlink, rmdir: z.node_ops.rmdir, readdir: z.node_ops.readdir, symlink: z.node_ops.symlink }, stream: { llseek: z.stream_ops.llseek } }, file: { node: { getattr: z.node_ops.getattr, setattr: z.node_ops.setattr }, stream: { llseek: z.stream_ops.llseek, read: z.stream_ops.read, write: z.stream_ops.write, allocate: z.stream_ops.allocate, mmap: z.stream_ops.mmap, msync: z.stream_ops.msync } }, link: { node: { getattr: z.node_ops.getattr, setattr: z.node_ops.setattr, readlink: z.node_ops.readlink }, stream: {} }, chrdev: { node: { getattr: z.node_ops.getattr, setattr: z.node_ops.setattr }, stream: A.chrdev_stream_ops } };
      var L = A.createNode(H, I, J, K);
      return A.isDir(L.mode) ? (L.node_ops = z.ops_table.dir.node, L.stream_ops = z.ops_table.dir.stream, L.contents = {}) : A.isFile(L.mode) ? (L.node_ops = z.ops_table.file.node, L.stream_ops = z.ops_table.file.stream, L.usedBytes = 0, L.contents = null) : A.isLink(L.mode) ? (L.node_ops = z.ops_table.link.node, L.stream_ops = z.ops_table.link.stream) : A.isChrdev(L.mode) && (L.node_ops = z.ops_table.chrdev.node, L.stream_ops = z.ops_table.chrdev.stream), L.timestamp = Date.now(), H && (H.contents[I] = L, H.timestamp = L.timestamp), L;
    }, getFileDataAsTypedArray(H) {
      return H.contents ? H.contents.subarray ? H.contents.subarray(0, H.usedBytes) : new Uint8Array(H.contents) : new Uint8Array;
    }, expandFileStorage(H, I) {
      var J = H.contents ? H.contents.length : 0;
      if (J >= I)
        return;
      var K = 1048576;
      I = Math.max(I, J * (J < K ? 2 : 1.125) >>> 0), J != 0 && (I = Math.max(I, 256));
      var L = H.contents;
      H.contents = new Uint8Array(I), H.usedBytes > 0 && H.contents.set(L.subarray(0, H.usedBytes), 0);
    }, resizeFileStorage(H, I) {
      if (H.usedBytes == I)
        return;
      if (I == 0)
        H.contents = null, H.usedBytes = 0;
      else {
        var J = H.contents;
        H.contents = new Uint8Array(I), J && H.contents.set(J.subarray(0, Math.min(I, H.usedBytes))), H.usedBytes = I;
      }
    }, node_ops: { getattr(H) {
      var I = {};
      return I.dev = A.isChrdev(H.mode) ? H.id : 1, I.ino = H.id, I.mode = H.mode, I.nlink = 1, I.uid = 0, I.gid = 0, I.rdev = H.rdev, A.isDir(H.mode) ? I.size = 4096 : A.isFile(H.mode) ? I.size = H.usedBytes : A.isLink(H.mode) ? I.size = H.link.length : I.size = 0, I.atime = new Date(H.timestamp), I.mtime = new Date(H.timestamp), I.ctime = new Date(H.timestamp), I.blksize = 4096, I.blocks = Math.ceil(I.size / I.blksize), I;
    }, setattr(H, I) {
      I.mode !== undefined && (H.mode = I.mode), I.timestamp !== undefined && (H.timestamp = I.timestamp), I.size !== undefined && z.resizeFileStorage(H, I.size);
    }, lookup(H, I) {
      throw A.genericErrors[44];
    }, mknod(H, I, J, K) {
      return z.createNode(H, I, J, K);
    }, rename(H, I, J) {
      if (A.isDir(H.mode)) {
        var K;
        try {
          K = A.lookupNode(I, J);
        } catch {}
        if (K)
          for (var L in K.contents)
            throw new A.ErrnoError(55);
      }
      delete H.parent.contents[H.name], H.parent.timestamp = Date.now(), H.name = J, I.contents[J] = H, I.timestamp = H.parent.timestamp;
    }, unlink(H, I) {
      delete H.contents[I], H.timestamp = Date.now();
    }, rmdir(H, I) {
      var J = A.lookupNode(H, I);
      for (var K in J.contents)
        throw new A.ErrnoError(55);
      delete H.contents[I], H.timestamp = Date.now();
    }, readdir(H) {
      var I = [".", ".."];
      for (var J of Object.keys(H.contents))
        I.push(J);
      return I;
    }, symlink(H, I, J) {
      var K = z.createNode(H, I, 41471, 0);
      return K.link = J, K;
    }, readlink(H) {
      if (!A.isLink(H.mode))
        throw new A.ErrnoError(28);
      return H.link;
    } }, stream_ops: { read(H, I, J, K, L) {
      var M = H.node.contents;
      if (L >= H.node.usedBytes)
        return 0;
      var N = Math.min(H.node.usedBytes - L, K);
      if (N > 8 && M.subarray)
        I.set(M.subarray(L, L + N), J);
      else
        for (var O = 0;O < N; O++)
          I[J + O] = M[L + O];
      return N;
    }, write(H, I, J, K, L, M) {
      if (I.buffer === o.buffer && (M = false), !K)
        return 0;
      var N = H.node;
      if (N.timestamp = Date.now(), I.subarray && (!N.contents || N.contents.subarray)) {
        if (M)
          return N.contents = I.subarray(J, J + K), N.usedBytes = K, K;
        if (N.usedBytes === 0 && L === 0)
          return N.contents = I.slice(J, J + K), N.usedBytes = K, K;
        if (L + K <= N.usedBytes)
          return N.contents.set(I.subarray(J, J + K), L), K;
      }
      if (z.expandFileStorage(N, L + K), N.contents.subarray && I.subarray)
        N.contents.set(I.subarray(J, J + K), L);
      else
        for (var O = 0;O < K; O++)
          N.contents[L + O] = I[J + O];
      return N.usedBytes = Math.max(N.usedBytes, L + K), K;
    }, llseek(H, I, J) {
      var K = I;
      if (J === 1 ? K += H.position : J === 2 && A.isFile(H.node.mode) && (K += H.node.usedBytes), K < 0)
        throw new A.ErrnoError(28);
      return K;
    }, allocate(H, I, J) {
      z.expandFileStorage(H.node, I + J), H.node.usedBytes = Math.max(H.node.usedBytes, I + J);
    }, mmap(H, I, J, K, L) {
      if (!A.isFile(H.node.mode))
        throw new A.ErrnoError(43);
      var M, N, O = H.node.contents;
      if (!(L & 2) && O && O.buffer === o.buffer)
        N = false, M = O.byteOffset;
      else {
        if (N = true, M = Wb(I), !M)
          throw new A.ErrnoError(48);
        O && ((J > 0 || J + I < O.length) && (O = O.subarray ? O.subarray(J, J + I) : Array.prototype.slice.call(O, J, J + I)), o.set(O, M));
      }
      return { ptr: M, allocated: N };
    }, msync(H, I, J, K, L) {
      return z.stream_ops.write(H, I, 0, K, J, false), 0;
    } } }, Xb = (H, I, J, K) => {
      var L = K ? "" : ub(`al ${H}`);
      Va(H).then((M) => {
        I(new Uint8Array(M)), L && wb(L);
      }, (M) => {
        if (J)
          J();
        else
          throw `Loading data file "${H}" failed.`;
      }), L && vb(L);
    }, Yb = (H, I, J, K, L, M) => {
      A.createDataFile(H, I, J, K, L, M);
    }, Zb = [], $b = (H, I, J, K) => {
      typeof Browser < "u" && Browser.init();
      var L = false;
      return Zb.forEach((M) => {
        if (L)
          return;
        M.canHandle(I) && (M.handle(H, I, J, K), L = true);
      }), L;
    }, _b = (H, I, J, K, L, M, N, O, P, Q) => {
      var R = I ? v.resolve(u.join2(H, I)) : H, S = ub(`cp ${R}`);
      function T(U) {
        function V(W) {
          Q?.(), O || Yb(H, I, W, K, L, P), M?.(), wb(S);
        }
        if ($b(U, R, V, () => {
          N?.(), wb(S);
        }))
          return;
        V(U);
      }
      vb(S), typeof J == "string" ? Xb(J, T, N) : T(J);
    }, ac = (H) => {
      var I = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }, J = I[H];
      if (J === undefined)
        throw Error(`Unknown file open mode: ${H}`);
      return J;
    }, bc = (H, I) => {
      var J = 0;
      return H && (J |= 365), I && (J |= 146), J;
    }, A = { root: null, mounts: [], devices: {}, streams: [], nextInode: 1, nameTable: null, currentPath: "/", initialized: false, ignorePermissions: true, ErrnoError: class {
      constructor(H) {
        this.name = "ErrnoError", this.errno = H;
      }
    }, genericErrors: {}, filesystems: null, syncFSRequests: 0, FSStream: class {
      constructor() {
        this.shared = {};
      }
      get object() {
        return this.node;
      }
      set object(H) {
        this.node = H;
      }
      get isRead() {
        return (this.flags & 2097155) != 1;
      }
      get isWrite() {
        return (this.flags & 2097155) != 0;
      }
      get isAppend() {
        return this.flags & 1024;
      }
      get flags() {
        return this.shared.flags;
      }
      set flags(H) {
        this.shared.flags = H;
      }
      get position() {
        return this.shared.position;
      }
      set position(H) {
        this.shared.position = H;
      }
    }, FSNode: class {
      constructor(H, I, J, K) {
        H ||= this, this.parent = H, this.mount = H.mount, this.mounted = null, this.id = A.nextInode++, this.name = I, this.mode = J, this.node_ops = {}, this.stream_ops = {}, this.rdev = K, this.readMode = 365, this.writeMode = 146;
      }
      get read() {
        return (this.mode & this.readMode) === this.readMode;
      }
      set read(H) {
        H ? this.mode |= this.readMode : this.mode &= ~this.readMode;
      }
      get write() {
        return (this.mode & this.writeMode) === this.writeMode;
      }
      set write(H) {
        H ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
      }
      get isFolder() {
        return A.isDir(this.mode);
      }
      get isDevice() {
        return A.isChrdev(this.mode);
      }
    }, lookupPath(H, I = {}) {
      if (H = v.resolve(H), !H)
        return { path: "", node: null };
      var J = { follow_mount: true, recurse_count: 0 };
      if (I = Object.assign(J, I), I.recurse_count > 8)
        throw new A.ErrnoError(32);
      for (var K = H.split("/").filter((S) => !!S), L = A.root, M = "/", N = 0;N < K.length; N++) {
        var O = N === K.length - 1;
        if (O && I.parent)
          break;
        if (L = A.lookupNode(L, K[N]), M = u.join2(M, K[N]), A.isMountpoint(L) && (!O || O && I.follow_mount) && (L = L.mounted.root), !O || I.follow)
          for (var P = 0;A.isLink(L.mode); ) {
            var Q = A.readlink(M);
            M = v.resolve(u.dirname(M), Q);
            var R = A.lookupPath(M, { recurse_count: I.recurse_count + 1 });
            if (L = R.node, P++ > 40)
              throw new A.ErrnoError(32);
          }
      }
      return { path: M, node: L };
    }, getPath(H) {
      for (var I;; ) {
        if (A.isRoot(H)) {
          var J = H.mount.mountpoint;
          return I ? J[J.length - 1] === "/" ? J + I : `${J}/${I}` : J;
        }
        I = I ? `${H.name}/${I}` : H.name, H = H.parent;
      }
    }, hashName(H, I) {
      for (var J = 0, K = 0;K < I.length; K++)
        J = (J << 5) - J + I.charCodeAt(K) | 0;
      return (H + J >>> 0) % A.nameTable.length;
    }, hashAddNode(H) {
      var I = A.hashName(H.parent.id, H.name);
      H.name_next = A.nameTable[I], A.nameTable[I] = H;
    }, hashRemoveNode(H) {
      var I = A.hashName(H.parent.id, H.name);
      if (A.nameTable[I] === H)
        A.nameTable[I] = H.name_next;
      else
        for (var J = A.nameTable[I];J; ) {
          if (J.name_next === H) {
            J.name_next = H.name_next;
            break;
          }
          J = J.name_next;
        }
    }, lookupNode(H, I) {
      var J = A.mayLookup(H);
      if (J)
        throw new A.ErrnoError(J);
      for (var K = A.hashName(H.id, I), L = A.nameTable[K];L; L = L.name_next) {
        var M = L.name;
        if (L.parent.id === H.id && M === I)
          return L;
      }
      return A.lookup(H, I);
    }, createNode(H, I, J, K) {
      var L = new A.FSNode(H, I, J, K);
      return A.hashAddNode(L), L;
    }, destroyNode(H) {
      A.hashRemoveNode(H);
    }, isRoot(H) {
      return H === H.parent;
    }, isMountpoint(H) {
      return !!H.mounted;
    }, isFile(H) {
      return (H & 61440) == 32768;
    }, isDir(H) {
      return (H & 61440) == 16384;
    }, isLink(H) {
      return (H & 61440) == 40960;
    }, isChrdev(H) {
      return (H & 61440) == 8192;
    }, isBlkdev(H) {
      return (H & 61440) == 24576;
    }, isFIFO(H) {
      return (H & 61440) == 4096;
    }, isSocket(H) {
      return (H & 49152) == 49152;
    }, flagsToPermissionString(H) {
      var I = ["r", "w", "rw"][H & 3];
      return H & 512 && (I += "w"), I;
    }, nodePermissions(H, I) {
      return A.ignorePermissions ? 0 : I.includes("r") && !(H.mode & 292) || I.includes("w") && !(H.mode & 146) || I.includes("x") && !(H.mode & 73) ? 2 : 0;
    }, mayLookup(H) {
      if (!A.isDir(H.mode))
        return 54;
      var I = A.nodePermissions(H, "x");
      return I || (H.node_ops.lookup ? 0 : 2);
    }, mayCreate(H, I) {
      try {
        var J = A.lookupNode(H, I);
        return 20;
      } catch {}
      return A.nodePermissions(H, "wx");
    }, mayDelete(H, I, J) {
      var K;
      try {
        K = A.lookupNode(H, I);
      } catch (M) {
        return M.errno;
      }
      var L = A.nodePermissions(H, "wx");
      if (L)
        return L;
      if (J) {
        if (!A.isDir(K.mode))
          return 54;
        if (A.isRoot(K) || A.getPath(K) === A.cwd())
          return 10;
      } else if (A.isDir(K.mode))
        return 31;
      return 0;
    }, mayOpen(H, I) {
      return H ? A.isLink(H.mode) ? 32 : A.isDir(H.mode) && (A.flagsToPermissionString(I) !== "r" || I & 512) ? 31 : A.nodePermissions(H, A.flagsToPermissionString(I)) : 44;
    }, MAX_OPEN_FDS: 4096, nextfd() {
      for (var H = 0;H <= A.MAX_OPEN_FDS; H++)
        if (!A.streams[H])
          return H;
      throw new A.ErrnoError(33);
    }, getStreamChecked(H) {
      var I = A.getStream(H);
      if (!I)
        throw new A.ErrnoError(8);
      return I;
    }, getStream: (H) => A.streams[H], createStream(H, I = -1) {
      return H = Object.assign(new A.FSStream, H), I == -1 && (I = A.nextfd()), H.fd = I, A.streams[I] = H, H;
    }, closeStream(H) {
      A.streams[H] = null;
    }, dupStream(H, I = -1) {
      var J = A.createStream(H, I);
      return J.stream_ops?.dup?.(J), J;
    }, chrdev_stream_ops: { open(H) {
      var I = A.getDevice(H.node.rdev);
      H.stream_ops = I.stream_ops, H.stream_ops.open?.(H);
    }, llseek() {
      throw new A.ErrnoError(70);
    } }, major: (H) => H >> 8, minor: (H) => H & 255, makedev: (H, I) => H << 8 | I, registerDevice(H, I) {
      A.devices[H] = { stream_ops: I };
    }, getDevice: (H) => A.devices[H], getMounts(H) {
      for (var I = [], J = [H];J.length; ) {
        var K = J.pop();
        I.push(K), J.push(...K.mounts);
      }
      return I;
    }, syncfs(H, I) {
      typeof H == "function" && (I = H, H = false), A.syncFSRequests++, A.syncFSRequests > 1 && n(`warning: ${A.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
      var J = A.getMounts(A.root.mount), K = 0;
      function L(N) {
        return A.syncFSRequests--, I(N);
      }
      function M(N) {
        if (N) {
          if (!M.errored)
            return M.errored = true, L(N);
          return;
        }
        ++K >= J.length && L(null);
      }
      J.forEach((N) => {
        if (!N.type.syncfs)
          return M(null);
        N.type.syncfs(N, H, M);
      });
    }, mount(H, I, J) {
      var K = J === "/", L = !J, M;
      if (K && A.root)
        throw new A.ErrnoError(10);
      if (!K && !L) {
        var N = A.lookupPath(J, { follow_mount: false });
        if (J = N.path, M = N.node, A.isMountpoint(M))
          throw new A.ErrnoError(10);
        if (!A.isDir(M.mode))
          throw new A.ErrnoError(54);
      }
      var O = { type: H, opts: I, mountpoint: J, mounts: [] }, P = H.mount(O);
      return P.mount = O, O.root = P, K ? A.root = P : M && (M.mounted = O, M.mount && M.mount.mounts.push(O)), P;
    }, unmount(H) {
      var I = A.lookupPath(H, { follow_mount: false });
      if (!A.isMountpoint(I.node))
        throw new A.ErrnoError(28);
      var J = I.node, K = J.mounted, L = A.getMounts(K);
      Object.keys(A.nameTable).forEach((N) => {
        for (var O = A.nameTable[N];O; ) {
          var P = O.name_next;
          L.includes(O.mount) && A.destroyNode(O), O = P;
        }
      }), J.mounted = null;
      var M = J.mount.mounts.indexOf(K);
      J.mount.mounts.splice(M, 1);
    }, lookup(H, I) {
      return H.node_ops.lookup(H, I);
    }, mknod(H, I, J) {
      var K = A.lookupPath(H, { parent: true }), L = K.node, M = u.basename(H);
      if (!M || M === "." || M === "..")
        throw new A.ErrnoError(28);
      var N = A.mayCreate(L, M);
      if (N)
        throw new A.ErrnoError(N);
      if (!L.node_ops.mknod)
        throw new A.ErrnoError(63);
      return L.node_ops.mknod(L, M, I, J);
    }, create(H, I) {
      return I = I === undefined ? 438 : I, I &= 4095, I |= 32768, A.mknod(H, I, 0);
    }, mkdir(H, I) {
      return I = I === undefined ? 511 : I, I &= 1023, I |= 16384, A.mknod(H, I, 0);
    }, mkdirTree(H, I) {
      for (var J = H.split("/"), K = "", L = 0;L < J.length; ++L) {
        if (!J[L])
          continue;
        K += "/" + J[L];
        try {
          A.mkdir(K, I);
        } catch (M) {
          if (M.errno != 20)
            throw M;
        }
      }
    }, mkdev(H, I, J) {
      return J === undefined && (J = I, I = 438), I |= 8192, A.mknod(H, I, J);
    }, symlink(H, I) {
      if (!v.resolve(H))
        throw new A.ErrnoError(44);
      var J = A.lookupPath(I, { parent: true }), K = J.node;
      if (!K)
        throw new A.ErrnoError(44);
      var L = u.basename(I), M = A.mayCreate(K, L);
      if (M)
        throw new A.ErrnoError(M);
      if (!K.node_ops.symlink)
        throw new A.ErrnoError(63);
      return K.node_ops.symlink(K, L, H);
    }, rename(H, I) {
      var J = u.dirname(H), K = u.dirname(I), L = u.basename(H), M = u.basename(I), N, O, P;
      if (N = A.lookupPath(H, { parent: true }), O = N.node, N = A.lookupPath(I, { parent: true }), P = N.node, !O || !P)
        throw new A.ErrnoError(44);
      if (O.mount !== P.mount)
        throw new A.ErrnoError(75);
      var Q = A.lookupNode(O, L), R = v.relative(H, K);
      if (R.charAt(0) !== ".")
        throw new A.ErrnoError(28);
      if (R = v.relative(I, J), R.charAt(0) !== ".")
        throw new A.ErrnoError(55);
      var S;
      try {
        S = A.lookupNode(P, M);
      } catch {}
      if (Q === S)
        return;
      var T = A.isDir(Q.mode), U = A.mayDelete(O, L, T);
      if (U)
        throw new A.ErrnoError(U);
      if (U = S ? A.mayDelete(P, M, T) : A.mayCreate(P, M), U)
        throw new A.ErrnoError(U);
      if (!O.node_ops.rename)
        throw new A.ErrnoError(63);
      if (A.isMountpoint(Q) || S && A.isMountpoint(S))
        throw new A.ErrnoError(10);
      if (P !== O && (U = A.nodePermissions(O, "w"), U))
        throw new A.ErrnoError(U);
      A.hashRemoveNode(Q);
      try {
        O.node_ops.rename(Q, P, M), Q.parent = P;
      } catch (V) {
        throw V;
      } finally {
        A.hashAddNode(Q);
      }
    }, rmdir(H) {
      var I = A.lookupPath(H, { parent: true }), J = I.node, K = u.basename(H), L = A.lookupNode(J, K), M = A.mayDelete(J, K, true);
      if (M)
        throw new A.ErrnoError(M);
      if (!J.node_ops.rmdir)
        throw new A.ErrnoError(63);
      if (A.isMountpoint(L))
        throw new A.ErrnoError(10);
      J.node_ops.rmdir(J, K), A.destroyNode(L);
    }, readdir(H) {
      var I = A.lookupPath(H, { follow: true }), J = I.node;
      if (!J.node_ops.readdir)
        throw new A.ErrnoError(54);
      return J.node_ops.readdir(J);
    }, unlink(H) {
      var I = A.lookupPath(H, { parent: true }), J = I.node;
      if (!J)
        throw new A.ErrnoError(44);
      var K = u.basename(H), L = A.lookupNode(J, K), M = A.mayDelete(J, K, false);
      if (M)
        throw new A.ErrnoError(M);
      if (!J.node_ops.unlink)
        throw new A.ErrnoError(63);
      if (A.isMountpoint(L))
        throw new A.ErrnoError(10);
      J.node_ops.unlink(J, K), A.destroyNode(L);
    }, readlink(H) {
      var I = A.lookupPath(H), J = I.node;
      if (!J)
        throw new A.ErrnoError(44);
      if (!J.node_ops.readlink)
        throw new A.ErrnoError(28);
      return v.resolve(A.getPath(J.parent), J.node_ops.readlink(J));
    }, stat(H, I) {
      var J = A.lookupPath(H, { follow: !I }), K = J.node;
      if (!K)
        throw new A.ErrnoError(44);
      if (!K.node_ops.getattr)
        throw new A.ErrnoError(63);
      return K.node_ops.getattr(K);
    }, lstat(H) {
      return A.stat(H, true);
    }, chmod(H, I, J) {
      var K;
      if (typeof H == "string") {
        var L = A.lookupPath(H, { follow: !J });
        K = L.node;
      } else
        K = H;
      if (!K.node_ops.setattr)
        throw new A.ErrnoError(63);
      K.node_ops.setattr(K, { mode: I & 4095 | K.mode & -4096, timestamp: Date.now() });
    }, lchmod(H, I) {
      A.chmod(H, I, true);
    }, fchmod(H, I) {
      var J = A.getStreamChecked(H);
      A.chmod(J.node, I);
    }, chown(H, I, J, K) {
      var L;
      if (typeof H == "string") {
        var M = A.lookupPath(H, { follow: !K });
        L = M.node;
      } else
        L = H;
      if (!L.node_ops.setattr)
        throw new A.ErrnoError(63);
      L.node_ops.setattr(L, { timestamp: Date.now() });
    }, lchown(H, I, J) {
      A.chown(H, I, J, true);
    }, fchown(H, I, J) {
      var K = A.getStreamChecked(H);
      A.chown(K.node, I, J);
    }, truncate(H, I) {
      if (I < 0)
        throw new A.ErrnoError(28);
      var J;
      if (typeof H == "string") {
        var K = A.lookupPath(H, { follow: true });
        J = K.node;
      } else
        J = H;
      if (!J.node_ops.setattr)
        throw new A.ErrnoError(63);
      if (A.isDir(J.mode))
        throw new A.ErrnoError(31);
      if (!A.isFile(J.mode))
        throw new A.ErrnoError(28);
      var L = A.nodePermissions(J, "w");
      if (L)
        throw new A.ErrnoError(L);
      J.node_ops.setattr(J, { size: I, timestamp: Date.now() });
    }, ftruncate(H, I) {
      var J = A.getStreamChecked(H);
      if (!(J.flags & 2097155))
        throw new A.ErrnoError(28);
      A.truncate(J.node, I);
    }, utime(H, I, J) {
      var K = A.lookupPath(H, { follow: true }), L = K.node;
      L.node_ops.setattr(L, { timestamp: Math.max(I, J) });
    }, open(H, I, J) {
      if (H === "")
        throw new A.ErrnoError(44);
      I = typeof I == "string" ? ac(I) : I, I & 64 ? (J = J === undefined ? 438 : J, J = J & 4095 | 32768) : J = 0;
      var K;
      if (typeof H == "object")
        K = H;
      else {
        H = u.normalize(H);
        try {
          var L = A.lookupPath(H, { follow: !(I & 131072) });
          K = L.node;
        } catch {}
      }
      var M = false;
      if (I & 64)
        if (K) {
          if (I & 128)
            throw new A.ErrnoError(20);
        } else
          K = A.mknod(H, J, 0), M = true;
      if (!K)
        throw new A.ErrnoError(44);
      if (A.isChrdev(K.mode) && (I &= -513), I & 65536 && !A.isDir(K.mode))
        throw new A.ErrnoError(54);
      if (!M) {
        var N = A.mayOpen(K, I);
        if (N)
          throw new A.ErrnoError(N);
      }
      I & 512 && !M && A.truncate(K, 0), I &= -131713;
      var O = A.createStream({ node: K, path: A.getPath(K), flags: I, seekable: true, position: 0, stream_ops: K.stream_ops, ungotten: [], error: false });
      return O.stream_ops.open && O.stream_ops.open(O), O;
    }, close(H) {
      if (A.isClosed(H))
        throw new A.ErrnoError(8);
      H.getdents &&= null;
      try {
        H.stream_ops.close && H.stream_ops.close(H);
      } catch (I) {
        throw I;
      } finally {
        A.closeStream(H.fd);
      }
      H.fd = null;
    }, isClosed(H) {
      return H.fd === null;
    }, llseek(H, I, J) {
      if (A.isClosed(H))
        throw new A.ErrnoError(8);
      if (!H.seekable || !H.stream_ops.llseek)
        throw new A.ErrnoError(70);
      if (J != 0 && J != 1 && J != 2)
        throw new A.ErrnoError(28);
      return H.position = H.stream_ops.llseek(H, I, J), H.ungotten = [], H.position;
    }, read(H, I, J, K, L) {
      if (K < 0 || L < 0)
        throw new A.ErrnoError(28);
      if (A.isClosed(H))
        throw new A.ErrnoError(8);
      if ((H.flags & 2097155) == 1)
        throw new A.ErrnoError(8);
      if (A.isDir(H.node.mode))
        throw new A.ErrnoError(31);
      if (!H.stream_ops.read)
        throw new A.ErrnoError(28);
      var M = L !== undefined;
      if (!M)
        L = H.position;
      else if (!H.seekable)
        throw new A.ErrnoError(70);
      var N = H.stream_ops.read(H, I, J, K, L);
      return M || (H.position += N), N;
    }, write(H, I, J, K, L, M) {
      if (K < 0 || L < 0)
        throw new A.ErrnoError(28);
      if (A.isClosed(H))
        throw new A.ErrnoError(8);
      if (!(H.flags & 2097155))
        throw new A.ErrnoError(8);
      if (A.isDir(H.node.mode))
        throw new A.ErrnoError(31);
      if (!H.stream_ops.write)
        throw new A.ErrnoError(28);
      H.seekable && H.flags & 1024 && A.llseek(H, 0, 2);
      var N = L !== undefined;
      if (!N)
        L = H.position;
      else if (!H.seekable)
        throw new A.ErrnoError(70);
      var O = H.stream_ops.write(H, I, J, K, L, M);
      return N || (H.position += O), O;
    }, allocate(H, I, J) {
      if (A.isClosed(H))
        throw new A.ErrnoError(8);
      if (I < 0 || J <= 0)
        throw new A.ErrnoError(28);
      if (!(H.flags & 2097155))
        throw new A.ErrnoError(8);
      if (!A.isFile(H.node.mode) && !A.isDir(H.node.mode))
        throw new A.ErrnoError(43);
      if (!H.stream_ops.allocate)
        throw new A.ErrnoError(138);
      H.stream_ops.allocate(H, I, J);
    }, mmap(H, I, J, K, L) {
      if (K & 2 && !(L & 2) && (H.flags & 2097155) != 2)
        throw new A.ErrnoError(2);
      if ((H.flags & 2097155) == 1)
        throw new A.ErrnoError(2);
      if (!H.stream_ops.mmap)
        throw new A.ErrnoError(43);
      if (!I)
        throw new A.ErrnoError(28);
      return H.stream_ops.mmap(H, I, J, K, L);
    }, msync(H, I, J, K, L) {
      return H.stream_ops.msync ? H.stream_ops.msync(H, I, J, K, L) : 0;
    }, ioctl(H, I, J) {
      if (!H.stream_ops.ioctl)
        throw new A.ErrnoError(59);
      return H.stream_ops.ioctl(H, I, J);
    }, readFile(H, I = {}) {
      if (I.flags = I.flags || 0, I.encoding = I.encoding || "binary", I.encoding !== "utf8" && I.encoding !== "binary")
        throw Error(`Invalid encoding type "${I.encoding}"`);
      var J, K = A.open(H, I.flags), L = A.stat(H), M = L.size, N = new Uint8Array(M);
      return A.read(K, N, 0, M, 0), I.encoding === "utf8" ? J = w(N) : I.encoding === "binary" && (J = N), A.close(K), J;
    }, writeFile(H, I, J = {}) {
      J.flags = J.flags || 577;
      var K = A.open(H, J.flags, J.mode);
      if (typeof I == "string") {
        var L = new Uint8Array(x(I) + 1), M = Sb(I, L, 0, L.length);
        A.write(K, L, 0, M, undefined, J.canOwn);
      } else if (ArrayBuffer.isView(I))
        A.write(K, I, 0, I.byteLength, undefined, J.canOwn);
      else
        throw Error("Unsupported data type");
      A.close(K);
    }, cwd: () => A.currentPath, chdir(H) {
      var I = A.lookupPath(H, { follow: true });
      if (I.node === null)
        throw new A.ErrnoError(44);
      if (!A.isDir(I.node.mode))
        throw new A.ErrnoError(54);
      var J = A.nodePermissions(I.node, "x");
      if (J)
        throw new A.ErrnoError(J);
      A.currentPath = I.path;
    }, createDefaultDirectories() {
      A.mkdir("/tmp"), A.mkdir("/home"), A.mkdir("/home/web_user");
    }, createDefaultDevices() {
      A.mkdir("/dev"), A.registerDevice(A.makedev(1, 3), { read: () => 0, write: (K, L, M, N, O) => N }), A.mkdev("/dev/null", A.makedev(1, 3)), y.register(A.makedev(5, 0), y.default_tty_ops), y.register(A.makedev(6, 0), y.default_tty1_ops), A.mkdev("/dev/tty", A.makedev(5, 0)), A.mkdev("/dev/tty1", A.makedev(6, 0));
      var H = new Uint8Array(1024), I = 0, J = () => (I === 0 && (I = Pb(H).byteLength), H[--I]);
      A.createDevice("/dev", "random", J), A.createDevice("/dev", "urandom", J), A.mkdir("/dev/shm"), A.mkdir("/dev/shm/tmp");
    }, createSpecialDirectories() {
      A.mkdir("/proc");
      var H = A.mkdir("/proc/self");
      A.mkdir("/proc/self/fd"), A.mount({ mount() {
        var I = A.createNode(H, "fd", 16895, 73);
        return I.node_ops = { lookup(J, K) {
          var L = +K, M = A.getStreamChecked(L), N = { parent: null, mount: { mountpoint: "fake" }, node_ops: { readlink: () => M.path } };
          return N.parent = N, N;
        } }, I;
      } }, {}, "/proc/self/fd");
    }, createStandardStreams(H, I, J) {
      H ? A.createDevice("/dev", "stdin", H) : A.symlink("/dev/tty", "/dev/stdin"), I ? A.createDevice("/dev", "stdout", null, I) : A.symlink("/dev/tty", "/dev/stdout"), J ? A.createDevice("/dev", "stderr", null, J) : A.symlink("/dev/tty1", "/dev/stderr");
      var K = A.open("/dev/stdin", 0), L = A.open("/dev/stdout", 1), M = A.open("/dev/stderr", 1);
    }, staticInit() {
      [44].forEach((H) => {
        A.genericErrors[H] = new A.ErrnoError(H), A.genericErrors[H].stack = "<generic error, no stack>";
      }), A.nameTable = Array(4096), A.mount(z, {}, "/"), A.createDefaultDirectories(), A.createDefaultDevices(), A.createSpecialDirectories(), A.filesystems = { MEMFS: z };
    }, init(H, I, J) {
      A.initialized = true, A.createStandardStreams(H, I, J);
    }, quit() {
      A.initialized = false;
      for (var H = 0;H < A.streams.length; H++) {
        var I = A.streams[H];
        if (!I)
          continue;
        A.close(I);
      }
    }, findObject(H, I) {
      var J = A.analyzePath(H, I);
      return J.exists ? J.object : null;
    }, analyzePath(H, I) {
      try {
        var J = A.lookupPath(H, { follow: !I });
        H = J.path;
      } catch {}
      var K = { isRoot: false, exists: false, error: 0, name: null, path: null, object: null, parentExists: false, parentPath: null, parentObject: null };
      try {
        var J = A.lookupPath(H, { parent: true });
        K.parentExists = true, K.parentPath = J.path, K.parentObject = J.node, K.name = u.basename(H), J = A.lookupPath(H, { follow: !I }), K.exists = true, K.path = J.path, K.object = J.node, K.name = J.node.name, K.isRoot = J.path === "/";
      } catch (L) {
        K.error = L.errno;
      }
      return K;
    }, createPath(H, I, J, K) {
      H = typeof H == "string" ? H : A.getPath(H);
      for (var L = I.split("/").reverse();L.length; ) {
        var M = L.pop();
        if (!M)
          continue;
        var N = u.join2(H, M);
        try {
          A.mkdir(N);
        } catch {}
        H = N;
      }
      return N;
    }, createFile(H, I, J, K, L) {
      var M = u.join2(typeof H == "string" ? H : A.getPath(H), I), N = bc(K, L);
      return A.create(M, N);
    }, createDataFile(H, I, J, K, L, M) {
      var N = I;
      H && (H = typeof H == "string" ? H : A.getPath(H), N = I ? u.join2(H, I) : H);
      var O = bc(K, L), P = A.create(N, O);
      if (J) {
        if (typeof J == "string") {
          for (var Q = Array(J.length), R = 0, S = J.length;R < S; ++R)
            Q[R] = J.charCodeAt(R);
          J = Q;
        }
        A.chmod(P, O | 146);
        var T = A.open(P, 577);
        A.write(T, J, 0, J.length, 0, M), A.close(T), A.chmod(P, O);
      }
    }, createDevice(H, I, J, K) {
      var L = u.join2(typeof H == "string" ? H : A.getPath(H), I), M = bc(!!J, !!K);
      A.createDevice.major ??= 64;
      var N = A.makedev(A.createDevice.major++, 0);
      return A.registerDevice(N, { open(O) {
        O.seekable = false;
      }, close(O) {
        K?.buffer?.length && K(10);
      }, read(O, P, Q, R, S) {
        for (var T = 0, U = 0;U < R; U++) {
          var V;
          try {
            V = J();
          } catch {
            throw new A.ErrnoError(29);
          }
          if (V === undefined && T === 0)
            throw new A.ErrnoError(6);
          if (V == null)
            break;
          T++, P[Q + U] = V;
        }
        return T && (O.node.timestamp = Date.now()), T;
      }, write(O, P, Q, R, S) {
        for (var T = 0;T < R; T++)
          try {
            K(P[Q + T]);
          } catch {
            throw new A.ErrnoError(29);
          }
        return R && (O.node.timestamp = Date.now()), T;
      } }), A.mkdev(L, M, N);
    }, forceLoadFile(H) {
      if (H.isDevice || H.isFolder || H.link || H.contents)
        return true;
      if (typeof XMLHttpRequest < "u")
        throw Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
      try {
        H.contents = Wa(H.url), H.usedBytes = H.contents.length;
      } catch {
        throw new A.ErrnoError(29);
      }
    }, createLazyFile(H, I, J, K, L) {

      class M {
        constructor() {
          this.lengthKnown = false, this.chunks = [];
        }
        get(T) {
          if (T > this.length - 1 || T < 0)
            return;
          var U = T % this.chunkSize, V = T / this.chunkSize | 0;
          return this.getter(V)[U];
        }
        setDataGetter(T) {
          this.getter = T;
        }
        cacheLength() {
          var T = new XMLHttpRequest;
          if (T.open("HEAD", J, false), T.send(null), !(T.status >= 200 && T.status < 300 || T.status === 304))
            throw Error("Couldn't load " + J + ". Status: " + T.status);
          var U = Number(T.getResponseHeader("Content-length")), V, W = (V = T.getResponseHeader("Accept-Ranges")) && V === "bytes", X = (V = T.getResponseHeader("Content-Encoding")) && V === "gzip", Y = 1048576;
          W || (Y = U);
          var pg = ($, qg) => {
            if ($ > qg)
              throw Error("invalid range (" + $ + ", " + qg + ") or no bytes requested!");
            if (qg > U - 1)
              throw Error("only " + U + " bytes available! programmer error!");
            var _ = new XMLHttpRequest;
            if (_.open("GET", J, false), U !== Y && _.setRequestHeader("Range", "bytes=" + $ + "-" + qg), _.responseType = "arraybuffer", _.overrideMimeType && _.overrideMimeType("text/plain; charset=x-user-defined"), _.send(null), !(_.status >= 200 && _.status < 300 || _.status === 304))
              throw Error("Couldn't load " + J + ". Status: " + _.status);
            return _.response === undefined ? Tb(_.responseText || "", true) : new Uint8Array(_.response || []);
          }, Z = this;
          Z.setDataGetter(($) => {
            var qg = $ * Y, _ = ($ + 1) * Y - 1;
            if (_ = Math.min(_, U - 1), typeof Z.chunks[$] > "u" && (Z.chunks[$] = pg(qg, _)), typeof Z.chunks[$] > "u")
              throw Error("doXHR failed!");
            return Z.chunks[$];
          }), (X || !U) && (Y = U = 1, U = this.getter(0).length, Y = U, Za("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = U, this._chunkSize = Y, this.lengthKnown = true;
        }
        get length() {
          return this.lengthKnown || this.cacheLength(), this._length;
        }
        get chunkSize() {
          return this.lengthKnown || this.cacheLength(), this._chunkSize;
        }
      }
      if (typeof XMLHttpRequest < "u") {
        if (!i)
          throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
        var N = new M, O = { isDevice: false, contents: N };
      } else {
        var O = { isDevice: false, url: J };
      }
      var P = A.createFile(H, I, O, K, L);
      O.contents ? P.contents = O.contents : O.url && (P.contents = null, P.url = O.url), Object.defineProperties(P, { usedBytes: { get: function() {
        return this.contents.length;
      } } });
      var Q = {}, R = Object.keys(P.stream_ops);
      R.forEach((T) => {
        var U = P.stream_ops[T];
        Q[T] = (...V) => (A.forceLoadFile(P), U(...V));
      });
      function S(T, U, V, W, X) {
        var Y = T.node.contents;
        if (X >= Y.length)
          return 0;
        var pg = Math.min(Y.length - X, W);
        if (Y.slice)
          for (var Z = 0;Z < pg; Z++)
            U[V + Z] = Y[X + Z];
        else
          for (var Z = 0;Z < pg; Z++)
            U[V + Z] = Y.get(X + Z);
        return pg;
      }
      return Q.read = (T, U, V, W, X) => (A.forceLoadFile(P), S(T, U, V, W, X)), Q.mmap = (T, U, V, W, X) => {
        A.forceLoadFile(P);
        var Y = Wb(U);
        if (!Y)
          throw new A.ErrnoError(48);
        return S(T, o, Y, U, V), { ptr: Y, allocated: true };
      }, P.stream_ops = Q, P;
    } }, cc = (H, I) => H ? w(cb, H, I) : "", B = { DEFAULT_POLLMASK: 5, calculateAt(H, I, J) {
      if (u.isAbs(I))
        return I;
      var K;
      if (H === -100)
        K = A.cwd();
      else {
        var L = B.getStreamFromFD(H);
        K = L.path;
      }
      if (I.length == 0) {
        if (!J)
          throw new A.ErrnoError(44);
        return K;
      }
      return u.join2(K, I);
    }, doStat(H, I, J) {
      var K = H(I);
      q[J >> 2] = K.dev, q[J + 4 >> 2] = K.mode, r[J + 8 >> 2] = K.nlink, q[J + 12 >> 2] = K.uid, q[J + 16 >> 2] = K.gid, q[J + 20 >> 2] = K.rdev, s[J + 24 >> 3] = BigInt(K.size), q[J + 32 >> 2] = 4096, q[J + 36 >> 2] = K.blocks;
      var L = K.atime.getTime(), M = K.mtime.getTime(), N = K.ctime.getTime();
      return s[J + 40 >> 3] = BigInt(Math.floor(L / 1000)), r[J + 48 >> 2] = L % 1000 * 1000 * 1000, s[J + 56 >> 3] = BigInt(Math.floor(M / 1000)), r[J + 64 >> 2] = M % 1000 * 1000 * 1000, s[J + 72 >> 3] = BigInt(Math.floor(N / 1000)), r[J + 80 >> 2] = N % 1000 * 1000 * 1000, s[J + 88 >> 3] = BigInt(K.ino), 0;
    }, doMsync(H, I, J, K, L) {
      if (!A.isFile(I.node.mode))
        throw new A.ErrnoError(43);
      if (K & 2)
        return 0;
      var M = cb.slice(H, H + J);
      A.msync(I, M, L, J, K);
    }, getStreamFromFD(H) {
      var I = A.getStreamChecked(H);
      return I;
    }, varargs: undefined, getStr(H) {
      var I = cc(H);
      return I;
    } };
    function dc(H, I, J) {
      try {
        var K = B.getStreamFromFD(H);
        if (K.fd === I)
          return -28;
        if (I < 0 || I >= A.MAX_OPEN_FDS)
          return -8;
        var L = A.getStream(I);
        return L && A.close(L), A.dupStream(K, I).fd;
      } catch (M) {
        if (A === undefined || M.name !== "ErrnoError")
          throw M;
        return -M.errno;
      }
    }
    function ec() {
      var H = q[+B.varargs >> 2];
      return B.varargs += 4, H;
    }
    var C = ec;
    function fc(H, I, J) {
      B.varargs = J;
      try {
        var K = B.getStreamFromFD(H);
        switch (I) {
          case 0: {
            var L = ec();
            if (L < 0)
              return -28;
            for (;A.streams[L]; )
              L++;
            var M;
            return M = A.dupStream(K, L), M.fd;
          }
          case 1:
          case 2:
            return 0;
          case 3:
            return K.flags;
          case 4: {
            var L = ec();
            return K.flags |= L, 0;
          }
          case 12: {
            var L = C(), N = 0;
            return p[L + N >> 1] = 2, 0;
          }
          case 13:
          case 14:
            return 0;
        }
        return -28;
      } catch (O) {
        if (A === undefined || O.name !== "ErrnoError")
          throw O;
        return -O.errno;
      }
    }
    function gc(H, I, J) {
      B.varargs = J;
      try {
        var K = B.getStreamFromFD(H);
        switch (I) {
          case 21509:
            return K.tty ? 0 : -59;
          case 21505: {
            if (!K.tty)
              return -59;
            if (K.tty.ops.ioctl_tcgets) {
              var L = K.tty.ops.ioctl_tcgets(K), M = C();
              q[M >> 2] = L.c_iflag || 0, q[M + 4 >> 2] = L.c_oflag || 0, q[M + 8 >> 2] = L.c_cflag || 0, q[M + 12 >> 2] = L.c_lflag || 0;
              for (var N = 0;N < 32; N++)
                o[M + N + 17] = L.c_cc[N] || 0;
              return 0;
            }
            return 0;
          }
          case 21510:
          case 21511:
          case 21512:
            return K.tty ? 0 : -59;
          case 21506:
          case 21507:
          case 21508: {
            if (!K.tty)
              return -59;
            if (K.tty.ops.ioctl_tcsets) {
              for (var M = C(), O = q[M >> 2], P = q[M + 4 >> 2], Q = q[M + 8 >> 2], R = q[M + 12 >> 2], S = [], N = 0;N < 32; N++)
                S.push(o[M + N + 17]);
              return K.tty.ops.ioctl_tcsets(K.tty, I, { c_iflag: O, c_oflag: P, c_cflag: Q, c_lflag: R, c_cc: S });
            }
            return 0;
          }
          case 21519: {
            if (!K.tty)
              return -59;
            var M = C();
            return q[M >> 2] = 0, 0;
          }
          case 21520:
            return K.tty ? -28 : -59;
          case 21531: {
            var M = C();
            return A.ioctl(K, I, M);
          }
          case 21523: {
            if (!K.tty)
              return -59;
            if (K.tty.ops.ioctl_tiocgwinsz) {
              var T = K.tty.ops.ioctl_tiocgwinsz(K.tty), M = C();
              p[M >> 1] = T[0], p[M + 2 >> 1] = T[1];
            }
            return 0;
          }
          case 21524:
            return K.tty ? 0 : -59;
          case 21515:
            return K.tty ? 0 : -59;
          default:
            return -28;
        }
      } catch (U) {
        if (A === undefined || U.name !== "ErrnoError")
          throw U;
        return -U.errno;
      }
    }
    function hc(H, I, J, K) {
      B.varargs = K;
      try {
        I = B.getStr(I), I = B.calculateAt(H, I);
        var L = K ? ec() : 0;
        return A.open(I, J, L).fd;
      } catch (M) {
        if (A === undefined || M.name !== "ErrnoError")
          throw M;
        return -M.errno;
      }
    }
    var D = (H, I, J) => Sb(H, cb, I, J);
    function ic(H, I, J, K) {
      try {
        if (I = B.getStr(I), I = B.calculateAt(H, I), K <= 0)
          return -28;
        var L = A.readlink(I), M = Math.min(K, x(L)), N = o[J + M];
        return D(L, J, K + 1), o[J + M] = N, M;
      } catch (O) {
        if (A === undefined || O.name !== "ErrnoError")
          throw O;
        return -O.errno;
      }
    }
    function jc(H, I, J, K) {
      try {
        return I = B.getStr(I), K = B.getStr(K), I = B.calculateAt(H, I), K = B.calculateAt(J, K), A.rename(I, K), 0;
      } catch (L) {
        if (A === undefined || L.name !== "ErrnoError")
          throw L;
        return -L.errno;
      }
    }
    function kc(H) {
      try {
        return H = B.getStr(H), A.rmdir(H), 0;
      } catch (I) {
        if (A === undefined || I.name !== "ErrnoError")
          throw I;
        return -I.errno;
      }
    }
    function lc(H, I, J) {
      try {
        return I = B.getStr(I), I = B.calculateAt(H, I), J === 0 ? A.unlink(I) : J === 512 ? A.rmdir(I) : t("Invalid flags passed to unlinkat"), 0;
      } catch (K) {
        if (A === undefined || K.name !== "ErrnoError")
          throw K;
        return -K.errno;
      }
    }
    var mc = () => {
      t("");
    }, nc = 1, oc = () => nc, pc = (H) => {
      if (j) {
        if (!H)
          return 1;
        var I = cc(H);
        if (!I.length)
          return 0;
        var J = k("child_process");
        var K = J.spawnSync(I, [], { shell: true, stdio: "inherit" }), L = (N, O) => N << 8 | O;
        if (K.status === null) {
          var M = (N) => {
            switch (N) {
              case "SIGHUP":
                return 1;
              case "SIGQUIT":
                return 3;
              case "SIGFPE":
                return 8;
              case "SIGKILL":
                return 9;
              case "SIGALRM":
                return 14;
              case "SIGTERM":
                return 15;
              default:
                return 2;
            }
          };
          return L(0, M(K.signal));
        }
        return L(K.status, 0);
      }
      return H ? -52 : 0;
    }, qc = () => {
      throw Infinity;
    }, rc = 9007199254740992, sc = -9007199254740992, tc = (H) => H < sc || H > rc ? NaN : Number(H);
    function uc(H, I) {
      H = tc(H);
      var J = new Date(H * 1000);
      q[I >> 2] = J.getUTCSeconds(), q[I + 4 >> 2] = J.getUTCMinutes(), q[I + 8 >> 2] = J.getUTCHours(), q[I + 12 >> 2] = J.getUTCDate(), q[I + 16 >> 2] = J.getUTCMonth(), q[I + 20 >> 2] = J.getUTCFullYear() - 1900, q[I + 24 >> 2] = J.getUTCDay();
      var K = Date.UTC(J.getUTCFullYear(), 0, 1, 0, 0, 0, 0), L = (J.getTime() - K) / 86400000 | 0;
      q[I + 28 >> 2] = L;
    }
    var vc = (H) => H % 4 == 0 && (H % 100 != 0 || H % 400 == 0), wc = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], xc = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], yc = (H) => {
      var I = vc(H.getFullYear()), J = I ? wc : xc, K = J[H.getMonth()] + H.getDate() - 1;
      return K;
    };
    function zc(H, I) {
      H = tc(H);
      var J = new Date(H * 1000);
      q[I >> 2] = J.getSeconds(), q[I + 4 >> 2] = J.getMinutes(), q[I + 8 >> 2] = J.getHours(), q[I + 12 >> 2] = J.getDate(), q[I + 16 >> 2] = J.getMonth(), q[I + 20 >> 2] = J.getFullYear() - 1900, q[I + 24 >> 2] = J.getDay();
      var K = yc(J) | 0;
      q[I + 28 >> 2] = K, q[I + 36 >> 2] = -(J.getTimezoneOffset() * 60);
      var L = new Date(J.getFullYear(), 0, 1), M = new Date(J.getFullYear(), 6, 1).getTimezoneOffset(), N = L.getTimezoneOffset(), O = (M != N && J.getTimezoneOffset() == Math.min(N, M)) | 0;
      q[I + 32 >> 2] = O;
    }
    var Ac = function(H) {
      var I = (() => {
        var J = new Date(q[H + 20 >> 2] + 1900, q[H + 16 >> 2], q[H + 12 >> 2], q[H + 8 >> 2], q[H + 4 >> 2], q[H >> 2], 0), K = q[H + 32 >> 2], L = J.getTimezoneOffset(), M = new Date(J.getFullYear(), 0, 1), N = new Date(J.getFullYear(), 6, 1).getTimezoneOffset(), O = M.getTimezoneOffset(), P = Math.min(O, N);
        if (K < 0)
          q[H + 32 >> 2] = Number(N != O && P == L);
        else if (K > 0 != (P == L)) {
          var Q = Math.max(O, N), R = K > 0 ? P : Q;
          J.setTime(J.getTime() + (R - L) * 60000);
        }
        q[H + 24 >> 2] = J.getDay();
        var S = yc(J) | 0;
        q[H + 28 >> 2] = S, q[H >> 2] = J.getSeconds(), q[H + 4 >> 2] = J.getMinutes(), q[H + 8 >> 2] = J.getHours(), q[H + 12 >> 2] = J.getDate(), q[H + 16 >> 2] = J.getMonth(), q[H + 20 >> 2] = J.getYear();
        var T = J.getTime();
        return isNaN(T) ? -1 : T / 1000;
      })();
      return BigInt(I);
    }, Bc = (H, I, J, K) => {
      var L = new Date().getFullYear(), M = new Date(L, 0, 1), N = new Date(L, 6, 1), O = M.getTimezoneOffset(), P = N.getTimezoneOffset(), Q = Math.max(O, P);
      r[H >> 2] = Q * 60, q[I >> 2] = Number(O != P);
      var R = (U) => {
        var V = U >= 0 ? "-" : "+", W = Math.abs(U), X = ("" + Math.floor(W / 60)).padStart(2, "0"), Y = String(W % 60).padStart(2, "0");
        return `UTC${V}${X}${Y}`;
      }, S = R(O), T = R(P);
      P < O ? (D(S, J, 17), D(T, K, 17)) : (D(S, K, 17), D(T, J, 17));
    }, Cc = () => Date.now(), Dc = () => 2147483648, Ec = (H) => {
      var I = _a.buffer, J = (H - I.byteLength + 65535) / 65536 | 0;
      try {
        return _a.grow(J), hb(), 1;
      } catch {}
    }, Fc = (H) => {
      var I = cb.length;
      H >>>= 0;
      var J = Dc();
      if (H > J)
        return false;
      for (var K = 1;K <= 4; K *= 2) {
        var L = I * (1 + 0.2 / K);
        L = Math.min(L, H + 100663296);
        var M = Math.min(J, Vb(Math.max(H, L), 65536)), N = Ec(M);
        if (N)
          return true;
      }
      return false;
    }, Gc = {}, Hc = () => Sa || "./this.program", Ic = () => {
      if (!Ic.strings) {
        var H = (typeof navigator == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8", I = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: H, _: Hc() };
        for (var J in Gc)
          Gc[J] === undefined ? delete I[J] : I[J] = Gc[J];
        var K = [];
        for (var J in I)
          K.push(`${J}=${I[J]}`);
        Ic.strings = K;
      }
      return Ic.strings;
    }, Jc = (H, I) => {
      for (var J = 0;J < H.length; ++J)
        o[I++] = H.charCodeAt(J);
      o[I] = 0;
    }, Kc = (H, I) => {
      var J = 0;
      return Ic().forEach((K, L) => {
        var M = I + J;
        r[H + L * 4 >> 2] = M, Jc(K, M), J += K.length + 1;
      }), 0;
    }, Lc = (H, I) => {
      var J = Ic();
      r[H >> 2] = J.length;
      var K = 0;
      return J.forEach((L) => K += L.length + 1), r[I >> 2] = K, 0;
    }, Mc = 0, Nc = () => Mc > 0, Oc = (H) => {
      bb = H, Nc() || (ab = true), Ta(H, new Ib(H));
    }, Pc = (H, I) => {
      bb = H, Oc(H);
    }, Qc = Pc;
    function Rc(H) {
      try {
        var I = B.getStreamFromFD(H);
        return A.close(I), 0;
      } catch (J) {
        if (A === undefined || J.name !== "ErrnoError")
          throw J;
        return J.errno;
      }
    }
    var Sc = (H, I, J, K) => {
      for (var L = 0, M = 0;M < J; M++) {
        var N = r[I >> 2], O = r[I + 4 >> 2];
        I += 8;
        var P = A.read(H, o, N, O, K);
        if (P < 0)
          return -1;
        if (L += P, P < O)
          break;
        K !== undefined && (K += P);
      }
      return L;
    };
    function Tc(H, I, J, K) {
      try {
        var L = B.getStreamFromFD(H), M = Sc(L, I, J);
        return r[K >> 2] = M, 0;
      } catch (N) {
        if (A === undefined || N.name !== "ErrnoError")
          throw N;
        return N.errno;
      }
    }
    function Uc(H, I, J, K) {
      I = tc(I);
      try {
        if (isNaN(I))
          return 61;
        var L = B.getStreamFromFD(H);
        return A.llseek(L, I, J), s[K >> 3] = BigInt(L.position), L.getdents && I === 0 && J === 0 && (L.getdents = null), 0;
      } catch (M) {
        if (A === undefined || M.name !== "ErrnoError")
          throw M;
        return M.errno;
      }
    }
    var Vc = (H, I, J, K) => {
      for (var L = 0, M = 0;M < J; M++) {
        var N = r[I >> 2], O = r[I + 4 >> 2];
        I += 8;
        var P = A.write(H, o, N, O, K);
        if (P < 0)
          return -1;
        if (L += P, P < O)
          break;
        K !== undefined && (K += P);
      }
      return L;
    };
    function Wc(H, I, J, K) {
      try {
        var L = B.getStreamFromFD(H), M = Vc(L, I, J);
        return r[K >> 2] = M, 0;
      } catch (N) {
        if (A === undefined || N.name !== "ErrnoError")
          throw N;
        return N.errno;
      }
    }
    var Xc = [], E, Yc = (H) => {
      var I = Xc[H];
      return I || (H >= Xc.length && (Xc.length = H + 1), Xc[H] = I = E.get(H)), I;
    }, Zc = (H) => {
      var I = d["_" + H];
      return I;
    }, $c = (H, I) => {
      o.set(H, I);
    }, _c = (H) => jg(H), ad = (H) => {
      var I = x(H) + 1, J = _c(I);
      return D(H, J, I), J;
    }, bd = (H, I, J, K, L) => {
      var M = { string: (V) => {
        var W = 0;
        return V != null && V !== 0 && (W = ad(V)), W;
      }, array: (V) => {
        var W = _c(V.length);
        return $c(V, W), W;
      } };
      function N(V) {
        return I === "string" ? cc(V) : I === "boolean" ? !!V : V;
      }
      var O = Zc(H), P = [], Q = 0;
      if (K)
        for (var R = 0;R < K.length; R++) {
          var S = M[J[R]];
          S ? (Q === 0 && (Q = Nb()), P[R] = S(K[R])) : P[R] = K[R];
        }
      var T = O(...P);
      function U(V) {
        return Q !== 0 && Mb(Q), N(V);
      }
      return T = U(T), T;
    }, cd = (H, I) => {
      H < 128 ? I.push(H) : I.push(H % 128 | 128, H >> 7);
    }, dd = (H) => {
      for (var I = { i: "i32", j: "i64", f: "f32", d: "f64", e: "externref", p: "i32" }, J = { parameters: [], results: H[0] == "v" ? [] : [I[H[0]]] }, K = 1;K < H.length; ++K)
        J.parameters.push(I[H[K]]);
      return J;
    }, ed = (H, I) => {
      var J = H.slice(0, 1), K = H.slice(1), L = { i: 127, p: 127, j: 126, f: 125, d: 124, e: 111 };
      I.push(96), cd(K.length, I);
      for (var M = 0;M < K.length; ++M)
        I.push(L[K[M]]);
      J == "v" ? I.push(0) : I.push(1, L[J]);
    }, fd = (H, I) => {
      if (typeof WebAssembly.Function == "function")
        return new WebAssembly.Function(dd(I), H);
      var J = [1];
      ed(I, J);
      var K = [0, 97, 115, 109, 1, 0, 0, 0, 1];
      cd(J.length, K), K.push(...J), K.push(2, 7, 1, 1, 101, 1, 102, 0, 0, 7, 5, 1, 1, 102, 0, 0);
      var L = new WebAssembly.Module(new Uint8Array(K)), M = new WebAssembly.Instance(L, { e: { f: H } }), N = M.exports.f;
      return N;
    }, gd = (H, I) => {
      if (F)
        for (var J = H;J < H + I; J++) {
          var K = Yc(J);
          K && F.set(K, J);
        }
    }, F, hd = (H) => (F || (F = new WeakMap, gd(0, E.length)), F.get(H) || 0), id = [], jd = () => {
      if (id.length)
        return id.pop();
      try {
        E.grow(1);
      } catch (H) {
        if (!(H instanceof RangeError))
          throw H;
        throw "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH.";
      }
      return E.length - 1;
    }, kd = (H, I) => {
      E.set(H, I), Xc[H] = E.get(H);
    }, ld = (H, I) => {
      var J = hd(H);
      if (J)
        return J;
      var K = jd();
      try {
        kd(K, H);
      } catch (M) {
        if (!(M instanceof TypeError))
          throw M;
        var L = fd(H, I);
        kd(K, L);
      }
      return F.set(H, K), K;
    }, md = (H) => {
      F.delete(Yc(H)), kd(H, null), id.push(H);
    }, nd = (H) => {
      var I = x(H) + 1, J = gg(I);
      return J && D(H, J, I), J;
    };
    A.createPreloadedFile = _b, A.staticInit();
    var od = { x: dc, b: fc, h: gc, e: hc, l: ic, n: jc, o: kc, f: lc, p: mc, i: oc, m: pc, j: qc, q: uc, r: zc, s: Ac, t: Bc, a: Cc, k: Fc, v: Kc, w: Lc, y: Qc, c: Rc, g: Tc, u: Uc, d: Wc, z: lg }, G = Hb(), pd = () => (pd = G.B)(), qd = d._lua_checkstack = (H, I) => (qd = d._lua_checkstack = G.C)(H, I), rd = d._lua_xmove = (H, I, J) => (rd = d._lua_xmove = G.D)(H, I, J), sd = d._lua_atpanic = (H, I) => (sd = d._lua_atpanic = G.E)(H, I), td = d._lua_version = (H) => (td = d._lua_version = G.F)(H), ud = d._lua_absindex = (H, I) => (ud = d._lua_absindex = G.G)(H, I), vd = d._lua_gettop = (H) => (vd = d._lua_gettop = G.H)(H), wd = d._lua_settop = (H, I) => (wd = d._lua_settop = G.I)(H, I), xd = d._lua_closeslot = (H, I) => (xd = d._lua_closeslot = G.J)(H, I), yd = d._lua_rotate = (H, I, J) => (yd = d._lua_rotate = G.K)(H, I, J), zd = d._lua_copy = (H, I, J) => (zd = d._lua_copy = G.L)(H, I, J), Ad = d._lua_pushvalue = (H, I) => (Ad = d._lua_pushvalue = G.M)(H, I), Bd = d._lua_type = (H, I) => (Bd = d._lua_type = G.N)(H, I), Cd = d._lua_typename = (H, I) => (Cd = d._lua_typename = G.O)(H, I), Dd = d._lua_iscfunction = (H, I) => (Dd = d._lua_iscfunction = G.P)(H, I), Ed = d._lua_isinteger = (H, I) => (Ed = d._lua_isinteger = G.Q)(H, I), Fd = d._lua_isnumber = (H, I) => (Fd = d._lua_isnumber = G.R)(H, I), Gd = d._lua_isstring = (H, I) => (Gd = d._lua_isstring = G.S)(H, I), Hd = d._lua_isuserdata = (H, I) => (Hd = d._lua_isuserdata = G.T)(H, I), Id = d._lua_rawequal = (H, I, J) => (Id = d._lua_rawequal = G.U)(H, I, J), Jd = d._lua_arith = (H, I) => (Jd = d._lua_arith = G.V)(H, I), Kd = d._lua_compare = (H, I, J, K) => (Kd = d._lua_compare = G.W)(H, I, J, K), Ld = d._lua_stringtonumber = (H, I) => (Ld = d._lua_stringtonumber = G.X)(H, I), Md = d._lua_tonumberx = (H, I, J) => (Md = d._lua_tonumberx = G.Y)(H, I, J), Nd = d._lua_tointegerx = (H, I, J) => (Nd = d._lua_tointegerx = G.Z)(H, I, J), Od = d._lua_toboolean = (H, I) => (Od = d._lua_toboolean = G._)(H, I), Pd = d._lua_tolstring = (H, I, J) => (Pd = d._lua_tolstring = G.$)(H, I, J), Qd = d._lua_rawlen = (H, I) => (Qd = d._lua_rawlen = G.aa)(H, I), Rd = d._lua_tocfunction = (H, I) => (Rd = d._lua_tocfunction = G.ba)(H, I), Sd = d._lua_touserdata = (H, I) => (Sd = d._lua_touserdata = G.ca)(H, I), Td = d._lua_tothread = (H, I) => (Td = d._lua_tothread = G.da)(H, I), Ud = d._lua_topointer = (H, I) => (Ud = d._lua_topointer = G.ea)(H, I), Vd = d._lua_pushnil = (H) => (Vd = d._lua_pushnil = G.fa)(H), Wd = d._lua_pushnumber = (H, I) => (Wd = d._lua_pushnumber = G.ga)(H, I), Xd = d._lua_pushinteger = (H, I) => (Xd = d._lua_pushinteger = G.ha)(H, I), Yd = d._lua_pushlstring = (H, I, J) => (Yd = d._lua_pushlstring = G.ia)(H, I, J), Zd = d._lua_pushstring = (H, I) => (Zd = d._lua_pushstring = G.ja)(H, I), $d = d._lua_pushcclosure = (H, I, J) => ($d = d._lua_pushcclosure = G.ka)(H, I, J), _d = d._lua_pushboolean = (H, I) => (_d = d._lua_pushboolean = G.la)(H, I), ae = d._lua_pushlightuserdata = (H, I) => (ae = d._lua_pushlightuserdata = G.ma)(H, I), be = d._lua_pushthread = (H) => (be = d._lua_pushthread = G.na)(H), ce = d._lua_getglobal = (H, I) => (ce = d._lua_getglobal = G.oa)(H, I), de = d._lua_gettable = (H, I) => (de = d._lua_gettable = G.pa)(H, I), ee = d._lua_getfield = (H, I, J) => (ee = d._lua_getfield = G.qa)(H, I, J), fe = d._lua_geti = (H, I, J) => (fe = d._lua_geti = G.ra)(H, I, J), ge = d._lua_rawget = (H, I) => (ge = d._lua_rawget = G.sa)(H, I), he = d._lua_rawgeti = (H, I, J) => (he = d._lua_rawgeti = G.ta)(H, I, J), ie = d._lua_rawgetp = (H, I, J) => (ie = d._lua_rawgetp = G.ua)(H, I, J), je = d._lua_createtable = (H, I, J) => (je = d._lua_createtable = G.va)(H, I, J), ke = d._lua_getmetatable = (H, I) => (ke = d._lua_getmetatable = G.wa)(H, I), le = d._lua_getiuservalue = (H, I, J) => (le = d._lua_getiuservalue = G.xa)(H, I, J), me = d._lua_setglobal = (H, I) => (me = d._lua_setglobal = G.ya)(H, I), ne = d._lua_settable = (H, I) => (ne = d._lua_settable = G.za)(H, I), oe = d._lua_setfield = (H, I, J) => (oe = d._lua_setfield = G.Aa)(H, I, J), pe = d._lua_seti = (H, I, J) => (pe = d._lua_seti = G.Ba)(H, I, J), qe = d._lua_rawset = (H, I) => (qe = d._lua_rawset = G.Ca)(H, I), re = d._lua_rawsetp = (H, I, J) => (re = d._lua_rawsetp = G.Da)(H, I, J), se = d._lua_rawseti = (H, I, J) => (se = d._lua_rawseti = G.Ea)(H, I, J), te = d._lua_setmetatable = (H, I) => (te = d._lua_setmetatable = G.Fa)(H, I), ue = d._lua_setiuservalue = (H, I, J) => (ue = d._lua_setiuservalue = G.Ga)(H, I, J), ve = d._lua_callk = (H, I, J, K, L) => (ve = d._lua_callk = G.Ha)(H, I, J, K, L), we = d._lua_pcallk = (H, I, J, K, L, M) => (we = d._lua_pcallk = G.Ia)(H, I, J, K, L, M), xe = d._lua_load = (H, I, J, K, L) => (xe = d._lua_load = G.Ja)(H, I, J, K, L), ye = d._lua_dump = (H, I, J, K) => (ye = d._lua_dump = G.Ka)(H, I, J, K), ze = d._lua_status = (H) => (ze = d._lua_status = G.La)(H), Ae = d._lua_error = (H) => (Ae = d._lua_error = G.Ma)(H), Be = d._lua_next = (H, I) => (Be = d._lua_next = G.Na)(H, I), Ce = d._lua_toclose = (H, I) => (Ce = d._lua_toclose = G.Oa)(H, I), De = d._lua_concat = (H, I) => (De = d._lua_concat = G.Pa)(H, I), Ee = d._lua_len = (H, I) => (Ee = d._lua_len = G.Qa)(H, I), Fe = d._lua_getallocf = (H, I) => (Fe = d._lua_getallocf = G.Ra)(H, I), Ge = d._lua_setallocf = (H, I, J) => (Ge = d._lua_setallocf = G.Sa)(H, I, J), He = d._lua_setwarnf = (H, I, J) => (He = d._lua_setwarnf = G.Ta)(H, I, J), Ie = d._lua_warning = (H, I, J) => (Ie = d._lua_warning = G.Ua)(H, I, J), Je = d._lua_newuserdatauv = (H, I, J) => (Je = d._lua_newuserdatauv = G.Va)(H, I, J), Ke = d._lua_getupvalue = (H, I, J) => (Ke = d._lua_getupvalue = G.Wa)(H, I, J), Le = d._lua_setupvalue = (H, I, J) => (Le = d._lua_setupvalue = G.Xa)(H, I, J), Me = d._lua_upvalueid = (H, I, J) => (Me = d._lua_upvalueid = G.Ya)(H, I, J), Ne = d._lua_upvaluejoin = (H, I, J, K, L) => (Ne = d._lua_upvaluejoin = G.Za)(H, I, J, K, L), Oe = d._luaL_traceback = (H, I, J, K) => (Oe = d._luaL_traceback = G.$a)(H, I, J, K), Pe = d._lua_getstack = (H, I, J) => (Pe = d._lua_getstack = G.ab)(H, I, J), Qe = d._lua_getinfo = (H, I, J) => (Qe = d._lua_getinfo = G.bb)(H, I, J), Re = d._luaL_buffinit = (H, I) => (Re = d._luaL_buffinit = G.cb)(H, I), Se = d._luaL_addstring = (H, I) => (Se = d._luaL_addstring = G.db)(H, I), Te = d._luaL_prepbuffsize = (H, I) => (Te = d._luaL_prepbuffsize = G.eb)(H, I), Ue = d._luaL_addvalue = (H) => (Ue = d._luaL_addvalue = G.fb)(H), Ve = d._luaL_pushresult = (H) => (Ve = d._luaL_pushresult = G.gb)(H), We = d._luaL_argerror = (H, I, J) => (We = d._luaL_argerror = G.hb)(H, I, J), Xe = d._luaL_typeerror = (H, I, J) => (Xe = d._luaL_typeerror = G.ib)(H, I, J), Ye = d._luaL_getmetafield = (H, I, J) => (Ye = d._luaL_getmetafield = G.jb)(H, I, J), Ze = d._luaL_where = (H, I) => (Ze = d._luaL_where = G.kb)(H, I), $e = d._luaL_fileresult = (H, I, J) => ($e = d._luaL_fileresult = G.lb)(H, I, J), _e = d._luaL_execresult = (H, I) => (_e = d._luaL_execresult = G.mb)(H, I), af = d._luaL_newmetatable = (H, I) => (af = d._luaL_newmetatable = G.nb)(H, I), bf = d._luaL_setmetatable = (H, I) => (bf = d._luaL_setmetatable = G.ob)(H, I), cf = d._luaL_testudata = (H, I, J) => (cf = d._luaL_testudata = G.pb)(H, I, J), df = d._luaL_checkudata = (H, I, J) => (df = d._luaL_checkudata = G.qb)(H, I, J), ef = d._luaL_optlstring = (H, I, J, K) => (ef = d._luaL_optlstring = G.rb)(H, I, J, K), ff = d._luaL_checklstring = (H, I, J) => (ff = d._luaL_checklstring = G.sb)(H, I, J), gf = d._luaL_checkstack = (H, I, J) => (gf = d._luaL_checkstack = G.tb)(H, I, J), hf = d._luaL_checktype = (H, I, J) => (hf = d._luaL_checktype = G.ub)(H, I, J), jf = d._luaL_checkany = (H, I) => (jf = d._luaL_checkany = G.vb)(H, I), kf = d._luaL_checknumber = (H, I) => (kf = d._luaL_checknumber = G.wb)(H, I), lf = d._luaL_optnumber = (H, I, J) => (lf = d._luaL_optnumber = G.xb)(H, I, J), mf = d._luaL_checkinteger = (H, I) => (mf = d._luaL_checkinteger = G.yb)(H, I), nf = d._luaL_optinteger = (H, I, J) => (nf = d._luaL_optinteger = G.zb)(H, I, J), pf = d._luaL_setfuncs = (H, I, J) => (pf = d._luaL_setfuncs = G.Ab)(H, I, J), qf = d._luaL_addlstring = (H, I, J) => (qf = d._luaL_addlstring = G.Bb)(H, I, J), rf = d._luaL_pushresultsize = (H, I) => (rf = d._luaL_pushresultsize = G.Cb)(H, I), sf = d._luaL_buffinitsize = (H, I, J) => (sf = d._luaL_buffinitsize = G.Db)(H, I, J), tf = d._luaL_ref = (H, I) => (tf = d._luaL_ref = G.Eb)(H, I), uf = d._luaL_unref = (H, I, J) => (uf = d._luaL_unref = G.Fb)(H, I, J), vf = d._luaL_loadfilex = (H, I, J) => (vf = d._luaL_loadfilex = G.Gb)(H, I, J), wf = d._luaL_loadbufferx = (H, I, J, K, L) => (wf = d._luaL_loadbufferx = G.Hb)(H, I, J, K, L), xf = d._luaL_loadstring = (H, I) => (xf = d._luaL_loadstring = G.Ib)(H, I), yf = d._luaL_callmeta = (H, I, J) => (yf = d._luaL_callmeta = G.Jb)(H, I, J), zf = d._luaL_len = (H, I) => (zf = d._luaL_len = G.Kb)(H, I), Af = d._luaL_tolstring = (H, I, J) => (Af = d._luaL_tolstring = G.Lb)(H, I, J), Bf = d._luaL_getsubtable = (H, I, J) => (Bf = d._luaL_getsubtable = G.Mb)(H, I, J), Cf = d._luaL_requiref = (H, I, J, K) => (Cf = d._luaL_requiref = G.Nb)(H, I, J, K), Df = d._luaL_addgsub = (H, I, J, K) => (Df = d._luaL_addgsub = G.Ob)(H, I, J, K), Ef = d._luaL_gsub = (H, I, J, K) => (Ef = d._luaL_gsub = G.Pb)(H, I, J, K), Ff = d._luaL_newstate = () => (Ff = d._luaL_newstate = G.Qb)(), Gf = d._lua_newstate = (H, I) => (Gf = d._lua_newstate = G.Rb)(H, I), Hf = d._free = (H) => (Hf = d._free = G.Sb)(H), If = d._realloc = (H, I) => (If = d._realloc = G.Tb)(H, I), Jf = d._luaL_checkversion_ = (H, I, J) => (Jf = d._luaL_checkversion_ = G.Ub)(H, I, J), Kf = d._luaopen_base = (H) => (Kf = d._luaopen_base = G.Vb)(H), Lf = d._luaopen_coroutine = (H) => (Lf = d._luaopen_coroutine = G.Wb)(H), Mf = d._lua_newthread = (H) => (Mf = d._lua_newthread = G.Xb)(H), Nf = d._lua_yieldk = (H, I, J, K) => (Nf = d._lua_yieldk = G.Yb)(H, I, J, K), Of = d._lua_isyieldable = (H) => (Of = d._lua_isyieldable = G.Zb)(H), Pf = d._lua_resetthread = (H, I) => (Pf = d._lua_resetthread = G._b)(H, I), Qf = d._lua_resume = (H, I, J, K) => (Qf = d._lua_resume = G.$b)(H, I, J, K), Rf = d._luaopen_debug = (H) => (Rf = d._luaopen_debug = G.ac)(H), Sf = d._lua_gethookmask = (H) => (Sf = d._lua_gethookmask = G.bc)(H), Tf = d._lua_gethook = (H) => (Tf = d._lua_gethook = G.cc)(H), Uf = d._lua_gethookcount = (H) => (Uf = d._lua_gethookcount = G.dc)(H), Vf = d._lua_getlocal = (H, I, J) => (Vf = d._lua_getlocal = G.ec)(H, I, J), Wf = d._lua_sethook = (H, I, J, K) => (Wf = d._lua_sethook = G.fc)(H, I, J, K), Xf = d._lua_setlocal = (H, I, J) => (Xf = d._lua_setlocal = G.gc)(H, I, J), Yf = d._lua_setcstacklimit = (H, I) => (Yf = d._lua_setcstacklimit = G.hc)(H, I), Zf = d._luaL_openlibs = (H) => (Zf = d._luaL_openlibs = G.ic)(H), $f = d._luaopen_package = (H) => ($f = d._luaopen_package = G.jc)(H), _f = d._luaopen_table = (H) => (_f = d._luaopen_table = G.kc)(H), ag = d._luaopen_io = (H) => (ag = d._luaopen_io = G.lc)(H), bg = d._luaopen_os = (H) => (bg = d._luaopen_os = G.mc)(H), cg = d._luaopen_string = (H) => (cg = d._luaopen_string = G.nc)(H), dg = d._luaopen_math = (H) => (dg = d._luaopen_math = G.oc)(H), eg = d._luaopen_utf8 = (H) => (eg = d._luaopen_utf8 = G.pc)(H), fg = d._lua_close = (H) => (fg = d._lua_close = G.qc)(H), gg = d._malloc = (H) => (gg = d._malloc = G.rc)(H), hg = (H, I) => (hg = G.sc)(H, I), ig = (H) => (ig = G.tc)(H), jg = (H) => (jg = G.uc)(H), kg = () => (kg = G.vc)();
    function lg(H, I, J) {
      var K = Nb();
      try {
        Yc(H)(I, J);
      } catch (L) {
        if (Mb(K), L !== L + 0)
          throw L;
        hg(1, 0);
      }
    }
    d.ENV = Gc, d.ccall = bd, d.addFunction = ld, d.removeFunction = md, d.setValue = Lb, d.getValue = Kb, d.stringToUTF8 = D, d.lengthBytesUTF8 = x, d.stringToNewUTF8 = nd, d.FS = A;
    var mg, ng;
    tb = function H() {
      mg || og(), mg || (tb = H);
    };
    function og() {
      if (rb > 0)
        return;
      if (!ng && (ng = 1, mb(), rb > 0))
        return;
      function H() {
        if (mg)
          return;
        if (mg = 1, d.calledRun = 1, ab)
          return;
        nb(), e(d), ob();
      }
      H();
    }
    return og(), c = g, c;
  };
})();
var glue_default = initWasmModule;
var LuaWasm = class a {
  static async initialize(b, c) {
    const d = await glue_default({ locateFile: (e, f) => b || f + e, preRun: (e) => {
      typeof c == "object" && Object.entries(c).forEach(([f, g]) => e.ENV[f] = g);
    } });
    return new a(d);
  }
  module;
  luaL_checkversion_;
  luaL_getmetafield;
  luaL_callmeta;
  luaL_tolstring;
  luaL_argerror;
  luaL_typeerror;
  luaL_checklstring;
  luaL_optlstring;
  luaL_checknumber;
  luaL_optnumber;
  luaL_checkinteger;
  luaL_optinteger;
  luaL_checkstack;
  luaL_checktype;
  luaL_checkany;
  luaL_newmetatable;
  luaL_setmetatable;
  luaL_testudata;
  luaL_checkudata;
  luaL_where;
  luaL_fileresult;
  luaL_execresult;
  luaL_ref;
  luaL_unref;
  luaL_loadfilex;
  luaL_loadbufferx;
  luaL_loadstring;
  luaL_newstate;
  luaL_len;
  luaL_addgsub;
  luaL_gsub;
  luaL_setfuncs;
  luaL_getsubtable;
  luaL_traceback;
  luaL_requiref;
  luaL_buffinit;
  luaL_prepbuffsize;
  luaL_addlstring;
  luaL_addstring;
  luaL_addvalue;
  luaL_pushresult;
  luaL_pushresultsize;
  luaL_buffinitsize;
  lua_newstate;
  lua_close;
  lua_newthread;
  lua_resetthread;
  lua_atpanic;
  lua_version;
  lua_absindex;
  lua_gettop;
  lua_settop;
  lua_pushvalue;
  lua_rotate;
  lua_copy;
  lua_checkstack;
  lua_xmove;
  lua_isnumber;
  lua_isstring;
  lua_iscfunction;
  lua_isinteger;
  lua_isuserdata;
  lua_type;
  lua_typename;
  lua_tonumberx;
  lua_tointegerx;
  lua_toboolean;
  lua_tolstring;
  lua_rawlen;
  lua_tocfunction;
  lua_touserdata;
  lua_tothread;
  lua_topointer;
  lua_arith;
  lua_rawequal;
  lua_compare;
  lua_pushnil;
  lua_pushnumber;
  lua_pushinteger;
  lua_pushlstring;
  lua_pushstring;
  lua_pushcclosure;
  lua_pushboolean;
  lua_pushlightuserdata;
  lua_pushthread;
  lua_getglobal;
  lua_gettable;
  lua_getfield;
  lua_geti;
  lua_rawget;
  lua_rawgeti;
  lua_rawgetp;
  lua_createtable;
  lua_newuserdatauv;
  lua_getmetatable;
  lua_getiuservalue;
  lua_setglobal;
  lua_settable;
  lua_setfield;
  lua_seti;
  lua_rawset;
  lua_rawseti;
  lua_rawsetp;
  lua_setmetatable;
  lua_setiuservalue;
  lua_callk;
  lua_pcallk;
  lua_load;
  lua_dump;
  lua_yieldk;
  lua_resume;
  lua_status;
  lua_isyieldable;
  lua_setwarnf;
  lua_warning;
  lua_error;
  lua_next;
  lua_concat;
  lua_len;
  lua_stringtonumber;
  lua_getallocf;
  lua_setallocf;
  lua_toclose;
  lua_closeslot;
  lua_getstack;
  lua_getinfo;
  lua_getlocal;
  lua_setlocal;
  lua_getupvalue;
  lua_setupvalue;
  lua_upvalueid;
  lua_upvaluejoin;
  lua_sethook;
  lua_gethook;
  lua_gethookmask;
  lua_gethookcount;
  lua_setcstacklimit;
  luaopen_base;
  luaopen_coroutine;
  luaopen_table;
  luaopen_io;
  luaopen_os;
  luaopen_string;
  luaopen_utf8;
  luaopen_math;
  luaopen_debug;
  luaopen_package;
  luaL_openlibs;
  referenceTracker = new WeakMap;
  referenceMap = new Map;
  availableReferences = [];
  lastRefIndex;
  constructor(b) {
    this.module = b, this.luaL_checkversion_ = this.cwrap("luaL_checkversion_", null, ["number", "number", "number"]), this.luaL_getmetafield = this.cwrap("luaL_getmetafield", "number", ["number", "number", "string"]), this.luaL_callmeta = this.cwrap("luaL_callmeta", "number", ["number", "number", "string"]), this.luaL_tolstring = this.cwrap("luaL_tolstring", "string", ["number", "number", "number"]), this.luaL_argerror = this.cwrap("luaL_argerror", "number", ["number", "number", "string"]), this.luaL_typeerror = this.cwrap("luaL_typeerror", "number", ["number", "number", "string"]), this.luaL_checklstring = this.cwrap("luaL_checklstring", "string", ["number", "number", "number"]), this.luaL_optlstring = this.cwrap("luaL_optlstring", "string", ["number", "number", "string", "number"]), this.luaL_checknumber = this.cwrap("luaL_checknumber", "number", ["number", "number"]), this.luaL_optnumber = this.cwrap("luaL_optnumber", "number", ["number", "number", "number"]), this.luaL_checkinteger = this.cwrap("luaL_checkinteger", "number", ["number", "number"]), this.luaL_optinteger = this.cwrap("luaL_optinteger", "number", ["number", "number", "number"]), this.luaL_checkstack = this.cwrap("luaL_checkstack", null, ["number", "number", "string"]), this.luaL_checktype = this.cwrap("luaL_checktype", null, ["number", "number", "number"]), this.luaL_checkany = this.cwrap("luaL_checkany", null, ["number", "number"]), this.luaL_newmetatable = this.cwrap("luaL_newmetatable", "number", ["number", "string"]), this.luaL_setmetatable = this.cwrap("luaL_setmetatable", null, ["number", "string"]), this.luaL_testudata = this.cwrap("luaL_testudata", "number", ["number", "number", "string"]), this.luaL_checkudata = this.cwrap("luaL_checkudata", "number", ["number", "number", "string"]), this.luaL_where = this.cwrap("luaL_where", null, ["number", "number"]), this.luaL_fileresult = this.cwrap("luaL_fileresult", "number", ["number", "number", "string"]), this.luaL_execresult = this.cwrap("luaL_execresult", "number", ["number", "number"]), this.luaL_ref = this.cwrap("luaL_ref", "number", ["number", "number"]), this.luaL_unref = this.cwrap("luaL_unref", null, ["number", "number", "number"]), this.luaL_loadfilex = this.cwrap("luaL_loadfilex", "number", ["number", "string", "string"]), this.luaL_loadbufferx = this.cwrap("luaL_loadbufferx", "number", ["number", "string|number", "number", "string|number", "string"]), this.luaL_loadstring = this.cwrap("luaL_loadstring", "number", ["number", "string"]), this.luaL_newstate = this.cwrap("luaL_newstate", "number", []), this.luaL_len = this.cwrap("luaL_len", "number", ["number", "number"]), this.luaL_addgsub = this.cwrap("luaL_addgsub", null, ["number", "string", "string", "string"]), this.luaL_gsub = this.cwrap("luaL_gsub", "string", ["number", "string", "string", "string"]), this.luaL_setfuncs = this.cwrap("luaL_setfuncs", null, ["number", "number", "number"]), this.luaL_getsubtable = this.cwrap("luaL_getsubtable", "number", ["number", "number", "string"]), this.luaL_traceback = this.cwrap("luaL_traceback", null, ["number", "number", "string", "number"]), this.luaL_requiref = this.cwrap("luaL_requiref", null, ["number", "string", "number", "number"]), this.luaL_buffinit = this.cwrap("luaL_buffinit", null, ["number", "number"]), this.luaL_prepbuffsize = this.cwrap("luaL_prepbuffsize", "string", ["number", "number"]), this.luaL_addlstring = this.cwrap("luaL_addlstring", null, ["number", "string", "number"]), this.luaL_addstring = this.cwrap("luaL_addstring", null, ["number", "string"]), this.luaL_addvalue = this.cwrap("luaL_addvalue", null, ["number"]), this.luaL_pushresult = this.cwrap("luaL_pushresult", null, ["number"]), this.luaL_pushresultsize = this.cwrap("luaL_pushresultsize", null, ["number", "number"]), this.luaL_buffinitsize = this.cwrap("luaL_buffinitsize", "string", ["number", "number", "number"]), this.lua_newstate = this.cwrap("lua_newstate", "number", ["number", "number"]), this.lua_close = this.cwrap("lua_close", null, ["number"]), this.lua_newthread = this.cwrap("lua_newthread", "number", ["number"]), this.lua_resetthread = this.cwrap("lua_resetthread", "number", ["number"]), this.lua_atpanic = this.cwrap("lua_atpanic", "number", ["number", "number"]), this.lua_version = this.cwrap("lua_version", "number", ["number"]), this.lua_absindex = this.cwrap("lua_absindex", "number", ["number", "number"]), this.lua_gettop = this.cwrap("lua_gettop", "number", ["number"]), this.lua_settop = this.cwrap("lua_settop", null, ["number", "number"]), this.lua_pushvalue = this.cwrap("lua_pushvalue", null, ["number", "number"]), this.lua_rotate = this.cwrap("lua_rotate", null, ["number", "number", "number"]), this.lua_copy = this.cwrap("lua_copy", null, ["number", "number", "number"]), this.lua_checkstack = this.cwrap("lua_checkstack", "number", ["number", "number"]), this.lua_xmove = this.cwrap("lua_xmove", null, ["number", "number", "number"]), this.lua_isnumber = this.cwrap("lua_isnumber", "number", ["number", "number"]), this.lua_isstring = this.cwrap("lua_isstring", "number", ["number", "number"]), this.lua_iscfunction = this.cwrap("lua_iscfunction", "number", ["number", "number"]), this.lua_isinteger = this.cwrap("lua_isinteger", "number", ["number", "number"]), this.lua_isuserdata = this.cwrap("lua_isuserdata", "number", ["number", "number"]), this.lua_type = this.cwrap("lua_type", "number", ["number", "number"]), this.lua_typename = this.cwrap("lua_typename", "string", ["number", "number"]), this.lua_tonumberx = this.cwrap("lua_tonumberx", "number", ["number", "number", "number"]), this.lua_tointegerx = this.cwrap("lua_tointegerx", "number", ["number", "number", "number"]), this.lua_toboolean = this.cwrap("lua_toboolean", "number", ["number", "number"]), this.lua_tolstring = this.cwrap("lua_tolstring", "string", ["number", "number", "number"]), this.lua_rawlen = this.cwrap("lua_rawlen", "number", ["number", "number"]), this.lua_tocfunction = this.cwrap("lua_tocfunction", "number", ["number", "number"]), this.lua_touserdata = this.cwrap("lua_touserdata", "number", ["number", "number"]), this.lua_tothread = this.cwrap("lua_tothread", "number", ["number", "number"]), this.lua_topointer = this.cwrap("lua_topointer", "number", ["number", "number"]), this.lua_arith = this.cwrap("lua_arith", null, ["number", "number"]), this.lua_rawequal = this.cwrap("lua_rawequal", "number", ["number", "number", "number"]), this.lua_compare = this.cwrap("lua_compare", "number", ["number", "number", "number", "number"]), this.lua_pushnil = this.cwrap("lua_pushnil", null, ["number"]), this.lua_pushnumber = this.cwrap("lua_pushnumber", null, ["number", "number"]), this.lua_pushinteger = this.cwrap("lua_pushinteger", null, ["number", "number"]), this.lua_pushlstring = this.cwrap("lua_pushlstring", "string", ["number", "string|number", "number"]), this.lua_pushstring = this.cwrap("lua_pushstring", "string", ["number", "string|number"]), this.lua_pushcclosure = this.cwrap("lua_pushcclosure", null, ["number", "number", "number"]), this.lua_pushboolean = this.cwrap("lua_pushboolean", null, ["number", "number"]), this.lua_pushlightuserdata = this.cwrap("lua_pushlightuserdata", null, ["number", "number"]), this.lua_pushthread = this.cwrap("lua_pushthread", "number", ["number"]), this.lua_getglobal = this.cwrap("lua_getglobal", "number", ["number", "string"]), this.lua_gettable = this.cwrap("lua_gettable", "number", ["number", "number"]), this.lua_getfield = this.cwrap("lua_getfield", "number", ["number", "number", "string"]), this.lua_geti = this.cwrap("lua_geti", "number", ["number", "number", "number"]), this.lua_rawget = this.cwrap("lua_rawget", "number", ["number", "number"]), this.lua_rawgeti = this.cwrap("lua_rawgeti", "number", ["number", "number", "number"]), this.lua_rawgetp = this.cwrap("lua_rawgetp", "number", ["number", "number", "number"]), this.lua_createtable = this.cwrap("lua_createtable", null, ["number", "number", "number"]), this.lua_newuserdatauv = this.cwrap("lua_newuserdatauv", "number", ["number", "number", "number"]), this.lua_getmetatable = this.cwrap("lua_getmetatable", "number", ["number", "number"]), this.lua_getiuservalue = this.cwrap("lua_getiuservalue", "number", ["number", "number", "number"]), this.lua_setglobal = this.cwrap("lua_setglobal", null, ["number", "string"]), this.lua_settable = this.cwrap("lua_settable", null, ["number", "number"]), this.lua_setfield = this.cwrap("lua_setfield", null, ["number", "number", "string"]), this.lua_seti = this.cwrap("lua_seti", null, ["number", "number", "number"]), this.lua_rawset = this.cwrap("lua_rawset", null, ["number", "number"]), this.lua_rawseti = this.cwrap("lua_rawseti", null, ["number", "number", "number"]), this.lua_rawsetp = this.cwrap("lua_rawsetp", null, ["number", "number", "number"]), this.lua_setmetatable = this.cwrap("lua_setmetatable", "number", ["number", "number"]), this.lua_setiuservalue = this.cwrap("lua_setiuservalue", "number", ["number", "number", "number"]), this.lua_callk = this.cwrap("lua_callk", null, ["number", "number", "number", "number", "number"]), this.lua_pcallk = this.cwrap("lua_pcallk", "number", ["number", "number", "number", "number", "number", "number"]), this.lua_load = this.cwrap("lua_load", "number", ["number", "number", "number", "string", "string"]), this.lua_dump = this.cwrap("lua_dump", "number", ["number", "number", "number", "number"]), this.lua_yieldk = this.cwrap("lua_yieldk", "number", ["number", "number", "number", "number"]), this.lua_resume = this.cwrap("lua_resume", "number", ["number", "number", "number", "number"]), this.lua_status = this.cwrap("lua_status", "number", ["number"]), this.lua_isyieldable = this.cwrap("lua_isyieldable", "number", ["number"]), this.lua_setwarnf = this.cwrap("lua_setwarnf", null, ["number", "number", "number"]), this.lua_warning = this.cwrap("lua_warning", null, ["number", "string", "number"]), this.lua_error = this.cwrap("lua_error", "number", ["number"]), this.lua_next = this.cwrap("lua_next", "number", ["number", "number"]), this.lua_concat = this.cwrap("lua_concat", null, ["number", "number"]), this.lua_len = this.cwrap("lua_len", null, ["number", "number"]), this.lua_stringtonumber = this.cwrap("lua_stringtonumber", "number", ["number", "string"]), this.lua_getallocf = this.cwrap("lua_getallocf", "number", ["number", "number"]), this.lua_setallocf = this.cwrap("lua_setallocf", null, ["number", "number", "number"]), this.lua_toclose = this.cwrap("lua_toclose", null, ["number", "number"]), this.lua_closeslot = this.cwrap("lua_closeslot", null, ["number", "number"]), this.lua_getstack = this.cwrap("lua_getstack", "number", ["number", "number", "number"]), this.lua_getinfo = this.cwrap("lua_getinfo", "number", ["number", "string", "number"]), this.lua_getlocal = this.cwrap("lua_getlocal", "string", ["number", "number", "number"]), this.lua_setlocal = this.cwrap("lua_setlocal", "string", ["number", "number", "number"]), this.lua_getupvalue = this.cwrap("lua_getupvalue", "string", ["number", "number", "number"]), this.lua_setupvalue = this.cwrap("lua_setupvalue", "string", ["number", "number", "number"]), this.lua_upvalueid = this.cwrap("lua_upvalueid", "number", ["number", "number", "number"]), this.lua_upvaluejoin = this.cwrap("lua_upvaluejoin", null, ["number", "number", "number", "number", "number"]), this.lua_sethook = this.cwrap("lua_sethook", null, ["number", "number", "number", "number"]), this.lua_gethook = this.cwrap("lua_gethook", "number", ["number"]), this.lua_gethookmask = this.cwrap("lua_gethookmask", "number", ["number"]), this.lua_gethookcount = this.cwrap("lua_gethookcount", "number", ["number"]), this.lua_setcstacklimit = this.cwrap("lua_setcstacklimit", "number", ["number", "number"]), this.luaopen_base = this.cwrap("luaopen_base", "number", ["number"]), this.luaopen_coroutine = this.cwrap("luaopen_coroutine", "number", ["number"]), this.luaopen_table = this.cwrap("luaopen_table", "number", ["number"]), this.luaopen_io = this.cwrap("luaopen_io", "number", ["number"]), this.luaopen_os = this.cwrap("luaopen_os", "number", ["number"]), this.luaopen_string = this.cwrap("luaopen_string", "number", ["number"]), this.luaopen_utf8 = this.cwrap("luaopen_utf8", "number", ["number"]), this.luaopen_math = this.cwrap("luaopen_math", "number", ["number"]), this.luaopen_debug = this.cwrap("luaopen_debug", "number", ["number"]), this.luaopen_package = this.cwrap("luaopen_package", "number", ["number"]), this.luaL_openlibs = this.cwrap("luaL_openlibs", null, ["number"]);
  }
  lua_remove(b, c) {
    this.lua_rotate(b, c, -1), this.lua_pop(b, 1);
  }
  lua_pop(b, c) {
    this.lua_settop(b, -c - 1);
  }
  luaL_getmetatable(b, c) {
    return this.lua_getfield(b, LUA_REGISTRYINDEX, c);
  }
  lua_yield(b, c) {
    return this.lua_yieldk(b, c, 0, null);
  }
  lua_upvalueindex(b) {
    return LUA_REGISTRYINDEX - b;
  }
  ref(b) {
    const c = this.referenceTracker.get(b);
    if (c)
      return c.refCount++, c.index;
    const d = this.availableReferences.pop(), e = d === undefined ? this.referenceMap.size + 1 : d;
    return this.referenceMap.set(e, b), this.referenceTracker.set(b, { refCount: 1, index: e }), this.lastRefIndex = e, e;
  }
  unref(b) {
    const c = this.referenceMap.get(b);
    if (c === undefined)
      return;
    const d = this.referenceTracker.get(c);
    if (d === undefined) {
      this.referenceTracker.delete(c), this.availableReferences.push(b);
      return;
    }
    d.refCount--, d.refCount <= 0 && (this.referenceTracker.delete(c), this.referenceMap.delete(b), this.availableReferences.push(b));
  }
  getRef(b) {
    return this.referenceMap.get(b);
  }
  getLastRefIndex() {
    return this.lastRefIndex;
  }
  printRefs() {
    for (const [b, c] of this.referenceMap.entries())
      console.log(b, c);
  }
  cwrap(b, c, d) {
    const e = d.some((f) => f === "string|number");
    return e ? (...f) => {
      const g = [], h = d.map((i, j) => {
        if (i === "string|number") {
          if (typeof f[j] == "number")
            return "number";
          if (f[j]?.length > 1024) {
            const k = this.module.stringToNewUTF8(f[j]);
            return f[j] = k, g.push(k), "number";
          }
          return "string";
        }
        return i;
      });
      try {
        return this.module.ccall(b, c, h, f);
      } finally {
        for (const i of g)
          this.module._free(i);
      }
    } : (...f) => this.module.ccall(b, c, d, f);
  }
};
var LuaFactory = class {
  luaWasmPromise;
  constructor(a, b) {
    if (a === undefined) {
      const c = typeof window == "object" && typeof window.document < "u" || typeof self == "object" && self?.constructor?.name === "DedicatedWorkerGlobalScope";
      c && (a = `https://unpkg.com/wasmoon@${package_version_default}/dist/glue.wasm`);
    }
    this.luaWasmPromise = LuaWasm.initialize(a, b);
  }
  async mountFile(a, b) {
    this.mountFileSync(await this.getLuaModule(), a, b);
  }
  mountFileSync(a, b, c) {
    const d = b.lastIndexOf("/"), e = b.substring(d + 1), f = b.substring(0, b.length - e.length - 1);
    if (f.length > 0) {
      const g = f.split("/").reverse();
      let h = "";
      for (;g.length; ) {
        const i = g.pop();
        if (!i)
          continue;
        const j = `${h}/${i}`;
        try {
          a.module.FS.mkdir(j);
        } catch {}
        h = j;
      }
    }
    a.module.FS.writeFile(b, c);
  }
  async createEngine(a = {}) {
    return new LuaEngine(await this.getLuaModule(), a);
  }
  async getLuaModule() {
    return this.luaWasmPromise;
  }
};

// node_modules/chai/index.js
var __defProp2 = Object.defineProperty;
var __defNormalProp = (obj, key, value) => (key in obj) ? __defProp2(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp2(target, "name", { value, configurable: true });
var __export2 = (target, all) => {
  for (var name in all)
    __defProp2(target, name, { get: all[name], enumerable: true });
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var utils_exports = {};
__export2(utils_exports, {
  addChainableMethod: () => addChainableMethod,
  addLengthGuard: () => addLengthGuard,
  addMethod: () => addMethod,
  addProperty: () => addProperty,
  checkError: () => check_error_exports,
  compareByInspect: () => compareByInspect,
  eql: () => deep_eql_default,
  events: () => events,
  expectTypes: () => expectTypes,
  flag: () => flag,
  getActual: () => getActual,
  getMessage: () => getMessage2,
  getName: () => getName,
  getOperator: () => getOperator,
  getOwnEnumerableProperties: () => getOwnEnumerableProperties,
  getOwnEnumerablePropertySymbols: () => getOwnEnumerablePropertySymbols,
  getPathInfo: () => getPathInfo,
  hasProperty: () => hasProperty,
  inspect: () => inspect2,
  isNaN: () => isNaN22,
  isNumeric: () => isNumeric,
  isProxyEnabled: () => isProxyEnabled,
  isRegExp: () => isRegExp2,
  objDisplay: () => objDisplay,
  overwriteChainableMethod: () => overwriteChainableMethod,
  overwriteMethod: () => overwriteMethod,
  overwriteProperty: () => overwriteProperty,
  proxify: () => proxify,
  test: () => test,
  transferFlags: () => transferFlags,
  type: () => type
});
var check_error_exports = {};
__export2(check_error_exports, {
  compatibleConstructor: () => compatibleConstructor,
  compatibleInstance: () => compatibleInstance,
  compatibleMessage: () => compatibleMessage,
  getConstructorName: () => getConstructorName,
  getMessage: () => getMessage
});
function isErrorInstance(obj) {
  return obj instanceof Error || Object.prototype.toString.call(obj) === "[object Error]";
}
__name(isErrorInstance, "isErrorInstance");
function isRegExp(obj) {
  return Object.prototype.toString.call(obj) === "[object RegExp]";
}
__name(isRegExp, "isRegExp");
function compatibleInstance(thrown, errorLike) {
  return isErrorInstance(errorLike) && thrown === errorLike;
}
__name(compatibleInstance, "compatibleInstance");
function compatibleConstructor(thrown, errorLike) {
  if (isErrorInstance(errorLike)) {
    return thrown.constructor === errorLike.constructor || thrown instanceof errorLike.constructor;
  } else if ((typeof errorLike === "object" || typeof errorLike === "function") && errorLike.prototype) {
    return thrown.constructor === errorLike || thrown instanceof errorLike;
  }
  return false;
}
__name(compatibleConstructor, "compatibleConstructor");
function compatibleMessage(thrown, errMatcher) {
  const comparisonString = typeof thrown === "string" ? thrown : thrown.message;
  if (comparisonString === undefined) {
    return false;
  }
  if (isRegExp(errMatcher)) {
    return errMatcher.test(comparisonString);
  } else if (typeof errMatcher === "string") {
    return comparisonString.indexOf(errMatcher) !== -1;
  }
  return false;
}
__name(compatibleMessage, "compatibleMessage");
function getConstructorName(errorLike) {
  let constructorName = errorLike;
  if (isErrorInstance(errorLike)) {
    constructorName = errorLike.constructor.name;
  } else if (typeof errorLike === "function") {
    constructorName = errorLike.name;
    if (constructorName === "") {
      const newConstructorName = new errorLike().name;
      constructorName = newConstructorName || constructorName;
    }
  }
  return constructorName;
}
__name(getConstructorName, "getConstructorName");
function getMessage(errorLike) {
  let msg = "";
  if (errorLike && errorLike.message) {
    msg = errorLike.message;
  } else if (typeof errorLike === "string") {
    msg = errorLike;
  }
  return msg;
}
__name(getMessage, "getMessage");
function flag(obj, key, value) {
  let flags = obj.__flags || (obj.__flags = /* @__PURE__ */ Object.create(null));
  if (arguments.length === 3) {
    flags[key] = value;
  } else {
    return flags[key];
  }
}
__name(flag, "flag");
function test(obj, args) {
  let negate = flag(obj, "negate"), expr = args[0];
  return negate ? !expr : expr;
}
__name(test, "test");
function type(obj) {
  if (typeof obj === "undefined") {
    return "undefined";
  }
  if (obj === null) {
    return "null";
  }
  const stringTag = obj[Symbol.toStringTag];
  if (typeof stringTag === "string") {
    return stringTag;
  }
  const type3 = Object.prototype.toString.call(obj).slice(8, -1);
  return type3;
}
__name(type, "type");
var canElideFrames = "captureStackTrace" in Error;
var _AssertionError = class _AssertionError extends Error {
  constructor(message = "Unspecified AssertionError", props, ssf) {
    super(message);
    __publicField(this, "message");
    this.message = message;
    if (canElideFrames) {
      Error.captureStackTrace(this, ssf || _AssertionError);
    }
    for (const key in props) {
      if (!(key in this)) {
        this[key] = props[key];
      }
    }
  }
  get name() {
    return "AssertionError";
  }
  get ok() {
    return false;
  }
  toJSON(stack) {
    return {
      ...this,
      name: this.name,
      message: this.message,
      ok: false,
      stack: stack !== false ? this.stack : undefined
    };
  }
};
__name(_AssertionError, "AssertionError");
var AssertionError = _AssertionError;
function expectTypes(obj, types) {
  let flagMsg = flag(obj, "message");
  let ssfi = flag(obj, "ssfi");
  flagMsg = flagMsg ? flagMsg + ": " : "";
  obj = flag(obj, "object");
  types = types.map(function(t) {
    return t.toLowerCase();
  });
  types.sort();
  let str = types.map(function(t, index) {
    let art = ~["a", "e", "i", "o", "u"].indexOf(t.charAt(0)) ? "an" : "a";
    let or = types.length > 1 && index === types.length - 1 ? "or " : "";
    return or + art + " " + t;
  }).join(", ");
  let objType = type(obj).toLowerCase();
  if (!types.some(function(expected) {
    return objType === expected;
  })) {
    throw new AssertionError(flagMsg + "object tested must be " + str + ", but " + objType + " given", undefined, ssfi);
  }
}
__name(expectTypes, "expectTypes");
function getActual(obj, args) {
  return args.length > 4 ? args[4] : obj._obj;
}
__name(getActual, "getActual");
var ansiColors = {
  bold: ["1", "22"],
  dim: ["2", "22"],
  italic: ["3", "23"],
  underline: ["4", "24"],
  inverse: ["7", "27"],
  hidden: ["8", "28"],
  strike: ["9", "29"],
  black: ["30", "39"],
  red: ["31", "39"],
  green: ["32", "39"],
  yellow: ["33", "39"],
  blue: ["34", "39"],
  magenta: ["35", "39"],
  cyan: ["36", "39"],
  white: ["37", "39"],
  brightblack: ["30;1", "39"],
  brightred: ["31;1", "39"],
  brightgreen: ["32;1", "39"],
  brightyellow: ["33;1", "39"],
  brightblue: ["34;1", "39"],
  brightmagenta: ["35;1", "39"],
  brightcyan: ["36;1", "39"],
  brightwhite: ["37;1", "39"],
  grey: ["90", "39"]
};
var styles = {
  special: "cyan",
  number: "yellow",
  bigint: "yellow",
  boolean: "yellow",
  undefined: "grey",
  null: "bold",
  string: "green",
  symbol: "green",
  date: "magenta",
  regexp: "red"
};
var truncator = "…";
function colorise(value, styleType) {
  const color = ansiColors[styles[styleType]] || ansiColors[styleType] || "";
  if (!color) {
    return String(value);
  }
  return `\x1B[${color[0]}m${String(value)}\x1B[${color[1]}m`;
}
__name(colorise, "colorise");
function normaliseOptions({
  showHidden = false,
  depth = 2,
  colors = false,
  customInspect = true,
  showProxy = false,
  maxArrayLength = Infinity,
  breakLength = Infinity,
  seen = [],
  truncate: truncate2 = Infinity,
  stylize = String
} = {}, inspect3) {
  const options = {
    showHidden: Boolean(showHidden),
    depth: Number(depth),
    colors: Boolean(colors),
    customInspect: Boolean(customInspect),
    showProxy: Boolean(showProxy),
    maxArrayLength: Number(maxArrayLength),
    breakLength: Number(breakLength),
    truncate: Number(truncate2),
    seen,
    inspect: inspect3,
    stylize
  };
  if (options.colors) {
    options.stylize = colorise;
  }
  return options;
}
__name(normaliseOptions, "normaliseOptions");
function isHighSurrogate(char) {
  return char >= "\uD800" && char <= "\uDBFF";
}
__name(isHighSurrogate, "isHighSurrogate");
function truncate(string, length, tail = truncator) {
  string = String(string);
  const tailLength = tail.length;
  const stringLength = string.length;
  if (tailLength > length && stringLength > tailLength) {
    return tail;
  }
  if (stringLength > length && stringLength > tailLength) {
    let end = length - tailLength;
    if (end > 0 && isHighSurrogate(string[end - 1])) {
      end = end - 1;
    }
    return `${string.slice(0, end)}${tail}`;
  }
  return string;
}
__name(truncate, "truncate");
function inspectList(list, options, inspectItem, separator = ", ") {
  inspectItem = inspectItem || options.inspect;
  const size = list.length;
  if (size === 0)
    return "";
  const originalLength = options.truncate;
  let output = "";
  let peek = "";
  let truncated = "";
  for (let i = 0;i < size; i += 1) {
    const last = i + 1 === list.length;
    const secondToLast = i + 2 === list.length;
    truncated = `${truncator}(${list.length - i})`;
    const value = list[i];
    options.truncate = originalLength - output.length - (last ? 0 : separator.length);
    const string = peek || inspectItem(value, options) + (last ? "" : separator);
    const nextLength = output.length + string.length;
    const truncatedLength = nextLength + truncated.length;
    if (last && nextLength > originalLength && output.length + truncated.length <= originalLength) {
      break;
    }
    if (!last && !secondToLast && truncatedLength > originalLength) {
      break;
    }
    peek = last ? "" : inspectItem(list[i + 1], options) + (secondToLast ? "" : separator);
    if (!last && secondToLast && truncatedLength > originalLength && nextLength + peek.length > originalLength) {
      break;
    }
    output += string;
    if (!last && !secondToLast && nextLength + peek.length >= originalLength) {
      truncated = `${truncator}(${list.length - i - 1})`;
      break;
    }
    truncated = "";
  }
  return `${output}${truncated}`;
}
__name(inspectList, "inspectList");
function quoteComplexKey(key) {
  if (key.match(/^[a-zA-Z_][a-zA-Z_0-9]*$/)) {
    return key;
  }
  return JSON.stringify(key).replace(/'/g, "\\'").replace(/\\"/g, '"').replace(/(^"|"$)/g, "'");
}
__name(quoteComplexKey, "quoteComplexKey");
function inspectProperty([key, value], options) {
  options.truncate -= 2;
  if (typeof key === "string") {
    key = quoteComplexKey(key);
  } else if (typeof key !== "number") {
    key = `[${options.inspect(key, options)}]`;
  }
  options.truncate -= key.length;
  value = options.inspect(value, options);
  return `${key}: ${value}`;
}
__name(inspectProperty, "inspectProperty");
function inspectArray(array, options) {
  const nonIndexProperties = Object.keys(array).slice(array.length);
  if (!array.length && !nonIndexProperties.length)
    return "[]";
  options.truncate -= 4;
  const listContents = inspectList(array, options);
  options.truncate -= listContents.length;
  let propertyContents = "";
  if (nonIndexProperties.length) {
    propertyContents = inspectList(nonIndexProperties.map((key) => [key, array[key]]), options, inspectProperty);
  }
  return `[ ${listContents}${propertyContents ? `, ${propertyContents}` : ""} ]`;
}
__name(inspectArray, "inspectArray");
var getArrayName = /* @__PURE__ */ __name((array) => {
  if (typeof Buffer === "function" && array instanceof Buffer) {
    return "Buffer";
  }
  if (array[Symbol.toStringTag]) {
    return array[Symbol.toStringTag];
  }
  return array.constructor.name;
}, "getArrayName");
function inspectTypedArray(array, options) {
  const name = getArrayName(array);
  options.truncate -= name.length + 4;
  const nonIndexProperties = Object.keys(array).slice(array.length);
  if (!array.length && !nonIndexProperties.length)
    return `${name}[]`;
  let output = "";
  for (let i = 0;i < array.length; i++) {
    const string = `${options.stylize(truncate(array[i], options.truncate), "number")}${i === array.length - 1 ? "" : ", "}`;
    options.truncate -= string.length;
    if (array[i] !== array.length && options.truncate <= 3) {
      output += `${truncator}(${array.length - array[i] + 1})`;
      break;
    }
    output += string;
  }
  let propertyContents = "";
  if (nonIndexProperties.length) {
    propertyContents = inspectList(nonIndexProperties.map((key) => [key, array[key]]), options, inspectProperty);
  }
  return `${name}[ ${output}${propertyContents ? `, ${propertyContents}` : ""} ]`;
}
__name(inspectTypedArray, "inspectTypedArray");
function inspectDate(dateObject, options) {
  const stringRepresentation = dateObject.toJSON();
  if (stringRepresentation === null) {
    return "Invalid Date";
  }
  const split = stringRepresentation.split("T");
  const date = split[0];
  return options.stylize(`${date}T${truncate(split[1], options.truncate - date.length - 1)}`, "date");
}
__name(inspectDate, "inspectDate");
function inspectFunction(func, options) {
  const functionType = func[Symbol.toStringTag] || "Function";
  const name = func.name;
  if (!name) {
    return options.stylize(`[${functionType}]`, "special");
  }
  return options.stylize(`[${functionType} ${truncate(name, options.truncate - 11)}]`, "special");
}
__name(inspectFunction, "inspectFunction");
function inspectMapEntry([key, value], options) {
  options.truncate -= 4;
  key = options.inspect(key, options);
  options.truncate -= key.length;
  value = options.inspect(value, options);
  return `${key} => ${value}`;
}
__name(inspectMapEntry, "inspectMapEntry");
function mapToEntries(map) {
  const entries = [];
  map.forEach((value, key) => {
    entries.push([key, value]);
  });
  return entries;
}
__name(mapToEntries, "mapToEntries");
function inspectMap(map, options) {
  if (map.size === 0)
    return "Map{}";
  options.truncate -= 7;
  return `Map{ ${inspectList(mapToEntries(map), options, inspectMapEntry)} }`;
}
__name(inspectMap, "inspectMap");
var isNaN2 = Number.isNaN || ((i) => i !== i);
function inspectNumber(number, options) {
  if (isNaN2(number)) {
    return options.stylize("NaN", "number");
  }
  if (number === Infinity) {
    return options.stylize("Infinity", "number");
  }
  if (number === -Infinity) {
    return options.stylize("-Infinity", "number");
  }
  if (number === 0) {
    return options.stylize(1 / number === Infinity ? "+0" : "-0", "number");
  }
  return options.stylize(truncate(String(number), options.truncate), "number");
}
__name(inspectNumber, "inspectNumber");
function inspectBigInt(number, options) {
  let nums = truncate(number.toString(), options.truncate - 1);
  if (nums !== truncator)
    nums += "n";
  return options.stylize(nums, "bigint");
}
__name(inspectBigInt, "inspectBigInt");
function inspectRegExp(value, options) {
  const flags = value.toString().split("/")[2];
  const sourceLength = options.truncate - (2 + flags.length);
  const source = value.source;
  return options.stylize(`/${truncate(source, sourceLength)}/${flags}`, "regexp");
}
__name(inspectRegExp, "inspectRegExp");
function arrayFromSet(set2) {
  const values = [];
  set2.forEach((value) => {
    values.push(value);
  });
  return values;
}
__name(arrayFromSet, "arrayFromSet");
function inspectSet(set2, options) {
  if (set2.size === 0)
    return "Set{}";
  options.truncate -= 7;
  return `Set{ ${inspectList(arrayFromSet(set2), options)} }`;
}
__name(inspectSet, "inspectSet");
var stringEscapeChars = new RegExp("['\\u0000-\\u001f\\u007f-\\u009f\\u00ad\\u0600-\\u0604\\u070f\\u17b4\\u17b5\\u200c-\\u200f\\u2028-\\u202f\\u2060-\\u206f\\ufeff\\ufff0-\\uffff]", "g");
var escapeCharacters = {
  "\b": "\\b",
  "\t": "\\t",
  "\n": "\\n",
  "\f": "\\f",
  "\r": "\\r",
  "'": "\\'",
  "\\": "\\\\"
};
var hex = 16;
var unicodeLength = 4;
function escape(char) {
  return escapeCharacters[char] || `\\u${`0000${char.charCodeAt(0).toString(hex)}`.slice(-unicodeLength)}`;
}
__name(escape, "escape");
function inspectString(string, options) {
  if (stringEscapeChars.test(string)) {
    string = string.replace(stringEscapeChars, escape);
  }
  return options.stylize(`'${truncate(string, options.truncate - 2)}'`, "string");
}
__name(inspectString, "inspectString");
function inspectSymbol(value) {
  if ("description" in Symbol.prototype) {
    return value.description ? `Symbol(${value.description})` : "Symbol()";
  }
  return value.toString();
}
__name(inspectSymbol, "inspectSymbol");
var getPromiseValue = /* @__PURE__ */ __name(() => "Promise{…}", "getPromiseValue");
var promise_default = getPromiseValue;
function inspectObject(object, options) {
  const properties = Object.getOwnPropertyNames(object);
  const symbols = Object.getOwnPropertySymbols ? Object.getOwnPropertySymbols(object) : [];
  if (properties.length === 0 && symbols.length === 0) {
    return "{}";
  }
  options.truncate -= 4;
  options.seen = options.seen || [];
  if (options.seen.includes(object)) {
    return "[Circular]";
  }
  options.seen.push(object);
  const propertyContents = inspectList(properties.map((key) => [key, object[key]]), options, inspectProperty);
  const symbolContents = inspectList(symbols.map((key) => [key, object[key]]), options, inspectProperty);
  options.seen.pop();
  let sep = "";
  if (propertyContents && symbolContents) {
    sep = ", ";
  }
  return `{ ${propertyContents}${sep}${symbolContents} }`;
}
__name(inspectObject, "inspectObject");
var toStringTag = typeof Symbol !== "undefined" && Symbol.toStringTag ? Symbol.toStringTag : false;
function inspectClass(value, options) {
  let name = "";
  if (toStringTag && toStringTag in value) {
    name = value[toStringTag];
  }
  name = name || value.constructor.name;
  if (!name || name === "_class") {
    name = "<Anonymous Class>";
  }
  options.truncate -= name.length;
  return `${name}${inspectObject(value, options)}`;
}
__name(inspectClass, "inspectClass");
function inspectArguments(args, options) {
  if (args.length === 0)
    return "Arguments[]";
  options.truncate -= 13;
  return `Arguments[ ${inspectList(args, options)} ]`;
}
__name(inspectArguments, "inspectArguments");
var errorKeys = [
  "stack",
  "line",
  "column",
  "name",
  "message",
  "fileName",
  "lineNumber",
  "columnNumber",
  "number",
  "description",
  "cause"
];
function inspectObject2(error, options) {
  const properties = Object.getOwnPropertyNames(error).filter((key) => errorKeys.indexOf(key) === -1);
  const name = error.name;
  options.truncate -= name.length;
  let message = "";
  if (typeof error.message === "string") {
    message = truncate(error.message, options.truncate);
  } else {
    properties.unshift("message");
  }
  message = message ? `: ${message}` : "";
  options.truncate -= message.length + 5;
  options.seen = options.seen || [];
  if (options.seen.includes(error)) {
    return "[Circular]";
  }
  options.seen.push(error);
  const propertyContents = inspectList(properties.map((key) => [key, error[key]]), options, inspectProperty);
  return `${name}${message}${propertyContents ? ` { ${propertyContents} }` : ""}`;
}
__name(inspectObject2, "inspectObject");
function inspectAttribute([key, value], options) {
  options.truncate -= 3;
  if (!value) {
    return `${options.stylize(String(key), "yellow")}`;
  }
  return `${options.stylize(String(key), "yellow")}=${options.stylize(`"${value}"`, "string")}`;
}
__name(inspectAttribute, "inspectAttribute");
function inspectNodeCollection(collection, options) {
  return inspectList(collection, options, inspectNode, `
`);
}
__name(inspectNodeCollection, "inspectNodeCollection");
function inspectNode(node, options) {
  switch (node.nodeType) {
    case 1:
      return inspectHTML(node, options);
    case 3:
      return options.inspect(node.data, options);
    default:
      return options.inspect(node, options);
  }
}
__name(inspectNode, "inspectNode");
function inspectHTML(element, options) {
  const properties = element.getAttributeNames();
  const name = element.tagName.toLowerCase();
  const head = options.stylize(`<${name}`, "special");
  const headClose = options.stylize(`>`, "special");
  const tail = options.stylize(`</${name}>`, "special");
  options.truncate -= name.length * 2 + 5;
  let propertyContents = "";
  if (properties.length > 0) {
    propertyContents += " ";
    propertyContents += inspectList(properties.map((key) => [key, element.getAttribute(key)]), options, inspectAttribute, " ");
  }
  options.truncate -= propertyContents.length;
  const truncate2 = options.truncate;
  let children = inspectNodeCollection(element.children, options);
  if (children && children.length > truncate2) {
    children = `${truncator}(${element.children.length})`;
  }
  return `${head}${propertyContents}${headClose}${children}${tail}`;
}
__name(inspectHTML, "inspectHTML");
var symbolsSupported = typeof Symbol === "function" && typeof Symbol.for === "function";
var chaiInspect = symbolsSupported ? /* @__PURE__ */ Symbol.for("chai/inspect") : "@@chai/inspect";
var nodeInspect = /* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom");
var constructorMap = /* @__PURE__ */ new WeakMap;
var stringTagMap = {};
var baseTypesMap = {
  undefined: /* @__PURE__ */ __name((value, options) => options.stylize("undefined", "undefined"), "undefined"),
  null: /* @__PURE__ */ __name((value, options) => options.stylize("null", "null"), "null"),
  boolean: /* @__PURE__ */ __name((value, options) => options.stylize(String(value), "boolean"), "boolean"),
  Boolean: /* @__PURE__ */ __name((value, options) => options.stylize(String(value), "boolean"), "Boolean"),
  number: inspectNumber,
  Number: inspectNumber,
  bigint: inspectBigInt,
  BigInt: inspectBigInt,
  string: inspectString,
  String: inspectString,
  function: inspectFunction,
  Function: inspectFunction,
  symbol: inspectSymbol,
  Symbol: inspectSymbol,
  Array: inspectArray,
  Date: inspectDate,
  Map: inspectMap,
  Set: inspectSet,
  RegExp: inspectRegExp,
  Promise: promise_default,
  WeakSet: /* @__PURE__ */ __name((value, options) => options.stylize("WeakSet{…}", "special"), "WeakSet"),
  WeakMap: /* @__PURE__ */ __name((value, options) => options.stylize("WeakMap{…}", "special"), "WeakMap"),
  Arguments: inspectArguments,
  Int8Array: inspectTypedArray,
  Uint8Array: inspectTypedArray,
  Uint8ClampedArray: inspectTypedArray,
  Int16Array: inspectTypedArray,
  Uint16Array: inspectTypedArray,
  Int32Array: inspectTypedArray,
  Uint32Array: inspectTypedArray,
  Float32Array: inspectTypedArray,
  Float64Array: inspectTypedArray,
  Generator: /* @__PURE__ */ __name(() => "", "Generator"),
  DataView: /* @__PURE__ */ __name(() => "", "DataView"),
  ArrayBuffer: /* @__PURE__ */ __name(() => "", "ArrayBuffer"),
  Error: inspectObject2,
  HTMLCollection: inspectNodeCollection,
  NodeList: inspectNodeCollection
};
var inspectCustom = /* @__PURE__ */ __name((value, options, type3, inspectFn) => {
  if (chaiInspect in value && typeof value[chaiInspect] === "function") {
    return value[chaiInspect](options);
  }
  if (nodeInspect in value && typeof value[nodeInspect] === "function") {
    return value[nodeInspect](options.depth, options, inspectFn);
  }
  if ("inspect" in value && typeof value.inspect === "function") {
    return value.inspect(options.depth, options);
  }
  if ("constructor" in value && constructorMap.has(value.constructor)) {
    return constructorMap.get(value.constructor)(value, options);
  }
  if (stringTagMap[type3]) {
    return stringTagMap[type3](value, options);
  }
  return "";
}, "inspectCustom");
var toString = Object.prototype.toString;
function inspect(value, opts = {}) {
  const options = normaliseOptions(opts, inspect);
  const { customInspect } = options;
  let type3 = value === null ? "null" : typeof value;
  if (type3 === "object") {
    type3 = toString.call(value).slice(8, -1);
  }
  if (type3 in baseTypesMap) {
    return baseTypesMap[type3](value, options);
  }
  if (customInspect && value) {
    const output = inspectCustom(value, options, type3, inspect);
    if (output) {
      if (typeof output === "string")
        return output;
      return inspect(output, options);
    }
  }
  const proto = value ? Object.getPrototypeOf(value) : false;
  if (proto === Object.prototype || proto === null) {
    return inspectObject(value, options);
  }
  if (value && typeof HTMLElement === "function" && value instanceof HTMLElement) {
    return inspectHTML(value, options);
  }
  if ("constructor" in value) {
    if (value.constructor !== Object) {
      return inspectClass(value, options);
    }
    return inspectObject(value, options);
  }
  if (value === Object(value)) {
    return inspectObject(value, options);
  }
  return options.stylize(String(value), type3);
}
__name(inspect, "inspect");
var config = {
  includeStack: false,
  showDiff: true,
  truncateThreshold: 40,
  useProxy: true,
  proxyExcludedKeys: ["then", "catch", "inspect", "toJSON"],
  deepEqual: null
};
function inspect2(obj, showHidden, depth, colors) {
  let options = {
    colors,
    depth: typeof depth === "undefined" ? 2 : depth,
    showHidden,
    truncate: config.truncateThreshold ? config.truncateThreshold : Infinity
  };
  return inspect(obj, options);
}
__name(inspect2, "inspect");
function objDisplay(obj) {
  let str = inspect2(obj), type3 = Object.prototype.toString.call(obj);
  if (config.truncateThreshold && str.length >= config.truncateThreshold) {
    if (type3 === "[object Function]") {
      const objAsFunction = obj;
      return !objAsFunction.name || objAsFunction.name === "" ? "[Function]" : "[Function: " + objAsFunction.name + "]";
    } else if (type3 === "[object Array]") {
      const objAsArray = obj;
      return "[ Array(" + objAsArray.length + ") ]";
    } else if (type3 === "[object Object]") {
      const objAsObject = obj;
      let keys = Object.keys(objAsObject), kstr = keys.length > 2 ? keys.splice(0, 2).join(", ") + ", ..." : keys.join(", ");
      return "{ Object (" + kstr + ") }";
    } else {
      return str;
    }
  } else {
    return str;
  }
}
__name(objDisplay, "objDisplay");
function getMessage2(obj, args) {
  let negate = flag(obj, "negate");
  let val = flag(obj, "object");
  let expected = args[3];
  let actual = getActual(obj, args);
  let rawMsg = negate ? args[2] : args[1];
  let flagMsg = flag(obj, "message");
  if (typeof rawMsg === "function")
    rawMsg = rawMsg();
  const template = rawMsg || "";
  const msg = template.replace(/#\{(this|act|exp)\}/g, function(_, tag) {
    if (tag === "this") {
      return objDisplay(val);
    }
    if (tag === "act") {
      return objDisplay(actual);
    }
    return objDisplay(expected);
  });
  return flagMsg ? flagMsg + ": " + msg : msg;
}
__name(getMessage2, "getMessage");
function transferFlags(source, object, includeAll) {
  const sourceWithFlags = source;
  const objWithFlags = object;
  let flags = sourceWithFlags.__flags || (sourceWithFlags.__flags = /* @__PURE__ */ Object.create(null));
  const objFlags = objWithFlags.__flags || (objWithFlags.__flags = /* @__PURE__ */ Object.create(null));
  includeAll = arguments.length === 3 ? includeAll : true;
  for (let flag3 in flags) {
    if (includeAll || flag3 !== "object" && flag3 !== "ssfi" && flag3 !== "lockSsfi" && flag3 != "message") {
      objFlags[flag3] = flags[flag3];
    }
  }
}
__name(transferFlags, "transferFlags");
function type2(obj) {
  if (typeof obj === "undefined") {
    return "undefined";
  }
  if (obj === null) {
    return "null";
  }
  const stringTag = obj[Symbol.toStringTag];
  if (typeof stringTag === "string") {
    return stringTag;
  }
  const sliceStart = 8;
  const sliceEnd = -1;
  return Object.prototype.toString.call(obj).slice(sliceStart, sliceEnd);
}
__name(type2, "type");
function FakeMap() {
  this._key = "chai/deep-eql__" + Math.random() + Date.now();
}
__name(FakeMap, "FakeMap");
FakeMap.prototype = {
  get: /* @__PURE__ */ __name(function get(key) {
    return key[this._key];
  }, "get"),
  set: /* @__PURE__ */ __name(function set(key, value) {
    if (Object.isExtensible(key)) {
      Object.defineProperty(key, this._key, {
        value,
        configurable: true
      });
    }
  }, "set")
};
var MemoizeMap = typeof WeakMap === "function" ? WeakMap : FakeMap;
function memoizeCompare(leftHandOperand, rightHandOperand, memoizeMap) {
  if (!memoizeMap || isPrimitive(leftHandOperand) || isPrimitive(rightHandOperand)) {
    return null;
  }
  var leftHandMap = memoizeMap.get(leftHandOperand);
  if (leftHandMap) {
    var result = leftHandMap.get(rightHandOperand);
    if (typeof result === "boolean") {
      return result;
    }
  }
  return null;
}
__name(memoizeCompare, "memoizeCompare");
function memoizeSet(leftHandOperand, rightHandOperand, memoizeMap, result) {
  if (!memoizeMap || isPrimitive(leftHandOperand) || isPrimitive(rightHandOperand)) {
    return;
  }
  var leftHandMap = memoizeMap.get(leftHandOperand);
  if (leftHandMap) {
    leftHandMap.set(rightHandOperand, result);
  } else {
    leftHandMap = new MemoizeMap;
    leftHandMap.set(rightHandOperand, result);
    memoizeMap.set(leftHandOperand, leftHandMap);
  }
}
__name(memoizeSet, "memoizeSet");
var deep_eql_default = deepEqual;
function deepEqual(leftHandOperand, rightHandOperand, options) {
  if (options && options.comparator) {
    return extensiveDeepEqual(leftHandOperand, rightHandOperand, options);
  }
  var simpleResult = simpleEqual(leftHandOperand, rightHandOperand);
  if (simpleResult !== null) {
    return simpleResult;
  }
  return extensiveDeepEqual(leftHandOperand, rightHandOperand, options);
}
__name(deepEqual, "deepEqual");
function simpleEqual(leftHandOperand, rightHandOperand) {
  if (leftHandOperand === rightHandOperand) {
    return leftHandOperand !== 0 || 1 / leftHandOperand === 1 / rightHandOperand;
  }
  if (leftHandOperand !== leftHandOperand && rightHandOperand !== rightHandOperand) {
    return true;
  }
  if (isPrimitive(leftHandOperand) || isPrimitive(rightHandOperand)) {
    return false;
  }
  return null;
}
__name(simpleEqual, "simpleEqual");
function extensiveDeepEqual(leftHandOperand, rightHandOperand, options) {
  options = options || {};
  options.memoize = options.memoize === false ? false : options.memoize || new MemoizeMap;
  var comparator = options && options.comparator;
  var memoizeResultLeft = memoizeCompare(leftHandOperand, rightHandOperand, options.memoize);
  if (memoizeResultLeft !== null) {
    return memoizeResultLeft;
  }
  var memoizeResultRight = memoizeCompare(rightHandOperand, leftHandOperand, options.memoize);
  if (memoizeResultRight !== null) {
    return memoizeResultRight;
  }
  if (comparator) {
    var comparatorResult = comparator(leftHandOperand, rightHandOperand);
    if (comparatorResult === false || comparatorResult === true) {
      memoizeSet(leftHandOperand, rightHandOperand, options.memoize, comparatorResult);
      return comparatorResult;
    }
    var simpleResult = simpleEqual(leftHandOperand, rightHandOperand);
    if (simpleResult !== null) {
      return simpleResult;
    }
  }
  var leftHandType = type2(leftHandOperand);
  if (leftHandType !== type2(rightHandOperand)) {
    memoizeSet(leftHandOperand, rightHandOperand, options.memoize, false);
    return false;
  }
  memoizeSet(leftHandOperand, rightHandOperand, options.memoize, true);
  var result = extensiveDeepEqualByType(leftHandOperand, rightHandOperand, leftHandType, options);
  memoizeSet(leftHandOperand, rightHandOperand, options.memoize, result);
  return result;
}
__name(extensiveDeepEqual, "extensiveDeepEqual");
function extensiveDeepEqualByType(leftHandOperand, rightHandOperand, leftHandType, options) {
  switch (leftHandType) {
    case "String":
    case "Number":
    case "Boolean":
    case "Date":
      return deepEqual(leftHandOperand.valueOf(), rightHandOperand.valueOf());
    case "Promise":
    case "Symbol":
    case "function":
    case "WeakMap":
    case "WeakSet":
      return leftHandOperand === rightHandOperand;
    case "Error":
      return keysEqual(leftHandOperand, rightHandOperand, ["name", "message", "code"], options);
    case "Arguments":
    case "Int8Array":
    case "Uint8Array":
    case "Uint8ClampedArray":
    case "Int16Array":
    case "Uint16Array":
    case "Int32Array":
    case "Uint32Array":
    case "Float32Array":
    case "Float64Array":
    case "Array":
      return iterableEqual(leftHandOperand, rightHandOperand, options);
    case "RegExp":
      return regexpEqual(leftHandOperand, rightHandOperand);
    case "Generator":
      return generatorEqual(leftHandOperand, rightHandOperand, options);
    case "DataView":
      return iterableEqual(new Uint8Array(leftHandOperand.buffer), new Uint8Array(rightHandOperand.buffer), options);
    case "ArrayBuffer":
      return iterableEqual(new Uint8Array(leftHandOperand), new Uint8Array(rightHandOperand), options);
    case "Set":
      return entriesEqual(leftHandOperand, rightHandOperand, options);
    case "Map":
      return entriesEqual(leftHandOperand, rightHandOperand, options);
    case "Temporal.PlainDate":
    case "Temporal.PlainTime":
    case "Temporal.PlainDateTime":
    case "Temporal.Instant":
    case "Temporal.ZonedDateTime":
    case "Temporal.PlainYearMonth":
    case "Temporal.PlainMonthDay":
      return leftHandOperand.equals(rightHandOperand);
    case "Temporal.Duration":
      return leftHandOperand.total("nanoseconds") === rightHandOperand.total("nanoseconds");
    case "Temporal.TimeZone":
    case "Temporal.Calendar":
      return leftHandOperand.toString() === rightHandOperand.toString();
    default:
      return objectEqual(leftHandOperand, rightHandOperand, options);
  }
}
__name(extensiveDeepEqualByType, "extensiveDeepEqualByType");
function regexpEqual(leftHandOperand, rightHandOperand) {
  return leftHandOperand.toString() === rightHandOperand.toString();
}
__name(regexpEqual, "regexpEqual");
function entriesEqual(leftHandOperand, rightHandOperand, options) {
  try {
    if (leftHandOperand.size !== rightHandOperand.size) {
      return false;
    }
    if (leftHandOperand.size === 0) {
      return true;
    }
  } catch (sizeError) {
    return false;
  }
  var leftHandItems = [];
  var rightHandItems = [];
  leftHandOperand.forEach(/* @__PURE__ */ __name(function gatherEntries(key, value) {
    leftHandItems.push([key, value]);
  }, "gatherEntries"));
  rightHandOperand.forEach(/* @__PURE__ */ __name(function gatherEntries(key, value) {
    rightHandItems.push([key, value]);
  }, "gatherEntries"));
  return iterableEqual(leftHandItems.sort(), rightHandItems.sort(), options);
}
__name(entriesEqual, "entriesEqual");
function iterableEqual(leftHandOperand, rightHandOperand, options) {
  var length = leftHandOperand.length;
  if (length !== rightHandOperand.length) {
    return false;
  }
  if (length === 0) {
    return true;
  }
  var index = -1;
  while (++index < length) {
    if (deepEqual(leftHandOperand[index], rightHandOperand[index], options) === false) {
      return false;
    }
  }
  return true;
}
__name(iterableEqual, "iterableEqual");
function generatorEqual(leftHandOperand, rightHandOperand, options) {
  return iterableEqual(getGeneratorEntries(leftHandOperand), getGeneratorEntries(rightHandOperand), options);
}
__name(generatorEqual, "generatorEqual");
function hasIteratorFunction(target) {
  return typeof Symbol !== "undefined" && typeof target === "object" && typeof Symbol.iterator !== "undefined" && typeof target[Symbol.iterator] === "function";
}
__name(hasIteratorFunction, "hasIteratorFunction");
function getIteratorEntries(target) {
  if (hasIteratorFunction(target)) {
    try {
      return getGeneratorEntries(target[Symbol.iterator]());
    } catch (iteratorError) {
      return [];
    }
  }
  return [];
}
__name(getIteratorEntries, "getIteratorEntries");
function getGeneratorEntries(generator) {
  var generatorResult = generator.next();
  var accumulator = [generatorResult.value];
  while (generatorResult.done === false) {
    generatorResult = generator.next();
    accumulator.push(generatorResult.value);
  }
  return accumulator;
}
__name(getGeneratorEntries, "getGeneratorEntries");
function getEnumerableKeys(target) {
  var keys = [];
  for (var key in target) {
    keys.push(key);
  }
  return keys;
}
__name(getEnumerableKeys, "getEnumerableKeys");
function getEnumerableSymbols(target) {
  var keys = [];
  var allKeys = Object.getOwnPropertySymbols(target);
  for (var i = 0;i < allKeys.length; i += 1) {
    var key = allKeys[i];
    if (Object.getOwnPropertyDescriptor(target, key).enumerable) {
      keys.push(key);
    }
  }
  return keys;
}
__name(getEnumerableSymbols, "getEnumerableSymbols");
function keysEqual(leftHandOperand, rightHandOperand, keys, options) {
  var length = keys.length;
  if (length === 0) {
    return true;
  }
  for (var i = 0;i < length; i += 1) {
    if (deepEqual(leftHandOperand[keys[i]], rightHandOperand[keys[i]], options) === false) {
      return false;
    }
  }
  return true;
}
__name(keysEqual, "keysEqual");
function objectEqual(leftHandOperand, rightHandOperand, options) {
  var leftHandKeys = getEnumerableKeys(leftHandOperand);
  var rightHandKeys = getEnumerableKeys(rightHandOperand);
  var leftHandSymbols = getEnumerableSymbols(leftHandOperand);
  var rightHandSymbols = getEnumerableSymbols(rightHandOperand);
  leftHandKeys = leftHandKeys.concat(leftHandSymbols);
  rightHandKeys = rightHandKeys.concat(rightHandSymbols);
  if (leftHandKeys.length && leftHandKeys.length === rightHandKeys.length) {
    if (iterableEqual(mapSymbols(leftHandKeys).sort(), mapSymbols(rightHandKeys).sort()) === false) {
      return false;
    }
    return keysEqual(leftHandOperand, rightHandOperand, leftHandKeys, options);
  }
  var leftHandEntries = getIteratorEntries(leftHandOperand);
  var rightHandEntries = getIteratorEntries(rightHandOperand);
  if (leftHandEntries.length && leftHandEntries.length === rightHandEntries.length) {
    leftHandEntries.sort();
    rightHandEntries.sort();
    return iterableEqual(leftHandEntries, rightHandEntries, options);
  }
  if (leftHandKeys.length === 0 && leftHandEntries.length === 0 && rightHandKeys.length === 0 && rightHandEntries.length === 0) {
    return true;
  }
  return false;
}
__name(objectEqual, "objectEqual");
function isPrimitive(value) {
  return value === null || typeof value !== "object";
}
__name(isPrimitive, "isPrimitive");
function mapSymbols(arr) {
  return arr.map(/* @__PURE__ */ __name(function mapSymbol(entry) {
    if (typeof entry === "symbol") {
      return entry.toString();
    }
    return entry;
  }, "mapSymbol"));
}
__name(mapSymbols, "mapSymbols");
function hasProperty(obj, name) {
  if (typeof obj === "undefined" || obj === null) {
    return false;
  }
  return name in Object(obj);
}
__name(hasProperty, "hasProperty");
function parsePath(path) {
  const str = path.replace(/([^\\])\[/g, "$1.[");
  const parts = str.match(/(\\\.|[^.]+?)+/g);
  return parts.map((value) => {
    if (value === "constructor" || value === "__proto__" || value === "prototype") {
      return {};
    }
    const regexp = /^\[(\d+)\]$/;
    const mArr = regexp.exec(value);
    let parsed = null;
    if (mArr) {
      parsed = { i: parseFloat(mArr[1]) };
    } else {
      parsed = { p: value.replace(/\\([.[\]])/g, "$1") };
    }
    return parsed;
  });
}
__name(parsePath, "parsePath");
function internalGetPathValue(obj, parsed, pathDepth) {
  let temporaryValue = obj;
  let res = null;
  pathDepth = typeof pathDepth === "undefined" ? parsed.length : pathDepth;
  for (let i = 0;i < pathDepth; i++) {
    const part = parsed[i];
    if (temporaryValue) {
      if (typeof part.p === "undefined") {
        temporaryValue = temporaryValue[part.i];
      } else {
        temporaryValue = temporaryValue[part.p];
      }
      if (i === pathDepth - 1) {
        res = temporaryValue;
      }
    }
  }
  return res;
}
__name(internalGetPathValue, "internalGetPathValue");
function getPathInfo(obj, path) {
  const parsed = parsePath(path);
  const last = parsed[parsed.length - 1];
  const info = {
    parent: parsed.length > 1 ? internalGetPathValue(obj, parsed, parsed.length - 1) : obj,
    name: last.p || last.i,
    value: internalGetPathValue(obj, parsed)
  };
  info.exists = hasProperty(info.parent, info.name);
  return info;
}
__name(getPathInfo, "getPathInfo");
var _Assertion = class _Assertion {
  constructor(obj, msg, ssfi, lockSsfi) {
    __publicField(this, "__flags", {});
    flag(this, "ssfi", ssfi || _Assertion);
    flag(this, "lockSsfi", lockSsfi);
    flag(this, "object", obj);
    flag(this, "message", msg);
    flag(this, "eql", config.deepEqual || deep_eql_default);
    return proxify(this);
  }
  static get includeStack() {
    console.warn("Assertion.includeStack is deprecated, use chai.config.includeStack instead.");
    return config.includeStack;
  }
  static set includeStack(value) {
    console.warn("Assertion.includeStack is deprecated, use chai.config.includeStack instead.");
    config.includeStack = value;
  }
  static get showDiff() {
    console.warn("Assertion.showDiff is deprecated, use chai.config.showDiff instead.");
    return config.showDiff;
  }
  static set showDiff(value) {
    console.warn("Assertion.showDiff is deprecated, use chai.config.showDiff instead.");
    config.showDiff = value;
  }
  static addProperty(name, fn) {
    addProperty(this.prototype, name, fn);
  }
  static addMethod(name, fn) {
    addMethod(this.prototype, name, fn);
  }
  static addChainableMethod(name, fn, chainingBehavior) {
    addChainableMethod(this.prototype, name, fn, chainingBehavior);
  }
  static overwriteProperty(name, fn) {
    overwriteProperty(this.prototype, name, fn);
  }
  static overwriteMethod(name, fn) {
    overwriteMethod(this.prototype, name, fn);
  }
  static overwriteChainableMethod(name, fn, chainingBehavior) {
    overwriteChainableMethod(this.prototype, name, fn, chainingBehavior);
  }
  assert(_expr, msg, _negateMsg, expected, _actual, showDiff) {
    const ok = test(this, arguments);
    if (showDiff !== false)
      showDiff = true;
    if (expected === undefined && _actual === undefined)
      showDiff = false;
    if (config.showDiff !== true)
      showDiff = false;
    if (!ok) {
      msg = getMessage2(this, arguments);
      const actual = getActual(this, arguments);
      const assertionErrorObjectProperties = {
        actual,
        expected,
        showDiff
      };
      const operator = getOperator(this, arguments);
      if (operator) {
        assertionErrorObjectProperties.operator = operator;
      }
      throw new AssertionError(msg, assertionErrorObjectProperties, config.includeStack ? this.assert : flag(this, "ssfi"));
    }
  }
  get _obj() {
    return flag(this, "object");
  }
  set _obj(val) {
    flag(this, "object", val);
  }
};
__name(_Assertion, "Assertion");
var Assertion = _Assertion;
var events = new EventTarget;
var _PluginEvent = class _PluginEvent extends Event {
  constructor(type3, name, fn) {
    super(type3);
    this.name = String(name);
    this.fn = fn;
  }
};
__name(_PluginEvent, "PluginEvent");
var PluginEvent = _PluginEvent;
function isProxyEnabled() {
  return config.useProxy && typeof Proxy !== "undefined" && typeof Reflect !== "undefined";
}
__name(isProxyEnabled, "isProxyEnabled");
function addProperty(ctx, name, getter) {
  getter = getter === undefined ? function() {} : getter;
  Object.defineProperty(ctx, name, {
    get: /* @__PURE__ */ __name(function propertyGetter() {
      if (!isProxyEnabled() && !flag(this, "lockSsfi")) {
        flag(this, "ssfi", propertyGetter);
      }
      let result = getter.call(this);
      if (result !== undefined)
        return result;
      let newAssertion = new Assertion;
      transferFlags(this, newAssertion);
      return newAssertion;
    }, "propertyGetter"),
    configurable: true
  });
  events.dispatchEvent(new PluginEvent("addProperty", name, getter));
}
__name(addProperty, "addProperty");
var fnLengthDesc = Object.getOwnPropertyDescriptor(function() {}, "length");
function addLengthGuard(fn, assertionName, isChainable) {
  if (!fnLengthDesc?.configurable)
    return fn;
  Object.defineProperty(fn, "length", {
    get: /* @__PURE__ */ __name(function() {
      if (isChainable) {
        throw Error("Invalid Chai property: " + assertionName + '.length. Due to a compatibility issue, "length" cannot directly follow "' + assertionName + '". Use "' + assertionName + '.lengthOf" instead.');
      }
      throw Error("Invalid Chai property: " + assertionName + '.length. See docs for proper usage of "' + assertionName + '".');
    }, "get")
  });
  return fn;
}
__name(addLengthGuard, "addLengthGuard");
function getProperties(object) {
  let result = Object.getOwnPropertyNames(object);
  function addProperty2(property) {
    if (result.indexOf(property) === -1) {
      result.push(property);
    }
  }
  __name(addProperty2, "addProperty");
  let proto = Object.getPrototypeOf(object);
  while (proto !== null) {
    Object.getOwnPropertyNames(proto).forEach(addProperty2);
    proto = Object.getPrototypeOf(proto);
  }
  return result;
}
__name(getProperties, "getProperties");
var builtins = ["__flags", "__methods", "_obj", "assert"];
function proxify(obj, nonChainableMethodName) {
  if (!isProxyEnabled())
    return obj;
  return new Proxy(obj, {
    get: /* @__PURE__ */ __name(function proxyGetter(target, property) {
      if (typeof property === "string" && config.proxyExcludedKeys.indexOf(property) === -1 && !Reflect.has(target, property)) {
        if (nonChainableMethodName) {
          throw Error("Invalid Chai property: " + String(nonChainableMethodName) + "." + property + '. See docs for proper usage of "' + String(nonChainableMethodName) + '".');
        }
        let suggestion = null;
        let suggestionDistance = 4;
        getProperties(target).forEach(function(prop) {
          if (!Object.prototype.hasOwnProperty(prop) && builtins.indexOf(prop) === -1) {
            let dist = stringDistanceCapped(property, prop, suggestionDistance);
            if (dist < suggestionDistance) {
              suggestion = prop;
              suggestionDistance = dist;
            }
          }
        });
        if (suggestion !== null) {
          throw Error("Invalid Chai property: " + property + '. Did you mean "' + suggestion + '"?');
        } else {
          throw Error("Invalid Chai property: " + property);
        }
      }
      if (builtins.indexOf(property) === -1 && !flag(target, "lockSsfi")) {
        flag(target, "ssfi", proxyGetter);
      }
      return Reflect.get(target, property);
    }, "proxyGetter")
  });
}
__name(proxify, "proxify");
function stringDistanceCapped(strA, strB, cap) {
  if (Math.abs(strA.length - strB.length) >= cap) {
    return cap;
  }
  let memo = [];
  for (let i = 0;i <= strA.length; i++) {
    memo[i] = Array(strB.length + 1).fill(0);
    memo[i][0] = i;
  }
  for (let j = 0;j < strB.length; j++) {
    memo[0][j] = j;
  }
  for (let i = 1;i <= strA.length; i++) {
    let ch = strA.charCodeAt(i - 1);
    for (let j = 1;j <= strB.length; j++) {
      if (Math.abs(i - j) >= cap) {
        memo[i][j] = cap;
        continue;
      }
      memo[i][j] = Math.min(memo[i - 1][j] + 1, memo[i][j - 1] + 1, memo[i - 1][j - 1] + (ch === strB.charCodeAt(j - 1) ? 0 : 1));
    }
  }
  return memo[strA.length][strB.length];
}
__name(stringDistanceCapped, "stringDistanceCapped");
function addMethod(ctx, name, method) {
  let methodWrapper = /* @__PURE__ */ __name(function() {
    if (!flag(this, "lockSsfi")) {
      flag(this, "ssfi", methodWrapper);
    }
    let result = method.apply(this, arguments);
    if (result !== undefined)
      return result;
    let newAssertion = new Assertion;
    transferFlags(this, newAssertion);
    return newAssertion;
  }, "methodWrapper");
  addLengthGuard(methodWrapper, name, false);
  ctx[name] = proxify(methodWrapper, name);
  events.dispatchEvent(new PluginEvent("addMethod", name, method));
}
__name(addMethod, "addMethod");
function overwriteProperty(ctx, name, getter) {
  let _get = Object.getOwnPropertyDescriptor(ctx, name);
  let _super = /* @__PURE__ */ __name(function() {
    return;
  }, "_super");
  if (_get && typeof _get.get === "function")
    _super = _get.get;
  Object.defineProperty(ctx, name, {
    get: /* @__PURE__ */ __name(function overwritingPropertyGetter() {
      if (!isProxyEnabled() && !flag(this, "lockSsfi")) {
        flag(this, "ssfi", overwritingPropertyGetter);
      }
      let origLockSsfi = flag(this, "lockSsfi");
      flag(this, "lockSsfi", true);
      let result = getter(_super).call(this);
      flag(this, "lockSsfi", origLockSsfi);
      if (result !== undefined) {
        return result;
      }
      let newAssertion = new Assertion;
      transferFlags(this, newAssertion);
      return newAssertion;
    }, "overwritingPropertyGetter"),
    configurable: true
  });
}
__name(overwriteProperty, "overwriteProperty");
function overwriteMethod(ctx, name, method) {
  let _method = ctx[name];
  let _super = /* @__PURE__ */ __name(function() {
    throw new Error(String(name) + " is not a function");
  }, "_super");
  if (_method && typeof _method === "function")
    _super = _method;
  function overwritingMethodWrapper() {
    if (!flag(this, "lockSsfi")) {
      flag(this, "ssfi", overwritingMethodWrapper);
    }
    let origLockSsfi = flag(this, "lockSsfi");
    flag(this, "lockSsfi", true);
    let result = method(_super).apply(this, arguments);
    flag(this, "lockSsfi", origLockSsfi);
    if (result !== undefined) {
      return result;
    }
    let newAssertion = new Assertion;
    transferFlags(this, newAssertion);
    return newAssertion;
  }
  __name(overwritingMethodWrapper, "overwritingMethodWrapper");
  addLengthGuard(overwritingMethodWrapper, String(name), false);
  ctx[name] = proxify(overwritingMethodWrapper, name);
}
__name(overwriteMethod, "overwriteMethod");
var canSetPrototype = typeof Object.setPrototypeOf === "function";
var testFn = /* @__PURE__ */ __name(function() {}, "testFn");
var excludeNames = Object.getOwnPropertyNames(testFn).filter(function(name) {
  let propDesc = Object.getOwnPropertyDescriptor(testFn, name);
  if (typeof propDesc !== "object")
    return true;
  return !propDesc.configurable;
});
var call = Function.prototype.call;
var apply = Function.prototype.apply;
var _PluginAddChainableMethodEvent = class _PluginAddChainableMethodEvent extends PluginEvent {
  constructor(type3, name, fn, chainingBehavior) {
    super(type3, name, fn);
    this.chainingBehavior = chainingBehavior;
  }
};
__name(_PluginAddChainableMethodEvent, "PluginAddChainableMethodEvent");
var PluginAddChainableMethodEvent = _PluginAddChainableMethodEvent;
function addChainableMethod(ctx, name, method, chainingBehavior) {
  const ctxChainable = ctx;
  if (typeof chainingBehavior !== "function") {
    chainingBehavior = /* @__PURE__ */ __name(function() {}, "chainingBehavior");
  }
  let chainableBehavior = {
    method,
    chainingBehavior
  };
  if (!ctxChainable.__methods) {
    ctxChainable.__methods = {};
  }
  ctxChainable.__methods[name] = chainableBehavior;
  Object.defineProperty(ctx, name, {
    get: /* @__PURE__ */ __name(function chainableMethodGetter() {
      chainableBehavior.chainingBehavior.call(this);
      function chainableMethodWrapper(...args) {
        if (!flag(this, "lockSsfi")) {
          flag(this, "ssfi", chainableMethodWrapper);
        }
        let result = chainableBehavior.method.apply(this, args);
        if (result !== undefined) {
          return result;
        }
        let newAssertion = new Assertion;
        transferFlags(this, newAssertion);
        return newAssertion;
      }
      __name(chainableMethodWrapper, "chainableMethodWrapper");
      addLengthGuard(chainableMethodWrapper, name, true);
      if (canSetPrototype) {
        let prototype = Object.create(this);
        prototype.call = call;
        prototype.apply = apply;
        Object.setPrototypeOf(chainableMethodWrapper, prototype);
      } else {
        let asserterNames = Object.getOwnPropertyNames(ctx);
        asserterNames.forEach(function(asserterName) {
          if (excludeNames.indexOf(asserterName) !== -1) {
            return;
          }
          let pd = Object.getOwnPropertyDescriptor(ctx, asserterName);
          if (pd) {
            Object.defineProperty(chainableMethodWrapper, asserterName, pd);
          }
        });
      }
      transferFlags(this, chainableMethodWrapper);
      return proxify(chainableMethodWrapper);
    }, "chainableMethodGetter"),
    configurable: true
  });
  events.dispatchEvent(new PluginAddChainableMethodEvent("addChainableMethod", name, method, chainingBehavior));
}
__name(addChainableMethod, "addChainableMethod");
function overwriteChainableMethod(ctx, name, method, chainingBehavior) {
  let chainableBehavior = ctx.__methods[name];
  let _chainingBehavior = chainableBehavior.chainingBehavior;
  chainableBehavior.chainingBehavior = /* @__PURE__ */ __name(function overwritingChainableMethodGetter() {
    let result = chainingBehavior(_chainingBehavior).call(this);
    if (result !== undefined) {
      return result;
    }
    let newAssertion = new Assertion;
    transferFlags(this, newAssertion);
    return newAssertion;
  }, "overwritingChainableMethodGetter");
  let _method = chainableBehavior.method;
  chainableBehavior.method = /* @__PURE__ */ __name(function overwritingChainableMethodWrapper() {
    let result = method(_method).apply(this, arguments);
    if (result !== undefined) {
      return result;
    }
    let newAssertion = new Assertion;
    transferFlags(this, newAssertion);
    return newAssertion;
  }, "overwritingChainableMethodWrapper");
}
__name(overwriteChainableMethod, "overwriteChainableMethod");
function compareByInspect(a, b) {
  return inspect2(a) < inspect2(b) ? -1 : 1;
}
__name(compareByInspect, "compareByInspect");
function getOwnEnumerablePropertySymbols(obj) {
  if (typeof Object.getOwnPropertySymbols !== "function")
    return [];
  return Object.getOwnPropertySymbols(obj).filter(function(sym) {
    return Object.getOwnPropertyDescriptor(obj, sym)?.enumerable;
  });
}
__name(getOwnEnumerablePropertySymbols, "getOwnEnumerablePropertySymbols");
function getOwnEnumerableProperties(obj) {
  return Object.keys(obj).concat(getOwnEnumerablePropertySymbols(obj));
}
__name(getOwnEnumerableProperties, "getOwnEnumerableProperties");
var isNaN22 = Number.isNaN;
function isObjectType(obj) {
  let objectType = type(obj);
  let objectTypes = ["Array", "Object", "Function"];
  return objectTypes.indexOf(objectType) !== -1;
}
__name(isObjectType, "isObjectType");
function getOperator(obj, args) {
  let operator = flag(obj, "operator");
  let negate = flag(obj, "negate");
  let expected = args[3];
  let msg = negate ? args[2] : args[1];
  if (operator) {
    return String(operator);
  }
  if (typeof msg === "function")
    msg = msg();
  msg = msg || "";
  if (!msg) {
    return;
  }
  const msgString = String(msg);
  if (/\shave\s/.test(msgString)) {
    return;
  }
  let isObject = isObjectType(expected);
  if (/\snot\s/.test(msgString)) {
    return isObject ? "notDeepStrictEqual" : "notStrictEqual";
  }
  return isObject ? "deepStrictEqual" : "strictEqual";
}
__name(getOperator, "getOperator");
function getName(fn) {
  return fn.name;
}
__name(getName, "getName");
function isRegExp2(obj) {
  return Object.prototype.toString.call(obj) === "[object RegExp]";
}
__name(isRegExp2, "isRegExp");
function isNumeric(obj) {
  return ["Number", "BigInt"].includes(type(obj));
}
__name(isNumeric, "isNumeric");
var { flag: flag2 } = utils_exports;
[
  "to",
  "be",
  "been",
  "is",
  "and",
  "has",
  "have",
  "with",
  "that",
  "which",
  "at",
  "of",
  "same",
  "but",
  "does",
  "still",
  "also"
].forEach(function(chain) {
  Assertion.addProperty(chain);
});
Assertion.addProperty("not", function() {
  flag2(this, "negate", true);
});
Assertion.addProperty("deep", function() {
  flag2(this, "deep", true);
});
Assertion.addProperty("nested", function() {
  flag2(this, "nested", true);
});
Assertion.addProperty("own", function() {
  flag2(this, "own", true);
});
Assertion.addProperty("ordered", function() {
  flag2(this, "ordered", true);
});
Assertion.addProperty("any", function() {
  flag2(this, "any", true);
  flag2(this, "all", false);
});
Assertion.addProperty("all", function() {
  flag2(this, "all", true);
  flag2(this, "any", false);
});
var functionTypes = {
  function: [
    "function",
    "asyncfunction",
    "generatorfunction",
    "asyncgeneratorfunction"
  ],
  asyncfunction: ["asyncfunction", "asyncgeneratorfunction"],
  generatorfunction: ["generatorfunction", "asyncgeneratorfunction"],
  asyncgeneratorfunction: ["asyncgeneratorfunction"]
};
function an(type3, msg) {
  if (msg)
    flag2(this, "message", msg);
  type3 = type3.toLowerCase();
  let obj = flag2(this, "object"), article = ~["a", "e", "i", "o", "u"].indexOf(type3.charAt(0)) ? "an " : "a ";
  const detectedType = type(obj).toLowerCase();
  if (functionTypes["function"].includes(type3)) {
    this.assert(functionTypes[type3].includes(detectedType), "expected #{this} to be " + article + type3, "expected #{this} not to be " + article + type3);
  } else {
    this.assert(type3 === detectedType, "expected #{this} to be " + article + type3, "expected #{this} not to be " + article + type3);
  }
}
__name(an, "an");
Assertion.addChainableMethod("an", an);
Assertion.addChainableMethod("a", an);
function SameValueZero(a, b) {
  return isNaN22(a) && isNaN22(b) || a === b;
}
__name(SameValueZero, "SameValueZero");
function includeChainingBehavior() {
  flag2(this, "contains", true);
}
__name(includeChainingBehavior, "includeChainingBehavior");
function include(val, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), objType = type(obj).toLowerCase(), flagMsg = flag2(this, "message"), negate = flag2(this, "negate"), ssfi = flag2(this, "ssfi"), isDeep = flag2(this, "deep"), descriptor = isDeep ? "deep " : "", isEql = isDeep ? flag2(this, "eql") : SameValueZero;
  flagMsg = flagMsg ? flagMsg + ": " : "";
  let included = false;
  switch (objType) {
    case "string":
      included = obj.indexOf(val) !== -1;
      break;
    case "weakset":
      if (isDeep) {
        throw new AssertionError(flagMsg + "unable to use .deep.include with WeakSet", undefined, ssfi);
      }
      included = obj.has(val);
      break;
    case "map":
      obj.forEach(function(item) {
        included = included || isEql(item, val);
      });
      break;
    case "set":
      if (isDeep) {
        obj.forEach(function(item) {
          included = included || isEql(item, val);
        });
      } else {
        included = obj.has(val);
      }
      break;
    case "array":
      if (isDeep) {
        included = obj.some(function(item) {
          return isEql(item, val);
        });
      } else {
        included = obj.indexOf(val) !== -1;
      }
      break;
    default: {
      if (val !== Object(val)) {
        throw new AssertionError(flagMsg + "the given combination of arguments (" + objType + " and " + type(val).toLowerCase() + ") is invalid for this assertion. You can use an array, a map, an object, a set, a string, or a weakset instead of a " + type(val).toLowerCase(), undefined, ssfi);
      }
      let props = Object.keys(val);
      let firstErr = null;
      let numErrs = 0;
      props.forEach(function(prop) {
        let propAssertion = new Assertion(obj);
        transferFlags(this, propAssertion, true);
        flag2(propAssertion, "lockSsfi", true);
        if (!negate || props.length === 1) {
          propAssertion.property(prop, val[prop]);
          return;
        }
        try {
          propAssertion.property(prop, val[prop]);
        } catch (err) {
          if (!check_error_exports.compatibleConstructor(err, AssertionError)) {
            throw err;
          }
          if (firstErr === null)
            firstErr = err;
          numErrs++;
        }
      }, this);
      if (negate && props.length > 1 && numErrs === props.length) {
        throw firstErr;
      }
      return;
    }
  }
  this.assert(included, "expected #{this} to " + descriptor + "include " + inspect2(val), "expected #{this} to not " + descriptor + "include " + inspect2(val));
}
__name(include, "include");
Assertion.addChainableMethod("include", include, includeChainingBehavior);
Assertion.addChainableMethod("contain", include, includeChainingBehavior);
Assertion.addChainableMethod("contains", include, includeChainingBehavior);
Assertion.addChainableMethod("includes", include, includeChainingBehavior);
Assertion.addProperty("ok", function() {
  this.assert(flag2(this, "object"), "expected #{this} to be truthy", "expected #{this} to be falsy");
});
Assertion.addProperty("true", function() {
  this.assert(flag2(this, "object") === true, "expected #{this} to be true", "expected #{this} to be false", flag2(this, "negate") ? false : true);
});
Assertion.addProperty("numeric", function() {
  const object = flag2(this, "object");
  this.assert(["Number", "BigInt"].includes(type(object)), "expected #{this} to be numeric", "expected #{this} to not be numeric", flag2(this, "negate") ? false : true);
});
Assertion.addProperty("callable", function() {
  const val = flag2(this, "object");
  const ssfi = flag2(this, "ssfi");
  const message = flag2(this, "message");
  const msg = message ? `${message}: ` : "";
  const negate = flag2(this, "negate");
  const assertionMessage = negate ? `${msg}expected ${inspect2(val)} not to be a callable function` : `${msg}expected ${inspect2(val)} to be a callable function`;
  const isCallable = [
    "Function",
    "AsyncFunction",
    "GeneratorFunction",
    "AsyncGeneratorFunction"
  ].includes(type(val));
  if (isCallable && negate || !isCallable && !negate) {
    throw new AssertionError(assertionMessage, undefined, ssfi);
  }
});
Assertion.addProperty("false", function() {
  this.assert(flag2(this, "object") === false, "expected #{this} to be false", "expected #{this} to be true", flag2(this, "negate") ? true : false);
});
Assertion.addProperty("null", function() {
  this.assert(flag2(this, "object") === null, "expected #{this} to be null", "expected #{this} not to be null");
});
Assertion.addProperty("undefined", function() {
  this.assert(flag2(this, "object") === undefined, "expected #{this} to be undefined", "expected #{this} not to be undefined");
});
Assertion.addProperty("NaN", function() {
  this.assert(isNaN22(flag2(this, "object")), "expected #{this} to be NaN", "expected #{this} not to be NaN");
});
function assertExist() {
  let val = flag2(this, "object");
  this.assert(val !== null && val !== undefined, "expected #{this} to exist", "expected #{this} to not exist");
}
__name(assertExist, "assertExist");
Assertion.addProperty("exist", assertExist);
Assertion.addProperty("exists", assertExist);
Assertion.addProperty("empty", function() {
  let val = flag2(this, "object"), ssfi = flag2(this, "ssfi"), flagMsg = flag2(this, "message"), itemsCount;
  flagMsg = flagMsg ? flagMsg + ": " : "";
  switch (type(val).toLowerCase()) {
    case "array":
    case "string":
      itemsCount = val.length;
      break;
    case "map":
    case "set":
      itemsCount = val.size;
      break;
    case "weakmap":
    case "weakset":
      throw new AssertionError(flagMsg + ".empty was passed a weak collection", undefined, ssfi);
    case "function": {
      const msg = flagMsg + ".empty was passed a function " + getName(val);
      throw new AssertionError(msg.trim(), undefined, ssfi);
    }
    default:
      if (val !== Object(val)) {
        throw new AssertionError(flagMsg + ".empty was passed non-string primitive " + inspect2(val), undefined, ssfi);
      }
      itemsCount = Object.keys(val).length;
  }
  this.assert(itemsCount === 0, "expected #{this} to be empty", "expected #{this} not to be empty");
});
function checkArguments() {
  let obj = flag2(this, "object"), type3 = type(obj);
  this.assert(type3 === "Arguments", "expected #{this} to be arguments but got " + type3, "expected #{this} to not be arguments");
}
__name(checkArguments, "checkArguments");
Assertion.addProperty("arguments", checkArguments);
Assertion.addProperty("Arguments", checkArguments);
function assertEqual(val, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object");
  if (flag2(this, "deep")) {
    let prevLockSsfi = flag2(this, "lockSsfi");
    flag2(this, "lockSsfi", true);
    this.eql(val);
    flag2(this, "lockSsfi", prevLockSsfi);
  } else {
    this.assert(val === obj, "expected #{this} to equal #{exp}", "expected #{this} to not equal #{exp}", val, this._obj, true);
  }
}
__name(assertEqual, "assertEqual");
Assertion.addMethod("equal", assertEqual);
Assertion.addMethod("equals", assertEqual);
Assertion.addMethod("eq", assertEqual);
function assertEql(obj, msg) {
  if (msg)
    flag2(this, "message", msg);
  let eql = flag2(this, "eql");
  this.assert(eql(obj, flag2(this, "object")), "expected #{this} to deeply equal #{exp}", "expected #{this} to not deeply equal #{exp}", obj, this._obj, true);
}
__name(assertEql, "assertEql");
Assertion.addMethod("eql", assertEql);
Assertion.addMethod("eqls", assertEql);
function assertAbove(n, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), doLength = flag2(this, "doLength"), flagMsg = flag2(this, "message"), msgPrefix = flagMsg ? flagMsg + ": " : "", ssfi = flag2(this, "ssfi"), objType = type(obj).toLowerCase(), nType = type(n).toLowerCase();
  if (doLength && objType !== "map" && objType !== "set") {
    new Assertion(obj, flagMsg, ssfi, true).to.have.property("length");
  }
  if (!doLength && objType === "date" && nType !== "date") {
    throw new AssertionError(msgPrefix + "the argument to above must be a date", undefined, ssfi);
  } else if (!isNumeric(n) && (doLength || isNumeric(obj))) {
    throw new AssertionError(msgPrefix + "the argument to above must be a number", undefined, ssfi);
  } else if (!doLength && objType !== "date" && !isNumeric(obj)) {
    let printObj = objType === "string" ? "'" + obj + "'" : obj;
    throw new AssertionError(msgPrefix + "expected " + printObj + " to be a number or a date", undefined, ssfi);
  }
  if (doLength) {
    let descriptor = "length", itemsCount;
    if (objType === "map" || objType === "set") {
      descriptor = "size";
      itemsCount = obj.size;
    } else {
      itemsCount = obj.length;
    }
    this.assert(itemsCount > n, "expected #{this} to have a " + descriptor + " above #{exp} but got #{act}", "expected #{this} to not have a " + descriptor + " above #{exp}", n, itemsCount);
  } else {
    this.assert(obj > n, "expected #{this} to be above #{exp}", "expected #{this} to be at most #{exp}", n);
  }
}
__name(assertAbove, "assertAbove");
Assertion.addMethod("above", assertAbove);
Assertion.addMethod("gt", assertAbove);
Assertion.addMethod("greaterThan", assertAbove);
function assertLeast(n, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), doLength = flag2(this, "doLength"), flagMsg = flag2(this, "message"), msgPrefix = flagMsg ? flagMsg + ": " : "", ssfi = flag2(this, "ssfi"), objType = type(obj).toLowerCase(), nType = type(n).toLowerCase(), errorMessage, shouldThrow = true;
  if (doLength && objType !== "map" && objType !== "set") {
    new Assertion(obj, flagMsg, ssfi, true).to.have.property("length");
  }
  if (!doLength && objType === "date" && nType !== "date") {
    errorMessage = msgPrefix + "the argument to least must be a date";
  } else if (!isNumeric(n) && (doLength || isNumeric(obj))) {
    errorMessage = msgPrefix + "the argument to least must be a number";
  } else if (!doLength && objType !== "date" && !isNumeric(obj)) {
    let printObj = objType === "string" ? "'" + obj + "'" : obj;
    errorMessage = msgPrefix + "expected " + printObj + " to be a number or a date";
  } else {
    shouldThrow = false;
  }
  if (shouldThrow) {
    throw new AssertionError(errorMessage, undefined, ssfi);
  }
  if (doLength) {
    let descriptor = "length", itemsCount;
    if (objType === "map" || objType === "set") {
      descriptor = "size";
      itemsCount = obj.size;
    } else {
      itemsCount = obj.length;
    }
    this.assert(itemsCount >= n, "expected #{this} to have a " + descriptor + " at least #{exp} but got #{act}", "expected #{this} to have a " + descriptor + " below #{exp}", n, itemsCount);
  } else {
    this.assert(obj >= n, "expected #{this} to be at least #{exp}", "expected #{this} to be below #{exp}", n);
  }
}
__name(assertLeast, "assertLeast");
Assertion.addMethod("least", assertLeast);
Assertion.addMethod("gte", assertLeast);
Assertion.addMethod("greaterThanOrEqual", assertLeast);
function assertBelow(n, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), doLength = flag2(this, "doLength"), flagMsg = flag2(this, "message"), msgPrefix = flagMsg ? flagMsg + ": " : "", ssfi = flag2(this, "ssfi"), objType = type(obj).toLowerCase(), nType = type(n).toLowerCase(), errorMessage, shouldThrow = true;
  if (doLength && objType !== "map" && objType !== "set") {
    new Assertion(obj, flagMsg, ssfi, true).to.have.property("length");
  }
  if (!doLength && objType === "date" && nType !== "date") {
    errorMessage = msgPrefix + "the argument to below must be a date";
  } else if (!isNumeric(n) && (doLength || isNumeric(obj))) {
    errorMessage = msgPrefix + "the argument to below must be a number";
  } else if (!doLength && objType !== "date" && !isNumeric(obj)) {
    let printObj = objType === "string" ? "'" + obj + "'" : obj;
    errorMessage = msgPrefix + "expected " + printObj + " to be a number or a date";
  } else {
    shouldThrow = false;
  }
  if (shouldThrow) {
    throw new AssertionError(errorMessage, undefined, ssfi);
  }
  if (doLength) {
    let descriptor = "length", itemsCount;
    if (objType === "map" || objType === "set") {
      descriptor = "size";
      itemsCount = obj.size;
    } else {
      itemsCount = obj.length;
    }
    this.assert(itemsCount < n, "expected #{this} to have a " + descriptor + " below #{exp} but got #{act}", "expected #{this} to not have a " + descriptor + " below #{exp}", n, itemsCount);
  } else {
    this.assert(obj < n, "expected #{this} to be below #{exp}", "expected #{this} to be at least #{exp}", n);
  }
}
__name(assertBelow, "assertBelow");
Assertion.addMethod("below", assertBelow);
Assertion.addMethod("lt", assertBelow);
Assertion.addMethod("lessThan", assertBelow);
function assertMost(n, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), doLength = flag2(this, "doLength"), flagMsg = flag2(this, "message"), msgPrefix = flagMsg ? flagMsg + ": " : "", ssfi = flag2(this, "ssfi"), objType = type(obj).toLowerCase(), nType = type(n).toLowerCase(), errorMessage, shouldThrow = true;
  if (doLength && objType !== "map" && objType !== "set") {
    new Assertion(obj, flagMsg, ssfi, true).to.have.property("length");
  }
  if (!doLength && objType === "date" && nType !== "date") {
    errorMessage = msgPrefix + "the argument to most must be a date";
  } else if (!isNumeric(n) && (doLength || isNumeric(obj))) {
    errorMessage = msgPrefix + "the argument to most must be a number";
  } else if (!doLength && objType !== "date" && !isNumeric(obj)) {
    let printObj = objType === "string" ? "'" + obj + "'" : obj;
    errorMessage = msgPrefix + "expected " + printObj + " to be a number or a date";
  } else {
    shouldThrow = false;
  }
  if (shouldThrow) {
    throw new AssertionError(errorMessage, undefined, ssfi);
  }
  if (doLength) {
    let descriptor = "length", itemsCount;
    if (objType === "map" || objType === "set") {
      descriptor = "size";
      itemsCount = obj.size;
    } else {
      itemsCount = obj.length;
    }
    this.assert(itemsCount <= n, "expected #{this} to have a " + descriptor + " at most #{exp} but got #{act}", "expected #{this} to have a " + descriptor + " above #{exp}", n, itemsCount);
  } else {
    this.assert(obj <= n, "expected #{this} to be at most #{exp}", "expected #{this} to be above #{exp}", n);
  }
}
__name(assertMost, "assertMost");
Assertion.addMethod("most", assertMost);
Assertion.addMethod("lte", assertMost);
Assertion.addMethod("lessThanOrEqual", assertMost);
Assertion.addMethod("within", function(start, finish, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), doLength = flag2(this, "doLength"), flagMsg = flag2(this, "message"), msgPrefix = flagMsg ? flagMsg + ": " : "", ssfi = flag2(this, "ssfi"), objType = type(obj).toLowerCase(), startType = type(start).toLowerCase(), finishType = type(finish).toLowerCase(), errorMessage, shouldThrow = true, range = startType === "date" && finishType === "date" ? start.toISOString() + ".." + finish.toISOString() : start + ".." + finish;
  if (doLength && objType !== "map" && objType !== "set") {
    new Assertion(obj, flagMsg, ssfi, true).to.have.property("length");
  }
  if (!doLength && objType === "date" && (startType !== "date" || finishType !== "date")) {
    errorMessage = msgPrefix + "the arguments to within must be dates";
  } else if ((!isNumeric(start) || !isNumeric(finish)) && (doLength || isNumeric(obj))) {
    errorMessage = msgPrefix + "the arguments to within must be numbers";
  } else if (!doLength && objType !== "date" && !isNumeric(obj)) {
    let printObj = objType === "string" ? "'" + obj + "'" : obj;
    errorMessage = msgPrefix + "expected " + printObj + " to be a number or a date";
  } else {
    shouldThrow = false;
  }
  if (shouldThrow) {
    throw new AssertionError(errorMessage, undefined, ssfi);
  }
  if (doLength) {
    let descriptor = "length", itemsCount;
    if (objType === "map" || objType === "set") {
      descriptor = "size";
      itemsCount = obj.size;
    } else {
      itemsCount = obj.length;
    }
    this.assert(itemsCount >= start && itemsCount <= finish, "expected #{this} to have a " + descriptor + " within " + range, "expected #{this} to not have a " + descriptor + " within " + range);
  } else {
    this.assert(obj >= start && obj <= finish, "expected #{this} to be within " + range, "expected #{this} to not be within " + range);
  }
});
function assertInstanceOf(constructor, msg) {
  if (msg)
    flag2(this, "message", msg);
  let target = flag2(this, "object");
  let ssfi = flag2(this, "ssfi");
  let flagMsg = flag2(this, "message");
  let isInstanceOf;
  try {
    isInstanceOf = target instanceof constructor;
  } catch (err) {
    if (err instanceof TypeError) {
      flagMsg = flagMsg ? flagMsg + ": " : "";
      throw new AssertionError(flagMsg + "The instanceof assertion needs a constructor but " + type(constructor) + " was given.", undefined, ssfi);
    }
    throw err;
  }
  let name = getName(constructor);
  if (name == null) {
    name = "an unnamed constructor";
  }
  this.assert(isInstanceOf, "expected #{this} to be an instance of " + name, "expected #{this} to not be an instance of " + name);
}
__name(assertInstanceOf, "assertInstanceOf");
Assertion.addMethod("instanceof", assertInstanceOf);
Assertion.addMethod("instanceOf", assertInstanceOf);
function assertProperty(name, val, msg) {
  if (msg)
    flag2(this, "message", msg);
  let isNested = flag2(this, "nested"), isOwn = flag2(this, "own"), flagMsg = flag2(this, "message"), obj = flag2(this, "object"), ssfi = flag2(this, "ssfi"), nameType = typeof name;
  flagMsg = flagMsg ? flagMsg + ": " : "";
  if (isNested) {
    if (nameType !== "string") {
      throw new AssertionError(flagMsg + "the argument to property must be a string when using nested syntax", undefined, ssfi);
    }
  } else {
    if (nameType !== "string" && nameType !== "number" && nameType !== "symbol") {
      throw new AssertionError(flagMsg + "the argument to property must be a string, number, or symbol", undefined, ssfi);
    }
  }
  if (isNested && isOwn) {
    throw new AssertionError(flagMsg + 'The "nested" and "own" flags cannot be combined.', undefined, ssfi);
  }
  if (obj === null || obj === undefined) {
    throw new AssertionError(flagMsg + "Target cannot be null or undefined.", undefined, ssfi);
  }
  let isDeep = flag2(this, "deep"), negate = flag2(this, "negate"), pathInfo = isNested ? getPathInfo(obj, name) : null, value = isNested ? pathInfo.value : obj[name], isEql = isDeep ? flag2(this, "eql") : (val1, val2) => val1 === val2;
  let descriptor = "";
  if (isDeep)
    descriptor += "deep ";
  if (isOwn)
    descriptor += "own ";
  if (isNested)
    descriptor += "nested ";
  descriptor += "property ";
  let hasProperty2;
  if (isOwn)
    hasProperty2 = Object.prototype.hasOwnProperty.call(obj, name);
  else if (isNested)
    hasProperty2 = pathInfo.exists;
  else
    hasProperty2 = hasProperty(obj, name);
  if (!negate || arguments.length === 1) {
    this.assert(hasProperty2, "expected #{this} to have " + descriptor + inspect2(name), "expected #{this} to not have " + descriptor + inspect2(name));
  }
  if (arguments.length > 1) {
    this.assert(hasProperty2 && isEql(val, value), "expected #{this} to have " + descriptor + inspect2(name) + " of #{exp}, but got #{act}", "expected #{this} to not have " + descriptor + inspect2(name) + " of #{act}", val, value);
  }
  flag2(this, "object", value);
}
__name(assertProperty, "assertProperty");
Assertion.addMethod("property", assertProperty);
function assertOwnProperty(_name, _value, _msg) {
  flag2(this, "own", true);
  assertProperty.apply(this, arguments);
}
__name(assertOwnProperty, "assertOwnProperty");
Assertion.addMethod("ownProperty", assertOwnProperty);
Assertion.addMethod("haveOwnProperty", assertOwnProperty);
function assertOwnPropertyDescriptor(name, descriptor, msg) {
  if (typeof descriptor === "string") {
    msg = descriptor;
    descriptor = null;
  }
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object");
  let actualDescriptor = Object.getOwnPropertyDescriptor(Object(obj), name);
  let eql = flag2(this, "eql");
  if (actualDescriptor && descriptor) {
    this.assert(eql(descriptor, actualDescriptor), "expected the own property descriptor for " + inspect2(name) + " on #{this} to match " + inspect2(descriptor) + ", got " + inspect2(actualDescriptor), "expected the own property descriptor for " + inspect2(name) + " on #{this} to not match " + inspect2(descriptor), descriptor, actualDescriptor, true);
  } else {
    this.assert(actualDescriptor, "expected #{this} to have an own property descriptor for " + inspect2(name), "expected #{this} to not have an own property descriptor for " + inspect2(name));
  }
  flag2(this, "object", actualDescriptor);
}
__name(assertOwnPropertyDescriptor, "assertOwnPropertyDescriptor");
Assertion.addMethod("ownPropertyDescriptor", assertOwnPropertyDescriptor);
Assertion.addMethod("haveOwnPropertyDescriptor", assertOwnPropertyDescriptor);
function assertLengthChain() {
  flag2(this, "doLength", true);
}
__name(assertLengthChain, "assertLengthChain");
function assertLength(n, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), objType = type(obj).toLowerCase(), flagMsg = flag2(this, "message"), ssfi = flag2(this, "ssfi"), descriptor = "length", itemsCount;
  switch (objType) {
    case "map":
    case "set":
      descriptor = "size";
      itemsCount = obj.size;
      break;
    default:
      new Assertion(obj, flagMsg, ssfi, true).to.have.property("length");
      itemsCount = obj.length;
  }
  this.assert(itemsCount == n, "expected #{this} to have a " + descriptor + " of #{exp} but got #{act}", "expected #{this} to not have a " + descriptor + " of #{act}", n, itemsCount);
}
__name(assertLength, "assertLength");
Assertion.addChainableMethod("length", assertLength, assertLengthChain);
Assertion.addChainableMethod("lengthOf", assertLength, assertLengthChain);
function assertMatch(re, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object");
  this.assert(re.exec(obj), "expected #{this} to match " + re, "expected #{this} not to match " + re);
}
__name(assertMatch, "assertMatch");
Assertion.addMethod("match", assertMatch);
Assertion.addMethod("matches", assertMatch);
Assertion.addMethod("string", function(str, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), flagMsg = flag2(this, "message"), ssfi = flag2(this, "ssfi");
  new Assertion(obj, flagMsg, ssfi, true).is.a("string");
  this.assert(~obj.indexOf(str), "expected #{this} to contain " + inspect2(str), "expected #{this} to not contain " + inspect2(str));
});
function assertKeys(keys) {
  let obj = flag2(this, "object"), objType = type(obj), keysType = type(keys), ssfi = flag2(this, "ssfi"), isDeep = flag2(this, "deep"), str, deepStr = "", actual, ok = true, flagMsg = flag2(this, "message");
  flagMsg = flagMsg ? flagMsg + ": " : "";
  let mixedArgsMsg = flagMsg + "when testing keys against an object or an array you must give a single Array|Object|String argument or multiple String arguments";
  if (objType === "Map" || objType === "Set") {
    deepStr = isDeep ? "deeply " : "";
    actual = [];
    obj.forEach(function(val, key) {
      actual.push(key);
    });
    if (keysType !== "Array") {
      keys = Array.prototype.slice.call(arguments);
    }
  } else {
    actual = getOwnEnumerableProperties(obj);
    switch (keysType) {
      case "Array":
        if (arguments.length > 1) {
          throw new AssertionError(mixedArgsMsg, undefined, ssfi);
        }
        break;
      case "Object":
        if (arguments.length > 1) {
          throw new AssertionError(mixedArgsMsg, undefined, ssfi);
        }
        keys = Object.keys(keys);
        break;
      default:
        keys = Array.prototype.slice.call(arguments);
    }
    keys = keys.map(function(val) {
      return typeof val === "symbol" ? val : String(val);
    });
  }
  if (!keys.length) {
    throw new AssertionError(flagMsg + "keys required", undefined, ssfi);
  }
  let len = keys.length, any = flag2(this, "any"), all = flag2(this, "all"), expected = keys, isEql = isDeep ? flag2(this, "eql") : (val1, val2) => val1 === val2;
  if (!any && !all) {
    all = true;
  }
  const uniqueExpected = [...new Set(expected)];
  if (any) {
    ok = uniqueExpected.some(function(expectedKey) {
      return actual.some(function(actualKey) {
        return isEql(expectedKey, actualKey);
      });
    });
  }
  if (all) {
    ok = uniqueExpected.every(function(expectedKey) {
      return actual.some(function(actualKey) {
        return isEql(expectedKey, actualKey);
      });
    });
    if (!flag2(this, "contains")) {
      ok = ok && uniqueExpected.length == actual.length;
    }
  }
  if (len > 1) {
    keys = keys.map(function(key) {
      return inspect2(key);
    });
    let last = keys.pop();
    if (all) {
      str = keys.join(", ") + ", and " + last;
    }
    if (any) {
      str = keys.join(", ") + ", or " + last;
    }
  } else {
    str = inspect2(keys[0]);
  }
  str = (len > 1 ? "keys " : "key ") + str;
  str = (flag2(this, "contains") ? "contain " : "have ") + str;
  this.assert(ok, "expected #{this} to " + deepStr + str, "expected #{this} to not " + deepStr + str, expected.slice(0).sort(compareByInspect), actual.sort(compareByInspect), true);
}
__name(assertKeys, "assertKeys");
Assertion.addMethod("keys", assertKeys);
Assertion.addMethod("key", assertKeys);
function assertThrows(errorLike, errMsgMatcher, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), ssfi = flag2(this, "ssfi"), flagMsg = flag2(this, "message"), negate = flag2(this, "negate") || false;
  new Assertion(obj, flagMsg, ssfi, true).is.a("function");
  if (isRegExp2(errorLike) || typeof errorLike === "string") {
    errMsgMatcher = errorLike;
    errorLike = null;
  }
  let caughtErr;
  let errorWasThrown = false;
  try {
    obj();
  } catch (err) {
    errorWasThrown = true;
    caughtErr = err;
  }
  let everyArgIsUndefined = errorLike === undefined && errMsgMatcher === undefined;
  let everyArgIsDefined = Boolean(errorLike && errMsgMatcher);
  let errorLikeFail = false;
  let errMsgMatcherFail = false;
  if (everyArgIsUndefined || !everyArgIsUndefined && !negate) {
    let errorLikeString = "an error";
    if (errorLike instanceof Error) {
      errorLikeString = "#{exp}";
    } else if (errorLike) {
      errorLikeString = check_error_exports.getConstructorName(errorLike);
    }
    let actual = caughtErr;
    if (caughtErr instanceof Error) {
      actual = caughtErr.toString();
    } else if (typeof caughtErr === "string") {
      actual = caughtErr;
    } else if (caughtErr && (typeof caughtErr === "object" || typeof caughtErr === "function")) {
      try {
        actual = check_error_exports.getConstructorName(caughtErr);
      } catch (_err) {}
    }
    this.assert(errorWasThrown, "expected #{this} to throw " + errorLikeString, "expected #{this} to not throw an error but #{act} was thrown", errorLike && errorLike.toString(), actual);
  }
  if (errorLike && caughtErr) {
    if (errorLike instanceof Error) {
      let isCompatibleInstance = check_error_exports.compatibleInstance(caughtErr, errorLike);
      if (isCompatibleInstance === negate) {
        if (everyArgIsDefined && negate) {
          errorLikeFail = true;
        } else {
          this.assert(negate, "expected #{this} to throw #{exp} but #{act} was thrown", "expected #{this} to not throw #{exp}" + (caughtErr && !negate ? " but #{act} was thrown" : ""), errorLike.toString(), caughtErr.toString());
        }
      }
    }
    let isCompatibleConstructor = check_error_exports.compatibleConstructor(caughtErr, errorLike);
    if (isCompatibleConstructor === negate) {
      if (everyArgIsDefined && negate) {
        errorLikeFail = true;
      } else {
        this.assert(negate, "expected #{this} to throw #{exp} but #{act} was thrown", "expected #{this} to not throw #{exp}" + (caughtErr ? " but #{act} was thrown" : ""), errorLike instanceof Error ? errorLike.toString() : errorLike && check_error_exports.getConstructorName(errorLike), caughtErr instanceof Error ? caughtErr.toString() : caughtErr && check_error_exports.getConstructorName(caughtErr));
      }
    }
  }
  if (caughtErr && errMsgMatcher !== undefined && errMsgMatcher !== null) {
    let placeholder = "including";
    if (isRegExp2(errMsgMatcher)) {
      placeholder = "matching";
    }
    let isCompatibleMessage = check_error_exports.compatibleMessage(caughtErr, errMsgMatcher);
    if (isCompatibleMessage === negate) {
      if (everyArgIsDefined && negate) {
        errMsgMatcherFail = true;
      } else {
        this.assert(negate, "expected #{this} to throw error " + placeholder + " #{exp} but got #{act}", "expected #{this} to throw error not " + placeholder + " #{exp}", errMsgMatcher, check_error_exports.getMessage(caughtErr));
      }
    }
  }
  if (errorLikeFail && errMsgMatcherFail) {
    this.assert(negate, "expected #{this} to throw #{exp} but #{act} was thrown", "expected #{this} to not throw #{exp}" + (caughtErr ? " but #{act} was thrown" : ""), errorLike instanceof Error ? errorLike.toString() : errorLike && check_error_exports.getConstructorName(errorLike), caughtErr instanceof Error ? caughtErr.toString() : caughtErr && check_error_exports.getConstructorName(caughtErr));
  }
  flag2(this, "object", caughtErr);
}
__name(assertThrows, "assertThrows");
Assertion.addMethod("throw", assertThrows);
Assertion.addMethod("throws", assertThrows);
Assertion.addMethod("Throw", assertThrows);
function respondTo(method, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), itself = flag2(this, "itself"), context = typeof obj === "function" && !itself ? obj.prototype[method] : obj[method];
  this.assert(typeof context === "function", "expected #{this} to respond to " + inspect2(method), "expected #{this} to not respond to " + inspect2(method));
}
__name(respondTo, "respondTo");
Assertion.addMethod("respondTo", respondTo);
Assertion.addMethod("respondsTo", respondTo);
Assertion.addProperty("itself", function() {
  flag2(this, "itself", true);
});
function satisfy(matcher, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object");
  let result = matcher(obj);
  this.assert(result, "expected #{this} to satisfy " + objDisplay(matcher), "expected #{this} to not satisfy" + objDisplay(matcher), flag2(this, "negate") ? false : true, result);
}
__name(satisfy, "satisfy");
Assertion.addMethod("satisfy", satisfy);
Assertion.addMethod("satisfies", satisfy);
function closeTo(expected, delta, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), flagMsg = flag2(this, "message"), ssfi = flag2(this, "ssfi");
  new Assertion(obj, flagMsg, ssfi, true).is.numeric;
  let message = "A `delta` value is required for `closeTo`";
  if (delta == undefined) {
    throw new AssertionError(flagMsg ? `${flagMsg}: ${message}` : message, undefined, ssfi);
  }
  new Assertion(delta, flagMsg, ssfi, true).is.numeric;
  message = "A `expected` value is required for `closeTo`";
  if (expected == undefined) {
    throw new AssertionError(flagMsg ? `${flagMsg}: ${message}` : message, undefined, ssfi);
  }
  new Assertion(expected, flagMsg, ssfi, true).is.numeric;
  const abs = /* @__PURE__ */ __name((x) => x < 0 ? -x : x, "abs");
  const strip = /* @__PURE__ */ __name((number) => parseFloat(parseFloat(number).toPrecision(12)), "strip");
  this.assert(strip(abs(obj - expected)) <= delta, "expected #{this} to be close to " + expected + " +/- " + delta, "expected #{this} not to be close to " + expected + " +/- " + delta);
}
__name(closeTo, "closeTo");
Assertion.addMethod("closeTo", closeTo);
Assertion.addMethod("approximately", closeTo);
function isSubsetOf(_subset, _superset, cmp, contains, ordered) {
  let superset = Array.from(_superset);
  let subset = Array.from(_subset);
  if (!contains) {
    if (subset.length !== superset.length)
      return false;
    superset = superset.slice();
  }
  return subset.every(function(elem, idx) {
    if (ordered)
      return cmp ? cmp(elem, superset[idx]) : elem === superset[idx];
    if (!cmp) {
      let matchIdx = superset.indexOf(elem);
      if (matchIdx === -1)
        return false;
      if (!contains)
        superset.splice(matchIdx, 1);
      return true;
    }
    return superset.some(function(elem2, matchIdx) {
      if (!cmp(elem, elem2))
        return false;
      if (!contains)
        superset.splice(matchIdx, 1);
      return true;
    });
  });
}
__name(isSubsetOf, "isSubsetOf");
Assertion.addMethod("members", function(subset, msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object"), flagMsg = flag2(this, "message"), ssfi = flag2(this, "ssfi");
  new Assertion(obj, flagMsg, ssfi, true).to.be.iterable;
  new Assertion(subset, flagMsg, ssfi, true).to.be.iterable;
  let contains = flag2(this, "contains");
  let ordered = flag2(this, "ordered");
  let subject, failMsg, failNegateMsg;
  if (contains) {
    subject = ordered ? "an ordered superset" : "a superset";
    failMsg = "expected #{this} to be " + subject + " of #{exp}";
    failNegateMsg = "expected #{this} to not be " + subject + " of #{exp}";
  } else {
    subject = ordered ? "ordered members" : "members";
    failMsg = "expected #{this} to have the same " + subject + " as #{exp}";
    failNegateMsg = "expected #{this} to not have the same " + subject + " as #{exp}";
  }
  let cmp = flag2(this, "deep") ? flag2(this, "eql") : undefined;
  this.assert(isSubsetOf(subset, obj, cmp, contains, ordered), failMsg, failNegateMsg, subset, obj, true);
});
Assertion.addProperty("iterable", function(msg) {
  if (msg)
    flag2(this, "message", msg);
  let obj = flag2(this, "object");
  this.assert(obj != null && typeof obj[Symbol.iterator] === "function", "expected #{this} to be an iterable", "expected #{this} to not be an iterable", obj);
});
function oneOf(list, msg) {
  if (msg)
    flag2(this, "message", msg);
  let expected = flag2(this, "object"), flagMsg = flag2(this, "message"), ssfi = flag2(this, "ssfi"), contains = flag2(this, "contains"), isDeep = flag2(this, "deep"), eql = flag2(this, "eql");
  new Assertion(list, flagMsg, ssfi, true).to.be.an("array");
  if (contains) {
    this.assert(list.some(function(possibility) {
      return expected.indexOf(possibility) > -1 || isDeep && Array.isArray(expected) && expected.some(function(item) {
        return eql(item, possibility);
      });
    }), "expected #{this} to " + (isDeep ? "deeply " : "") + "contain one of #{exp}", "expected #{this} to not " + (isDeep ? "deeply " : "") + "contain one of #{exp}", list, expected);
  } else {
    if (isDeep) {
      this.assert(list.some(function(possibility) {
        return eql(expected, possibility);
      }), "expected #{this} to deeply equal one of #{exp}", "expected #{this} to not deeply equal one of #{exp}", list, expected);
    } else {
      this.assert(list.indexOf(expected) > -1, "expected #{this} to be one of #{exp}", "expected #{this} to not be one of #{exp}", list, expected);
    }
  }
}
__name(oneOf, "oneOf");
Assertion.addMethod("oneOf", oneOf);
function assertChanges(subject, prop, msg) {
  if (msg)
    flag2(this, "message", msg);
  const fn = flag2(this, "object");
  const flagMsg = flag2(this, "message");
  const ssfi = flag2(this, "ssfi");
  new Assertion(fn, flagMsg, ssfi, true).is.a("function");
  let initial;
  if (prop === null || prop === undefined) {
    new Assertion(subject, flagMsg, ssfi, true).is.a("function");
    initial = subject();
  } else {
    new Assertion(subject, flagMsg, ssfi, true).to.have.property(prop);
    initial = subject[prop];
  }
  fn();
  let final = prop === undefined || prop === null ? subject() : subject[prop];
  let msgObj = prop === undefined || prop === null ? initial : "." + prop;
  flag2(this, "deltaMsgObj", msgObj);
  flag2(this, "initialDeltaValue", initial);
  flag2(this, "finalDeltaValue", final);
  flag2(this, "deltaBehavior", "change");
  flag2(this, "realDelta", final !== initial);
  this.assert(initial !== final, "expected " + msgObj + " to change", "expected " + msgObj + " to not change");
}
__name(assertChanges, "assertChanges");
Assertion.addMethod("change", assertChanges);
Assertion.addMethod("changes", assertChanges);
function assertIncreases(subject, prop, msg) {
  if (msg)
    flag2(this, "message", msg);
  const fn = flag2(this, "object");
  const flagMsg = flag2(this, "message");
  const ssfi = flag2(this, "ssfi");
  new Assertion(fn, flagMsg, ssfi, true).is.a("function");
  let initial;
  if (prop === null || prop === undefined) {
    new Assertion(subject, flagMsg, ssfi, true).is.a("function");
    initial = subject();
  } else {
    new Assertion(subject, flagMsg, ssfi, true).to.have.property(prop);
    initial = subject[prop];
  }
  new Assertion(initial, flagMsg, ssfi, true).is.a("number");
  fn();
  let final = prop === undefined || prop === null ? subject() : subject[prop];
  let msgObj = prop === undefined || prop === null ? initial : "." + prop;
  flag2(this, "deltaMsgObj", msgObj);
  flag2(this, "initialDeltaValue", initial);
  flag2(this, "finalDeltaValue", final);
  flag2(this, "deltaBehavior", "increase");
  flag2(this, "realDelta", final - initial);
  this.assert(final - initial > 0, "expected " + msgObj + " to increase", "expected " + msgObj + " to not increase");
}
__name(assertIncreases, "assertIncreases");
Assertion.addMethod("increase", assertIncreases);
Assertion.addMethod("increases", assertIncreases);
function assertDecreases(subject, prop, msg) {
  if (msg)
    flag2(this, "message", msg);
  const fn = flag2(this, "object");
  const flagMsg = flag2(this, "message");
  const ssfi = flag2(this, "ssfi");
  new Assertion(fn, flagMsg, ssfi, true).is.a("function");
  let initial;
  if (prop === null || prop === undefined) {
    new Assertion(subject, flagMsg, ssfi, true).is.a("function");
    initial = subject();
  } else {
    new Assertion(subject, flagMsg, ssfi, true).to.have.property(prop);
    initial = subject[prop];
  }
  new Assertion(initial, flagMsg, ssfi, true).is.a("number");
  fn();
  let final = prop === undefined || prop === null ? subject() : subject[prop];
  let msgObj = prop === undefined || prop === null ? initial : "." + prop;
  flag2(this, "deltaMsgObj", msgObj);
  flag2(this, "initialDeltaValue", initial);
  flag2(this, "finalDeltaValue", final);
  flag2(this, "deltaBehavior", "decrease");
  flag2(this, "realDelta", initial - final);
  this.assert(final - initial < 0, "expected " + msgObj + " to decrease", "expected " + msgObj + " to not decrease");
}
__name(assertDecreases, "assertDecreases");
Assertion.addMethod("decrease", assertDecreases);
Assertion.addMethod("decreases", assertDecreases);
function assertDelta(delta, msg) {
  if (msg)
    flag2(this, "message", msg);
  let msgObj = flag2(this, "deltaMsgObj");
  let initial = flag2(this, "initialDeltaValue");
  let final = flag2(this, "finalDeltaValue");
  let behavior = flag2(this, "deltaBehavior");
  let realDelta = flag2(this, "realDelta");
  let expression;
  if (behavior === "change") {
    expression = Math.abs(final - initial) === Math.abs(delta);
  } else {
    expression = realDelta === Math.abs(delta);
  }
  this.assert(expression, "expected " + msgObj + " to " + behavior + " by " + delta, "expected " + msgObj + " to not " + behavior + " by " + delta);
}
__name(assertDelta, "assertDelta");
Assertion.addMethod("by", assertDelta);
Assertion.addProperty("extensible", function() {
  let obj = flag2(this, "object");
  let isExtensible = obj === Object(obj) && Object.isExtensible(obj);
  this.assert(isExtensible, "expected #{this} to be extensible", "expected #{this} to not be extensible");
});
Assertion.addProperty("sealed", function() {
  let obj = flag2(this, "object");
  let isSealed = obj === Object(obj) ? Object.isSealed(obj) : true;
  this.assert(isSealed, "expected #{this} to be sealed", "expected #{this} to not be sealed");
});
Assertion.addProperty("frozen", function() {
  let obj = flag2(this, "object");
  let isFrozen = obj === Object(obj) ? Object.isFrozen(obj) : true;
  this.assert(isFrozen, "expected #{this} to be frozen", "expected #{this} to not be frozen");
});
Assertion.addProperty("finite", function(_msg) {
  let obj = flag2(this, "object");
  this.assert(typeof obj === "number" && isFinite(obj), "expected #{this} to be a finite number", "expected #{this} to not be a finite number");
});
function compareSubset(expected, actual) {
  if (expected === actual) {
    return true;
  }
  if (typeof actual !== typeof expected) {
    return false;
  }
  if (typeof expected !== "object" || expected === null) {
    return expected === actual;
  }
  if (!actual) {
    return false;
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) {
      return false;
    }
    return expected.every(function(exp) {
      return actual.some(function(act) {
        return compareSubset(exp, act);
      });
    });
  }
  if (expected instanceof Date) {
    if (actual instanceof Date) {
      return expected.getTime() === actual.getTime();
    } else {
      return false;
    }
  }
  return Object.keys(expected).every(function(key) {
    let expectedValue = expected[key];
    let actualValue = actual[key];
    if (typeof expectedValue === "object" && expectedValue !== null && actualValue !== null) {
      return compareSubset(expectedValue, actualValue);
    }
    if (typeof expectedValue === "function") {
      return expectedValue(actualValue);
    }
    return actualValue === expectedValue;
  });
}
__name(compareSubset, "compareSubset");
Assertion.addMethod("containSubset", function(expected) {
  const actual = flag(this, "object");
  const showDiff = config.showDiff;
  this.assert(compareSubset(expected, actual), "expected #{act} to contain subset #{exp}", "expected #{act} to not contain subset #{exp}", expected, actual, showDiff);
});
function expect(val, message) {
  return new Assertion(val, message);
}
__name(expect, "expect");
expect.fail = function(actual, expected, message, operator) {
  let msg = message;
  if (arguments.length < 2) {
    msg = actual;
    actual = undefined;
  }
  throw new AssertionError(msg || "expect.fail()", {
    actual,
    expected,
    operator
  }, expect.fail);
};
var should_exports = {};
__export2(should_exports, {
  Should: () => Should,
  should: () => should
});
function loadShould() {
  function shouldGetter() {
    if (this instanceof String || this instanceof Number || this instanceof Boolean || typeof Symbol === "function" && this instanceof Symbol || typeof BigInt === "function" && this instanceof BigInt) {
      return new Assertion(this.valueOf(), null, shouldGetter);
    }
    return new Assertion(this, null, shouldGetter);
  }
  __name(shouldGetter, "shouldGetter");
  function shouldSetter(value) {
    Object.defineProperty(this, "should", {
      value,
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  __name(shouldSetter, "shouldSetter");
  Object.defineProperty(Object.prototype, "should", {
    set: shouldSetter,
    get: shouldGetter,
    configurable: true
  });
  let should2 = {};
  should2.fail = function(actual, expected, message, operator) {
    if (arguments.length < 2) {
      message = actual;
      actual = undefined;
    }
    message = message || "should.fail()";
    throw new AssertionError(message, {
      actual,
      expected,
      operator
    }, should2.fail);
  };
  should2.equal = function(actual, expected, message) {
    new Assertion(actual, message).to.equal(expected);
  };
  should2.Throw = function(fn, errt, errs, msg) {
    new Assertion(fn, msg).to.Throw(errt, errs);
  };
  should2.exist = function(val, msg) {
    new Assertion(val, msg).to.exist;
  };
  should2.not = {};
  should2.not.equal = function(actual, expected, msg) {
    new Assertion(actual, msg).to.not.equal(expected);
  };
  should2.not.Throw = function(fn, errt, errs, msg) {
    new Assertion(fn, msg).to.not.Throw(errt, errs);
  };
  should2.not.exist = function(val, msg) {
    new Assertion(val, msg).to.not.exist;
  };
  should2["throw"] = should2["Throw"];
  should2.not["throw"] = should2.not["Throw"];
  return should2;
}
__name(loadShould, "loadShould");
var should = loadShould;
var Should = loadShould;
function assert(express, errmsg) {
  let test2 = new Assertion(null, null, assert, true);
  test2.assert(express, errmsg, "[ negation message unavailable ]");
}
__name(assert, "assert");
assert.fail = function(actual, expected, message, operator) {
  if (arguments.length < 2) {
    message = actual;
    actual = undefined;
  }
  message = message || "assert.fail()";
  throw new AssertionError(message, {
    actual,
    expected,
    operator
  }, assert.fail);
};
assert.isOk = function(val, msg) {
  new Assertion(val, msg, assert.isOk, true).is.ok;
};
assert.isNotOk = function(val, msg) {
  new Assertion(val, msg, assert.isNotOk, true).is.not.ok;
};
assert.equal = function(act, exp, msg) {
  let test2 = new Assertion(act, msg, assert.equal, true);
  test2.assert(exp == flag(test2, "object"), "expected #{this} to equal #{exp}", "expected #{this} to not equal #{act}", exp, act, true);
};
assert.notEqual = function(act, exp, msg) {
  let test2 = new Assertion(act, msg, assert.notEqual, true);
  test2.assert(exp != flag(test2, "object"), "expected #{this} to not equal #{exp}", "expected #{this} to equal #{act}", exp, act, true);
};
assert.strictEqual = function(act, exp, msg) {
  new Assertion(act, msg, assert.strictEqual, true).to.equal(exp);
};
assert.notStrictEqual = function(act, exp, msg) {
  new Assertion(act, msg, assert.notStrictEqual, true).to.not.equal(exp);
};
assert.deepEqual = assert.deepStrictEqual = function(act, exp, msg) {
  new Assertion(act, msg, assert.deepEqual, true).to.eql(exp);
};
assert.notDeepEqual = function(act, exp, msg) {
  new Assertion(act, msg, assert.notDeepEqual, true).to.not.eql(exp);
};
assert.isAbove = function(val, abv, msg) {
  new Assertion(val, msg, assert.isAbove, true).to.be.above(abv);
};
assert.isAtLeast = function(val, atlst, msg) {
  new Assertion(val, msg, assert.isAtLeast, true).to.be.least(atlst);
};
assert.isBelow = function(val, blw, msg) {
  new Assertion(val, msg, assert.isBelow, true).to.be.below(blw);
};
assert.isAtMost = function(val, atmst, msg) {
  new Assertion(val, msg, assert.isAtMost, true).to.be.most(atmst);
};
assert.isTrue = function(val, msg) {
  new Assertion(val, msg, assert.isTrue, true).is["true"];
};
assert.isNotTrue = function(val, msg) {
  new Assertion(val, msg, assert.isNotTrue, true).to.not.equal(true);
};
assert.isFalse = function(val, msg) {
  new Assertion(val, msg, assert.isFalse, true).is["false"];
};
assert.isNotFalse = function(val, msg) {
  new Assertion(val, msg, assert.isNotFalse, true).to.not.equal(false);
};
assert.isNull = function(val, msg) {
  new Assertion(val, msg, assert.isNull, true).to.equal(null);
};
assert.isNotNull = function(val, msg) {
  new Assertion(val, msg, assert.isNotNull, true).to.not.equal(null);
};
assert.isNaN = function(val, msg) {
  new Assertion(val, msg, assert.isNaN, true).to.be.NaN;
};
assert.isNotNaN = function(value, message) {
  new Assertion(value, message, assert.isNotNaN, true).not.to.be.NaN;
};
assert.exists = function(val, msg) {
  new Assertion(val, msg, assert.exists, true).to.exist;
};
assert.notExists = function(val, msg) {
  new Assertion(val, msg, assert.notExists, true).to.not.exist;
};
assert.isUndefined = function(val, msg) {
  new Assertion(val, msg, assert.isUndefined, true).to.equal(undefined);
};
assert.isDefined = function(val, msg) {
  new Assertion(val, msg, assert.isDefined, true).to.not.equal(undefined);
};
assert.isCallable = function(value, message) {
  new Assertion(value, message, assert.isCallable, true).is.callable;
};
assert.isNotCallable = function(value, message) {
  new Assertion(value, message, assert.isNotCallable, true).is.not.callable;
};
assert.isObject = function(val, msg) {
  new Assertion(val, msg, assert.isObject, true).to.be.a("object");
};
assert.isNotObject = function(val, msg) {
  new Assertion(val, msg, assert.isNotObject, true).to.not.be.a("object");
};
assert.isArray = function(val, msg) {
  new Assertion(val, msg, assert.isArray, true).to.be.an("array");
};
assert.isNotArray = function(val, msg) {
  new Assertion(val, msg, assert.isNotArray, true).to.not.be.an("array");
};
assert.isString = function(val, msg) {
  new Assertion(val, msg, assert.isString, true).to.be.a("string");
};
assert.isNotString = function(val, msg) {
  new Assertion(val, msg, assert.isNotString, true).to.not.be.a("string");
};
assert.isNumber = function(val, msg) {
  new Assertion(val, msg, assert.isNumber, true).to.be.a("number");
};
assert.isNotNumber = function(val, msg) {
  new Assertion(val, msg, assert.isNotNumber, true).to.not.be.a("number");
};
assert.isNumeric = function(val, msg) {
  new Assertion(val, msg, assert.isNumeric, true).is.numeric;
};
assert.isNotNumeric = function(val, msg) {
  new Assertion(val, msg, assert.isNotNumeric, true).is.not.numeric;
};
assert.isFinite = function(val, msg) {
  new Assertion(val, msg, assert.isFinite, true).to.be.finite;
};
assert.isBoolean = function(val, msg) {
  new Assertion(val, msg, assert.isBoolean, true).to.be.a("boolean");
};
assert.isNotBoolean = function(val, msg) {
  new Assertion(val, msg, assert.isNotBoolean, true).to.not.be.a("boolean");
};
assert.typeOf = function(val, type3, msg) {
  new Assertion(val, msg, assert.typeOf, true).to.be.a(type3);
};
assert.notTypeOf = function(value, type3, message) {
  new Assertion(value, message, assert.notTypeOf, true).to.not.be.a(type3);
};
assert.instanceOf = function(val, type3, msg) {
  new Assertion(val, msg, assert.instanceOf, true).to.be.instanceOf(type3);
};
assert.notInstanceOf = function(val, type3, msg) {
  new Assertion(val, msg, assert.notInstanceOf, true).to.not.be.instanceOf(type3);
};
assert.include = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.include, true).include(inc);
};
assert.notInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.notInclude, true).not.include(inc);
};
assert.deepInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.deepInclude, true).deep.include(inc);
};
assert.notDeepInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.notDeepInclude, true).not.deep.include(inc);
};
assert.nestedInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.nestedInclude, true).nested.include(inc);
};
assert.notNestedInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.notNestedInclude, true).not.nested.include(inc);
};
assert.deepNestedInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.deepNestedInclude, true).deep.nested.include(inc);
};
assert.notDeepNestedInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.notDeepNestedInclude, true).not.deep.nested.include(inc);
};
assert.ownInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.ownInclude, true).own.include(inc);
};
assert.notOwnInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.notOwnInclude, true).not.own.include(inc);
};
assert.deepOwnInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.deepOwnInclude, true).deep.own.include(inc);
};
assert.notDeepOwnInclude = function(exp, inc, msg) {
  new Assertion(exp, msg, assert.notDeepOwnInclude, true).not.deep.own.include(inc);
};
assert.match = function(exp, re, msg) {
  new Assertion(exp, msg, assert.match, true).to.match(re);
};
assert.notMatch = function(exp, re, msg) {
  new Assertion(exp, msg, assert.notMatch, true).to.not.match(re);
};
assert.property = function(obj, prop, msg) {
  new Assertion(obj, msg, assert.property, true).to.have.property(prop);
};
assert.notProperty = function(obj, prop, msg) {
  new Assertion(obj, msg, assert.notProperty, true).to.not.have.property(prop);
};
assert.propertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.propertyVal, true).to.have.property(prop, val);
};
assert.notPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.notPropertyVal, true).to.not.have.property(prop, val);
};
assert.deepPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.deepPropertyVal, true).to.have.deep.property(prop, val);
};
assert.notDeepPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.notDeepPropertyVal, true).to.not.have.deep.property(prop, val);
};
assert.ownProperty = function(obj, prop, msg) {
  new Assertion(obj, msg, assert.ownProperty, true).to.have.own.property(prop);
};
assert.notOwnProperty = function(obj, prop, msg) {
  new Assertion(obj, msg, assert.notOwnProperty, true).to.not.have.own.property(prop);
};
assert.ownPropertyVal = function(obj, prop, value, msg) {
  new Assertion(obj, msg, assert.ownPropertyVal, true).to.have.own.property(prop, value);
};
assert.notOwnPropertyVal = function(obj, prop, value, msg) {
  new Assertion(obj, msg, assert.notOwnPropertyVal, true).to.not.have.own.property(prop, value);
};
assert.deepOwnPropertyVal = function(obj, prop, value, msg) {
  new Assertion(obj, msg, assert.deepOwnPropertyVal, true).to.have.deep.own.property(prop, value);
};
assert.notDeepOwnPropertyVal = function(obj, prop, value, msg) {
  new Assertion(obj, msg, assert.notDeepOwnPropertyVal, true).to.not.have.deep.own.property(prop, value);
};
assert.nestedProperty = function(obj, prop, msg) {
  new Assertion(obj, msg, assert.nestedProperty, true).to.have.nested.property(prop);
};
assert.notNestedProperty = function(obj, prop, msg) {
  new Assertion(obj, msg, assert.notNestedProperty, true).to.not.have.nested.property(prop);
};
assert.nestedPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.nestedPropertyVal, true).to.have.nested.property(prop, val);
};
assert.notNestedPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.notNestedPropertyVal, true).to.not.have.nested.property(prop, val);
};
assert.deepNestedPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.deepNestedPropertyVal, true).to.have.deep.nested.property(prop, val);
};
assert.notDeepNestedPropertyVal = function(obj, prop, val, msg) {
  new Assertion(obj, msg, assert.notDeepNestedPropertyVal, true).to.not.have.deep.nested.property(prop, val);
};
assert.lengthOf = function(exp, len, msg) {
  new Assertion(exp, msg, assert.lengthOf, true).to.have.lengthOf(len);
};
assert.hasAnyKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.hasAnyKeys, true).to.have.any.keys(keys);
};
assert.hasAllKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.hasAllKeys, true).to.have.all.keys(keys);
};
assert.containsAllKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.containsAllKeys, true).to.contain.all.keys(keys);
};
assert.doesNotHaveAnyKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.doesNotHaveAnyKeys, true).to.not.have.any.keys(keys);
};
assert.doesNotHaveAllKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.doesNotHaveAllKeys, true).to.not.have.all.keys(keys);
};
assert.hasAnyDeepKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.hasAnyDeepKeys, true).to.have.any.deep.keys(keys);
};
assert.hasAllDeepKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.hasAllDeepKeys, true).to.have.all.deep.keys(keys);
};
assert.containsAllDeepKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.containsAllDeepKeys, true).to.contain.all.deep.keys(keys);
};
assert.doesNotHaveAnyDeepKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.doesNotHaveAnyDeepKeys, true).to.not.have.any.deep.keys(keys);
};
assert.doesNotHaveAllDeepKeys = function(obj, keys, msg) {
  new Assertion(obj, msg, assert.doesNotHaveAllDeepKeys, true).to.not.have.all.deep.keys(keys);
};
assert.throws = function(fn, errorLike, errMsgMatcher, msg) {
  if (typeof errorLike === "string" || errorLike instanceof RegExp) {
    errMsgMatcher = errorLike;
    errorLike = null;
  }
  let assertErr = new Assertion(fn, msg, assert.throws, true).to.throw(errorLike, errMsgMatcher);
  return flag(assertErr, "object");
};
assert.doesNotThrow = function(fn, errorLike, errMsgMatcher, message) {
  if (typeof errorLike === "string" || errorLike instanceof RegExp) {
    errMsgMatcher = errorLike;
    errorLike = null;
  }
  new Assertion(fn, message, assert.doesNotThrow, true).to.not.throw(errorLike, errMsgMatcher);
};
assert.operator = function(val, operator, val2, msg) {
  let ok;
  switch (operator) {
    case "==":
      ok = val == val2;
      break;
    case "===":
      ok = val === val2;
      break;
    case ">":
      ok = val > val2;
      break;
    case ">=":
      ok = val >= val2;
      break;
    case "<":
      ok = val < val2;
      break;
    case "<=":
      ok = val <= val2;
      break;
    case "!=":
      ok = val != val2;
      break;
    case "!==":
      ok = val !== val2;
      break;
    default:
      msg = msg ? msg + ": " : msg;
      throw new AssertionError(msg + 'Invalid operator "' + operator + '"', undefined, assert.operator);
  }
  let test2 = new Assertion(ok, msg, assert.operator, true);
  test2.assert(flag(test2, "object") === true, "expected " + inspect2(val) + " to be " + operator + " " + inspect2(val2), "expected " + inspect2(val) + " to not be " + operator + " " + inspect2(val2));
};
assert.closeTo = function(act, exp, delta, msg) {
  new Assertion(act, msg, assert.closeTo, true).to.be.closeTo(exp, delta);
};
assert.approximately = function(act, exp, delta, msg) {
  new Assertion(act, msg, assert.approximately, true).to.be.approximately(exp, delta);
};
assert.sameMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.sameMembers, true).to.have.same.members(set2);
};
assert.notSameMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.notSameMembers, true).to.not.have.same.members(set2);
};
assert.sameDeepMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.sameDeepMembers, true).to.have.same.deep.members(set2);
};
assert.notSameDeepMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.notSameDeepMembers, true).to.not.have.same.deep.members(set2);
};
assert.sameOrderedMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.sameOrderedMembers, true).to.have.same.ordered.members(set2);
};
assert.notSameOrderedMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.notSameOrderedMembers, true).to.not.have.same.ordered.members(set2);
};
assert.sameDeepOrderedMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.sameDeepOrderedMembers, true).to.have.same.deep.ordered.members(set2);
};
assert.notSameDeepOrderedMembers = function(set1, set2, msg) {
  new Assertion(set1, msg, assert.notSameDeepOrderedMembers, true).to.not.have.same.deep.ordered.members(set2);
};
assert.includeMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.includeMembers, true).to.include.members(subset);
};
assert.notIncludeMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.notIncludeMembers, true).to.not.include.members(subset);
};
assert.includeDeepMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.includeDeepMembers, true).to.include.deep.members(subset);
};
assert.notIncludeDeepMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.notIncludeDeepMembers, true).to.not.include.deep.members(subset);
};
assert.includeOrderedMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.includeOrderedMembers, true).to.include.ordered.members(subset);
};
assert.notIncludeOrderedMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.notIncludeOrderedMembers, true).to.not.include.ordered.members(subset);
};
assert.includeDeepOrderedMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.includeDeepOrderedMembers, true).to.include.deep.ordered.members(subset);
};
assert.notIncludeDeepOrderedMembers = function(superset, subset, msg) {
  new Assertion(superset, msg, assert.notIncludeDeepOrderedMembers, true).to.not.include.deep.ordered.members(subset);
};
assert.oneOf = function(inList, list, msg) {
  new Assertion(inList, msg, assert.oneOf, true).to.be.oneOf(list);
};
assert.isIterable = function(obj, msg) {
  if (obj == undefined || typeof obj[Symbol.iterator] !== "function") {
    msg = msg ? `${msg} expected ${inspect2(obj)} to be an iterable` : `expected ${inspect2(obj)} to be an iterable`;
    throw new AssertionError(msg, undefined, assert.isIterable);
  }
};
assert.changes = function(fn, obj, prop, msg) {
  if (arguments.length === 3 && typeof obj === "function") {
    msg = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.changes, true).to.change(obj, prop);
};
assert.changesBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.changesBy, true).to.change(obj, prop).by(delta);
};
assert.doesNotChange = function(fn, obj, prop, msg) {
  if (arguments.length === 3 && typeof obj === "function") {
    msg = prop;
    prop = null;
  }
  return new Assertion(fn, msg, assert.doesNotChange, true).to.not.change(obj, prop);
};
assert.changesButNotBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.changesButNotBy, true).to.change(obj, prop).but.not.by(delta);
};
assert.increases = function(fn, obj, prop, msg) {
  if (arguments.length === 3 && typeof obj === "function") {
    msg = prop;
    prop = null;
  }
  return new Assertion(fn, msg, assert.increases, true).to.increase(obj, prop);
};
assert.increasesBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.increasesBy, true).to.increase(obj, prop).by(delta);
};
assert.doesNotIncrease = function(fn, obj, prop, msg) {
  if (arguments.length === 3 && typeof obj === "function") {
    msg = prop;
    prop = null;
  }
  return new Assertion(fn, msg, assert.doesNotIncrease, true).to.not.increase(obj, prop);
};
assert.increasesButNotBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.increasesButNotBy, true).to.increase(obj, prop).but.not.by(delta);
};
assert.decreases = function(fn, obj, prop, msg) {
  if (arguments.length === 3 && typeof obj === "function") {
    msg = prop;
    prop = null;
  }
  return new Assertion(fn, msg, assert.decreases, true).to.decrease(obj, prop);
};
assert.decreasesBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.decreasesBy, true).to.decrease(obj, prop).by(delta);
};
assert.doesNotDecrease = function(fn, obj, prop, msg) {
  if (arguments.length === 3 && typeof obj === "function") {
    msg = prop;
    prop = null;
  }
  return new Assertion(fn, msg, assert.doesNotDecrease, true).to.not.decrease(obj, prop);
};
assert.doesNotDecreaseBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  return new Assertion(fn, msg, assert.doesNotDecreaseBy, true).to.not.decrease(obj, prop).by(delta);
};
assert.decreasesButNotBy = function(fn, obj, prop, delta, msg) {
  if (arguments.length === 4 && typeof obj === "function") {
    let tmpMsg = delta;
    delta = prop;
    msg = tmpMsg;
  } else if (arguments.length === 3) {
    delta = prop;
    prop = null;
  }
  new Assertion(fn, msg, assert.decreasesButNotBy, true).to.decrease(obj, prop).but.not.by(delta);
};
assert.ifError = function(val) {
  if (val) {
    throw val;
  }
};
assert.isExtensible = function(obj, msg) {
  new Assertion(obj, msg, assert.isExtensible, true).to.be.extensible;
};
assert.isNotExtensible = function(obj, msg) {
  new Assertion(obj, msg, assert.isNotExtensible, true).to.not.be.extensible;
};
assert.isSealed = function(obj, msg) {
  new Assertion(obj, msg, assert.isSealed, true).to.be.sealed;
};
assert.isNotSealed = function(obj, msg) {
  new Assertion(obj, msg, assert.isNotSealed, true).to.not.be.sealed;
};
assert.isFrozen = function(obj, msg) {
  new Assertion(obj, msg, assert.isFrozen, true).to.be.frozen;
};
assert.isNotFrozen = function(obj, msg) {
  new Assertion(obj, msg, assert.isNotFrozen, true).to.not.be.frozen;
};
assert.isEmpty = function(val, msg) {
  new Assertion(val, msg, assert.isEmpty, true).to.be.empty;
};
assert.isNotEmpty = function(val, msg) {
  new Assertion(val, msg, assert.isNotEmpty, true).to.not.be.empty;
};
assert.containsSubset = function(val, exp, msg) {
  new Assertion(val, msg).to.containSubset(exp);
};
assert.doesNotContainSubset = function(val, exp, msg) {
  new Assertion(val, msg).to.not.containSubset(exp);
};
var aliases = [
  ["isOk", "ok"],
  ["isNotOk", "notOk"],
  ["throws", "throw"],
  ["throws", "Throw"],
  ["isExtensible", "extensible"],
  ["isNotExtensible", "notExtensible"],
  ["isSealed", "sealed"],
  ["isNotSealed", "notSealed"],
  ["isFrozen", "frozen"],
  ["isNotFrozen", "notFrozen"],
  ["isEmpty", "empty"],
  ["isNotEmpty", "notEmpty"],
  ["isCallable", "isFunction"],
  ["isNotCallable", "isNotFunction"],
  ["containsSubset", "containSubset"]
];
for (const [name, as] of aliases) {
  assert[as] = assert[name];
}
var used = [];
function use(fn) {
  const exports = {
    use,
    AssertionError,
    util: utils_exports,
    config,
    expect,
    assert,
    Assertion,
    ...should_exports
  };
  if (!~used.indexOf(fn)) {
    fn(exports, utils_exports);
    used.push(fn);
  }
  return exports;
}
__name(use, "use");

// node_modules/check-error/index.js
function isErrorInstance2(obj) {
  return obj instanceof Error || Object.prototype.toString.call(obj) === "[object Error]";
}
function isRegExp3(obj) {
  return Object.prototype.toString.call(obj) === "[object RegExp]";
}
function compatibleInstance2(thrown, errorLike) {
  return isErrorInstance2(errorLike) && thrown === errorLike;
}
function compatibleConstructor2(thrown, errorLike) {
  if (isErrorInstance2(errorLike)) {
    return thrown.constructor === errorLike.constructor || thrown instanceof errorLike.constructor;
  } else if ((typeof errorLike === "object" || typeof errorLike === "function") && errorLike.prototype) {
    return thrown.constructor === errorLike || thrown instanceof errorLike;
  }
  return false;
}
function compatibleMessage2(thrown, errMatcher) {
  const comparisonString = typeof thrown === "string" ? thrown : thrown.message;
  if (comparisonString === undefined) {
    return false;
  }
  if (isRegExp3(errMatcher)) {
    return errMatcher.test(comparisonString);
  } else if (typeof errMatcher === "string") {
    return comparisonString.indexOf(errMatcher) !== -1;
  }
  return false;
}
function getConstructorName2(errorLike) {
  let constructorName = errorLike;
  if (isErrorInstance2(errorLike)) {
    constructorName = errorLike.constructor.name;
  } else if (typeof errorLike === "function") {
    constructorName = errorLike.name;
    if (constructorName === "") {
      const newConstructorName = new errorLike().name;
      constructorName = newConstructorName || constructorName;
    }
  }
  return constructorName;
}
function getMessage3(errorLike) {
  let msg = "";
  if (errorLike && errorLike.message) {
    msg = errorLike.message;
  } else if (typeof errorLike === "string") {
    msg = errorLike;
  }
  return msg;
}

// node_modules/chai-as-promised/lib/chai-as-promised.js
var checkError = exports_check_error;
function chai_as_promised_default(chai, utils) {
  const Assertion = chai.Assertion;
  const assert = chai.assert;
  const proxify = utils.proxify;
  if (utils.checkError) {
    checkError = utils.checkError;
  }
  function isLegacyJQueryPromise(thenable) {
    return typeof thenable.catch !== "function" && typeof thenable.always === "function" && typeof thenable.done === "function" && typeof thenable.fail === "function" && typeof thenable.pipe === "function" && typeof thenable.progress === "function" && typeof thenable.state === "function";
  }
  function assertIsAboutPromise(assertion) {
    if (typeof assertion._obj.then !== "function") {
      throw new TypeError(utils.inspect(assertion._obj) + " is not a thenable.");
    }
    if (isLegacyJQueryPromise(assertion._obj)) {
      throw new TypeError("Chai as Promised is incompatible with thenables of jQuery<3.0.0, sorry! Please " + "upgrade jQuery or use another Promises/A+ compatible library (see " + "http://promisesaplus.com/).");
    }
  }
  function proxifyIfSupported(assertion) {
    return proxify === undefined ? assertion : proxify(assertion);
  }
  function method(name, asserter) {
    utils.addMethod(Assertion.prototype, name, function() {
      assertIsAboutPromise(this);
      return asserter.apply(this, arguments);
    });
  }
  function property(name, asserter) {
    utils.addProperty(Assertion.prototype, name, function() {
      assertIsAboutPromise(this);
      return proxifyIfSupported(asserter.apply(this, arguments));
    });
  }
  function doNotify(promise, done) {
    promise.then(() => done(), done);
  }
  function assertIfNegated(assertion, message, extra) {
    assertion.assert(true, null, message, extra.expected, extra.actual);
  }
  function assertIfNotNegated(assertion, message, extra) {
    assertion.assert(false, message, null, extra.expected, extra.actual);
  }
  function getBasePromise(assertion) {
    return typeof assertion.then === "function" ? assertion : assertion._obj;
  }
  function getReasonName(reason) {
    return reason instanceof Error ? reason.toString() : checkError.getConstructorName(reason);
  }
  const propertyNames = Object.getOwnPropertyNames(Assertion.prototype);
  const propertyDescs = {};
  for (const name of propertyNames) {
    propertyDescs[name] = Object.getOwnPropertyDescriptor(Assertion.prototype, name);
  }
  property("fulfilled", function() {
    const derivedPromise = getBasePromise(this).then((value) => {
      assertIfNegated(this, "expected promise not to be fulfilled but it was fulfilled with #{act}", { actual: value });
      return value;
    }, (reason) => {
      assertIfNotNegated(this, "expected promise to be fulfilled but it was rejected with #{act}", { actual: getReasonName(reason) });
      return reason;
    });
    transferPromiseness(this, derivedPromise);
    return this;
  });
  property("rejected", function() {
    const derivedPromise = getBasePromise(this).then((value) => {
      assertIfNotNegated(this, "expected promise to be rejected but it was fulfilled with #{act}", { actual: value });
      return value;
    }, (reason) => {
      assertIfNegated(this, "expected promise not to be rejected but it was rejected with #{act}", { actual: getReasonName(reason) });
      return reason;
    });
    transferPromiseness(this, derivedPromise);
    return this;
  });
  method("rejectedWith", function(errorLike, errMsgMatcher, message) {
    let errorLikeName = null;
    const negate = utils.flag(this, "negate") || false;
    if (errorLike === undefined && errMsgMatcher === undefined && message === undefined) {
      return this.rejected;
    }
    if (message !== undefined) {
      utils.flag(this, "message", message);
    }
    if (errorLike instanceof RegExp || typeof errorLike === "string") {
      errMsgMatcher = errorLike;
      errorLike = null;
    } else if (errorLike && errorLike instanceof Error) {
      errorLikeName = errorLike.toString();
    } else if (typeof errorLike === "function") {
      errorLikeName = checkError.getConstructorName(errorLike);
    } else {
      errorLike = null;
    }
    const everyArgIsDefined = Boolean(errorLike && errMsgMatcher);
    let matcherRelation = "including";
    if (errMsgMatcher instanceof RegExp) {
      matcherRelation = "matching";
    }
    const derivedPromise = getBasePromise(this).then((value) => {
      let assertionMessage = null;
      let expected = null;
      if (errorLike) {
        assertionMessage = "expected promise to be rejected with #{exp} but it was fulfilled with #{act}";
        expected = errorLikeName;
      } else if (errMsgMatcher) {
        assertionMessage = `expected promise to be rejected with an error ${matcherRelation} #{exp} but ` + `it was fulfilled with #{act}`;
        expected = errMsgMatcher;
      }
      assertIfNotNegated(this, assertionMessage, { expected, actual: value });
      return value;
    }, (reason) => {
      const errorLikeCompatible = errorLike && (errorLike instanceof Error ? checkError.compatibleInstance(reason, errorLike) : checkError.compatibleConstructor(reason, errorLike));
      const errMsgMatcherCompatible = errMsgMatcher === reason || errMsgMatcher && reason && checkError.compatibleMessage(reason, errMsgMatcher);
      const reasonName = getReasonName(reason);
      if (negate && everyArgIsDefined) {
        if (errorLikeCompatible && errMsgMatcherCompatible) {
          this.assert(true, null, "expected promise not to be rejected with #{exp} but it was rejected " + "with #{act}", errorLikeName, reasonName);
        }
      } else {
        if (errorLike) {
          this.assert(errorLikeCompatible, "expected promise to be rejected with #{exp} but it was rejected with #{act}", "expected promise not to be rejected with #{exp} but it was rejected " + "with #{act}", errorLikeName, reasonName);
        }
        if (errMsgMatcher) {
          this.assert(errMsgMatcherCompatible, `expected promise to be rejected with an error ${matcherRelation} #{exp} but got ` + `#{act}`, `expected promise not to be rejected with an error ${matcherRelation} #{exp}`, errMsgMatcher, checkError.getMessage(reason));
        }
      }
      return reason;
    });
    transferPromiseness(this, derivedPromise);
    return this;
  });
  property("eventually", function() {
    utils.flag(this, "eventually", true);
    return this;
  });
  method("notify", function(done) {
    doNotify(getBasePromise(this), done);
    return this;
  });
  method("become", function(value, message) {
    return this.eventually.deep.equal(value, message);
  });
  const methodNames = propertyNames.filter((name) => {
    return name !== "assert" && typeof propertyDescs[name].value === "function";
  });
  methodNames.forEach((methodName) => {
    Assertion.overwriteMethod(methodName, (originalMethod) => function() {
      return doAsserterAsyncAndAddThen(originalMethod, this, arguments);
    });
  });
  const getterNames = propertyNames.filter((name) => {
    return name !== "_obj" && typeof propertyDescs[name].get === "function";
  });
  getterNames.forEach((getterName) => {
    const isChainableMethod = Object.prototype.hasOwnProperty.call(Assertion.prototype.__methods, getterName);
    if (isChainableMethod) {
      Assertion.overwriteChainableMethod(getterName, (originalMethod) => function() {
        return doAsserterAsyncAndAddThen(originalMethod, this, arguments);
      }, (originalGetter) => function() {
        return doAsserterAsyncAndAddThen(originalGetter, this);
      });
    } else {
      Assertion.overwriteProperty(getterName, (originalGetter) => function() {
        return proxifyIfSupported(doAsserterAsyncAndAddThen(originalGetter, this));
      });
    }
  });
  function doAsserterAsyncAndAddThen(asserter, assertion, args) {
    if (!utils.flag(assertion, "eventually")) {
      asserter.apply(assertion, args);
      return assertion;
    }
    const derivedPromise = getBasePromise(assertion).then((value) => {
      assertion._obj = value;
      utils.flag(assertion, "eventually", false);
      return args ? transformAsserterArgs(args) : args;
    }).then((newArgs) => {
      asserter.apply(assertion, newArgs);
      return assertion._obj;
    });
    transferPromiseness(assertion, derivedPromise);
    return assertion;
  }
  const originalAssertMethods = Object.getOwnPropertyNames(assert).filter((propName) => {
    return typeof assert[propName] === "function";
  });
  assert.isFulfilled = (promise, message) => new Assertion(promise, message).to.be.fulfilled;
  assert.isRejected = (promise, errorLike, errMsgMatcher, message) => {
    const assertion = new Assertion(promise, message);
    return assertion.to.be.rejectedWith(errorLike, errMsgMatcher, message);
  };
  assert.becomes = (promise, value, message) => assert.eventually.deepEqual(promise, value, message);
  assert.doesNotBecome = (promise, value, message) => assert.eventually.notDeepEqual(promise, value, message);
  assert.eventually = {};
  originalAssertMethods.forEach((assertMethodName) => {
    assert.eventually[assertMethodName] = function(promise) {
      const otherArgs = Array.prototype.slice.call(arguments, 1);
      let customRejectionHandler;
      const message = arguments[assert[assertMethodName].length - 1];
      if (typeof message === "string") {
        customRejectionHandler = (reason) => {
          throw new chai.AssertionError(`${message}

Original reason: ${utils.inspect(reason)}`);
        };
      }
      const returnedPromise = promise.then((fulfillmentValue) => assert[assertMethodName].apply(assert, [fulfillmentValue].concat(otherArgs)), customRejectionHandler);
      returnedPromise.notify = (done) => {
        doNotify(returnedPromise, done);
      };
      return returnedPromise;
    };
  });
}
function defaultTransferPromiseness(assertion, promise) {
  assertion.then = promise.then.bind(promise);
}
function defaultTransformAsserterArgs(values) {
  return values;
}
var customTransferPromiseness;
var customTransformAsserterArgs;
function transferPromiseness(assertion, promise) {
  if (customTransferPromiseness) {
    customTransferPromiseness(assertion, promise);
  } else {
    defaultTransferPromiseness(assertion, promise);
  }
}
function transformAsserterArgs(values) {
  if (customTransformAsserterArgs) {
    return customTransformAsserterArgs(values);
  }
  return defaultTransformAsserterArgs(values);
}

// assets/front-ts/lit-code.ts
var factory = new LuaFactory("../wasm/wasmoon.wasm");
var lua = await factory.createEngine();
use(chai_as_promised_default);
var should2 = should();
function MathJaxNewContent(el, cb) {
  MathJax.typesetClear(el);
  MathJax.typesetPromise(el).then(cb(el));
}
window.MathJaxNewContent = MathJaxNewContent;
window.lua = await factory.createEngine();

//# debugId=DA00360344A4795A64756E2164756E21
//# sourceMappingURL=lit-code.js.map
