// Only the browser test imports these external events. No requests are sent.

const { store } = await import("/src/app/store.ts");
const { today } = await import("/src/shared/orders/orders.ts");
const { ordersApi: api } = await import("/src/shared/orders/api/ordersApi.ts");
const day = today();
const update = (ref, fn) =>
  store.dispatch(
    api.util.updateQueryData("orders", day, (rows) => {
      fn(rows.find((o) => o.reference === ref));
    }),
  );

export async function submitAttestation() {
  const { decisions } = await import("/src/shared/accounts/decisions.ts");
  store.dispatch(
    decisions.actions.receiveSupplement({
      account: "P3",
      requestedAt: store.getState().decisions.at(-1).at,
      at: new Date().toISOString(),
      actor: "Ferme Mukendi",
      documents: ["attestation"],
    }),
  );
}

export async function collect() {
  update("KT04820", (o) => {
    o.state = "transit";
    o.delivery = "En route";
    o.mission.status = "transit";
  });
}

export async function deliver() {
  update("KT04820", (o) => {
    o.state = "complete";
    o.delivery = "Livrée";
    o.held = 0;
    Object.assign(o.mission, {
      status: "complete",
      duration: 25,
      deliveredOn: day,
      incidentCleared: true,
    });
  });
}

export async function attachProof() {
  update("KT04820", (o) => {
    o.mission.handoverProof = "preuve-test";
  });
}

export async function recordRefund() {
  const { transactionsApi: tx } =
    await import("/src/features/transactions/api/transactionsApi.ts");
  const draft = store
    .getState()
    .disputeDrafts.find((d) => d.reference === "KT04817");
  const order = api.endpoints.orders
    .select(day)(store.getState())
    .data.find((o) => o.reference === draft.reference);
  if (
    draft.kind !== "refund" ||
    draft.amount !== order.held ||
    order.held !== 12000 ||
    order.buyer !== "Restaurant Lemba"
  )
    throw new Error("Inconsistent refund");
  await store.dispatch(
    tx.endpoints.financialRegister.initiate(day, { subscribe: false }),
  );
  store.dispatch(
    tx.util.updateQueryData("financialRegister", day, (data) => {
      data.summary = null;
      data.rows.push({
        reference: "RF-04817",
        orderReference: order.reference,
        kind: "refund",
        beneficiary: "Restaurant Lemba",
        network: "M-Pesa",
        amount: draft.amount,
        currency: "USD",
        status: "refunded",
        day,
        time: "15:00",
      });
    }),
  );
  update("KT04817", (o) => {
    o.refundReference = "RF-04817";
    o.held = 0;
  });
}

export async function statement(amount, number) {
  const { transactionsApi: tx } =
    await import("/src/features/transactions/api/transactionsApi.ts");
  store.dispatch(
    tx.util.updateQueryData("networkStatement", day, () =>
      Array.from({ length: number }, () => ({
        reference: "RF-04817",
        external: "SIM-181",
        verified: true,
        beneficiary: "Restaurant Lemba",
        network: "M-Pesa",
        amount: amount,
        currency: "USD",
        status: "refunded",
      })),
    ),
  );
}

export function approvals() {
  return store
    .getState()
    .riderPay.approvals.map((a) => [
      a.reference,
      a.rate.amount,
      a.rate.currency,
    ]);
}

export function drafts() {
  return store
    .getState()
    .disputeDrafts.map((d) => [d.reference, d.amount, d.kind]);
}
