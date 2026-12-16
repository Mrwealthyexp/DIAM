# DIAM local API

Run npm start and use http://127.0.0.1:3000. Responses are JSON with caching disabled. POST bodies must use application/json and fit within 2,048 bytes.

| Request | Input | Result |
| --- | --- | --- |
| GET /health | None | 200 service status |
| POST /challenge | Public P-256 coordinates x and y, each 32 bytes in unpadded base64url | 201 with id, message and expires in Unix milliseconds |
| POST /verify | id and signature, a 64-byte raw ECDSA signature in unpadded base64url | 200 with keyControl true or 401 for invalid, missing, expired or used challenges |

Sign the exact UTF-8 message with ECDSA P-256 and SHA-256. Every lookup consumes the matching challenge, including failed signature attempts. Generate a new challenge for each attempt.

Malformed inputs can return 400. Oversized requests return 413, unsupported media types 415 and full challenge storage 429. Unknown routes return 404.

See backend/proof.test.js for a working Web Crypto client. Never send private key material.
