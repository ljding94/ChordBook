# ChordBook

和弦本。

十二套经典和弦进行，可以换调、循环播放，再跟着哼。适合每天十五分钟的写歌练习：前五分钟换着弹，中间五分钟哼，最后五分钟把旋律留下来。

吉他可以先用 C、G、D 大调。钢琴从 C 大调开始就好。

## 本地运行

```bash
npm install
npm run dev
```

开发服务器在 [http://127.0.0.1:3847](http://127.0.0.1:3847)。

```bash
npm test
npm run lint
```

播放用浏览器的 Web Audio，不需要额外的音源或账号。上次选的调、进行和速度会留在这台浏览器里。

## Cloudflare

`npm run build` writes the static site to `out/`. `wrangler.jsonc` publishes that folder, so do not use the Next.js preset. That preset runs `opennextjs-cloudflare` and fails on this static export.

In the Worker’s build settings:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |
| Node.js | 22 |

No build variables are required. The Worker name in `wrangler.jsonc` is `chordbook`; the custom domain has to be attached to that Worker.
