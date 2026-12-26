<div align="center">
  <img src="docs/project-cover.svg" alt="ScholarRaah project cover" width="100%">
</div>

[![Build and tests](https://github.com/Ayazahmad01/ScholarRaah/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ayazahmad01/ScholarRaah/actions/workflows/ci.yml)

# ScholarRaah

**A source-linked scholarship application readiness workspace**  
Category: Social Good · AWS Amplify Your Ideas

[Live application](https://scholarraah.amplify.app) · [Project article](https://builder.aws.com/project/3Nz4npTt77u1boYSFwL89OJcGb6/scholarraah-helping-students-turn-scholarship-requirements-into-a-clear-plan) · [Demo video](https://youtu.be/Niy1uYKu9jA) · [Deployment evidence](docs/amplify-proof.md)

Students can miss opportunities even when they meet the requirements: evidence is scattered, documents take different amounts of time, and deadlines are easy to misunderstand. ScholarRaah turns a public notice into a personalized, explainable action plan without uploading sensitive documents.

## Product walkthrough

| Step | What the student can do |
| --- | --- |
| Record the opportunity | Enter the title, deadline, official source URL, stated eligibility criteria and requirement lines from the public notice. |
| Check eligibility | Compare the recorded country, study level, GPA and deadline; distinguish met, unmet and unknown criteria. |
| Track readiness | Keep original document evidence, separate required and optional items, and update their completion status. |
| Plan the work | Prioritize documents by deadline and estimated effort; surface capacity conflicts and show the next action. |
| Export | Download a calendar file or the local workspace, and retain control of the student's own data. |

The dashboard provides computed readiness metrics, source-linked opportunities and a next-action shortcut. English, Urdu and Pashto interface labels support right-to-left rendering; original notice text is not translated or rewritten. The included sample opportunities are fictional and marked as such.

## Architecture

ScholarRaah is a frontend-only application: no account, backend service, sensitive document upload or external model API is required.

```mermaid
flowchart LR
    A["Student & public notice"] --> UI["Browser interface"]
    UI --> E["Local rules engine"]
    E --> UI
    UI <--> S[("Browser localStorage")]
    UI --> J["Workspace JSON"]
    E --> C["Calendar ICS"]
    H["AWS Amplify Gen 3<br/>Static hosting"] --> UI
```

| Component | Responsibility |
| --- | --- |
| [src/main.js](src/main.js) | UI, language selection, form handling, local workspace and exports |
| [src/engine.js](src/engine.js) | Requirement extraction, three-state eligibility, readiness, deadline planning and calendar generation |
| [src/style.css](src/style.css) | Responsive layout and dashboard styling |
| [test/](test/) | Unit checks and built-interface integration tests |
| [amplify.jsonc](amplify.jsonc) | Frontend build configuration for AWS Amplify Gen 3 |

## Run locally

**Requirements:** Node.js 24 recommended, npm. No API keys or cloud credentials are needed for local use.

```sh
git clone https://github.com/Ayazahmad01/ScholarRaah.git
cd ScholarRaah
npm ci
npm run dev
```

Open the address printed by Vite. Run tests and build the static site with:

```sh
npm test
npm run build
npm run preview
```

`npm test` builds the application before exercising the unit and built-interface tests. `npm run test:unit` runs just the rules engine checks. The static build output is in `dist/`.

## Testing and validation

Eleven automated checks passed during the V2 release validation. The checked-in tests cover the following behavior:

| Test suite | Coverage |
| --- | --- |
| [Engine tests](test/engine.test.js) (6) | Date validation, evidence preservation, deduplication, eligibility, independent readiness, planner capacity, calendar export and fictional demo labeling |
| [Built-interface tests](test/ui.test.js) (5) | Rendering, status persistence, input escaping, language direction, planner navigation, visual readiness and next action |

The public V2 dashboard and planner were also exercised in a fresh browser during deployment validation; see [the recorded deployment evidence](docs/amplify-proof.md). These are engineering checks, not a measured student outcome or a guarantee of award eligibility.

## AWS Amplify Gen 3

**Production:** [scholarraah.amplify.app](https://scholarraah.amplify.app).

The official AWS Agent Toolkit v3 Amplify skill was installed for Codex, its instructions were read and followed, and the CLI initialized this project's `amplify.jsonc` as a frontend-only application. The static build was deployed using AWS CLI in the owner's authenticated CloudShell session. The enhanced V2 dashboard was deployed and verified in a fresh browser, including its readiness ring, four leading metrics and next-action shortcut.

The frontend configuration uses `npm ci`, `npm run build` and the `dist/` output directory. No database or server-side model API is used. Check actual account billing and free-plan limits separately.

- [AWS Agent Toolkit and deployment proof](docs/amplify-proof.md)
- [AWS Amplify deployment guide](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)
- [Competition development checklist (historical tracker)](docs/competition-checklist.md)

## Privacy and trust

- Eligibility compares only recorded criteria; a green indicator is not an award prediction. Verify the official issuer before applying.
- GPA is compared on a 4.0 scale only.
- The planner uses approximate day estimates, not the issuer's exact cutoff time.
- Data is stored in browser localStorage. Clearing browser data removes it. The exported workspace is an unencrypted JSON file; keep it private.
- Personal evidence is neither uploaded nor verified. User-supplied links and evidence are escaped; only HTTP/HTTPS source links are accepted.

## Roadmap

Future work includes gathering consenting student feedback using authentic public notices, testing additional browser and mobile scenarios, and evaluating optional sign-in/synchronization with per-user authorization. An optional source-grounded Bedrock extraction feature may be considered only if it adds value, fits approved spend and keeps human review. These are prospective ideas, not implemented capabilities; guest mode remains public and usable without sign-in.

## License

[MIT](LICENSE)
