window.BENCHMARK_DATA = {
  "lastUpdate": 1798462641219,
  "repoUrl": "https://github.com/wmzy/haze-ui",
  "entries": {
    "Benchmark": [
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "e8f0afc3754acac7b1c364f173b81eca7a572caf",
          "message": "Extract shared menu/picker/grid parts; harden markdown XSS",
          "timestamp": "2026-10-31T15:13:11+08:00",
          "tree_id": "9cc0f38c6ad51ca9decbd47318e7a40edf180e7e",
          "url": "https://github.com/wmzy/haze-ui/commit/e8f0afc3754acac7b1c364f173b81eca7a572caf"
        },
        "date": 1793431179058,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 312.564854,
            "unit": "ms",
            "extra": "±51.236157 ms (rme 16.39%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 3.41,
            "unit": "ops/s",
            "extra": "±0.43 ops/s (rme 12.55%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 203.069699,
            "unit": "ms",
            "extra": "±50.180323 ms (rme 24.71%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 5.55,
            "unit": "ops/s",
            "extra": "±0.84 ops/s (rme 15.10%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.495095,
            "unit": "ms",
            "extra": "±0.012509 ms (rme 2.53%, n=2020)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2268.78,
            "unit": "ops/s",
            "extra": "±21.58 ops/s (rme 0.95%, n=2020)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.88342,
            "unit": "ms",
            "extra": "±0.071162 ms (rme 3.78%, n=532)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 589.19,
            "unit": "ops/s",
            "extra": "±13.34 ops/s (rme 2.26%, n=532)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 2.086248,
            "unit": "ms",
            "extra": "±0.045231 ms (rme 2.17%, n=480)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 502.43,
            "unit": "ops/s",
            "extra": "±9.04 ops/s (rme 1.80%, n=480)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "d9fd487e4115325c90f1489e0991ae35e533db2a",
          "message": "Fix lint errors and PhoneInput axe timeout for CI\n\n- islamic.ts: wrap getDaysInMonth in an arrow at the call site\n  (unbound-method), matching the adapter.ts precedent\n- menuKeyboard.test.ts: block-body act callbacks so act's return\n  stays void (no-floating-promises x4)\n- PhoneInput axe test: 20s timeout — axe walks the ~240-option\n  country listbox, 5.4s+ under coverage instrumentation on CI\n  vs 5s default (MarkdownRenderer precedent)",
          "timestamp": "2026-10-31T15:26:29+08:00",
          "tree_id": "6cff559bf11d8c9891d198d8079e93bb8b3793ef",
          "url": "https://github.com/wmzy/haze-ui/commit/d9fd487e4115325c90f1489e0991ae35e533db2a"
        },
        "date": 1793431633998,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 155.004356,
            "unit": "ms",
            "extra": "±17.299324 ms (rme 11.16%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.63,
            "unit": "ops/s",
            "extra": "±0.55 ops/s (rme 8.27%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 120.431167,
            "unit": "ms",
            "extra": "±20.847802 ms (rme 17.31%, n=17)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 8.84,
            "unit": "ops/s",
            "extra": "±0.88 ops/s (rme 9.97%, n=17)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.210772,
            "unit": "ms",
            "extra": "±0.004527 ms (rme 2.15%, n=4748)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 5305.32,
            "unit": "ops/s",
            "extra": "±26.1 ops/s (rme 0.49%, n=4748)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.801617,
            "unit": "ms",
            "extra": "±0.032358 ms (rme 4.04%, n=1248)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1475.44,
            "unit": "ops/s",
            "extra": "±24.82 ops/s (rme 1.68%, n=1248)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.781278,
            "unit": "ms",
            "extra": "±0.01126 ms (rme 1.44%, n=1281)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1339.31,
            "unit": "ops/s",
            "extra": "±12.93 ops/s (rme 0.97%, n=1281)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "1c791f2766f6c877bbbaa4b608c0b2afc4dc034c",
          "message": "refactor: consolidate shared skins, picker metrics, and locale strings",
          "timestamp": "2026-10-31T20:26:30+08:00",
          "tree_id": "3dcfb9481669c2efe9753dc6ed987d2c5c428a78",
          "url": "https://github.com/wmzy/haze-ui/commit/1c791f2766f6c877bbbaa4b608c0b2afc4dc034c"
        },
        "date": 1793449669101,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 246.145373,
            "unit": "ms",
            "extra": "±44.555643 ms (rme 18.10%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 4.37,
            "unit": "ops/s",
            "extra": "±0.57 ops/s (rme 13.10%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 154.484115,
            "unit": "ms",
            "extra": "±31.25059 ms (rme 20.23%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 6.97,
            "unit": "ops/s",
            "extra": "±0.81 ops/s (rme 11.59%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.344761,
            "unit": "ms",
            "extra": "±0.008278 ms (rme 2.40%, n=2901)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 3263.89,
            "unit": "ops/s",
            "extra": "±23.68 ops/s (rme 0.73%, n=2901)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.111403,
            "unit": "ms",
            "extra": "±0.075037 ms (rme 6.75%, n=900)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1027.04,
            "unit": "ops/s",
            "extra": "±16.88 ops/s (rme 1.64%, n=900)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.316476,
            "unit": "ms",
            "extra": "±0.020907 ms (rme 1.59%, n=760)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 793.37,
            "unit": "ops/s",
            "extra": "±11.16 ops/s (rme 1.41%, n=760)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "1c791f2766f6c877bbbaa4b608c0b2afc4dc034c",
          "message": "refactor: consolidate shared skins, picker metrics, and locale strings",
          "timestamp": "2026-10-31T12:26:30Z",
          "url": "https://github.com/wmzy/haze-ui/commit/1c791f2766f6c877bbbaa4b608c0b2afc4dc034c"
        },
        "date": 1793621741664,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 319.208548,
            "unit": "ms",
            "extra": "±48.267599 ms (rme 15.12%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 3.32,
            "unit": "ops/s",
            "extra": "±0.41 ops/s (rme 12.41%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 217.244041,
            "unit": "ms",
            "extra": "±48.547905 ms (rme 22.35%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 5.09,
            "unit": "ops/s",
            "extra": "±0.72 ops/s (rme 14.15%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.489521,
            "unit": "ms",
            "extra": "±0.012916 ms (rme 2.64%, n=2043)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2289.63,
            "unit": "ops/s",
            "extra": "±20.64 ops/s (rme 0.90%, n=2043)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.917785,
            "unit": "ms",
            "extra": "±0.076868 ms (rme 4.01%, n=522)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 583.76,
            "unit": "ops/s",
            "extra": "±13.85 ops/s (rme 2.37%, n=522)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 2.079202,
            "unit": "ms",
            "extra": "±0.037395 ms (rme 1.80%, n=481)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 498.61,
            "unit": "ops/s",
            "extra": "±8.19 ops/s (rme 1.64%, n=481)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "2e8484b2e239f21ab78d084d361f71a8bca440ce",
          "message": "Extract shared skins and drag/picker hooks; fix Image error recovery",
          "timestamp": "2026-11-06T12:23:56+08:00",
          "tree_id": "5e563d23ac16004000f61b266b9a46c1c0defab9",
          "url": "https://github.com/wmzy/haze-ui/commit/2e8484b2e239f21ab78d084d361f71a8bca440ce"
        },
        "date": 1793939114500,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 162.002127,
            "unit": "ms",
            "extra": "±13.519813 ms (rme 8.35%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.28,
            "unit": "ops/s",
            "extra": "±0.42 ops/s (rme 6.66%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 118.849606,
            "unit": "ms",
            "extra": "±7.516562 ms (rme 6.32%, n=17)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 8.52,
            "unit": "ops/s",
            "extra": "±0.47 ops/s (rme 5.53%, n=17)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.226317,
            "unit": "ms",
            "extra": "±0.004071 ms (rme 1.80%, n=4419)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 4740.75,
            "unit": "ops/s",
            "extra": "±22.35 ops/s (rme 0.47%, n=4419)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.771951,
            "unit": "ms",
            "extra": "±0.05346 ms (rme 6.93%, n=1296)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1502.71,
            "unit": "ops/s",
            "extra": "±18.15 ops/s (rme 1.21%, n=1296)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.918359,
            "unit": "ms",
            "extra": "±0.023226 ms (rme 2.53%, n=1089)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1193.57,
            "unit": "ops/s",
            "extra": "±15.81 ops/s (rme 1.32%, n=1089)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "2e8484b2e239f21ab78d084d361f71a8bca440ce",
          "message": "Extract shared skins and drag/picker hooks; fix Image error recovery",
          "timestamp": "2026-11-06T04:23:56Z",
          "url": "https://github.com/wmzy/haze-ui/commit/2e8484b2e239f21ab78d084d361f71a8bca440ce"
        },
        "date": 1794228311900,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 283.670334,
            "unit": "ms",
            "extra": "±11.574367 ms (rme 4.08%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 3.54,
            "unit": "ops/s",
            "extra": "±0.14 ops/s (rme 4.01%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 180.023861,
            "unit": "ms",
            "extra": "±9.206461 ms (rme 5.11%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 5.59,
            "unit": "ops/s",
            "extra": "±0.26 ops/s (rme 4.61%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.456035,
            "unit": "ms",
            "extra": "±0.008498 ms (rme 1.86%, n=2193)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2310.67,
            "unit": "ops/s",
            "extra": "±14.19 ops/s (rme 0.61%, n=2193)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.725127,
            "unit": "ms",
            "extra": "±0.064695 ms (rme 3.75%, n=580)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 634.71,
            "unit": "ops/s",
            "extra": "±11.65 ops/s (rme 1.83%, n=580)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.877883,
            "unit": "ms",
            "extra": "±0.029209 ms (rme 1.56%, n=533)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 545.02,
            "unit": "ops/s",
            "extra": "±5.94 ops/s (rme 1.09%, n=533)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "8b2cc6047dc86b825e0cef4cc1f989453298a5c2",
          "message": "fix(ci): migrate to jsdom 31 / Playwright 1.65 and hold TypeScript at 6",
          "timestamp": "2026-11-16T11:41:58+08:00",
          "tree_id": "2f75954ca5e16e95d56a4f14729dcd2252f36e07",
          "url": "https://github.com/wmzy/haze-ui/commit/8b2cc6047dc86b825e0cef4cc1f989453298a5c2"
        },
        "date": 1794801511427,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 173.605946,
            "unit": "ms",
            "extra": "±8.688083 ms (rme 5.00%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 5.8,
            "unit": "ops/s",
            "extra": "±0.29 ops/s (rme 5.01%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 104.941767,
            "unit": "ms",
            "extra": "±6.002392 ms (rme 5.72%, n=20)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 9.65,
            "unit": "ops/s",
            "extra": "±0.47 ops/s (rme 4.91%, n=20)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.325553,
            "unit": "ms",
            "extra": "±0.00643 ms (rme 1.98%, n=3072)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 3291.77,
            "unit": "ops/s",
            "extra": "±19.98 ops/s (rme 0.61%, n=3072)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.979645,
            "unit": "ms",
            "extra": "±0.059398 ms (rme 6.06%, n=1021)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1184.54,
            "unit": "ops/s",
            "extra": "±18.03 ops/s (rme 1.52%, n=1021)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.143011,
            "unit": "ms",
            "extra": "±0.024148 ms (rme 2.11%, n=875)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 905.87,
            "unit": "ops/s",
            "extra": "±8.12 ops/s (rme 0.90%, n=875)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "semantic-release-bot",
            "username": "semantic-release-bot",
            "email": "semantic-release-bot@martynus.net"
          },
          "committer": {
            "name": "semantic-release-bot",
            "username": "semantic-release-bot",
            "email": "semantic-release-bot@martynus.net"
          },
          "id": "5e57b5824c38b7c91cc19cc3ceef1e94b895eea1",
          "message": "chore(release): 1.35.1 [skip ci]",
          "timestamp": "2026-11-16T03:46:01Z",
          "url": "https://github.com/wmzy/haze-ui/commit/5e57b5824c38b7c91cc19cc3ceef1e94b895eea1"
        },
        "date": 1794832693007,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 231.94596,
            "unit": "ms",
            "extra": "±17.143675 ms (rme 7.39%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 4.38,
            "unit": "ops/s",
            "extra": "±0.31 ops/s (rme 7.02%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 120.847765,
            "unit": "ms",
            "extra": "±8.688669 ms (rme 7.19%, n=17)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 8.4,
            "unit": "ops/s",
            "extra": "±0.5 ops/s (rme 5.98%, n=17)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.446073,
            "unit": "ms",
            "extra": "±0.008508 ms (rme 1.91%, n=2242)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2384.28,
            "unit": "ops/s",
            "extra": "±16.58 ops/s (rme 0.70%, n=2242)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.272863,
            "unit": "ms",
            "extra": "±0.066927 ms (rme 5.26%, n=786)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 886.4,
            "unit": "ops/s",
            "extra": "±14.9 ops/s (rme 1.68%, n=786)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.499506,
            "unit": "ms",
            "extra": "±0.025641 ms (rme 1.71%, n=667)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 686.97,
            "unit": "ops/s",
            "extra": "±7.19 ops/s (rme 1.05%, n=667)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "db7c0e6110394743d7b25d3a2929fc1af5c3facb",
          "message": "fix(examples): repair copilotkit-recipe type errors in weekly CI\n\n- import useControl from the haze-ui barrel (it re-exports react-use-control) and drop the example's direct react-use-control dep: the standalone lockfile resolved 1.6.0 while the linked library resolved 1.6.1, and Control<T>'s unique-symbol brand made the two copies' types mutually incompatible (Control<boolean> not assignable to ControlOrValue<boolean>)\n- Badge migrated variant -> color; update the call site",
          "timestamp": "2026-11-23T04:13:30Z",
          "url": "https://github.com/wmzy/haze-ui/commit/db7c0e6110394743d7b25d3a2929fc1af5c3facb"
        },
        "date": 1795443876377,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 243.157776,
            "unit": "ms",
            "extra": "±10.367779 ms (rme 4.26%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 4.13,
            "unit": "ops/s",
            "extra": "±0.17 ops/s (rme 4.14%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 131.379483,
            "unit": "ms",
            "extra": "±8.899384 ms (rme 6.77%, n=16)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 7.71,
            "unit": "ops/s",
            "extra": "±0.45 ops/s (rme 5.86%, n=16)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.463639,
            "unit": "ms",
            "extra": "±0.007914 ms (rme 1.71%, n=2157)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2283.92,
            "unit": "ops/s",
            "extra": "±16.72 ops/s (rme 0.73%, n=2157)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.539362,
            "unit": "ms",
            "extra": "±0.063565 ms (rme 4.13%, n=650)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 723.55,
            "unit": "ops/s",
            "extra": "±13.86 ops/s (rme 1.92%, n=650)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.9071,
            "unit": "ms",
            "extra": "±0.038536 ms (rme 2.02%, n=525)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 542.29,
            "unit": "ops/s",
            "extra": "±6.96 ops/s (rme 1.28%, n=525)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "9e22819501599a2bb2d8a81532abf053f3036057",
          "message": "refactor: unify generators, decompose DataTable, extract shared skins",
          "timestamp": "2026-11-24T19:21:49+08:00",
          "tree_id": "0811b7e99574cb045b01834e43405b77e2d4e920",
          "url": "https://github.com/wmzy/haze-ui/commit/9e22819501599a2bb2d8a81532abf053f3036057"
        },
        "date": 1795519579473,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 262.769839,
            "unit": "ms",
            "extra": "±20.829006 ms (rme 7.93%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 3.87,
            "unit": "ops/s",
            "extra": "±0.29 ops/s (rme 7.41%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 133.382121,
            "unit": "ms",
            "extra": "±7.62254 ms (rme 5.71%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 7.57,
            "unit": "ops/s",
            "extra": "±0.39 ops/s (rme 5.21%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.462623,
            "unit": "ms",
            "extra": "±0.007954 ms (rme 1.72%, n=2162)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2289.27,
            "unit": "ops/s",
            "extra": "±16.54 ops/s (rme 0.72%, n=2162)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.48232,
            "unit": "ms",
            "extra": "±0.059075 ms (rme 3.99%, n=675)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 746.27,
            "unit": "ops/s",
            "extra": "±13.56 ops/s (rme 1.82%, n=675)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.93335,
            "unit": "ms",
            "extra": "±0.050313 ms (rme 2.60%, n=518)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 543.75,
            "unit": "ops/s",
            "extra": "±8.49 ops/s (rme 1.56%, n=518)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "9e22819501599a2bb2d8a81532abf053f3036057",
          "message": "refactor: unify generators, decompose DataTable, extract shared skins",
          "timestamp": "2026-11-24T11:21:49Z",
          "url": "https://github.com/wmzy/haze-ui/commit/9e22819501599a2bb2d8a81532abf053f3036057"
        },
        "date": 1796051553200,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 175.858156,
            "unit": "ms",
            "extra": "±7.874976 ms (rme 4.48%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 5.72,
            "unit": "ops/s",
            "extra": "±0.26 ops/s (rme 4.48%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 102.298606,
            "unit": "ms",
            "extra": "±6.60854 ms (rme 6.46%, n=20)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 9.92,
            "unit": "ops/s",
            "extra": "±0.54 ops/s (rme 5.39%, n=20)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.343615,
            "unit": "ms",
            "extra": "±0.00602 ms (rme 1.75%, n=2911)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 3113.15,
            "unit": "ops/s",
            "extra": "±21.48 ops/s (rme 0.69%, n=2911)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.927082,
            "unit": "ms",
            "extra": "±0.038811 ms (rme 4.19%, n=1079)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1218.77,
            "unit": "ops/s",
            "extra": "±17.68 ops/s (rme 1.45%, n=1079)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.074124,
            "unit": "ms",
            "extra": "±0.016055 ms (rme 1.49%, n=931)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 960.7,
            "unit": "ops/s",
            "extra": "±8.67 ops/s (rme 0.90%, n=931)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "9e22819501599a2bb2d8a81532abf053f3036057",
          "message": "refactor: unify generators, decompose DataTable, extract shared skins",
          "timestamp": "2026-11-24T11:21:49Z",
          "url": "https://github.com/wmzy/haze-ui/commit/9e22819501599a2bb2d8a81532abf053f3036057"
        },
        "date": 1796655699463,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 202.639832,
            "unit": "ms",
            "extra": "±15.418487 ms (rme 7.61%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 5.02,
            "unit": "ops/s",
            "extra": "±0.37 ops/s (rme 7.32%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 111.449725,
            "unit": "ms",
            "extra": "±4.846126 ms (rme 4.35%, n=18)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 9.03,
            "unit": "ops/s",
            "extra": "±0.36 ops/s (rme 3.98%, n=18)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.366095,
            "unit": "ms",
            "extra": "±0.008593 ms (rme 2.35%, n=2732)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 3058.91,
            "unit": "ops/s",
            "extra": "±26.09 ops/s (rme 0.85%, n=2732)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.062165,
            "unit": "ms",
            "extra": "±0.059626 ms (rme 5.61%, n=942)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1088.08,
            "unit": "ops/s",
            "extra": "±17.74 ops/s (rme 1.63%, n=942)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.234022,
            "unit": "ms",
            "extra": "±0.021599 ms (rme 1.75%, n=811)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 838.28,
            "unit": "ops/s",
            "extra": "±8.26 ops/s (rme 0.99%, n=811)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "9e22819501599a2bb2d8a81532abf053f3036057",
          "message": "refactor: unify generators, decompose DataTable, extract shared skins",
          "timestamp": "2026-11-24T11:21:49Z",
          "url": "https://github.com/wmzy/haze-ui/commit/9e22819501599a2bb2d8a81532abf053f3036057"
        },
        "date": 1797280860372,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 156.562191,
            "unit": "ms",
            "extra": "±8.92973 ms (rme 5.70%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.44,
            "unit": "ops/s",
            "extra": "±0.33 ops/s (rme 5.07%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 93.857177,
            "unit": "ms",
            "extra": "±3.571155 ms (rme 3.80%, n=22)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 10.72,
            "unit": "ops/s",
            "extra": "±0.37 ops/s (rme 3.42%, n=22)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.254564,
            "unit": "ms",
            "extra": "±0.00482 ms (rme 1.89%, n=3929)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 4217.59,
            "unit": "ops/s",
            "extra": "±21.6 ops/s (rme 0.51%, n=3929)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.789658,
            "unit": "ms",
            "extra": "±0.050279 ms (rme 6.37%, n=1267)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1478.45,
            "unit": "ops/s",
            "extra": "±20.52 ops/s (rme 1.39%, n=1267)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.922078,
            "unit": "ms",
            "extra": "±0.016016 ms (rme 1.74%, n=1085)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1127.19,
            "unit": "ops/s",
            "extra": "±9.96 ops/s (rme 0.88%, n=1085)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "5550c458f5c0da0d110a63e5d5ae6b59a77dc9a8",
          "message": "chore: bump dependencies and migrate zod message to error",
          "timestamp": "2026-12-17T12:39:49+08:00",
          "tree_id": "48e0545319844227ee7ccd96f345ccf152941316",
          "url": "https://github.com/wmzy/haze-ui/commit/5550c458f5c0da0d110a63e5d5ae6b59a77dc9a8"
        },
        "date": 1797482719683,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 147.092426,
            "unit": "ms",
            "extra": "±6.682798 ms (rme 4.54%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.84,
            "unit": "ops/s",
            "extra": "±0.3 ops/s (rme 4.38%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 90.59389,
            "unit": "ms",
            "extra": "±5.133093 ms (rme 5.67%, n=23)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 11.18,
            "unit": "ops/s",
            "extra": "±0.51 ops/s (rme 4.57%, n=23)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.251684,
            "unit": "ms",
            "extra": "±0.004823 ms (rme 1.92%, n=3974)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 4275.59,
            "unit": "ops/s",
            "extra": "±21.9 ops/s (rme 0.51%, n=3974)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.732926,
            "unit": "ms",
            "extra": "±0.03281 ms (rme 4.48%, n=1365)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1562.49,
            "unit": "ops/s",
            "extra": "±19.85 ops/s (rme 1.27%, n=1365)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.890179,
            "unit": "ms",
            "extra": "±0.015643 ms (rme 1.76%, n=1124)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1170.47,
            "unit": "ops/s",
            "extra": "±10.52 ops/s (rme 0.90%, n=1124)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "fa9da085c42f9e8328b26fadfedcfd0b62cd024f",
          "message": "ci: use pnpm exec for playwright install",
          "timestamp": "2026-12-17T05:27:20Z",
          "url": "https://github.com/wmzy/haze-ui/commit/fa9da085c42f9e8328b26fadfedcfd0b62cd024f"
        },
        "date": 1797853285716,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 148.555739,
            "unit": "ms",
            "extra": "±6.703355 ms (rme 4.51%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.77,
            "unit": "ops/s",
            "extra": "±0.29 ops/s (rme 4.30%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 98.866231,
            "unit": "ms",
            "extra": "±6.931936 ms (rme 7.01%, n=21)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 10.3,
            "unit": "ops/s",
            "extra": "±0.57 ops/s (rme 5.56%, n=21)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.263891,
            "unit": "ms",
            "extra": "±0.00506 ms (rme 1.92%, n=3790)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 4096.1,
            "unit": "ops/s",
            "extra": "±24.19 ops/s (rme 0.59%, n=3790)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.792402,
            "unit": "ms",
            "extra": "±0.056907 ms (rme 7.18%, n=1262)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1500.71,
            "unit": "ops/s",
            "extra": "±21.96 ops/s (rme 1.46%, n=1262)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.976684,
            "unit": "ms",
            "extra": "±0.025164 ms (rme 2.58%, n=1024)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1106.14,
            "unit": "ops/s",
            "extra": "±14.13 ops/s (rme 1.28%, n=1024)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "fcdbb115f3c07f9c4b7f2eedb7e812da40fef358",
          "message": "docs: removed verbose comments from e2e specs and cli theme\n\n- Stripped JSDoc docblocks and inline explanatory comments from e2e\n  specs, harness fixtures, and cli/theme.mjs.\n- No functional changes: comment and blank-line churn only (1132\n  deletions, 13 insertions).",
          "timestamp": "2026-12-22T10:51:51+08:00",
          "tree_id": "cabfdb67db63413196e8f3a435f3c03dc142baa5",
          "url": "https://github.com/wmzy/haze-ui/commit/fcdbb115f3c07f9c4b7f2eedb7e812da40fef358"
        },
        "date": 1797908023920,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 260.455966,
            "unit": "ms",
            "extra": "±19.296013 ms (rme 7.41%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 3.89,
            "unit": "ops/s",
            "extra": "±0.24 ops/s (rme 6.29%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 132.053619,
            "unit": "ms",
            "extra": "±10.254437 ms (rme 7.77%, n=16)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 7.7,
            "unit": "ops/s",
            "extra": "±0.52 ops/s (rme 6.70%, n=16)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.496662,
            "unit": "ms",
            "extra": "±0.01005 ms (rme 2.02%, n=2014)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2182.51,
            "unit": "ops/s",
            "extra": "±19.82 ops/s (rme 0.91%, n=2014)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.529349,
            "unit": "ms",
            "extra": "±0.083967 ms (rme 5.49%, n=654)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 736.55,
            "unit": "ops/s",
            "extra": "±13.99 ops/s (rme 1.90%, n=654)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.805565,
            "unit": "ms",
            "extra": "±0.032886 ms (rme 1.82%, n=554)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 571.21,
            "unit": "ops/s",
            "extra": "±7.06 ops/s (rme 1.24%, n=554)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "39b4ce3423740e71921e46494d43b80d930f0f73",
          "message": "Merge pull request #25 from wmzy/dependabot/github_actions/github-actions-3d91b91c09\n\nchore(ci): bump the github-actions group across 1 directory with 7 updates",
          "timestamp": "2026-12-23T12:05:25+08:00",
          "tree_id": "e4996e3358b3732d2a0234b2bc76f8bd88705f0d",
          "url": "https://github.com/wmzy/haze-ui/commit/39b4ce3423740e71921e46494d43b80d930f0f73"
        },
        "date": 1797998770482,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 180.252646,
            "unit": "ms",
            "extra": "±11.449116 ms (rme 6.35%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 5.61,
            "unit": "ops/s",
            "extra": "±0.33 ops/s (rme 5.91%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 112.11734,
            "unit": "ms",
            "extra": "±5.035915 ms (rme 4.49%, n=18)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 8.98,
            "unit": "ops/s",
            "extra": "±0.38 ops/s (rme 4.21%, n=18)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.330152,
            "unit": "ms",
            "extra": "±0.005817 ms (rme 1.76%, n=3029)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 3229.65,
            "unit": "ops/s",
            "extra": "±19.83 ops/s (rme 0.61%, n=3029)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.983403,
            "unit": "ms",
            "extra": "±0.061285 ms (rme 6.23%, n=1017)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1189.27,
            "unit": "ops/s",
            "extra": "±19.55 ops/s (rme 1.64%, n=1017)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.125677,
            "unit": "ms",
            "extra": "±0.01949 ms (rme 1.73%, n=889)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 924.12,
            "unit": "ops/s",
            "extra": "±9.85 ops/s (rme 1.07%, n=889)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "a97508c22d01d6ce9a9f2a7b81b8be81cb302646",
          "message": "chore(deps): pin semantic-release to the Node 24 compatible majors\n\n- Reverts the semantic-release 26 / @semantic-release/changelog 8 / @semantic-release/git 12 half of #28: semantic-release 26 requires Node >= 26.13 while every workflow pins Node 24, so the Release job died on \"node version >=26.13 is required\".\n- package.json and pnpm-lock.yaml are restored to the 39b4ce34 state (last green release run); dependabot re-proposes the Node 24 compatible commitizen 6 bump on its own.\n- dependabot now ignores those three majors until CI moves to Node 26.",
          "timestamp": "2026-12-23T13:00:59+08:00",
          "tree_id": "dbc4d961983b3bb61f691bf90c254887e85419c6",
          "url": "https://github.com/wmzy/haze-ui/commit/a97508c22d01d6ce9a9f2a7b81b8be81cb302646"
        },
        "date": 1798002122831,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 253.929252,
            "unit": "ms",
            "extra": "±10.439732 ms (rme 4.11%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 3.96,
            "unit": "ops/s",
            "extra": "±0.16 ops/s (rme 4.16%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 132.998367,
            "unit": "ms",
            "extra": "±7.204709 ms (rme 5.42%, n=16)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 7.59,
            "unit": "ops/s",
            "extra": "±0.39 ops/s (rme 5.14%, n=16)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.471578,
            "unit": "ms",
            "extra": "±0.009466 ms (rme 2.01%, n=2121)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2298.49,
            "unit": "ops/s",
            "extra": "±19.05 ops/s (rme 0.83%, n=2121)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.534997,
            "unit": "ms",
            "extra": "±0.075436 ms (rme 4.91%, n=652)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 738.15,
            "unit": "ops/s",
            "extra": "±14.93 ops/s (rme 2.02%, n=652)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.789177,
            "unit": "ms",
            "extra": "±0.031816 ms (rme 1.78%, n=559)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 573.71,
            "unit": "ops/s",
            "extra": "±6.2 ops/s (rme 1.08%, n=559)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "c396dc972572d9e1fb2b4750d0aec905649bc3b1",
          "message": "feat: added calendar system adapter support to date pickers\n\n- wired HazeDateAdapter through Calendar, Datepicker, DateRangePicker,\n  and DateTimePicker with ConfigProvider defaults.\n- added four locale packs (nl, pl, tr, vi) and the getLocalePack\n  resolver to the locales entry.",
          "timestamp": "2026-12-23T19:45:16+08:00",
          "tree_id": "dd0eaa9fd2df8f0398b5f54eb6f7512aab8cee5b",
          "url": "https://github.com/wmzy/haze-ui/commit/c396dc972572d9e1fb2b4750d0aec905649bc3b1"
        },
        "date": 1798026601453,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 178.877666,
            "unit": "ms",
            "extra": "±12.750286 ms (rme 7.13%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 5.67,
            "unit": "ops/s",
            "extra": "±0.37 ops/s (rme 6.48%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 107.401784,
            "unit": "ms",
            "extra": "±5.599542 ms (rme 5.21%, n=19)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 9.4,
            "unit": "ops/s",
            "extra": "±0.41 ops/s (rme 4.37%, n=19)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.325206,
            "unit": "ms",
            "extra": "±0.005861 ms (rme 1.80%, n=3075)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 3285.68,
            "unit": "ops/s",
            "extra": "±20.2 ops/s (rme 0.61%, n=3075)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.032467,
            "unit": "ms",
            "extra": "±0.05603 ms (rme 5.43%, n=969)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1164.86,
            "unit": "ops/s",
            "extra": "±21.11 ops/s (rme 1.81%, n=969)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.103392,
            "unit": "ms",
            "extra": "±0.017819 ms (rme 1.61%, n=907)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 940.05,
            "unit": "ops/s",
            "extra": "±9.49 ops/s (rme 1.01%, n=907)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "80fd7789480a468e11e0c3f834dece412aff8e68",
          "message": "feat: added CopilotKit adapters and modern platform primitives\n\n- Added CopilotKit v1/v2 message and event adapters to haze-ui/ai.\n- Extended view transitions to DataTable and Toast and made BackToTop\n  scroll-driven.\n- Migrated Dialog/Drawer to React 19 Activity and cleaned up compiler\n  warnings.",
          "timestamp": "2026-12-24T02:34:43+08:00",
          "tree_id": "6e55d768398d9a6e14a199c36351219b3ca68af8",
          "url": "https://github.com/wmzy/haze-ui/commit/80fd7789480a468e11e0c3f834dece412aff8e68"
        },
        "date": 1798050954375,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · latency",
            "value": 3.139328,
            "unit": "ms",
            "extra": "±0.176574 ms (rme 5.62%, n=478)"
          },
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · throughput",
            "value": 363.34,
            "unit": "ops/s",
            "extra": "±7.15 ops/s (rme 1.97%, n=478)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 148.122227,
            "unit": "ms",
            "extra": "±7.406988 ms (rme 5.00%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.8,
            "unit": "ops/s",
            "extra": "±0.33 ops/s (rme 4.84%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 164.299482,
            "unit": "ms",
            "extra": "±10.954451 ms (rme 6.67%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 6.15,
            "unit": "ops/s",
            "extra": "±0.32 ops/s (rme 5.25%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.2506,
            "unit": "ms",
            "extra": "±0.004828 ms (rme 1.93%, n=3992)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 4288.25,
            "unit": "ops/s",
            "extra": "±21.56 ops/s (rme 0.50%, n=3992)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · latency",
            "value": 39.598456,
            "unit": "ms",
            "extra": "±1.30021 ms (rme 3.28%, n=51)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · throughput",
            "value": 25.54,
            "unit": "ops/s",
            "extra": "±0.71 ops/s (rme 2.78%, n=51)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.784619,
            "unit": "ms",
            "extra": "±0.048451 ms (rme 6.18%, n=1275)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1499.68,
            "unit": "ops/s",
            "extra": "±21.1 ops/s (rme 1.41%, n=1275)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.884631,
            "unit": "ms",
            "extra": "±0.014207 ms (rme 1.61%, n=1131)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1174.67,
            "unit": "ops/s",
            "extra": "±10.41 ops/s (rme 0.89%, n=1131)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "ff01f0781189395a99069383f8c1a7601eeff304",
          "message": "fix: sync hover intent state at commit so submenu close is not lost\n\n- useHoverIntent synced its options ref in a passive effect. A timer-driven open reaches the DOM before passive effects flush, so a pointerover handled in that gap read a stale isOpen and never scheduled the close (Release \"Run tests\": DropdownMenu submenu grace-period flake).\n- Sync the options ref and the submenu pointerover listener in layout effects, matching useFocusScope.",
          "timestamp": "2026-12-24T04:00:38+08:00",
          "tree_id": "a9966ca49acac5d0cc543e72901820c6184ce93a",
          "url": "https://github.com/wmzy/haze-ui/commit/ff01f0781189395a99069383f8c1a7601eeff304"
        },
        "date": 1798056111334,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · latency",
            "value": 3.154075,
            "unit": "ms",
            "extra": "±0.211672 ms (rme 6.71%, n=476)"
          },
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · throughput",
            "value": 365.14,
            "unit": "ops/s",
            "extra": "±7.12 ops/s (rme 1.95%, n=476)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 147.410731,
            "unit": "ms",
            "extra": "±6.952931 ms (rme 4.72%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 6.83,
            "unit": "ops/s",
            "extra": "±0.31 ops/s (rme 4.53%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 181.409541,
            "unit": "ms",
            "extra": "±9.577298 ms (rme 5.28%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 5.56,
            "unit": "ops/s",
            "extra": "±0.27 ops/s (rme 4.93%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.250888,
            "unit": "ms",
            "extra": "±0.004811 ms (rme 1.92%, n=3986)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 4274.85,
            "unit": "ops/s",
            "extra": "±21.16 ops/s (rme 0.50%, n=3986)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · latency",
            "value": 40.484742,
            "unit": "ms",
            "extra": "±1.244672 ms (rme 3.07%, n=50)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · throughput",
            "value": 24.94,
            "unit": "ops/s",
            "extra": "±0.65 ops/s (rme 2.61%, n=50)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 0.75819,
            "unit": "ms",
            "extra": "±0.034563 ms (rme 4.56%, n=1319)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 1520.79,
            "unit": "ops/s",
            "extra": "±20.3 ops/s (rme 1.33%, n=1319)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 0.885556,
            "unit": "ms",
            "extra": "±0.014926 ms (rme 1.69%, n=1130)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 1178.13,
            "unit": "ops/s",
            "extra": "±10.96 ops/s (rme 0.93%, n=1130)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "committer": {
            "email": "1256573276@qq.com",
            "name": "wmzy",
            "username": "wmzy"
          },
          "distinct": true,
          "id": "b7b4856fbfb88d1874353cec3b09a5b5a970d44a",
          "message": "docs: overhauled developer docs and hardened CI release pipeline\n\n- Translated architecture decisions to English and added the Chinese\n  version.\n- Promoted React Compiler lint rules from warn to error.\n- Added CI gates for fresh registry output and stable docs redeploys.",
          "timestamp": "2026-12-28T20:22:29+08:00",
          "tree_id": "798183273ad74dc4b616d9fb7b4a94855efb938c",
          "url": "https://github.com/wmzy/haze-ui/commit/b7b4856fbfb88d1874353cec3b09a5b5a970d44a"
        },
        "date": 1798460623597,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · latency",
            "value": 4.455141,
            "unit": "ms",
            "extra": "±0.278948 ms (rme 6.26%, n=337)"
          },
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · throughput",
            "value": 255.1,
            "unit": "ops/s",
            "extra": "±6.41 ops/s (rme 2.51%, n=337)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 194.246782,
            "unit": "ms",
            "extra": "±14.903179 ms (rme 7.67%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 5.23,
            "unit": "ops/s",
            "extra": "±0.34 ops/s (rme 6.54%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 244.887602,
            "unit": "ms",
            "extra": "±17.803134 ms (rme 7.27%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 4.14,
            "unit": "ops/s",
            "extra": "±0.27 ops/s (rme 6.62%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.403784,
            "unit": "ms",
            "extra": "±0.007552 ms (rme 1.87%, n=2477)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2656.5,
            "unit": "ops/s",
            "extra": "±20.19 ops/s (rme 0.76%, n=2477)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · latency",
            "value": 59.213004,
            "unit": "ms",
            "extra": "±3.052446 ms (rme 5.16%, n=34)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · throughput",
            "value": 17.19,
            "unit": "ops/s",
            "extra": "±0.73 ops/s (rme 4.27%, n=34)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.226195,
            "unit": "ms",
            "extra": "±0.071515 ms (rme 5.83%, n=816)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 958.16,
            "unit": "ops/s",
            "extra": "±18.19 ops/s (rme 1.90%, n=816)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.376649,
            "unit": "ms",
            "extra": "±0.024582 ms (rme 1.79%, n=727)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 753.2,
            "unit": "ops/s",
            "extra": "±8.43 ops/s (rme 1.12%, n=727)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "committer": {
            "name": "wmzy",
            "username": "wmzy",
            "email": "1256573276@qq.com"
          },
          "id": "b7b4856fbfb88d1874353cec3b09a5b5a970d44a",
          "message": "docs: overhauled developer docs and hardened CI release pipeline\n\n- Translated architecture decisions to English and added the Chinese\n  version.\n- Promoted React Compiler lint rules from warn to error.\n- Added CI gates for fresh registry output and stable docs redeploys.",
          "timestamp": "2026-12-28T12:22:29Z",
          "url": "https://github.com/wmzy/haze-ui/commit/b7b4856fbfb88d1874353cec3b09a5b5a970d44a"
        },
        "date": 1798462640251,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · latency",
            "value": 4.879712,
            "unit": "ms",
            "extra": "±0.29244 ms (rme 5.99%, n=308)"
          },
          {
            "name": "ChatContainer · rerenders 200 messages with a streaming tail update · 200 messages + streaming rerender · throughput",
            "value": 229.02,
            "unit": "ops/s",
            "extra": "±5.67 ops/s (rme 2.48%, n=308)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · latency",
            "value": 218.388961,
            "unit": "ms",
            "extra": "±14.087063 ms (rme 6.45%, n=15)"
          },
          {
            "name": "DataTable · renders 1000 rows · mount + unmount 1000 rows · throughput",
            "value": 4.63,
            "unit": "ops/s",
            "extra": "±0.27 ops/s (rme 5.86%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · latency",
            "value": 236.242329,
            "unit": "ms",
            "extra": "±14.408343 ms (rme 6.10%, n=15)"
          },
          {
            "name": "DataTable · rerenders 1000 rows on sorting flips · sorting flip rerender (asc ⇄ desc) · throughput",
            "value": 4.28,
            "unit": "ops/s",
            "extra": "±0.24 ops/s (rme 5.55%, n=15)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · latency",
            "value": 0.46092,
            "unit": "ms",
            "extra": "±0.009121 ms (rme 1.98%, n=2170)"
          },
          {
            "name": "Select · toggles the floating panel open and closed · open + close cycle (50 options) · throughput",
            "value": 2326.61,
            "unit": "ops/s",
            "extra": "±17.24 ops/s (rme 0.74%, n=2170)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · latency",
            "value": 67.464812,
            "unit": "ms",
            "extra": "±3.06735 ms (rme 4.55%, n=30)"
          },
          {
            "name": "StreamingText · appends 400 incremental live tokens · 400 live-immediate token updates · throughput",
            "value": 15.01,
            "unit": "ops/s",
            "extra": "±0.61 ops/s (rme 4.08%, n=30)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · latency",
            "value": 1.231809,
            "unit": "ms",
            "extra": "±0.051365 ms (rme 4.17%, n=812)"
          },
          {
            "name": "VirtualList · renders 5000 items · mount + unmount 5000 items (windowed) · throughput",
            "value": 907.28,
            "unit": "ops/s",
            "extra": "±15.15 ops/s (rme 1.67%, n=812)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · latency",
            "value": 1.51823,
            "unit": "ms",
            "extra": "±0.033697 ms (rme 2.22%, n=659)"
          },
          {
            "name": "VirtualList · moves the window on scroll · scroll event → window rerender · throughput",
            "value": 690.08,
            "unit": "ops/s",
            "extra": "±8.95 ops/s (rme 1.30%, n=659)"
          }
        ]
      }
    ]
  }
}