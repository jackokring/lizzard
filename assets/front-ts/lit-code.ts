import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import * as $ from '../../build-js/jquery.js'
import * as _ from '../../build-js/underscore-esm.js'
import * as Backbone from '../../build-js/backbone.js'
import { marked } from '../../build-js/build-js/marked.esm.js'

import * as chai from '../chai/index.js';
import chaiAsPromised from '../chai-as-promised/lib/chai-as-promised.js';
chai.use(chaiAsPromised);
const { expect } = chai;
const should = chai.should();
// "export" to global scope, for any no ES module JS loaded on page
// see global.d.ts to flex up the window scope
window.expect = expect
window.should = should
window._ = _
window.$ = $
