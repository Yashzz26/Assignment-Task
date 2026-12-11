# Backend approach

The API uses an Express application factory so each test can start a server with an independent task collection. The server entry point configures the port and binds to loopback for local development.

A JavaScript `Map` stores tasks under monotonically increasing numeric IDs. Lookup, replacement, and deletion are constant time on average. A create validates both required fields before it allocates an ID. A PUT validates the complete replacement and keeps the original ID. Every update and delete runs synchronously once the request is parsed.

Listing copies the stored values into an array. It filters before sorting so pagination counts only matches, then takes the requested slice. Filtering visits each of the `n` stored tasks. Sorting `m` matches takes `O(m log m)` time, and the working array uses up to `O(n)` space. ID tie-breaking gives case-insensitively equal titles a repeatable order.

The error middleware translates parser failures, validation errors, and missing resources into JSON. Unexpected errors are logged locally and receive a generic 500 response. HTTP tests cover all five endpoints, malformed requests, missing records, and filtered pagination.

The implementation includes the optional list controls and keeps the API local. Task storage is in process memory, so each running instance has a separate collection.
