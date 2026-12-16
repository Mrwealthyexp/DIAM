# Local development

Use Node.js 24. No external packages or credentials are required.

1. Run `npm test` to exercise the HTTP API and replay protections.
2. Run `npm start` from the project root.
3. Run `curl http://127.0.0.1:3000/health` in a second terminal.
4. Stop the process with Ctrl+C to discard pending challenges.

The server defaults to loopback. PORT changes the listening port. Keep HOST on loopback for this prototype. One process holds up to 512 challenges for two minutes each. Restarting clears them. Multiple workers do not share state.

Before external use, add HTTPS, client rate limits, shared atomic challenge consumption, origin and session binding, and an independently reviewed authentication policy.
