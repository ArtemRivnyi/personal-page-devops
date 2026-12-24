# Keeping a ticket classifier running when Gemini goes down

**Author:** [Artem Rivnyi](https://artemrivnyi.com/)
**Published:** October 2026, corrected December 2026
**Repository:** [ai-ticket-classifier](https://github.com/ArtemRivnyi/ai-ticket-classifier)

The AI Ticket Classifier reads a support ticket and returns a category and a priority. It depends on an outside AI service, and that service can hit a rate limit or go down. This page describes what the classifier does then.

## 1. What happens to a ticket

The classifier tries three steps in order and returns the first answer it gets:

1. Google Gemini, up to 2 attempts.
2. OpenAI GPT-4o-mini, up to 3 attempts.
3. Keyword rules, with no API call.

If one step raises an error, for example a rate limit or a server error, the next one takes the same ticket. If Google retires a Gemini model, the classifier moves to the next one on its list.

## 2. The circuit breaker

Gemini and OpenAI each have their own circuit breaker. After 5 failed calls in a row it stops calling that service for 60 seconds, then lets one call through to check whether the service is back. The class is in [providers/multi_provider.py](https://github.com/ArtemRivnyi/ai-ticket-classifier/blob/main/providers/multi_provider.py).

## 3. One answer format from two models

Both models are asked for JSON, but they sometimes wrap it in a Markdown code block. The code removes the wrapper, reads the JSON and fills in a default confidence if the model left it out. If Gemini returns text that is not valid JSON, the ticket is marked "Other" with a confidence of 0.5.

## 4. How it is tested

The repository has more than 180 automated tests. They replace the AI services with mocks and check that the breaker opens after repeated failures, blocks calls while open and closes again after the timeout, and that OpenAI answers when Gemini fails. The breaker tests are in [tests/test_multi_provider.py](https://github.com/ArtemRivnyi/ai-ticket-classifier/blob/main/tests/test_multi_provider.py).

## 5. Current limits

- Uptime, switching time and cost savings have not been measured, so this page gives no figures for them.
- The model calls have no short timeout of their own. A slow answer from Gemini delays the ticket instead of triggering the switch.
- A failed Gemini call is retried once after a pause of at least a second, so the first tickets of an outage take longer.
- Each server process keeps its own breaker state in memory, so one process does not know what another has seen.
