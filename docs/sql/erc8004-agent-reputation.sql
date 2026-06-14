-- Wallet Court ERC-8004 reputation/validation query.
-- Registry addresses are injected as named parameters:
--   @identityRegistry, @reputationRegistry, @validationRegistry
--
-- The Google Cloud sponsor brief requires BigQuery to be the core query path
-- for Ethereum mainnet ERC-8004 reputation/validation data. ERC-8004 is draft,
-- so concrete registry addresses are configuration, not code constants.

SELECT
  LOWER(address) AS registry_address,
  COUNT(*) AS event_count,
  MIN(block_timestamp) AS first_seen_at,
  MAX(block_timestamp) AS last_seen_at
FROM `bigquery-public-data.crypto_ethereum.logs`
WHERE LOWER(address) IN (
  LOWER(@identityRegistry),
  LOWER(@reputationRegistry),
  LOWER(@validationRegistry)
)
GROUP BY registry_address
ORDER BY event_count DESC;
