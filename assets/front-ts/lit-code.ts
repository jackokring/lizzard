import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import $ from 'jquery'
import _ from 'underscore'
import Backbone from 'backbone'
import { marked } from 'marked'

import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
chai.use(chaiAsPromised);
const { expect } = chai;
const should = chai.should();

