# What DIAM checks

A successful check demonstrates the ability to sign a specific random challenge with a self-supplied key. The service does not authenticate a person, establish a DID, validate an issuer, issue a session or grant access. The identityVerification flag stays false.

Each message binds the local test purpose, public key coordinates, 256-bit random identifier and expiry. The client must use a dedicated test key. Production authentication would require a trusted enrollment method, relying-party and session binding, revocation and account recovery.
