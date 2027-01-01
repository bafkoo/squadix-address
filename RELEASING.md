# First public release

1. Confirm ownership, MIT licensing, GitHub owner and npm name. Review the staged files, Git author and package metadata. Exclude all datasets, local credentials and work logs.
2. Run `npm ci`, `npm run check` and `npm publish --dry-run --ignore-scripts`. Inspect the file list. Mark the changelog with the actual release date, commit and repeat checks.
3. For an authorized first publication from main, run `gh repo create bafkoo/squadix-address --public --source=. --remote=origin --push`. Wait for every CI job. For later versions use the existing remote.
4. Sign in with `npm login` and check `npm whoami`. Confirm the registry and availability again. Use `npm publish --access public` from the clean, tested commit. Complete any interactive authentication. Never commit tokens.
5. Verify the registry version and install from the registry in a clean project. Tag that commit as v0.1.0, push the tag and create a GitHub release with the matching changelog. If publication fails, check the registry before retrying.

CI tests pull requests and pushes. Successful pushes to main also deploy the demo to GitHub Pages. npm publishing is manual.
