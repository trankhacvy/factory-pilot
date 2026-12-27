# Invoice service

A small HTTP API for invoices. Data stays in memory. It is a sample project with no real customers, used to try automated changes safely.

```sh
npm ci
npm start       # http://localhost:4400
npm test
npm run lint    # format, lint and types
```

| Call                                  | Does                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------- |
| `POST /invoices`                      | Creates a draft                                                                             |
| `GET /invoices?status=&customer=`     | Lists all, or filters by status (`draft`, `sent`, `paid`, `overdue`), customer name or both |
| `GET /invoices.csv?status=&customer=` | Downloads the same list as a CSV file                                                       |
| `GET /invoices/:id`                   | Reads one, with totals                                                                      |
| `POST /invoices/:id/status`           | Moves draft to sent, or sent to paid                                                        |

## Rules

- Money is a whole number of cents.
- Tax is calculated once, on the subtotal, and rounded to the nearest cent.
- A sent invoice is overdue from the day after its due date until it is paid.
- The customer filter matches any part of the name, ignores letter case and spaces around the value, and refuses an empty value.
- Errors carry a short code, such as `not-found`.
