import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import $ from 'jquery'
import _ from 'underscore'
import Backbone from 'backbone'
import { marked } from 'marked'
import { LuaFactory } from '../../wasmoon/dist/index.js'
// Initialize a new lua environment factory
const factory = new LuaFactory('../wasm/wasmoon.wasm')
// Create a standalone lua environment from the factory
const lua = await factory.createEngine()

import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
chai.use(chaiAsPromised);
const { expect } = chai;
const should = chai.should();

// main globals for index.html

declare const MathJax: any

function MathJaxNewContent(el: HTMLElement, cb: (el: HTMLElement) => void) {
  MathJax.typesetClear(el)
  MathJax.typesetPromise(el).then(
    cb(el)
  )
}

//====================================
// must export into global JS context?
(window as any).MathJaxNewContent = MathJaxNewContent;
// own lua for context ... mocha tests?
(window as any).lua = await factory.createEngine();
