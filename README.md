# 康波周期 · 大宗商品价格长波观测台

一个**可直接双击打开的单文件 HTML 工具**，把金 / 银 / 铂 / 钯 + WTI / 布伦特 / 汽油 / 天然气的价格曲线，按尽可能长的时间跨度画出来，叠加康波周期背景带，观察大宗商品价格与长波的对应关系。

![全跨度视图](data/previewAll.png)

## 打开方式

直接双击 `康波周期价格观测台.html`，无需安装、无需构建、无需联网（数据已内置）。推荐使用 Chrome / Edge。

## 数据覆盖

| 品种 | 起点 | 品种 | 起点 |
|---|---|---|---|
| 黄金 | 1258 年 | WTI 原油 | 1986 年 |
| 白银 | 1688 年 | 布伦特原油 | 1987 年 |
| 铂金 | 1960 年 | 天然气 | 1997 年 |
| 钯金 | 1990 年 | 汽油 RBOB | 1986 年 |

真正跨五轮康波的只有黄金和白银；能源品种仅覆盖第四波后半段至今。工具按各品种真实起点绘线，不外推补齐。

## 功能

- 8 个品种曲线叠加，可勾选、全选 / 清空
- 六档快捷区间（近 10 年 / 5 年 / 2 年 / 半年 / 3 个月 / 1 个月）+ 全跨度 + 双端时间滑块 + 拖拽平移 + 滚轮缩放
- 绝对价格 / 归一化 / 实际价格（CPI 平减）三种口径，线性 / 对数坐标
- 计价锚点切换（美元 / 人民币，按实时汇率折算）
- 周金涛 / 泽平两套康波四阶段背景带，可切换
- 历史事件标注，悬停显示时间段并高亮区间
- 鼠标十字准线 + 曲线交点同心圆强调
- 图表全屏，全屏下保留时间范围控制
- 金油比 / 金银比右轴
- 实时数据刷新（7 个无需 key 的 CORS 源直连：4 金属现价 + 黄金日线 + 3 汇率冗余；首次刷新可补十余个实时点。能源可选 Alpha Vantage key，失败静默降级）

## 数据来源

MeasuringWorth、freegoldapi.com（历史口径，已失效的实时接口已移除）、thegoldrates.com、xaus.com、World Bank Pink Sheet、GoldPrice.com、EIA（经 GitHub `datasets/oil-prices`）、FRED、api.gold-api.com、open.er-api.com。各段口径与拼接方式在页面底部"数据来源、口径与缺口说明"中如实标注。

**实时刷新源（浏览器直连，CORS 开放、无需 key）**：四种贵金属现价 `api.gold-api.com`；黄金日线历史 `xaus.com`（可补齐末端到今日的所有交易日）；汇率三源冗余 `open.er-api.com` / `frankfurter.app`（ECB） / `currency-api.pages.dev`。能源（WTI/布伦特/天然气）仍需配置 Alpha Vantage key，免费额度有限，失败静默降级。已移除失效接口 `freegoldapi` 实时端点与 `algospecial`（返回空数据）。

## 目录结构

```
康波周期价格观测台.html   成品：单文件离线工具（含内联动效层）
index.html               同上，供 GitHub Pages 使用
template.html            页面模板
data/
  app.js                 应用逻辑（Canvas 绘图 + 交互 + 实时刷新）
  enhance.js             动效增强层（anime.js v5，零侵入，可整体删除）
  build_data.py          数据清洗脚本（原始 CSV/XLSX → commodities.json）
  build_html.py          构建脚本（模板 + 数据 + 逻辑 + 动效 → 单文件 HTML）
  commodities.json       统一格式的数据
  vendor/anime.umd.min.js  anime.js v5.0.1（MIT），内联进成品，无外部依赖
  verify.js              浏览器自动化验证脚本
  preview*.png           验证截图
```

## 重新构建

`build_data.py` 和 `verify.js` 内含本机绝对路径，在其他机器上使用时需先改成自己的路径。`build_html.py` 已改为按脚本位置自动定位，可直接运行：

```bash
python data/build_data.py     # 重建 commodities.json（需先下载原始数据到缓存目录）
python data/build_html.py     # 生成单文件 HTML（内联数据 + app.js + anime.js + enhance.js）
node data/verify.js           # Chrome 渲染验证（需 puppeteer-core）
```

### 动效增强层说明

`data/enhance.js` 是一层**零侵入**的动效：入场分区交错淡入、按钮点击弹性 + 涟漪、分段控件切换强调、主题与刷新按钮统一缩放弹跳、状态脉冲呼吸。它不修改 `app.js` 的业务逻辑与事件绑定，删除该文件并重新构建即可回退这部分。库使用 anime.js v5（MIT，`data/vendor/anime.umd.min.js`），已内联进单文件，离线可用。系统开启「减少动画」时增强层自动跳过。

本轮 UI 重构（已 CDP 验证，0 报错）：
- **排版六级层级**：眉题（金色小标）→ 大标题 40px/700（移动端 25px）→ 副标题 13.5px → 卡片小标题 16px（金色竖线）→ 字段标签 11.5px → 正文
- **配色**：黑白灰为主；明亮主题浅灰底 `#f2f2f0`（非纯白）、卡片近白 `#fbfbfa`；香槟金 `#a9812b` 作强调（眉题、标题分隔点、小标题竖线、状态脉冲、时间轴徽标、表头线、折叠标题）；暗色主题深灰黑底 + 亮金，强调色随主题自动调整。品种选中态改为**黑底白边白字**（随主题反转）
- **按钮互动**：hover 抬升柔光、`:focus-visible` 键盘焦点环、点击涟漪 + 弹性、chip 色点呼吸、分段控件激活内阴影 + 金色底标；**主题与刷新按钮统一缩放弹跳**（0.82→1.06→1，spring 手感），不再旋转
- **时间轴重构**（`app.js` 的 `drawTimeSlider`）：圆角轨道 + 渐变选中段 + 阴影圆环手柄 + 年份刻度线 + 区间年份徽标；拖拽坐标逻辑不变（已验证拖拽生效）
- **表格视觉**（`template.html`）：渐变吸顶表头（金色底线）、品种彩色标识点、斑马纹、日期等宽对齐、圆角容器、窄屏横向滚动

## 实时数据源密钥

页面底部"实时数据源密钥配置"可填 Alpha Vantage 免费 key 以拉取能源实时数据；不填则使用内置数据。密钥只存在浏览器 localStorage，不写入项目文件。其余公开 API 无需配置。

## 免责声明

本工具基于公开数据分析，仅供参考，不构成投资建议。市场有风险，投资需谨慎。过往表现不预示未来收益。
