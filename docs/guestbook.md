---
title: 留言板
layout: page
titleTemplate: ':title · FDE-Wiki'
description: FDE-Wiki 留言板：提问、纠错、交流讨论。支持多级回复问答，留言与回复基于 GitHub Discussions 存储。
head:
  - - link
    - rel: canonical
      href: "https://fde-wiki.github.io/guestbook"
---

<script setup>
import Giscus from './.vitepress/theme/components/Giscus.vue';
</script>

# 留言板 💬

欢迎留言交流——提问、纠错、补充案例、讨论 FDE 相关话题都可以。

**怎么用（支持多级回复问答）：**

1. 点击下方评论框，使用 GitHub 账号登录后即可发布留言（一条留言 = 一个 Discussion 主题）；
2. 每条留言下方点「**回复**」，即可对该留言进行回复；
3. 对回复再点「回复」，即可继续追问——**留言 → 回复 → 再回复**，形成多级问答串；
4. 支持 Markdown 格式与表情回应（👍），留言数据存储在 [GitHub Discussions](https://github.com/FDE-Wiki/FDE-Wiki.github.io/discussions)，本站只做展示。

<Giscus />

