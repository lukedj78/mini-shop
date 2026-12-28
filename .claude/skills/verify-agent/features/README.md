# Mini Shop agent verification map

Features are the agent's tools, one file per file in `agent/tools/`.

## Baseline preconditions

- The shop started by `verify-web`'s `launch.sh`, with its Doctor passing.

## Proof and skip reporting

- Capture the request and the resulting state, not only the response.
- A side effect is proven by a second, read-only view of where it landed.
- Report an unreachable path with the unmet precondition.

## Features

- [the `find_projects` tool](./tool-find-projects.md)
- [the `read_orders` tool](./tool-read-orders.md)
- [the `show_project` tool](./tool-show-project.md)
