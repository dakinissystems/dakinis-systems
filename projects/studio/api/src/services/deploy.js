import { HttpError } from "../lib/http.js";

/** Railway: solo servicios declarados en STUDIO_DEPLOY_TARGETS. */
export function createDeployService({ url, token, targets }) {
  async function gql(query, variables) {
    let body;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(20_000),
      });
      body = await res.json();
    } catch (err) {
      console.error("[studio-api] Railway:", err.message);
      throw new HttpError(502, "deploy_unreachable", "Railway no responde");
    }
    if (body.errors?.length || !body.data) {
      const message = body.errors?.[0]?.message ?? "respuesta no válida";
      console.error("[studio-api] Railway:", message);
      throw new HttpError(502, "deploy_failed", `Railway: ${message}`);
    }
    return body.data;
  }
  const ready = () => {
    if (!token || !targets.length) throw new HttpError(503, "deploy_not_configured", "Railway no está configurado");
  };

  return {
    configured: Boolean(token && targets.length),
    async list() {
      ready();
      const items = await Promise.all(
        targets.map(async ({ id, name, url: site, projectId, serviceId, environmentId }) => {
          const base = { id, name, url: site ?? null };
          try {
            const data = await gql(
              `query ($input: DeploymentListInput!) {
                deployments(input: $input, first: 1) { edges { node { id status createdAt url } } }
              }`,
              { input: { projectId, serviceId, environmentId } },
            );
            const last = data.deployments.edges[0]?.node;
            return { ...base, url: base.url ?? last?.url ?? null, status: last?.status ?? "NONE", deployedAt: last?.createdAt ?? null };
          } catch (err) {
            return { ...base, status: "UNKNOWN", error: err.message };
          }
        }),
      );
      return { items };
    },
    async redeploy(user, id) {
      ready();
      const target = targets.find((t) => t.id === id);
      if (!target) throw new HttpError(404, "not_found");
      console.info(`[studio-api] redeploy ${target.id} solicitado por ${user.id}`);
      await gql(
        `mutation ($serviceId: String!, $environmentId: String!) {
          serviceInstanceRedeploy(serviceId: $serviceId, environmentId: $environmentId)
        }`,
        { serviceId: target.serviceId, environmentId: target.environmentId },
      );
      return { ok: true, id };
    },
  };
}
