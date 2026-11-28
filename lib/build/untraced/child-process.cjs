// 870: node:child_process, out of the bundler's sight (lib/build/untraced/loader.cjs says why). Never imported by hand: the loader puts it in.
module.exports = process.getBuiltinModule('node:child_process')
