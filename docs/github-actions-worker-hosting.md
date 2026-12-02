# No-card worker hosting with GitHub Actions

This is the recommended worker host when you do not want to enter payment details for a VM. The repository is public, so standard GitHub-hosted runners are free. This workflow uses `ubuntu-24.04`, not a larger paid runner. Gemini and Cloudflare still have their own free-tier limits; this only removes VM hosting charges.

The workflow is disabled until `WORKERS_ENABLED=true` is set as a repository Actions variable. Before enabling it, add these repository Actions secrets under **Settings → Secrets and variables → Actions**:

| Secret | Purpose |
| --- | --- |
| `SUPABASE_URL` | Existing Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Worker-only database access |
| `GEMINI_API_KEY` | Text generation and video review |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Workers AI account |
| `CLOUDFLARE_API_TOKEN` | Workers AI inference permission |

Keep these values out of Git, workflow logs, screenshots and pull requests. Do not add `ELEVENLABS_API_KEY`: the workflow uses the free local `espeak-ng` provider. The workflow installs FFmpeg, FFprobe and eSpeak NG on GitHub's hosted Linux runner.

After adding all five secrets, add the repository variable `WORKERS_ENABLED` with the value `true`. The schedule and manual **Run workflow** action then process at most one item from each stage per run. The cadence is every five minutes; each run handles text, images, voice, render and review in sequence. A new stage can wait for the next run, so a campaign will not complete as quickly as it would on an always-on VM. The database leases and retries continue to protect interrupted work.

This is a scheduled worker, not a continuously running server. GitHub allows scheduled workflows as frequently as every five minutes, but says schedule events can be delayed or dropped during high load. Runs happen from the default branch; GitHub may disable scheduled workflows in public repositories after 60 days without repository activity. Review the Actions page if the queue is not progressing.

The workflow has a 30-minute run cap. Each worker is invoked with `--once`, so an interrupted task releases through the existing lease recovery logic. Concurrency prevents two worker batches from processing simultaneously. The workflow does not run on pull requests, and it requests read-only repository permission.

## Cost and service limits

Standard GitHub-hosted runners in public repositories are free. Larger runners are not included and must not be selected. This does not make provider usage unlimited: check the Gemini free-tier quota and Cloudflare Workers AI daily allowance in their accounts, and do not attach billing to those projects for this portfolio deployment. Quota errors can leave work queued or move a stage to review, depending on the provider response.

See [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage), [workflow schedules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), and [Actions limits](https://docs.github.com/en/actions/reference/limits).
