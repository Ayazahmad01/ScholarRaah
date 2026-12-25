# ScholarRaah
**A source-linked scholarship application readiness workspace**  
Category: Social Good · AWS Amplify Your Ideas

Students can miss opportunities even when they meet the requirements: evidence is scattered, documents take different amounts of time, and deadlines are easy to misunderstand. ScholarRaah helps a student turn a public notice into a personalized, explainable plan without uploading sensitive documents.

## Implemented MVP
- Enter a public opportunity's actual title, deadline, official link, stated country/study-level/GPA criteria and requirement lines.
- Original evidence is retained for each document; the assistant does not invent missing criteria. A three-state evaluator distinguishes met, unmet and unknown eligibility checks.
- Track required documents separately from optional items and calculate readiness separately from eligibility. The dashboard visualizes actual readiness, source-linked opportunities and the next scheduled action.
- Prioritize remaining work by deadline and estimated effort; flag capacity conflicts rather than hiding them.
- Export the action plan into a standard calendar file and export the local workspace.
- English, Urdu and Pashto interface labels with right-to-left rendering. The original notice text is preserved unchanged.
- Local-first: no account, document uploads, identifiers or paid AI API required. Fictional examples are clearly labeled.

## Run locally
Node.js 24 is recommended.
```sh
npm ci
npm run dev
npm test
npm run build
```
Open the address printed by Vite. For an already built app, use `npm run preview`.

## AWS Amplify Gen 3
The official AWS Agent Toolkit v3 Amplify skill was installed for Codex, its instructions were read and followed, and the CLI initialized this project's `amplify.jsonc` as a frontend-only application. See `docs/amplify-proof.md`.

**Production deployment:** [scholarraah.amplify.app](https://scholarraah.amplify.app). The owner deployed the original tested static build with the AWS CLI from authenticated CloudShell using the prebuilt ZIP, and the public dashboard and deadline planner were independently opened and tested. The enhanced V2 dashboard has also been deployed and verified in a fresh browser: the readiness ring, four leading metrics and the next-action shortcut were visible and functional. Eleven automated tests pass. No database, external model API, or sensitive document storage is required. Check actual account billing and free-plan limits separately.

Technical guide: [Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html).

## Privacy and trust
Eligibility is limited to recorded criteria; a green indicator is not an award prediction or a substitute for the official issuer. GPA is compared on a 4.0 scale only. Deadline scheduling uses approximate day estimates; no personal evidence is uploaded or verified. Data is stored in browser localStorage; clearing browser data removes it. The exported workspace is a plain JSON file, so the student should keep it private. User-supplied links and evidence are escaped, and only HTTP/HTTPS source links are accepted.

## Next milestones
1. Gather consenting student feedback using authentic public notices and improve the workflow.
2. Test in real browsers and mobile layouts; run a timed demo with students using public notices they choose.
3. Add an optional sign-in/synced workspace via Amplify managed Postgres with per-user row-level security only if it improves the demo and stays within the free-plan limits. Guest mode remains public and usable without sign-in.
4. Decide whether an optional source-grounded Bedrock extraction feature adds real value and stays within zero/approved spend. Any generated suggestions must be human reviewed; do not claim it exists until actually implemented.
5. Public GitHub repo with OSI-approved license, public link, <3-minute demo, 500+ word article, one category tag and timely submission.

