---
title: "Efficient Infinite Context Transformers"
url: "https://www.promptingguide.ai/research/infini-attention"
route: "/research/infini-attention"
section: "research"
breadcrumbs: ["LLM Research Findings","Infini-Attention"]
scraped_at: "2026-11-26"
---

# Efficient Infinite Context Transformers

[Embedded content](https://www.youtube.com/embed/tOaTaQ8ZGRo?si=pFP-KiLe63Ppl9Pd)

A new [paper](https://arxiv.org/abs/2404.07143) by Google integrates compressive memory into a vanilla dot-product attention layer.

The goal is to enable Transformer LLMs to effectively process infinitely long inputs with bounded memory footprint and computation.

They propose a new attention technique called Infini-attention which incorporates a compressive memory module into a vanilla attention mechanism.

!["Infini-Attention"](https://www.promptingguide.ai/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Finfini-attention.8330113a.png&w=1920&q=75)

It builds in both masked local attention and long-term linear attention into a single Transformer block. This allows the Infini-Transformer model to efficiently handle both long and short-range contextual dependencies.

This approach outperforms baseline models on long-context language modeling with a 114x compression ratio of memory!

They also show that a 1B LLM can naturally scale to a 1M sequence length and a 8B model achieves a new SoTA result on a 500K length book summarization task.

Given how important long-context LLMs are becoming having an effective memory system could unlock powerful reasoning, planning, continual adaption, and capabilities not seen before in LLMs.
