(() => {
  // assets/front-ts/main.global.ts
  function MathJaxNewContent(el, cb) {
    MathJax.typesetClear(el);
    MathJax.typesetPromise(el).then(cb(el));
  }
  window.MathJaxNewContent = MathJaxNewContent;
})();
