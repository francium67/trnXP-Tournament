# 二选一 XP 测试

一个移动端优先的“二选一淘汰制偏好测试”。用户每轮必须从两个选项中留下一个，胜者晋级、败者淘汰；奇数轮的最后一项自动轮空，直到只剩唯一结果。

项目采用 React、TypeScript、Vite 和原生 CSS，不需要后端、数据库、登录或第三方统计服务。测试、进度和自定义内容都保存在当前浏览器的 `localStorage` 中，可直接部署到 GitHub Pages。

## 功能

- 两个内置题库：同人女右位 / 左位 XP 二选一，各 48 项
- 任意数量候选项的通用淘汰赛引擎，支持奇数轮空
- 原始顺序或开始时 Fisher–Yates 随机排序
- 快速选择反馈、完整撤销、重新开始与安全退出
- 本地自动保存；刷新或关闭页面后可继续
- 通过 `testId` + `testVersion` 检测题库版本变更
- 结果页展示唯一胜者、选择次数和完整淘汰路径
- 手动创建、编辑、删除本地测试
- 导入纯文本 / JSON v1，导出 JSON v1，复制测试数据
- HashRouter 路由，兼容 GitHub Pages 子路径和刷新
- 浅色 / 深色系统主题、键盘操作和移动端响应式布局
- Vitest 核心算法测试

## 本地运行

需要 Node.js 20 或更高版本。

Windows 用户也可以直接双击项目根目录的 `start.bat`。启动器会在首次运行时安装依赖、启动本地服务，并自动打开浏览器；使用期间请保持启动器窗口开启。

```bash
npm install
npm run dev
```

Vite 会输出本地访问地址，通常为 `http://localhost:5173/`。

## 构建

```bash
npm run build
```

构建结果位于 `dist/`。Vite 使用相对资源路径，因此网站部署在 `https://username.github.io/repository-name/` 这类仓库子路径时也能正确加载资源。

如确实需要显式 base path，也可以在构建时提供 `VITE_BASE_PATH`，例如：

```bash
VITE_BASE_PATH=/repository-name/ npm run build
```

## 测试

```bash
npm test
```

测试覆盖 0、1、2、3、4、5、奇数轮空、大量候选、始终选择左/右、撤销和唯一胜者等核心场景，也包含基础导入适配器测试。

## 部署到 GitHub Pages

仓库已包含 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，推送到 `main` 后会自动安装依赖、运行测试、构建并部署。

1. 在 GitHub 创建一个 repository。
2. 将本项目提交并推送到该 repository 的 `main` 分支。
3. 打开 repository 的 **Settings → Pages**。
4. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
5. 打开 **Actions**，等待 “Deploy to GitHub Pages” workflow 完成。
6. 从 workflow 或 Pages 设置页打开生成的 `github.io` 链接。

首次部署时只需要手动完成 Source 选择；后续每次推送到 `main` 都会自动重新部署。

## 测试数据结构

内置数据位于 `src/data/defaultTests.ts`，测试内容与 UI、淘汰算法完全分离：

```ts
interface TestDefinition {
  id: string
  title: string
  description?: string
  items: TestItem[]
  version: number
  source: 'built-in' | 'custom'
  shareId?: string
}

interface TestItem {
  id: string
  text: string
}
```

每个内置测试都是独立的 `TestDefinition`，程序不会假设它们具有相同题库。修改某个内置题库后应递增该测试的 `version`，旧进度会被识别为不兼容并提示重新开始。

## 自定义测试

在首页进入“创建 / 导入测试”：

- 手动创建：填写标题，在文本框中一行输入一个选项。
- 自动清理：每行会 `trim`，空行和完全重复项会被去除。
- 至少需要 2 个有效选项。
- 超过 256 个选项不会被阻止，但界面会提示测试可能很长。
- 自定义测试只保存在当前浏览器；清理浏览器网站数据后会消失。
- 首页“我的测试”中可以开始、继续、编辑、导出、复制或删除。

## 导入与导出

导入逻辑位于 `src/import/`，通过 `TestImporter` 适配器将外部格式统一转换为 `TestDefinition`。淘汰赛引擎和页面不会区分数据来自内置题库、手动创建、JSON 还是纯文本。

### 纯文本

单独填写标题时，粘贴内容全部按“一行一个选项”读取。标题留空时，第一行作为标题，其余行作为选项：

```text
我的角色测试
角色 A
角色 B
角色 C
```

### JSON v1

```json
{
  "version": 1,
  "title": "我的测试",
  "items": ["角色 A", "角色 B", "角色 C"]
}
```

导出和“复制测试数据”目前都使用这个结构。

> **注意：导入格式目前处于 v1 暂定阶段，后续可能发生变化。** 新格式应作为新的 importer 添加，再转换成同一个 `TestDefinition`，不要把格式判断放进 Tournament Engine 或页面逻辑。

## 项目结构

```text
src/
  components/     可复用的选择卡、测试卡、进度条、确认弹窗
  core/           通用 Tournament Engine 与单元测试
  data/           独立的内置测试定义和数据查询
  import/         文本 / JSON v1 导入适配器与导出转换
  pages/          首页、介绍、对战、结果、自定义测试页面
  storage/        防损坏的 localStorage 读写层
  types/          Test 与 Tournament TypeScript 类型
  utils/          稳定 ID、Fisher–Yates shuffle 等工具
.github/workflows/deploy.yml
```

## 路由与静态托管

项目使用 `HashRouter`，示例路径为：

```text
/#/
/#/test/right-xp
/#/play/right-xp
/#/result/right-xp
/#/create
```

`#` 后的路由不会发送到 GitHub Pages 服务器，因此直接打开或刷新子页面不会产生服务器 404。整个项目是纯静态前端，不包含登录、后端、数据库、Cookie 追踪或分析 SDK。
