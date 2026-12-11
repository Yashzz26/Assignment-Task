# Task API

An Express REST API for managing tasks. A task has a server-assigned numeric `id`, a `title`, and a `description`. The server starts with an empty collection and resets it on restart.

## Run locally

Install Node.js 20 or later, then run these commands from the `backend` directory.

```sh
npm ci
npm start
```

The API listens at `http://127.0.0.1:3000`. Set `PORT` to choose a different port. In PowerShell, use `$env:PORT = '3001'` before starting the server.

## Endpoints

| Method | Path | Success | Behavior |
| --- | --- | --- | --- |
| GET | `/tasks` | 200 | Returns an array of tasks |
| GET | `/tasks/:id` | 200 | Returns one task |
| POST | `/tasks` | 201 | Creates a task and returns it with a `Location` header |
| PUT | `/tasks/:id` | 200 | Replaces the title and description and returns the updated task |
| DELETE | `/tasks/:id` | 204 | Deletes a task and returns an empty body |

POST and PUT accept `application/json`. Both fields must be strings and contain at least one character after trimming. Request bodies are limited to 32 KB.

| Status | Meaning |
| --- | --- |
| 400 | Invalid JSON, task fields, ID, or query parameters |
| 404 | Valid ID with no task, or unknown route |
| 413 | JSON body exceeds the size limit |
| 415 | Unsupported request content type |
| 500 | Unexpected server error |

Errors include a single `error` string. For example, a lookup for a deleted task returns `{"error":"Task not found."}`.

## Test with curl

The following commands use POSIX shell quoting. In PowerShell, call `curl.exe` in place of `curl` and use PowerShell's here-string syntax or a JSON file for request bodies. Run in order after starting a fresh API process.

```sh
curl -i http://127.0.0.1:3000/tasks
curl -i -H 'Content-Type: application/json' --data '{"title":"Draft launch plan","description":"Outline milestones"}' http://127.0.0.1:3000/tasks
curl -i http://127.0.0.1:3000/tasks/1
curl -i -X PUT -H 'Content-Type: application/json' --data '{"title":"Review launch plan","description":"Check milestones"}' http://127.0.0.1:3000/tasks/1
curl -i 'http://127.0.0.1:3000/tasks?q=launch&sort=title&order=asc&page=1&limit=10'
curl -i -X DELETE http://127.0.0.1:3000/tasks/1
curl -i http://127.0.0.1:3000/tasks/1
```

The first command returns `[]`. The create request returns HTTP 201 with `Location: /tasks/1` and this body.

```json
{"id":1,"title":"Draft launch plan","description":"Outline milestones"}
```

The update returns HTTP 200 with the same ID and the new title and description. The filtered list returns the updated task in an array. Delete returns HTTP 204, and the final lookup returns HTTP 404.

List options are `q` for a case-insensitive title or description substring, `sort=id|title`, and `order=asc|desc`. The default is ascending ID order. Providing `page` or `limit` enables pagination. Pages start at 1, the default page size is 20, and the maximum page size is 100. Paginated results include the filtered count in `X-Total-Count`.

Use `npm test` to run the automated HTTP integration tests. See the [approach report](APPROACH.md) for design decisions.
