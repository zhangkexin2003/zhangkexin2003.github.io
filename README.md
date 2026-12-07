# 落予你（Kathy）｜初中英语语法知识重构 · 基础版

面向初中生和中考复习的英语语法学习网站。全站包含 **14 个语法专题、225 道互动题和 14 份可打印的三色笔记讲义**。可以按课程顺序学习，也可以直接选择需要复习的专题。

**[在线打开基础版](https://zhangkexin2003.github.io/)**

## 课程目录

| 板块 | 专题 |
| --- | --- |
| [词法基础](https://zhangkexin2003.github.io/#/group/vocabulary) | 名词、代词、数词、冠词、介词、连词、形容词与副词 |
| [句子构造](https://zhangkexin2003.github.io/#/group/sentence-structure) | 句子成分、五大基本句型 |
| [动词体系](https://zhangkexin2003.github.io/#/group/verbs) | 谓语动词、非谓语动词 |
| [三大从句](https://zhangkexin2003.github.io/#/group/clauses) | 宾语从句、定语从句、状语从句 |

## 如何学习

1. **看讲解**。从课程目录进入专题，按小节查看语法规则、对比表格、例句拆解和易混点。点击「下载原始 Word 讲义（可打印）」可以下载对应的讲义。
2. **做练习**。逐题提交即可查看正误、正确答案和解析。全英文题干附有中文题意。答完后提交整套练习，即可查看成绩和各知识点的答题情况。
3. **复习错题**。错题会自动加入错题本。重做答对后会标记为「已掌握」，累计答错次数会保留。学习记录可查看各专题的进度和最近一次整套练习报告。

## 离线使用与学习记录

- 从 GitHub 仓库选择 **Code → Download ZIP**，解压后双击 [index.html](index.html)。保留 `assets/` 和 `source/original/`，离线也能做题和下载讲义。
- 在线和离线均无需注册或安装依赖。进度、答题记录和错题保存在当前浏览器的本地存储中。线上和离线使用各自的记录，换浏览器、移动离线文件路径或清除浏览数据会影响记录的读取。

## 发布文件

| 路径 | 内容 |
| --- | --- |
| `index.html` | 课程网站入口 |
| `assets/css/`、`assets/js/` | 样式、课程数据包和交互代码 |
| `source/original/` | 14 份可下载的 Word 讲义 |
| `.nojekyll` | GitHub Pages 的静态发布标记 |

网站由 GitHub Pages 从 `main` 分支根目录发布。页面使用 HTML、CSS 和原生 JavaScript，发布时无需构建。

## 本地课程维护

完整的本地课程目录还包含 `data/`、`source/extracted/`、`scripts/`、`课程内容分析.md` 和 `测试报告.md`。维护时可在 `scripts/materials.mjs` 更新教学目标和例句，在 `scripts/key-points.txt` 更新重点归纳，在 `scripts/questions/` 编辑互动题。题目的 `source` 字段记录对应的讲义、标题和提取稿块号。

在完整的本地课程目录运行以下命令。维护脚本使用 Node.js 24 验证。

```powershell
node scripts/analyze.mjs
node scripts/build-data.mjs
node scripts/browser-test.mjs
node scripts/browser-test.mjs "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
```

`build-data.mjs` 会同步课程 JSON 和网页直接读取的 `assets/js/course-data.js`。更新课程后，提交新的数据包及相关网页文件即可重新发布。

讲义与课程整理：落予你（Kathy）
