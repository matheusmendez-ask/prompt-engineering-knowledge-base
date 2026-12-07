---
title: "Evaluating Composite Functions"
url: "https://www.promptingguide.ai/prompts/mathematics/composite-functions"
route: "/prompts/mathematics/composite-functions"
section: "prompts"
breadcrumbs: ["Prompt Hub","Mathematics","Evaluating Composite Functions"]
scraped_at: "2026-11-26"
---

# Evaluating Composite Functions

## Background

This prompt tests an LLM's mathematical capabilities by prompting it to evaluate a given composition function.

## Prompt

Suppose $g(x) = f^{-1}(x), g(0) = 5, g(4) = 7, g(3) = 2, g(7) = 9, g(9) = 6$ what is $f(f(f(6)))$?

## Code / API

```python
from openai import OpenAI
client = OpenAI()

response = client.chat.completions.create(
model="gpt-4",
messages=[
    {
    "role": "user",
    "content": "Suppose  g(x) = f^{-1}(x), g(0) = 5, g(4) = 7, g(3) = 2, g(7) = 9, g(9) = 6 what is f(f(f(6)))?\n"
    }
],
temperature=1,
max_tokens=256,
top_p=1,
frequency_penalty=0,
presence_penalty=0
)
```

## Reference

- [Sparks of Artificial General Intelligence: Early experiments with GPT-4](https://arxiv.org/abs/2303.12712) (13 April 2023)
