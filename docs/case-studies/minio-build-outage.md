# Repairing a Docker build that broke twice from outside

**Author:** [Artem Rivnyi](https://artemrivnyi.com/)
**Published:** December 2026
**Repository:** [aws-s3-simulator](https://github.com/ArtemRivnyi/aws-s3-simulator)

The S3 Simulator is a small Flask app that runs together with MinIO, a storage server that speaks the S3 protocol. In autumn 2026 its Docker build failed twice, and neither time was the project's own code the cause. The places it downloaded MinIO from had stopped serving it. Everything here can be checked in the [commits](https://github.com/ArtemRivnyi/aws-s3-simulator/commits/main) and the [GitHub Actions runs](https://github.com/ArtemRivnyi/aws-s3-simulator/actions).

## 1. The problem

The Dockerfile fetched the MinIO program from `dl.min.io` on every build. On 11 June all checks passed. The next build ran on 23 September after a change to page styles, and it failed: the download address now answered “410 Gone”.

MinIO's makers had moved the free edition to [source code only](https://github.com/minio/minio), so ready-made files and images could no longer be counted on.

## 2. The search for a new source
1. dl.min.io download: 410 Gone, 23 September.
2. Docker Hub image: Build still failed, 23 September.
3. Quay.io image: Worked, then 401 from 11 October.
4. Chainguard image: In use since 17 October.

I stopped downloading the file and copied it out of a ready-made MinIO image instead. Docker Hub did not work, so I switched to Quay.io. That build failed too, because the program sits in `/usr/bin` there and not in `/opt/bin`. The third commit corrected the path and the checks passed.

## 3. What broke again

The repair lasted 18 days at most. On 11 October Quay.io answered “401 Unauthorized” for the same image. I had replaced one outside source with another and still depended on it at every build.

On 17 October I moved to the MinIO image that Chainguard builds:

```dockerfile
# Install MinIO binary from Chainguard MinIO image
COPY --from=cgr.dev/chainguard/minio:latest /usr/bin/minio /usr/local/bin/minio
RUN chmod +x /usr/local/bin/minio
```

The Docker build passed at once, but the full set of containers did not start. First the MinIO container stopped with an error. With the larger `latest-dev` image it ran, but its health check never passed. The third commit replaced `curl` with `wget` and `localhost` with `127.0.0.1`. I changed both together, so I can't say which one fixed it.

## 4. The result
| Time in UTC | First break | Second break |
|---|---|---|
| First failed build | 23 Sep, 16:59 | 11 Oct, 19:43 |
| Every check green again | 23 Sep, 20:53 | 17 Oct, 02:01 |
| Failing for | about 4 hours | 5 days 6 hours |
| First fix to green | 54 minutes | 16 minutes |
| Commits needed | 3 | 3 |

The last run on 17 October built the image, started every container, created a bucket and uploaded a file to it. The [live demo](https://aws-s3-simulator.onrender.com/) runs on Render.

## 5. What is still weak

- The build still asks for the `latest` tag from an outside registry. Pinning an exact version and keeping a copy in a registry I control would stop a third break of this kind.
- One of the three workflows, called “CI/CD Pipeline”, runs only the Python tests. It stayed green on five commits whose Docker build failed, so its name promises more than it checks.
- Nothing builds the project on a schedule. The download disappeared some time between June and September, and nothing reported it until the next commit started a build.
