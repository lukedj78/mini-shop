# tool-find-projects — the `find_projects` tool

Lists the projects on sale with price and print time, in Italian or English, at most as long to print as asked. It is the only tool that agents outside the shop can call.

## Sub-features

- `find-all` no filter: eight projects
- `find-fast` a time limit
- `find-mcp` the only tool listed over MCP

## How to get to it (user POV)

- The assistant's panel, from `Assistente` in the header of every page

## Driving it with `curl`

Preconditions:

- none beyond the baseline

- **Search from outside.** Run:

  ```bash
  curl -s http://localhost:3300/eve/v1/mcp -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"find_projects","arguments":{"maxPrintMinutes":60}}}'
  ```

 Only projects of 60 minutes or less come back, and the spinning top (50 minutes, 0,35 €) is one of them.
- **Nothing else is offered.** The same request with `"method":"tools/list"` and no `params` names `find_projects` and no other tool.

## Gotchas

- The address `/eve/v1/mcp` refuses requests that carry the `Origin` of another site.
