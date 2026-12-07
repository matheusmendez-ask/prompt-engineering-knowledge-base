# Prompt Engineering Guide — Knowledge Base & Scraper Pipeline

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#architecture)
[![Pages](https://img.shields.io/badge/pages-134-blue)](#índice-por-seção)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Pipeline em **Node.js puro (zero dependências externas)** que descobre automaticamente todas as rotas em inglês do [promptingguide.ai](https://www.promptingguide.ai/) via `_buildManifest.js` do Next.js, realiza scraping concorrente com retry e converte o HTML renderizado em uma **base de conhecimento limpa e pronta para RAG / LLMs** (Markdown estruturado + JSONL + catálogo de metadados).

## Destaques Técnicos

- **Descoberta dinâmica de rotas:** extrai o `buildId` e o `_buildManifest.js` do Next.js automaticamente, sem depender de sitemaps desatualizados ou crawling cego.
- **Parser HTML-to-Markdown próprio (zero dependências):** preserva títulos, blocos de código com linguagem (`data-language`), tabelas GFM, listas aninhadas, callouts, equações LaTeX/KaTeX e links absolutos, removendo ruídos de UI do Nextra (botão *Copy page*, breadcrumbs duplicados, navegação anterior/próximo, spans `sr-only` e banners promocionais).
- **Saída pronta para RAG & Context Engineering:**
  - `knowledge_base/` — **134 arquivos `.md`** com frontmatter YAML (`title`, `url`, `route`, `section`, `breadcrumbs`, `scraped_at`).
  - `metadata/knowledge_base.jsonl` — 1 documento JSON por linha pronto para ingestão em pipelines de embeddings / bancos vetoriais.
  - `metadata/catalog.json` — catálogo leve de metadados e contagem de palavras.
- **Auditoria automatizada de qualidade:** script `scripts/audit.mjs` que valida integridade entre `.md` e `.jsonl`, ausência de tags HTML residuais, páginas vazias e artefatos de UI.

## Architecture

```mermaid
flowchart LR
    A["promptingguide.ai<br/>(Next.js _buildManifest.js)"] --> B["scripts/scrape.mjs<br/>Concurrent Fetch + Retry"]
    B --> C["Custom HTML-to-MD Parser<br/>(Nextra / KaTeX / Tables / Code)"]
    C --> D["knowledge_base/**/*.md<br/>(134 docs + YAML frontmatter)"]
    C --> E["metadata/knowledge_base.jsonl<br/>(RAG-ready corpus)"]
    C --> F["metadata/catalog.json<br/>(Lightweight index)"]
    D & E --> G["scripts/audit.mjs<br/>Quality & Integrity Checks"]
```

## Estatísticas

- **Total de páginas:** 134 (100% da versão em inglês)
- **Total de palavras:** ~94.239
- **Formato Markdown:** [knowledge_base/](knowledge_base/)
- **Formato RAG (JSONL):** [metadata/knowledge_base.jsonl](metadata/knowledge_base.jsonl)
- **Catálogo de metadados:** [metadata/catalog.json](metadata/catalog.json)

## Como Executar

Requisitos: **Node.js 18+** (usa `fetch` nativo, sem `npm install`).

```bash
# Re-executar o scraping completo e reconstruir a base
node scripts/scrape.mjs

# Reconstruir a base a partir do cache HTML local (.cache/)
node scripts/scrape.mjs --build-only

# Rodar auditoria de qualidade e integridade
node scripts/audit.mjs
```

## Exemplo de Uso em RAG (Python)

```python
import json

with open("metadata/knowledge_base.jsonl", encoding="utf-8") as f:
    docs = [json.loads(line) for line in f]

print(f"Loaded {len(docs)} documents")
cot = next(d for d in docs if d["route"] == "/techniques/cot")
print(cot["title"], "-", cot["word_count"], "words")
```

## Créditos e Licença

O código do pipeline de scraping, parsing e auditoria é distribuído sob licença **MIT** ([LICENSE](LICENSE)).

O conteúdo educacional em `knowledge_base/` e `metadata/knowledge_base.jsonl` é derivado do projeto open-source [Prompt Engineering Guide](https://github.com/dair-ai/Prompt-Engineering-Guide) mantido pela **DAIR.AI** (licença MIT).

---

## Índice por Seção

### Overview & Root Pages (1)

- [Prompt Engineering Guide](knowledge_base/index.md) — `/` (249 words)

### Introduction (6)

- [Introduction](knowledge_base/introduction/index.md) — `/introduction` (161 words)
- [Basics of Prompting](knowledge_base/introduction/basics.md) — `/introduction/basics` (855 words)
- [Elements of a Prompt](knowledge_base/introduction/elements.md) — `/introduction/elements` (300 words)
- [Examples of Prompts](knowledge_base/introduction/examples.md) — `/introduction/examples` (2203 words)
- [LLM Settings](knowledge_base/introduction/settings.md) — `/introduction/settings` (608 words)
- [General Tips for Designing Prompts](knowledge_base/introduction/tips.md) — `/introduction/tips` (1071 words)

### Prompting Techniques (19)

- [Prompting Techniques](knowledge_base/techniques/index.md) — `/techniques` (53 words)
- [Active-Prompt](knowledge_base/techniques/activeprompt.md) — `/techniques/activeprompt` (175 words)
- [Automatic Prompt Engineer (APE)](knowledge_base/techniques/ape.md) — `/techniques/ape` (341 words)
- [Automatic Reasoning and Tool-use (ART)](knowledge_base/techniques/art.md) — `/techniques/art` (265 words)
- [Self-Consistency](knowledge_base/techniques/consistency.md) — `/techniques/consistency` (843 words)
- [Chain-of-Thought Prompting](knowledge_base/techniques/cot.md) — `/techniques/cot` (825 words)
- [Directional Stimulus Prompting](knowledge_base/techniques/dsp.md) — `/techniques/dsp` (124 words)
- [Few-Shot Prompting](knowledge_base/techniques/fewshot.md) — `/techniques/fewshot` (971 words)
- [GraphPrompts](knowledge_base/techniques/graph.md) — `/techniques/graph` (63 words)
- [Generated Knowledge Prompting](knowledge_base/techniques/knowledge.md) — `/techniques/knowledge` (994 words)
- [Meta Prompting](knowledge_base/techniques/meta-prompting.md) — `/techniques/meta-prompting` (451 words)
- [Multimodal CoT Prompting](knowledge_base/techniques/multimodalcot.md) — `/techniques/multimodalcot` (132 words)
- [PAL (Program-Aided Language Models)](knowledge_base/techniques/pal.md) — `/techniques/pal` (750 words)
- [Prompt Chaining](knowledge_base/techniques/prompt_chaining.md) — `/techniques/prompt_chaining` (889 words)
- [Retrieval Augmented Generation (RAG)](knowledge_base/techniques/rag.md) — `/techniques/rag` (449 words)
- [ReAct Prompting](knowledge_base/techniques/react.md) — `/techniques/react` (1549 words)
- [Reflexion](knowledge_base/techniques/reflexion.md) — `/techniques/reflexion` (905 words)
- [Tree of Thoughts (ToT)](knowledge_base/techniques/tot.md) — `/techniques/tot` (594 words)
- [Zero-Shot Prompting](knowledge_base/techniques/zeroshot.md) — `/techniques/zeroshot` (298 words)

### AI Agents & Context Engineering (8)

- [Agents](knowledge_base/agents/index.md) — `/agents` (56 words)
- [AI Workflows vs. AI Agents](knowledge_base/agents/ai-workflows-vs-ai-agents.md) — `/agents/ai-workflows-vs-ai-agents` (1401 words)
- [Agent Components](knowledge_base/agents/components.md) — `/agents/components` (381 words)
- [Why Context Engineering?](knowledge_base/agents/context-engineering.md) — `/agents/context-engineering` (1323 words)
- [Context Engineering Deep Dive: Building a Deep Research Agent](knowledge_base/agents/context-engineering-deep-dive.md) — `/agents/context-engineering-deep-dive` (1759 words)
- [Deep Agents](knowledge_base/agents/deep-agents.md) — `/agents/deep-agents` (884 words)
- [Function Calling in AI Agents](knowledge_base/agents/function-calling.md) — `/agents/function-calling` (1499 words)
- [Introduction to AI Agents](knowledge_base/agents/introduction.md) — `/agents/introduction` (424 words)

### Guides (5)

- [4o Image Generation](knowledge_base/guides/4o-image-generation.md) — `/guides/4o-image-generation` (1858 words)
- [Context Engineering Guide](knowledge_base/guides/context-engineering-guide.md) — `/guides/context-engineering-guide` (2796 words)
- [Deep Research](knowledge_base/guides/deep-research.md) — `/guides/deep-research` (1967 words)
- [Optimizing Prompts](knowledge_base/guides/optimizing-prompts.md) — `/guides/optimizing-prompts` (351 words)
- [Reasoning Llms](knowledge_base/guides/reasoning-llms.md) — `/guides/reasoning-llms` (1852 words)

### Applications (10)

- [LLM Applications & Guides](knowledge_base/applications/index.md) — `/applications` (32 words)
- [Generating Code](knowledge_base/applications/coding.md) — `/applications/coding` (1088 words)
- [Context Caching with Gemini 1.5 Flash](knowledge_base/applications/context-caching.md) — `/applications/context-caching` (381 words)
- [Fine-Tuning with GPT-4o Models](knowledge_base/applications/finetuning-gpt4o.md) — `/applications/finetuning-gpt4o` (325 words)
- [Function Calling with LLMs](knowledge_base/applications/function_calling.md) — `/applications/function_calling` (936 words)
- [Generating Data](knowledge_base/applications/generating.md) — `/applications/generating` (219 words)
- [Tackling Generated Datasets Diversity](knowledge_base/applications/generating_textbooks.md) — `/applications/generating_textbooks` (1973 words)
- [Prompt Function](knowledge_base/applications/pf.md) — `/applications/pf` (1023 words)
- [Generating Synthetic Dataset for RAG](knowledge_base/applications/synthetic_rag.md) — `/applications/synthetic_rag` (1235 words)
- [Graduate Job Classification Case Study](knowledge_base/applications/workplace_casestudy.md) — `/applications/workplace_casestudy` (692 words)

### Prompt Hub (37)

- [Prompt Hub](knowledge_base/prompts/index.md) — `/prompts` (58 words)
- [Adversarial Prompting in LLMs](knowledge_base/prompts/adversarial-prompting/index.md) — `/prompts/adversarial-prompting` (20 words)
- [Jailbreaking LLMs](knowledge_base/prompts/adversarial-prompting/jailbreaking-llms.md) — `/prompts/adversarial-prompting/jailbreaking-llms` (145 words)
- [Prompt Injection in LLMs](knowledge_base/prompts/adversarial-prompting/prompt-injection.md) — `/prompts/adversarial-prompting/prompt-injection` (177 words)
- [Prompt Leaking in LLMs](knowledge_base/prompts/adversarial-prompting/prompt-leaking.md) — `/prompts/adversarial-prompting/prompt-leaking` (270 words)
- [LLMs for Classification](knowledge_base/prompts/classification/index.md) — `/prompts/classification` (19 words)
- [Sentiment Classification with LLMs](knowledge_base/prompts/classification/sentiment.md) — `/prompts/classification/sentiment` (113 words)
- [Few-Shot Sentiment Classification with LLMs](knowledge_base/prompts/classification/sentiment-fewshot.md) — `/prompts/classification/sentiment-fewshot` (116 words)
- [LLMs for Code Generation](knowledge_base/prompts/coding/index.md) — `/prompts/coding` (20 words)
- [Generate Code Snippets with LLMs](knowledge_base/prompts/coding/code-snippet.md) — `/prompts/coding/code-snippet` (100 words)
- [Produce MySQL Queries using LLMs](knowledge_base/prompts/coding/mysql-query.md) — `/prompts/coding/mysql-query` (125 words)
- [Drawing TiKZ Diagram](knowledge_base/prompts/coding/tikz.md) — `/prompts/coding/tikz` (109 words)
- [LLMs for Creativity](knowledge_base/prompts/creativity/index.md) — `/prompts/creativity` (18 words)
- [Proof of Infinite Primes in Shakespeare Style](knowledge_base/prompts/creativity/infinite-primes.md) — `/prompts/creativity/infinite-primes` (145 words)
- [Interdisciplinary Tasks with LLMs](knowledge_base/prompts/creativity/interdisciplinary.md) — `/prompts/creativity/interdisciplinary` (117 words)
- [Inventing New Words](knowledge_base/prompts/creativity/new-words.md) — `/prompts/creativity/new-words` (180 words)
- [Rhyming with Proofs](knowledge_base/prompts/creativity/rhymes.md) — `/prompts/creativity/rhymes` (114 words)
- [LLM Evaluation](knowledge_base/prompts/evaluation/index.md) — `/prompts/evaluation` (30 words)
- [Evaluate Plato's Dialogue](knowledge_base/prompts/evaluation/plato-dialogue.md) — `/prompts/evaluation/plato-dialogue` (202 words)
- [Image Generation](knowledge_base/prompts/image-generation/index.md) — `/prompts/image-generation` (19 words)
- [Draw a Person Using Alphabet Letters](knowledge_base/prompts/image-generation/alphabet-person.md) — `/prompts/image-generation/alphabet-person` (300 words)
- [Information Extraction with LLMs](knowledge_base/prompts/information-extraction/index.md) — `/prompts/information-extraction` (19 words)
- [Extract Model Names from Papers](knowledge_base/prompts/information-extraction/extract-models.md) — `/prompts/information-extraction/extract-models` (307 words)
- [Mathematical Understanding with LLMs](knowledge_base/prompts/mathematics/index.md) — `/prompts/mathematics` (19 words)
- [Evaluating Composite Functions](knowledge_base/prompts/mathematics/composite-functions.md) — `/prompts/mathematics/composite-functions` (113 words)
- [Adding Odd Numbers with LLMs](knowledge_base/prompts/mathematics/odd-numbers.md) — `/prompts/mathematics/odd-numbers` (171 words)
- [Question Answering with LLMs](knowledge_base/prompts/question-answering/index.md) — `/prompts/question-answering` (20 words)
- [Closed Domain Question Answering with LLMs](knowledge_base/prompts/question-answering/closed-domain.md) — `/prompts/question-answering/closed-domain` (216 words)
- [Open Domain Question Answering with LLMs](knowledge_base/prompts/question-answering/open-domain.md) — `/prompts/question-answering/open-domain` (191 words)
- [Science Question Answering with LLMs](knowledge_base/prompts/question-answering/science-qa.md) — `/prompts/question-answering/science-qa` (262 words)
- [Reasoning with LLMs](knowledge_base/prompts/reasoning/index.md) — `/prompts/reasoning` (18 words)
- [Indirect Reasoning with LLMs](knowledge_base/prompts/reasoning/indirect-reasoning.md) — `/prompts/reasoning/indirect-reasoning` (334 words)
- [Physical Reasoning with LLMs](knowledge_base/prompts/reasoning/physical-reasoning.md) — `/prompts/reasoning/physical-reasoning` (131 words)
- [Text Summarization with LLMs](knowledge_base/prompts/text-summarization/index.md) — `/prompts/text-summarization` (19 words)
- [Explain Concepts with LLMs](knowledge_base/prompts/text-summarization/explain-concept.md) — `/prompts/text-summarization/explain-concept` (207 words)
- [Truthfulness in LLMs](knowledge_base/prompts/truthfulness/index.md) — `/prompts/truthfulness` (16 words)
- [Identify Hallucination in LLM Responses](knowledge_base/prompts/truthfulness/identify-hallucination.md) — `/prompts/truthfulness/identify-hallucination` (524 words)

### Models (22)

- [Model Prompting Guides](knowledge_base/models/index.md) — `/models` (71 words)
- [ChatGPT Prompt Engineering](knowledge_base/models/chatgpt.md) — `/models/chatgpt` (3276 words)
- [Claude 3](knowledge_base/models/claude-3.md) — `/models/claude-3` (284 words)
- [Prompting Guide for Code Llama](knowledge_base/models/code-llama.md) — `/models/code-llama` (2419 words)
- [LLM Collection](knowledge_base/models/collection.md) — `/models/collection` (2719 words)
- [Scaling Instruction-Finetuned Language Models](knowledge_base/models/flan.md) — `/models/flan` (481 words)
- [Getting Started with Gemini](knowledge_base/models/gemini.md) — `/models/gemini` (2164 words)
- [Gemini Advanced](knowledge_base/models/gemini-advanced.md) — `/models/gemini-advanced` (910 words)
- [Gemini 1.5 Pro](knowledge_base/models/gemini-pro.md) — `/models/gemini-pro` (1711 words)
- [Gemma](knowledge_base/models/gemma.md) — `/models/gemma` (1272 words)
- [GPT-4](knowledge_base/models/gpt-4.md) — `/models/gpt-4` (2519 words)
- [Grok-1](knowledge_base/models/grok-1.md) — `/models/grok-1` (216 words)
- [Kimi K2.5](knowledge_base/models/kimi-k2.5.md) — `/models/kimi-k2.5` (1344 words)
- [Llama](knowledge_base/models/llama.md) — `/models/llama` (249 words)
- [Llama 3](knowledge_base/models/llama-3.md) — `/models/llama-3` (268 words)
- [Mistral 7B LLM](knowledge_base/models/mistral-7b.md) — `/models/mistral-7b` (2835 words)
- [Mistral Large](knowledge_base/models/mistral-large.md) — `/models/mistral-large` (365 words)
- [Mixtral](knowledge_base/models/mixtral.md) — `/models/mixtral` (1427 words)
- [Mixtral 8x22B](knowledge_base/models/mixtral-8x22b.md) — `/models/mixtral-8x22b` (230 words)
- [OLMo](knowledge_base/models/olmo.md) — `/models/olmo` (459 words)
- [Phi-2](knowledge_base/models/phi-2.md) — `/models/phi-2` (924 words)
- [Sora](knowledge_base/models/sora.md) — `/models/sora` (410 words)

### Research Findings (14)

- [LLM Research Findings](knowledge_base/research/index.md) — `/research` (97 words)
- [What is Groq?](knowledge_base/research/groq.md) — `/research/groq` (300 words)
- [LM-Guided Chain-of-Thought](knowledge_base/research/guided-cot.md) — `/research/guided-cot` (246 words)
- [Efficient Infinite Context Transformers](knowledge_base/research/infini-attention.md) — `/research/infini-attention` (163 words)
- [LLM Agents](knowledge_base/research/llm-agents.md) — `/research/llm-agents` (2558 words)
- [LLM Reasoning](knowledge_base/research/llm-reasoning.md) — `/research/llm-reasoning` (492 words)
- [LLM In-Context Recall is Prompt Dependent](knowledge_base/research/llm-recall.md) — `/research/llm-recall` (167 words)
- [LLM Tokenization](knowledge_base/research/llm-tokenization.md) — `/research/llm-tokenization` (324 words)
- [Retrieval Augmented Generation (RAG) for LLMs](knowledge_base/research/rag.md) — `/research/rag` (5707 words)
- [Reducing Hallucination in Structured Outputs via RAG](knowledge_base/research/rag_hallucinations.md) — `/research/rag_hallucinations` (138 words)
- [How Faithful are RAG Models?](knowledge_base/research/rag-faithfulness.md) — `/research/rag-faithfulness` (161 words)
- [Best Practices and Lessons Learned on Synthetic Data for Language Models](knowledge_base/research/synthetic_data.md) — `/research/synthetic_data` (143 words)
- [Reasoning with Intermediate Revision and Search for LLMs](knowledge_base/research/thoughtsculpt.md) — `/research/thoughtsculpt` (215 words)
- [Trustworthiness in LLMs](knowledge_base/research/trustworthiness-in-llms.md) — `/research/trustworthiness-in-llms` (541 words)

### Risks & Misuses (4)

- [Risks & Misuses](knowledge_base/risks/index.md) — `/risks` (106 words)
- [Adversarial Prompting in LLMs](knowledge_base/risks/adversarial.md) — `/risks/adversarial` (3050 words)
- [Biases](knowledge_base/risks/biases.md) — `/risks/biases` (516 words)
- [Factuality](knowledge_base/risks/factuality.md) — `/risks/factuality` (235 words)

### General & Resources (8)

- [About](knowledge_base/about.md) — `/about` (113 words)
- [Prompt Engineering Courses](knowledge_base/courses.md) — `/courses` (136 words)
- [Datasets](knowledge_base/datasets.md) — `/datasets` (40 words)
- [Prompt Engineering Notebooks](knowledge_base/notebooks.md) — `/notebooks` (137 words)
- [Papers](knowledge_base/papers.md) — `/papers` (5339 words)
- [Additional Readings](knowledge_base/readings.md) — `/readings` (950 words)
- [Services](knowledge_base/services.md) — `/services` (121 words)
- [Tools & Libraries](knowledge_base/tools.md) — `/tools` (154 words)
