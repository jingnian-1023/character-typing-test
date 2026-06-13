# 字符录入测试系统 · 考生端

银行技能竞赛 — Vue3 + Vite + TypeScript 前端。

## 功能

- 柜员号登录 + 题库选择
- 倒计时 + 原文对照 + 逐字实时着色录入
- 禁止复制粘贴，仅键盘输入
- 逐字符比对评分（整串惩罚规则）
- 错题回顾 + 速度排名

## 环境

```bash
npm install      # Node.js 22+
npm run dev      # http://localhost:5173
npm run build    # 产出 dist/
```

## 项目结构

```
src/
├── components/       ← Vue 组件
│   ├── StartPage.vue       开始页（登录+选题）
│   ├── TypingPage.vue      答题页（核心）
│   ├── ResultPage.vue      结果页+错题回顾
│   ├── TimerBar.vue        倒计时进度条
│   ├── TextDisplay.vue     原文逐字着色展示
│   └── InputArea.vue       录入输入框
├── engine/
│   └── scorer.ts           评分引擎（比对+计分）
├── types/
│   └── index.ts            TypeScript 类型
└── mock/
    └── questions.json      3 套模拟题库
```
