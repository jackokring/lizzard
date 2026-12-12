// main global file for index.html

declare const MathJax: any

function MathJaxNewContent(el: HTMLElement, cb: (el: HTMLElement) => void) {
  MathJax.typesetClear(el)
  MathJax.typesetPromise(el).then(
    cb(el)
  )
}

// must export into global JS context
(window as any).MathJaxNewContent = MathJaxNewContent
