# AWS Agent Toolkit evidence (actual local execution)

Recorded on December 26, 2026 PKT during ScholarRaah development. This is condensed textual evidence from actual CLI commands and the owner’s authenticated CloudShell deployment output.

## Installation
Command:
```
aws --version
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
aws agent-toolkit list-installed-skills --agent codex
```
Observed output:
```
aws-cli/2.44.8 Python/3.14.10 Linux/6.18.64 exe/x86_64.debian.13
Installed aws-amplify (v3) to Codex — ~/.agents/skills/.
```
The subsequent list-installed-skills output showed agent Codex, name aws-amplify and its installed SKILL.md. The skill was read; its Getting Started, local setup and application configuration guidance informed the front-end build and initial configuration.

## Actual project initialization
Command:
```
aws amplifygen3 local init --type frontend-only --app scholarraah --skip-install
```
Observed output (local absolute path omitted):
```
{"ok":true,"data":{"app":"scholarraah","type":"frontend-only","config":"amplify.jsonc (created)"},"next_steps":["aws amplifygen3 deploy"]}
```
The generated configuration is included, and specifies npm ci, npm run build, and dist as the output directory.

## Credential check
`aws amplifygen3 app list` exited 253 with “AWS credentials not found. Configure credentials and try again.” This was the initial credential check; the owner later signed into CloudShell and completed deployment.

## Actual production deployment

The owner ran the prebuilt static deployment from authenticated AWS CloudShell:

```sh
aws amplifygen3 deploy --app scholarraah --prebuilt ~/ScholarRaah_Amplify_Deploy.zip --env production
aws amplifygen3 deploy --app scholarraah --prebuilt ~/ScholarRaah_Amplify_Deploy_V2.zip --env production
```

Both deployments succeeded and the CLI reported HTTP 200 at https://scholarraah.amplify.app. The second deployed the redesigned dashboard. A fresh browser independently loaded the website, showed the readiness ring and four real computed metrics, and opened the action planner via the new shortcut. The deployment has no server-side model API or document storage. Account-specific identifiers and permissions are intentionally excluded. Actual hosting charges must be checked in the owner's Billing dashboard.

