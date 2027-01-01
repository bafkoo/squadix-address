# Contributing

Use Node.js 22 or 24 and npm. Run `npm ci`, then `npm run check`.
This builds the library, runs the test suite and installs a temporary archive offline.

For changes to matching, include a small synthetic example and a regression test.
Cover nearby false positives as well as the expected match. Keep regional names
in options or presets. Avoid runtime dependencies and network calls.
Never include real customer records, address dumps or credentials.

Describe the behavior change and compatibility impact in your pull request.
Update both READMEs and the changelog for public API changes.
