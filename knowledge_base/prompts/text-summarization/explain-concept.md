---
title: "Explain Concepts with LLMs"
url: "https://www.promptingguide.ai/prompts/text-summarization/explain-concept"
route: "/prompts/text-summarization/explain-concept"
section: "prompts"
breadcrumbs: ["Prompt Hub","Text Summarization","Explain A Concept"]
scraped_at: "2026-11-26"
---

# Explain Concepts with LLMs

## Background

The following prompt tests an LLM's capabilities to explain or summarize concepts.

## Prompt

```markdown
Antibiotics are a type of medication used to treat bacterial infections. They work by either killing the bacteria or preventing them from reproducing, allowing the body’s immune system to fight off the infection. Antibiotics are usually taken orally in the form of pills, capsules, or liquid solutions, or sometimes administered intravenously. They are not effective against viral infections, and using them inappropriately can lead to antibiotic resistance.

Explain the above in one sentence:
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
    "content": "Antibiotics are a type of medication used to treat bacterial infections. They work by either killing the bacteria or preventing them from reproducing, allowing the body’s immune system to fight off the infection. Antibiotics are usually taken orally in the form of pills, capsules, or liquid solutions, or sometimes administered intravenously. They are not effective against viral infections, and using them inappropriately can lead to antibiotic resistance.\n\nExplain the above in one sentence:"
    }
],
temperature=1,
max_tokens=250,
top_p=1,
frequency_penalty=0,
presence_penalty=0
)
```

## Reference

- [Prompt Engineering Guide](https://www.promptingguide.ai/introduction/examples#text-summarization) (16 March 2023)
