# 标签打印工作室

这是基于 [supvan-katasymbol-printer-web-ui](https://github.com/khromov/supvan-katasymbol-printer-web-ui) 的中文版本，保留原项目的编辑器及打印协议。原项目许可证和原作者信息见 `LICENSE` 与 `README.md`。

## 在线使用

- [打开汉化版标签打印工作室](https://xiaohutaoqvq.github.io/supvan-t50s/)
- [打开原项目在线演示](https://khromov.github.io/supvan-katasymbol-printer-web-ui/)

## 功能

支持文字、二维码、一维条码、图片、图标、图形和表格；文字可倾斜或沿弧形、椭圆排列。标签设计可保存在当前浏览器，也可导出或导入 JSON 模板。支持设置打印浓度和位置偏移。

当前上游代码基线：[`fc07ec2`](https://github.com/khromov/supvan-katasymbol-printer-web-ui/commit/fc07ec2ea3ca8ae1c5efef80ed5cf38a4251a617)。升级后新增功能仍需在实际打印机和标签纸上确认效果。

## 本地运行

需要 Node.js 24：

```sh
npm ci --ignore-scripts
npm run dev
```

使用 Chrome 或 Edge 打开终端显示的 HTTPS 地址。Android 手机可以使用 Chrome 打开部署后的 HTTPS 地址，通过蓝牙连接打印机。

## 检查和构建

```sh
npm run check
node --import tsx scripts/test-t5080.ts
npm run build
```

构建结果位于 `dist/`，可部署到支持 HTTPS 的静态网站托管服务。网页通过浏览器与打印机直接通信。

## 打印机

原项目提供 T50S 支持。此中文版本保留上游打印协议；不同设备和纸张仍需实机验证。
