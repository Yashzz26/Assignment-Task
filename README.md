# Assignment Task

Two independent Osumare assignments in one local repository.

| Directory | Project | Start |
| --- | --- | --- |
| [frontend](frontend/README.md) | Responsive real estate marketing landing page | Run `python -m http.server 8080 --bind 127.0.0.1` from `frontend` |
| [backend](backend/README.md) | Express task API with in-memory storage | Run `npm ci` and `npm start` from `backend` |

Use Node.js 20 or later for the API. To run its integration tests, change to `backend` and run `npm test`. The landing page runs independently of the tasks API.
