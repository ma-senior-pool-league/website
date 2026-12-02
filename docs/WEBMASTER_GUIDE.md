# The webmaster: what the role covers, and handing it over

The **webmaster** is the volunteer who looks after the parts of the website the spreadsheet doesn't
cover. Michael Rowley, who built the site, is the first.

The site doesn't need a webmaster to keep running. The commissioner runs everything routine from
the League Data sheet ([COMMISSIONER_GUIDE.md](COMMISSIONER_GUIDE.md)). The webmaster is needed
only to change how the site looks or works, and as a second person who can get into the league's
accounts.

For now the webmaster is also the **score-sheet reader**. That's a separate role, handed over on
its own (see the end of this guide).

## What the webmaster does

| When | What |
| --- | --- |
| Rarely | Change the site's design, or add a new kind of page (see "What still needs a developer" in [GOOGLE_SETUP.md](GOOGLE_SETUP.md)) |
| Rarely | Fix a problem the Data check page can't explain, or update the Apps Script in the sheet |
| Once a year | Check that the free plans still fit: Cloudflare Pages builds and the league account's Google storage (GOOGLE_SETUP steps 1 and 6) |
| When asked | Help the commissioner with anything beyond the spreadsheet |

A webmaster doesn't need to be a programmer. An AI coding assistant can make most changes; the
repository's `CLAUDE.md` briefs it on how the site works and what not to break. They need a free
GitHub account of their own. A computer set up for the code is optional: everything can be done in
a web browser (see "Working on the code").

## What the webmaster holds

| What | Where | How the webmaster gets in |
| --- | --- | --- |
| The site's code | GitHub organization [`ma-senior-pool-league`](https://github.com/ma-senior-pool-league), public repository `website` | Owner of the organization, from their own GitHub account |
| Sending code from a computer | Deploy keys on the `website` repository (**Settings → Deploy keys**), if they use one | A key file on their computer |
| The web host | Cloudflare Pages project `ma-senior-pool-league`, in the Cloudflare account under the league's email | Signs in with the league's email |
| The league Google account | Owns the Sheet, the form, the Drive folders, the photo album, the Apps Script, and the Cloudflare account | Their own passkey; their email is the account's recovery email |
| Everyday access | The **MA Senior Pool League** Drive folder (Editor), the form, and the form's photo folder | Shared with their own Google account |
| The guides | `docs/` in the code; copies that open in Google Docs in the Drive folder **Guides for running the website** (see "Copies in Google Drive") | GitHub, or the shared Drive folder |

Nothing that matters exists only on the webmaster's computer. The code is on GitHub, the Apps
Script lives in the sheet, and the deploy hook's address is in the Apps Script's **Script
properties** (`DEPLOY_HOOK_URL`) and in Cloudflare.

## Working on the code

A new webmaster sets this up once, after accepting the GitHub invitation (step 1 of the hand-over
below). There are two ways: a computer set up for the code, or a web browser with nothing to
install. Either way, changes go to the same place on GitHub and Cloudflare publishes them.

### On a computer of their own

Any Windows, Mac or Linux computer works. An AI coding assistant can type these commands for them.

1. **Install three free tools:** [Git](https://git-scm.com/downloads),
   [Node.js](https://nodejs.org) version 24 (the version Cloudflare builds with; anything from
   22.23.4 works) and the [GitHub CLI](https://cli.github.com).
2. **Sign in to GitHub from the computer:** run `gh auth login` and choose GitHub.com, HTTPS,
   "Authenticate Git with your GitHub credentials", and "Login with a web browser". Git then sends
   changes under their own account. They don't need a deploy key. Deploy keys are only for a
   computer that sends changes without anyone's GitHub sign-in.
3. **Get the code:**

   ```bash
   gh repo clone ma-senior-pool-league/website
   ```

   ```bash
   cd website
   ```

   ```bash
   npm install
   ```

4. **See the site on the computer:** run `npm run dev` and open <http://localhost:4321>. It uses
   the copy of the league data saved with the code, which may be out of date. To see the latest
   spreadsheet data, run `npm run sync` first. That rewrites the files in `src/data/league/`; don't
   send those changes to GitHub unless you mean to update the saved copy.
   `git checkout src/data/league` undoes them.

People who prefer buttons to typed commands can use [GitHub Desktop](https://desktop.github.com)
for steps 2 and 3 and for sending changes.

### In a web browser, with nothing to install

- **A cloud AI coding assistant.** Some AI coding assistants work on a GitHub repository from
  their own servers, for example Claude Code on the web (claude.ai/code), which needs a paid
  Claude plan. Connect it to your GitHub account once, choose the `ma-senior-pool-league/website`
  repository, describe the change in plain words, and ask it to open a pull request. It reads
  `CLAUDE.md` and runs the check itself. Open the pull request on GitHub, look over **Files
  changed**, then click **Merge pull request** and **Confirm merge**. Cloudflare publishes the
  change in about 2 minutes.
- **GitHub Codespaces**, the whole setup in a browser tab. On the
  [repository page](https://github.com/ma-senior-pool-league/website), click **Code →
  Codespaces → Create codespace on main**. The first time takes a few minutes while it installs
  the right Node version and runs `npm install` (its settings are in `.devcontainer/`). After
  that, every command in this guide works in the **Terminal** at the bottom of the page, and
  `npm run dev` opens the site in a new tab. Send changes with `git add`, `git commit` and
  `git push`, or from the **Source Control** panel on the left. Codespaces are free within a
  monthly allowance on your own GitHub account, which is plenty for occasional changes. A
  codespace stops itself after 30 minutes without use, and GitHub deletes one left unused for 30
  days. Reopen yours from <https://github.com/codespaces>.
- **GitHub's own editor**, for a small text fix. Open the file on the repository page, click the
  pencil (**Edit this file**), make the change, click **Commit changes…** and leave **Commit
  directly to the main branch** chosen. Nothing checks the change first: if the build fails, the
  site stays as it was, so look at the Cloudflare project's **Deployments** a few minutes later.

### Making a change

On a computer of their own or in a codespace:

1. Make the change, or ask the AI assistant to. It reads `CLAUDE.md` first.
2. Run `npm run check`. It must finish with no errors.
3. Commit the change and push it to `main` (`git add`, `git commit`, `git push`). Cloudflare builds
   and publishes the site in about 2 minutes. Each push uses one of the plan's 500 builds a
   month. Watch progress under the Cloudflare project's **Deployments**.
4. If the build fails, the site stays as it was; the failed deployment's log says why. If a
   change builds but turns out wrong, undo the commit (`git revert`) and push again. Cloudflare's
   **Rollback** on an earlier deployment is quicker, but only lasts until the next build, and the
   spreadsheet starts one every time it changes.

### Changing the Apps Script

`google/apps-script.gs` in the code is the master copy of the script inside the spreadsheet. To
change the script, change that file first, then copy it into the sheet. Open the League Data sheet
signed in as the league account, then **Extensions → Apps Script**. Replace everything in
`Code.gs` with the file's contents and save. If the change needs a new kind of Google
permission, choose `setUp` in the toolbar, click **Run**, and approve. (Running `onOpen` from the
editor always fails; that's harmless.) Keep the two copies the same.

### Copies in Google Drive

So the guides are easy to find without GitHub, copies sit in the **Guides for running the
website** folder, inside the league's **MA Senior Pool League** Drive folder: Commissioner guide,
Webmaster guide, Google setup, Spreadsheet tabs and columns, Project plan, Score-sheet agent
instructions and About the website code. Double-click one in Drive and it opens in Google Docs.
The versions in the code are the current ones. Each Drive copy says when it was made and links to
its current version.

The folder also holds **MA Senior Pool League website: a quick tour**, the illustrated tour of the
site written for Richard. It's a Google Doc copied on December 1, 2026 from its first version on
claude.ai. It isn't part of the code, so `npm run docs:drive` doesn't touch it; edit it in Drive.

After changing a guide in the code, refresh its Drive copy:

1. Run `npm run docs:drive`. It writes ready-to-upload copies into the `drive-docs` folder, with
   the same names as in Drive.
2. In the Drive folder, click **New → File upload** and choose the changed guides from
   `drive-docs`. (In a codespace, first right-click each changed file in `drive-docs` and choose
   **Download**.)
3. When Drive says the file already exists, leave **Replace existing file** (or **items**) chosen
   and click **Upload**. Each copy keeps its link.

## Handing over to a new webmaster

Do these in order, so there's never a moment when nobody can get in. The commissioner can do the
Google steps; the GitHub invitation needs the old webmaster (or another owner of the organization).

1. **The code.** The new webmaster makes a free GitHub account, if they don't have one. Open
   [the organization's People page](https://github.com/orgs/ma-senior-pool-league/people) →
   **Invite member** → their username → role **Owner** → **Send invitation**. They accept the
   emailed invitation, then choose a way of working from "Working on the code" above.
2. **The league Google account.** Follow "When someone hands over" in GOOGLE_SETUP step 1, signed
   in as the league account. The new webmaster adds a passkey on their phone. Remove the old
   webmaster's passkey and devices. Change the password, and make the new webmaster's email the
   recovery email. Under 2-Step Verification → Authenticator → **Change authenticator app**,
   scan the new code on the commissioner's and the new webmaster's phones. Print new backup codes.
3. **Everyday access.** Share the **MA Senior Pool League** Drive folder (Editor), the form
   (collaborator) and the form's photo folder with the new webmaster's own Google account. Then
   remove the old webmaster's own account from each.
4. **The web host.** Nothing moves: Cloudflare is under the league's email. The new webmaster
   signs in once and checks they can see the `ma-senior-pool-league` project and its latest
   build.
5. **Keys on the old webmaster's computer.** In the repository's
   [Settings → Deploy keys](https://github.com/ma-senior-pool-league/website/settings/keys), delete
   the old webmaster's keys. If the deploy hook's address might still be on their computer, delete
   the hook in Cloudflare (**Settings → Build → Deploy hooks**), create a new one, and paste its
   address into the Apps Script's `DEPLOY_HOOK_URL`.
6. **The old webmaster leaves the organization**, or stays on as a backup owner if both agree.
   An organization must always have at least one owner.
7. **Names.** Update the Contacts tab if the webmaster is listed there, and the line at the top
   of this guide.

### If the webmaster leaves without handing over

- The site keeps running and updating from the spreadsheet. Captains, score sheets and emails
  all carry on. Only changes to the code wait.
- The commissioner can still sign in to the league Google account with their own passkey, and so
  to Cloudflare and the Apps Script. Remove the old webmaster's passkey and recovery email there.
- The code is public, so it can't be lost. Without an owner of the GitHub organization, though, a
  new webmaster would have to copy the code into an organization of their own and connect the
  hosting to the copy. That's more work than an invitation and may change the site's address,
  so add a second owner early.

## Handing over score-sheet reading

Any volunteer with their own AI assistant can read score sheets, and several can share the job.
The commissioner can do all of this from the spreadsheet:

1. Settings tab → `reader_email`: add the new reader's email (several are allowed, separated by
   commas).
2. Share the League Data sheet (Editor) and the form's photo folder (Viewer) with the Google
   account their AI assistant will use. That may be a different address from the one that gets
   the emails.
3. They point their assistant at the instructions page on the website, `/score-sheet-agent/`
   (plain text at `/score-sheet-agent.md`).
4. Once the new reader is working, take the old reader's addresses out of `reader_email`, and
   remove the sharing from the account their assistant used.

If nobody reads for a while, nothing breaks. Team standings still update, the Data check page
lists the sheets waiting to be read, and player stats catch up once someone reads them.

## Tidying up (one-time)

- The first host, Netlify, is no longer used. Its site still exists in a Netlify account under the
  league's email and can be deleted.
