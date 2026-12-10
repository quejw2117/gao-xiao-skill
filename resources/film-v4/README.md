# 清华大学宣传片 · 第四版

将整个压缩包解压到桌面的 `thu` 文件夹。`output/清华大学宣传片_v4.mp4` 是可直接播放的成片，`film-v4/` 是编辑与预览工程。1920 × 1080，30 fps，从第 0 帧到第 1164 帧，共 38.83 秒。

## 预览与导出

进入 `film-v4`，运行 `python -m http.server 8000`，浏览器打开 `http://localhost:8000/`。点击播放或拖动进度条逐帧检查。播放器以音轨时间驱动画面。

重新导出需要 Node.js 20+、FFmpeg、Noto Sans CJK SC 与 Noto Serif CJK SC 字体。在 `film-v4` 执行：

```sh
npm install
npm run render
```

成片默认写入 `thu/output/清华大学宣传片_v4.mp4`。导出关键帧使用 `npm run stills`。如要保留一份不同文件名的试剪，可用 `node render.cjs ../output/试剪.mp4`。

## 编辑

- `content.js` 存放全片镜头边界、16 次闪切的帧号、八张校史卡。
- `film.js` 保存画面、文案和动画。`flashCards` 控制摘句的字体、色彩及标题换行。所有镜头的动效共用同一套 30 fps 帧号。
- `assets/` 包含所需照片、标识及原混合音轨。发射段由代码绘制。
- 《分镜与卡点》列出新版用到的落点。`assets/credits.json` 列有照片、科学成果与排名的出处。
