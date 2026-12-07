---
title: "Directional Stimulus Prompting"
url: "https://www.promptingguide.ai/techniques/dsp"
route: "/techniques/dsp"
section: "techniques"
breadcrumbs: ["Prompting Techniques","Directional Stimulus Prompting"]
scraped_at: "2026-11-26"
---

# Directional Stimulus Prompting

[Li et al., (2023)](https://arxiv.org/abs/2302.11520) proposes a new prompting technique to better guide the LLM in generating the desired summary.

A tuneable policy LM is trained to generate the stimulus/hint. Seeing more use of RL to optimize LLMs.

The figure below shows how Directional Stimulus Prompting compares with standard prompting. The policy LM can be small and optimized to generate the hints that guide a black-box frozen LLM.

![DSP](https://www.promptingguide.ai/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fdsp.27a0005f.jpeg&w=3840&q=75)

Image Source: [Li et al., (2023)](https://arxiv.org/abs/2302.11520)

Full example coming soon!

## Related Learning

[Course ### Prompt Engineering for LLMs Master directional stimulus prompting and advanced techniques for guiding LLM outputs.Beginner2 hours](https://academy.dair.ai/courses/introduction-prompt-engineering)[Course ### Building Effective AI Agents Learn to build effective AI agents. Covers function calling, tool integration, and debugging agentic systems.Intermediate5 hours](https://academy.dair.ai/courses/building-effective-ai-agents)
