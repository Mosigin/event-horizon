# Event Horizon

一个在浏览器中实时运行的交互式黑洞可视化实验。画面受电影《星际穿越》中黑洞视觉语言启发，使用 HTML Canvas 独立绘制，不需要框架或构建工具。

![Event Horizon 运行效果](assets/event-horizon-preview.png)

> 这是非官方的视觉实验，不包含或复制电影原始素材。

## 特点

- 实时 Canvas 粒子与多层发光效果
- 模拟吸积盘、引力透镜和事件视界
- 粒子沿不同轨道和方向运动
- 鼠标移动会产生轻微的视差扰动
- 自适应不同屏幕尺寸
- 无需安装依赖，可直接部署到 GitHub Pages

## 本地预览

直接在现代浏览器中打开 `index.html` 即可。也可使用任意静态文件服务器打开项目目录。

## 部署到 GitHub Pages

1. 将项目上传到一个公开的 GitHub 仓库。
2. 在仓库中打开 **Settings → Pages**。
3. 在 **Build and deployment** 中选择 **Deploy from a branch**。
4. 选择 `main` 分支和 `/ (root)` 目录后保存。

稍后即可通过 `https://<username>.github.io/<repository>/` 访问。

## 项目结构

```text
.
├── index.html   # 页面结构
├── style.css    # 界面与排版
└── script.js    # Canvas 绘制、粒子与动画
```

## 性能

效果为高粒子密度设计，更适合桌面级显卡。在低功耗设备上可通过减少 `script.js` 中的粒子数量来提高帧率。

## License

项目以 [MIT License](LICENSE) 开源，可自由学习、修改和使用。
