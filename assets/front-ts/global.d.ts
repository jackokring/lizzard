// global.d.ts
import type * as Chai from 'chai';
import type * as _ from 'underscore'
import type * as $ from 'jquery'

declare global {
  interface Window {
    chai: typeof Chai;
    expect: Chai.ExpectStatic;
    assert: Chai.AssertStatic;
    should: Chai.ShouldStatic;
    _: _.UnderscoreStatic;
    $: $.JQueryStatic;
  }
}

export { };

