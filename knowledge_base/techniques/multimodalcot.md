---
title: "Multimodal CoT Prompting"
url: "https://www.promptingguide.ai/techniques/multimodalcot"
route: "/techniques/multimodalcot"
section: "techniques"
breadcrumbs: ["Prompting Techniques","Multimodal CoT"]
scraped_at: "2026-11-26"
---

# Multimodal CoT Prompting

[Zhang et al. (2023)](https://arxiv.org/abs/2302.00923) recently proposed a multimodal chain-of-thought prompting approach. Traditional CoT focuses on the language modality. In contrast, Multimodal CoT incorporates text and vision into a two-stage framework. The first step involves rationale generation based on multimodal information. This is followed by the second phase, answer inference, which leverages the informative generated rationales.

The multimodal CoT model (1B) outperforms GPT-3.5 on the ScienceQA benchmark.

![MCOT](https://www.promptingguide.ai/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fmultimodal-cot.a84f6cc1.png&w=1920&q=75)

Image Source: [Zhang et al. (2023)](https://arxiv.org/abs/2302.00923)

Further reading:

- [Language Is Not All You Need: Aligning Perception with Language Models](https://arxiv.org/abs/2302.14045) (Feb 2023)

## Related Learning

[Course ### Prompt Engineering for LLMs Master multimodal prompting, chain-of-thought, and advanced reasoning techniques.Beginner2 hours](https://academy.dair.ai/courses/introduction-prompt-engineering)[Course ### Building Effective AI Agents Learn to build effective AI agents. Covers function calling, tool integration, and debugging agentic systems.Intermediate5 hours](https://academy.dair.ai/courses/building-effective-ai-agents)
