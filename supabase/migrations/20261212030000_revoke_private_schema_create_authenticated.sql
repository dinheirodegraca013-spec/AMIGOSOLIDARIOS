-- The private schema is exposed only for scoped functions; clients must not create objects in it.
REVOKE CREATE ON SCHEMA private FROM authenticated;
