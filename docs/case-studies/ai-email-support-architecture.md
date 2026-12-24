# Answering shop emails with a language model that runs locally

**Author:** [Artem Rivnyi](https://artemrivnyi.com/)
**Published:** October 2026, corrected December 2026
**Repository:** [ai-email-support-clothing-store](https://github.com/ArtemRivnyi/ai-email-support-clothing-store)

This project answers customer emails for an online clothing shop. The language model runs on your own server, so the text of the emails is not sent to an outside AI provider. Everything here can be checked in the [public repository](https://github.com/ArtemRivnyi/ai-email-support-clothing-store).

## 1. What happens to an email

1. Unread email in Gmail: Checked every 5 minutes
2. Redis queue: One job per email
3. Is it a shop question?: Gemma 7B through Ollama
4. Find the closest answer: FAISS search
5. Write and send the reply: Gemma 7B, Gmail

Emails that are not about the shop are marked as read and get no reply. If no answer in the knowledge base is close enough, the customer gets a short note that the request was received.

## 2. Keeping answers to the shop policy

The knowledge base is six short files on topics such as delivery times, returns and sizes. The model receives the closest one and is told to use only that text. If it does not cover the question, the model is told to apologise and suggest another way to get in touch. The search is in [rag_service.py](https://github.com/ArtemRivnyi/ai-email-support-clothing-store/blob/main/services/rag_service.py).

## 3. Why there is a queue

A local model can take a while to answer. The queue lets new emails wait while one is processed. A failed email is tried up to three times.

## 4. Running it

Docker Compose starts the API, worker, Redis, Ollama and a Streamlit dashboard. The repository also has a [Helm chart](https://github.com/ArtemRivnyi/ai-email-support-clothing-store/tree/main/k8s/ai-email-support) and [Terraform files](https://github.com/ArtemRivnyi/ai-email-support-clothing-store/tree/main/terraform/eks-cluster) for running it on AWS.

## 5. Current limits

- Replies are sent automatically. There is no step where a person approves them first.
- Reply quality and speed have not been measured, so this page gives no figures for them.
- Emails still pass through Gmail; only the AI part runs locally.
- The prompts and knowledge base are in Russian.
