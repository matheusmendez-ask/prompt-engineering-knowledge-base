---
title: "Drawing TiKZ Diagram"
url: "https://www.promptingguide.ai/prompts/coding/tikz"
route: "/prompts/coding/tikz"
section: "prompts"
breadcrumbs: ["Prompt Hub","Coding","Draw TiKZ Diagram"]
scraped_at: "2026-11-26"
---

# Drawing TiKZ Diagram

## Background

This prompt tests an LLM's code generation capabilities by prompting it to draw a unicorn in TiKZ. In the example below the model is expected to generated the LaTeX code that can then be used to generate the unicorn or whichever object was passed.

## Prompt

```
Draw a unicorn in TiKZ
```

## Code / API

```python
from openai import OpenAI
client = OpenAI()

response = client.chat.completions.create(
    model="gpt-4",
    messages=[
        {
        "role": "user",
        "content": "Draw a unicorn in TiKZ"
        }
    ],
    temperature=1,
    max_tokens=1000,
    top_p=1,
    frequency_penalty=0,
    presence_penalty=0
)
```

## Reference

- [Sparks of Artificial General Intelligence: Early experiments with GPT-4](https://arxiv.org/abs/2303.12712) (13 April 2023)
