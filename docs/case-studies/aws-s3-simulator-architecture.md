# Testing S3 uploads without an AWS account

**Author:** [Artem Rivnyi](https://artemrivnyi.com/)
**Published:** October 2026, corrected December 2026
**Repository:** [aws-s3-simulator](https://github.com/ArtemRivnyi/aws-s3-simulator)

Code that stores files in Amazon S3 is awkward to test: it needs an account, keys and a network connection. This project runs an S3-compatible store on your own machine instead. Everything here can be checked in the [public repository](https://github.com/ArtemRivnyi/aws-s3-simulator).

## 1. How it is put together

1. Your code or the AWS command line: Standard S3 calls
2. MinIO: Stores the files, port 9000
3. Flask API and web dashboard: Buckets, uploads, totals, port 5000
4. Prometheus and Loki: Metrics and logs
5. Grafana: Dashboard loaded at start

MinIO does the S3 work. I wrote the API and dashboard around it, the container setup and the monitoring. One Docker image runs MinIO and the API together. Docker Compose starts them separately and adds the monitoring tools.

## 2. Using it from existing code

Only the endpoint address and keys change. The repository has working examples for [Python](https://github.com/ArtemRivnyi/aws-s3-simulator/blob/main/examples/python/s3_example.py) and [Node.js](https://github.com/ArtemRivnyi/aws-s3-simulator/blob/main/examples/nodejs/s3_example.js).

## 3. Seeing what it does

The API publishes request counts and response times for Prometheus. Promtail sends container logs to Loki. The Grafana dashboard shows requests per second, average response time and the API logs, and its definition is stored [in the repository](https://github.com/ArtemRivnyi/aws-s3-simulator/blob/main/grafana/dashboards/aws-s3-simulator.json), so it appears without manual setup.

## 4. How it is tested

The API has three automated tests. A separate GitHub Actions job starts the containers and runs a script against the storage.

## 5. Current limits

- The API has no login, so anyone can create buckets and upload files to the public demo. Do not put private files there.
- Uploads through the API are limited to 16 MB.
- Start-up time, memory use and speed against real S3 have not been measured, so this page gives no figures for them.
- Three tests cover only the basics of the API.
