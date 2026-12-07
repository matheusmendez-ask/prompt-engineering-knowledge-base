---
title: "How Faithful are RAG Models?"
url: "https://www.promptingguide.ai/research/rag-faithfulness"
route: "/research/rag-faithfulness"
section: "research"
breadcrumbs: ["LLM Research Findings","RAG Faithfulness"]
scraped_at: "2026-11-26"
---

# How Faithful are RAG Models?

[Embedded content](https://www.youtube.com/embed/eEU1dWVE8QQ?si=b-qgCU8nibBCSX8H)

This new paper by [Wu et al. (2024)](https://arxiv.org/abs/2404.10198) aims to quantify the tug-of-war between RAG and LLMs' internal prior.

It focuses on GPT-4 and other LLMs on question answering for the analysis.

It finds that providing correct retrieved information fixes most of the model mistakes (94% accuracy).

!["RAG Faithfulness"](https://www.promptingguide.ai/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Frag-faith.d552f1f8.png&w=1920&q=75) *Source: [Wu et al. (2024)](https://arxiv.org/abs/2404.10198)*

When the documents contain more incorrect values and the LLM's internal prior is weak, the LLM is more likely to recite incorrect information. However, the LLMs are found to be more resistant when they have a stronger prior.

The paper also reports that "the more the modified information deviates from the model's prior, the less likely the model is to prefer it."

So many developers and companies are using RAG systems in production. This work highlights the importance of assessing risks when using LLMs given different kinds of contextual information that may contain supporting, contradicting, or completely incorrection information.
