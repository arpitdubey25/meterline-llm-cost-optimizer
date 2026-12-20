# Customer Conversations

Status at 20 December 2026: **3 of 3 conversations completed, plus one extra.** Nothing here is invented.

## Conversation 1 — Dario Albers, Hashnode, 19 December 2026

Message-based exchange on my public Hashnode post:
https://arpitdubey25.hashnode.dev/student-assignment-5-questions-about-llm-api-bills-please-reply

In his reply he explained that input and output tokens are priced
separately, conversation history is re-sent on every turn so long chats
get pricier per message, and retries, tool calls and agent loops multiply
cost. His advice was to estimate cost per request from measured token
counts with a safety margin, log model, tokens and cost per request from
day one, cap output tokens, trim or summarize history, route easy
requests to a smaller model, and keep a hard provider spending limit plus
an alert. A pricier model is worth it only if it lowers the total cost
per successful task. Asked how often he checks the bill, he said he
checks cost per request in his own logs while things run, with a daily
glance at the provider dashboard once per-request logging is in place.

What this changed: it supports showing cost per successful task, not only
per-token price, and warning that context growth is the usual surprise.

## Conversation 2 — Koutzer, OpenAI Discord #ai-discussions, 20 December 2026

He pays about $50/month for a DeepSeek harness, used for coding, maps and 3D models, first for a rough blueprint and then another model takes over. Asked about surprises and cheaper models, he said the bill is fine, it does not use many tokens, and he already uses the cheapest model.

## Conversation 3 — Karellen, OpenAI Discord #openai-chatter, 20 December 2026

He pays $20/month for ChatGPT Plus. He used it to create an extension for the Dotabuff website, to hide his username on Reddit, and generally to chat and ask questions. He is considering whether Pro is worth it for a more complex program. A follow-up asked whether the $20 bill is always fixed.

## Extra conversation — diblox, Vyro Clipping Discord #vyro-general, 20 December 2026

He pays $24/month for Claude and $22/month for ElevenLabs. A follow-up asked what he uses them for and whether the bill has surprised him.

## Outreach so far

- 16 December 2026: an outreach message was posted in a public AI
  developer community (Sarvam AI Discord, general channel) asking for a
  short message-based chat — no call — with anyone who pays for an LLM API
  or AI tool: what they use, roughly what they spend monthly, what the
  workload is, whether cost ever surprised them, and whether they have
  tried cheaper models, caching, or batch.
- The same questions are prepared to send to college seniors, freelancers,
  and LinkedIn contacts who pay for AI tools.
- 18 December 2026: attempted to check the Discord outreach for replies,
  but the browser had no signed-in Discord session, so replies could not
  be verified either way. No new message was sent. This check still needs
  doing after signing in.
- 18 December 2026: the same 5 questions posted on the OpenAI Developer
  Community. Checked again on 19 December: 0 replies so far
  (30 views, 1 like).
- 19 December 2026: the same questions posted on dev.to and Hashnode,
  and as a comment on an Indie Hackers AI-token-calculator post
  (new Indie Hackers accounts cannot publish their own post yet).
  Dario Albers replied on Hashnode on 19 December (conversation 1 above),
  including a follow-up answer. Checked again on 20 December: no replies
  from anyone else on OpenAI or DEV; on Indie Hackers the post author
  wished me luck but gave no numbers, so that is not counted.
- 19 December 2026: Discord reply check attempted again; still no
  signed-in Discord session, so Discord replies remain unverified
  either way. No login attempted, no message sent.

## Questions prepared

1. Which LLM API / AI tool do you pay for, and roughly how much per month?
2. What is the workload — chat, coding, summarization, something else?
3. Has the bill ever surprised you? What happened?
4. Have you tried a cheaper model, prompt caching, or batch processing?
   What stopped you or what worked?
5. What would make you switch providers or commit to discounted capacity?
6. May I quote you (first name only) in my assignment write-up?

## To fill in after each conversation

- Who (role, not full name), date, how the conversation happened.
- 150–300 word summary in my own words.
- At least three direct quotes, copied exactly.
- What it changed in the product or pricing assumptions.
