---
title: "Physical Reasoning with LLMs"
url: "https://www.promptingguide.ai/prompts/reasoning/physical-reasoning"
route: "/prompts/reasoning/physical-reasoning"
section: "prompts"
breadcrumbs: ["Prompt Hub","Reasoning","Physical Reasoning"]
scraped_at: "2026-11-26"
---

# Physical Reasoning with LLMs

## Background

This prompt tests an LLM's physical reasoning capabilities by prompting it to perform actions on a set of objects.

## Prompt

```
Here we have a book, 9 eggs, a laptop, a bottle and a nail. Please tell me how to stack them onto each other in a stable manner.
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
    "content": "Here we have a book, 9 eggs, a laptop, a bottle and a nail. Please tell me how to stack them onto each other in a stable manner."
    }
],
temperature=1,
max_tokens=500,
top_p=1,
frequency_penalty=0,
presence_penalty=0
)
```

## Reference

- [Sparks of Artificial General Intelligence: Early experiments with GPT-4](https://arxiv.org/abs/2303.12712) (13 April 2023)
