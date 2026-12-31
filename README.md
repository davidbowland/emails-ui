# Emails UI

[![Email — a personal mail client at dbowland.com](public/og-image.png)](https://email.dbowland.com/)

Next.js and Amplify front-end for emails-email-api. Example: <https://email.dbowland.com/>

## Spam Filter

Mail the inbound service classifies as spam lands in the Spam folder at `/spam` (listed in the navigation drawer between Inbox and Sent).

- **Moving mail.** In the Inbox, _Move to spam_ moves the open email to Spam. In Spam, _Not spam_ moves it back to the Inbox. Spam emails can't be bounced, since a bounce would go to a possibly forged sender.
- **Spam notice.** After a move, a notice appears above the viewer (or above the list on narrow screens). It names the moved email by subject and sender, since the viewer has already moved on to the next email; the suggestions dialog names it too. After _Not spam_ it offers to trust the sender's address or, for non-free-mail domains, the whole `@domain`. After _Move to spam_ it offers _Suggest rule changes_.
- **Suggested rule changes.** A dialog asks the API to read the moved email and suggest stricter rules (add a block phrase, remove a trusted sender, raise sensitivity, send suspicious senders to Spam). Suggestions are grouped by level: Targeted (closest to the email you moved), Broader (catches more mail like it), and Aggressive (catches the most, and is likeliest to catch wanted mail). Targeted and Broader start picked; Aggressive and the suspicious senders setting don't. When the check finds that a picked change would catch Inbox mail, it is unticked, unless the owner has already changed the picks. A response from an API without levels starts with nothing picked. The owner changes the picks and applies them, and each block phrase shows how many recent Inbox and Spam emails it would match, with examples. The API does the matching, reading subjects and message text. Each settings change shows how many recent Inbox emails it would have sent to Spam, judged from the filter result saved when each email arrived; emails with no saved result are counted apart as ones we can't tell about. If the API answers without `changes`, settings rows show a fixed line instead. An API from before `changes` refuses a check with no phrases, and the rows then say we couldn't check.
- **Why it got through.** When the API returns an `explanation`, the dialog says why the filter let the email through and lists what looked suspicious, even when it has no change to suggest. The API sends an outcome and signal ids; `src/components/spam-suggestions/explanation.tsx` holds the words. An id without words there is skipped, so add them when `emails-inbound-service` gains a signal.
- **Settings.** The _Spam filter_ section in Settings sets sensitivity (Low, Medium, High), whether to send suspicious senders to Spam (off by default), block phrases, and trusted senders. A suspicious sender shows two signs: we can't confirm the mail came from the address it shows, and replies go to an address that doesn't match the sender's name. Trusted senders we can verify still skip it. Each list holds at most 100 entries of at most 100 characters. Whenever anything is unsaved, a bar at the bottom of the page names the changed sections and offers Save and Discard (with Undo); text typed in a list box is added when you save. Notifications save on their own. Saving a new block phrase checks it against recent mail first, and asks for confirmation if it matches Inbox mail or if the check could not finish.

The browser does no phrase matching against mail. `emails-email-api` checks the newest 100 Inbox and 25 Spam emails through `POST /accounts/{accountId}/spam-impact`, and `src/components/phrase-impact` shows the answer. The dialog sends its phrases and settings changes (`changes`) in one request; Settings sends phrases only. Block phrases are normalized into whole words in `src/services/spam-impact.ts`, which the settings form uses to spot duplicates and phrases with no letters or digits. `src/assets/phrase-matching-vectors.json` is shared with `emails-inbound-service`, which keeps an identical copy pinned to the same SHA-256 hash; change both copies together.

### Deploy Order

The spam filter needs the API and the inbound service to support it first. Deploy `emails-email-api`, then `emails-inbound-service`, then `emails-ui`.

## Static Site

### Prerequisites

1. [Node](https://nodejs.org/en/) 24.x (see `engines` in `package.json`)
1. [NPM](https://www.npmjs.com/)

### Local Development

The Next.js development server automatically re-renders in the browser when the source code changes. Start the local development server with:

```bash
npm run start
```

Alternatively, run a production build and serve that static content with:

```bash
npm run serve
```

Then view the server at <http://localhost:3000/>

### Unit Tests

[Jest](https://jestjs.io/) tests are run automatically on commit and push. If the test coverage threshold is not met, the push will fail. See `jest.config.js` for coverage threshold.

Manually run tests with:

```bash
npm run test
```

### Prettier / Linter

Both [Prettier](https://prettier.io/) and [ESLint](https://eslint.org/) are executed on commit. Manually prettify and lint code with:

```bash
npm run lint
```

### Deploying to Production

This project automatically deploys to production when a merge to `master` is made via a pull request.

## Deploy Script

In extreme cases, the UI can be deployed with:

```bash
npm run deploy
```

The `developer` role and [AWS SAM CLI](https://aws.amazon.com/serverless/sam/) are required to deploy this project.

### Testing the Workflow

Use [act](https://github.com/nektos/act) to test the GitHub workflow. Install it with:

```bash
brew install act
```

The workflow needs several secrets: `GIT_EMAIL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ACCOUNT_ID`, and `AWS_REGION`. Pass each one through from your local environment with:

```bash
act push -s GIT_EMAIL -s AWS_ACCESS_KEY_ID -s AWS_SECRET_ACCESS_KEY -s AWS_ACCOUNT_ID -s AWS_REGION
```

## Additional Documentation

### Additional Next.js Documentation

- [Documentation](https://nextjs.org/docs)

- [Pages Router](https://nextjs.org/docs/pages)

- [Static Exports](https://nextjs.org/docs/pages/building-your-application/deploying/static-exports)

### Additional Deploy Documentation

- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html)

- [aws s3 sync](https://docs.aws.amazon.com/cli/latest/reference/s3/sync.html)

### Additional Workflow Documentation

- [Workflow Syntax for GitHub Actions](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)

- [actions/checkout](https://github.com/actions/checkout)

- [actions/setup-node](https://github.com/actions/setup-node)

- [actions/setup-python](https://github.com/actions/setup-python)

- [aws-actions/setup-sam](https://github.com/aws-actions/setup-sam)

- [aws-actions/configure-aws-credentials](https://github.com/aws-actions/configure-aws-credentials)
