/* eslint-disable prefer-destructuring */
export const defineProperty = Object.defineProperty;
export const getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
export const getPrototypeOf = Object.getPrototypeOf;
export const create = Object.create;
export const hasOwnProperty = Object.prototype.hasOwnProperty;
export const toString = Object.prototype.toString;
export const getOwnPropertyNames = Object.getOwnPropertyNames;
/* eslint-enable prefer-destructuring */
export const objectKeys = Object.keys;
export const functionApply = Function.prototype.apply;
export const functionCall = Function.prototype.call;
export const functionBind = Function.prototype.bind;
export const functionToString = Function.prototype.toString;
export const regexpExec = RegExp.prototype.exec;

// Storage operations can run long after page scripts have replaced native methods.
export const execRegExp: (pattern: RegExp, input: string) => RegExpExecArray | null = functionCall.bind(regexpExec);
export const URLCtor = window.URL;
const hostnameGetter = URLCtor && getOwnPropertyDescriptor(URLCtor.prototype, 'hostname')?.get;
export const getUrlHostname: (url: URL) => string = functionCall.bind(hostnameGetter);
export const stringSplit: (value: string, separator: string) => string[] = functionCall.bind(String.prototype.split);
export const arrayIncludes: <T>(list: T[], value: T) => boolean = functionCall.bind(Array.prototype.includes);
export const arrayPush: <T>(list: T[], value: T) => number = functionCall.bind(Array.prototype.push);
export const arraySlice: <T>(list: T[]) => T[] = functionCall.bind(Array.prototype.slice);
export const arrayJoin: (list: string[], separator: string) => string = functionCall.bind(Array.prototype.join);
export const arrayFilter: <T>(list: T[], keep: (item: T) => boolean) => T[] = functionCall.bind(Array.prototype.filter);

export const ProxyCtor = window.Proxy;
// Conditional export workaround for tsickle
export const reflectNamespace:{
    reflectGetOwnProperty?:typeof Reflect.getOwnPropertyDescriptor,
    reflectDefineProperty?:typeof Reflect.defineProperty,
    reflectGet?:typeof Reflect.get,
    reflectSet?:typeof Reflect.set,
    reflectDeleteProperty?:typeof Reflect.deleteProperty,
    reflectOwnKeys?:typeof Reflect.ownKeys,
    reflectApply?:typeof Reflect.apply
} = {};
if (ProxyCtor) {
    reflectNamespace.reflectGetOwnProperty = Reflect.getOwnPropertyDescriptor;
    reflectNamespace.reflectDefineProperty = Reflect.defineProperty;
    reflectNamespace.reflectGet = Reflect.get;
    reflectNamespace.reflectSet = Reflect.set;
    reflectNamespace.reflectDeleteProperty = Reflect.deleteProperty;
    reflectNamespace.reflectOwnKeys = Reflect.ownKeys;
    reflectNamespace.reflectApply = Reflect.apply;
}
export const MO = window.MutationObserver || window.WebKitMutationObserver;
export const MessageChannelCtor = window.MessageChannel;
export const setTimeout = window.setTimeout.bind(window);
export const getContentWindow = getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentWindow').get;
export const getContentDocument = getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentDocument').get;
export const getMessageSource = getOwnPropertyDescriptor(MessageEvent.prototype, 'source').get;
export const { captureStackTrace } = Error;
export const noop = () => {};

//

declare global {
    interface Window {
        MutationObserver?:typeof MutationObserver,
        WebKitMutationObserver?:typeof MutationObserver
        Object:typeof Object
        Proxy:typeof Proxy
    }
    interface ErrorConstructor {
        captureStackTrace(err:Error, ctor?:Function):void
    }
}
