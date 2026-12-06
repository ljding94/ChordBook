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

## Cloudflare Pages

构建会产出静态目录 `out/`，可以直接挂到 Cloudflare Pages，再用你自己的域名。

在 Cloudflare 里选 **Workers & Pages → Create → Pages → Connect to Git**，仓库选 `ljding94/ChordBook`：

| 设置 | 值 |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node.js | 22 |

保存后 Pages 会在每次推送到 `main` 时自动构建。构建成功后，在该项目的 **Custom domains** 里加上你的域名，按提示改 DNS。

也可以在本机直接发布同一次构建：

```bash
npm run build
npx wrangler pages deploy out --project-name chordbook
```
