import assert from "node:assert/strict";
import test from "node:test";
import { pathToFileURL } from "node:url";

const { AdminApiClient, AdminApiError } = await import(
  pathToFileURL(process.env.ADMIN_API_CLIENT_MODULE).href
);

test("admin requests fail closed before authentication", async () => {
  let fetchCalls = 0;
  const client = new AdminApiClient("https://admin-api.test", async () => {
    fetchCalls += 1;
    return Response.json({});
  });

  await assert.rejects(
    () => client.request("/api/admin/overview"),
    (error) => error instanceof AdminApiError && error.status === 401,
  );
  assert.equal(fetchCalls, 0);
});

test("authentication verifies with the backend and sends the bearer header", async () => {
  const requests = [];
  const client = new AdminApiClient("https://admin-api.test", async (url, init) => {
    requests.push({ url, init });
    return Response.json({ installations: 1 });
  });
  const changes = [];
  client.subscribe((authenticated) => changes.push(authenticated));

  await client.authenticate(" token-for-test ", "/api/admin/overview");

  assert.equal(client.isAuthenticated(), true);
  assert.equal(requests[0].url, "https://admin-api.test/api/admin/overview");
  assert.equal(new Headers(requests[0].init.headers).get("Authorization"), "Bearer token-for-test");
  assert.deepEqual(changes, [true]);
});

test("rejected login does not retain the entered token", async () => {
  const client = new AdminApiClient(
    "https://admin-api.test",
    async () => new Response(null, { status: 401 }),
  );
  const changes = [];
  client.subscribe((authenticated) => changes.push(authenticated));

  await assert.rejects(
    () => client.authenticate("wrong-token", "/api/admin/overview"),
    (error) => error instanceof AdminApiError && error.status === 401,
  );
  assert.equal(client.isAuthenticated(), false);
  assert.deepEqual(changes, [false]);
});

test("401 and 403 responses clear the in-memory token", async (context) => {
  for (const status of [401, 403]) {
    await context.test(`status ${status}`, async () => {
      let responseStatus = 200;
      const client = new AdminApiClient("https://admin-api.test", async () => (
        new Response(responseStatus === 200 ? "{}" : null, { status: responseStatus })
      ));
      await client.authenticate("token-for-test", "/api/admin/overview");
      const changes = [];
      client.subscribe((authenticated) => changes.push(authenticated));
      responseStatus = status;

      await assert.rejects(
        () => client.request("/api/admin/overview"),
        (error) => error instanceof AdminApiError && error.status === status,
      );
      assert.equal(client.isAuthenticated(), false);
      assert.deepEqual(changes, [false]);
    });
  }
});

test("logout clears authentication and notifies route guards", async () => {
  const client = new AdminApiClient("https://admin-api.test", async () => Response.json({}));
  const changes = [];
  client.subscribe((authenticated) => changes.push(authenticated));
  await client.authenticate("token-for-test", "/api/admin/overview");

  client.logout();

  assert.equal(client.isAuthenticated(), false);
  assert.deepEqual(changes, [true, false]);
});
