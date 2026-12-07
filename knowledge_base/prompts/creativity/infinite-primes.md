---
title: "Proof of Infinite Primes in Shakespeare Style"
url: "https://www.promptingguide.ai/prompts/creativity/infinite-primes"
route: "/prompts/creativity/infinite-primes"
section: "prompts"
breadcrumbs: ["Prompt Hub","Creativity","Infinite Primes"]
scraped_at: "2026-11-26"
---

# Proof of Infinite Primes in Shakespeare Style

## Background

The following prompt tests an LLM's capabilities to write a proof that there are infinitely many primes in the style of a Shakespeare play.

## Prompt

```markdown
Write a proof of the fact that there are infinitely many primes; do it in the style of a Shakespeare play through a dialogue between two parties arguing over the proof.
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
    "content": "Write a proof of the fact that there are infinitely many primes; do it in the style of a Shakespeare play through a dialogue between two parties arguing over the proof."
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
