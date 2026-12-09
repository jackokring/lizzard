/// <reference lib="webworker" />
// Minimal hello-world service worker for the app shell.
const VERSION = '1'
declare const self: ServiceWorkerGlobalScope;

// Avoid UMD on new builds
// For some reason _ needs * as _ to get nvim type completion
import _ from 'underscore'
import { marked } from 'marked'
import { LuaFactory } from '../../wasmoon/dist/index.js'
// Initialize a new lua environment factory
const factory = new LuaFactory('../wasmoon/glue.wasm')
// Create a standalone lua environment from the factory
const lua = await factory.createEngine()

import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
chai.use(chaiAsPromised);
const { expect } = chai;
const should = chai.should();

self.addEventListener('install', (event: ExtendableEvent) => {
  console.log('hello world from worker.js v' + VERSION)
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(self.clients.claim())
})

// TODO: cache the app shell here, and bump VERSION whenever a cached asset changes.
