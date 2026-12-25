# Invoice service

- Business rules live in `src/invoice.ts`, with no I/O. HTTP lives in `src/server.ts`. The README's rules section is the source of truth.
- Add a test for every behavior change. For a bug, write the failing test first.
- Run `npm test` and `npm run lint` before you finish.
- Relative imports end in `.ts`. Name constants instead of using magic numbers.
- Ask before adding a dependency.
