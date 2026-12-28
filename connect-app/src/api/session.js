// connect-app/src/api/session.js

import {
  API_BASE,
  assertOk,
  parseJson,
  buildOrganizationCustomerHeaders
} from "./client.js";


export async function createConnectSession({
  walletAddress,
  chainId,
  source = "reown",
  organizationSessionToken
}) {
  const response =
    await fetch(
      `${API_BASE}/connect/session`,
      {
        method:
          "POST",

        headers: {
          "Content-Type":
            "application/json",

          ...buildOrganizationCustomerHeaders(
            organizationSessionToken
          )
        },

        body:
          JSON.stringify({
            wallet_address:
              walletAddress,

            chain_id:
              chainId ||
              137,

            source
          })
      }
    );

  const data =
    await parseJson(
      response
    );

  assertOk(
    response,
    data,
    "connect_session_failed"
  );

  return data;
}
