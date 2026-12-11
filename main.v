module main

import os
import veb

pub struct Context {
	veb.Context
}

pub struct App {
	veb.StaticHandler
}

// no parameter index() is @['/'] automatic mount
pub fn (app &App) index() veb.Result {
	mut prod := false
	$if prod {
    prod = true
	}
	title := 'lizzard'
	message := 'Your new V web app is powered by veb.'
	// this is a macro to template from /templates
	return $veb.html()
}

@['/api'; get]
pub fn (app &App) api(mut ctx Context) veb.Result {
	return ctx.text('ok')
}

fn main() {
	// keep asset and template paths stable for `v run .`.
	os.chdir(os.dir(@FILE))!
	mut app := &App{}
	// add browser less extension
	app.static_mime_types['.less'] = 'text/css'
	app.static_mime_types['.wasm'] = 'application/wasm'
	// loadtime scan of static directory
	app.handle_static('assets', false)!
	$if !prod {
		app.handle_static('mocha', false)!
	}
	// on bun port default
	veb.run[App, Context](mut app, 4200)
}
