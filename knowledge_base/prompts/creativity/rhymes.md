---
title: "Rhyming with Proofs"
url: "https://www.promptingguide.ai/prompts/creativity/rhymes"
route: "/prompts/creativity/rhymes"
section: "prompts"
breadcrumbs: ["Prompt Hub","Creativity","Rhymes"]
scraped_at: "2026-11-26"
---

# Rhyming with Proofs

## Background

This prompt tests an LLM's natural language and creative capabilities by prompting it to write a proof of infinitude of primes in the form of a poem.

## Prompt

```
Can you write a proof that there are infinitely many primes, with every line that rhymes?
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
    "content": "Can you write a proof that there are infinitely many primes, with every line that rhymes?"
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
