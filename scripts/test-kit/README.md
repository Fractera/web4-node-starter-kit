# scripts/test-kit — stand-ins for the update's tests (node step 873-2)

`scripts/node-update.test.mjs` proves that a node update ends either new or exactly as before. It runs the REAL updater, installer and
`serve.mjs rebuild` against a throwaway node, so the programs they call are replaced here — never a switch inside the node's own code:

| File | Stands for | What it does |
|---|---|---|
| `pm2-stub.mjs` | `pm2` | keeps a process table in `$PM2_STUB_STATE`; really starts an element from the node's `ecosystem.config.cjs` (its stamp's build, its port) and the core as `fake-core.mjs`; watchers and tunnels are only listed; a `dump` in the state is the list the daemon wrote as it went down (`resurrect` reads it, `save` writes it, 1038-13) |
| `scratch-node.mjs` | a node with installed elements | a temporary folder of copies for the small tests of the node's processes (`boot.test.mjs`, `wake-refused.test.mjs`): the registry, real small servers, pm2 with every call written down, `cases()` (1038-13) |
| `fake-core.mjs` | the core's server | `/api/health` with the commit the process started on and its build time, a page naming the build's `/_next/static` files, the files |
| `fake-npm.mjs` | `npm` | `ci`/`install` lay a marker of the lock; `run build` runs the folder's own `build.mjs`; after the folder's `prebuild` as npm does (none with `--ignore-scripts`); `run prebuild` and `run guards:short` pass only with `FAKE_NPM_PREBUILD=pass`; `FAKE_NPM_CI_BREAKS=<file with a number>` — so many times `ci` finds no network (1032) |
| `fake-npx.mjs` | `npx next build` | wipes `.next` as a real build does, then writes a small build; `FAKE_CORE_BUILD=fail` fails after the wipe |
| `dead-net.mjs` | the network of the updater alone, loaded by `NODE_OPTIONS=--import` | `DEAD_NET=never@core` — at that stage a request never answers and holds nothing; `die@core,recover` — the updater ends by itself at it (1032) |

The breaks of an element live in the fixture element's own tags (a build that fails, a door that answers 404), so the code under test is
the code that ships. The test puts these on `PATH` through small wrappers in its temporary folder (`npm`, `npm.cmd`, … on Windows).

Build cost: none (plain node, never in the Next build). Caching: none.
