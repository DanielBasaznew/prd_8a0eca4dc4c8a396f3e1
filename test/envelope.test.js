import test from "node:test";
import assert from "node:assert/strict";
import { readOrder, readTicket } from "../src/services.js";

// Step 8C showed the world answering in an {ok, data, error} envelope. The harness gateway passes `data` on; should an
// envelope still reach the product, the readers look inside it instead of reading an empty ticket or order.
test("[SEC-3] a ticket or order still wrapped in the world's {ok, data, error} envelope is read from data", () => {
  const ticket = { ticket_id: "T-9", order_id: "HT-9", text: "Please refund my tent" };
  assert.deepEqual([readTicket({ ok: true, data: ticket, error: null }).text, readTicket({ ok: true, data: ticket, error: null }).order_id], ["Please refund my tent", "HT-9"]);
  assert.deepEqual(readTicket({ ok: true, data: { ticket }, error: null }).text, "Please refund my tent");
  const order = { order_id: "HT-9", lines: [{ line_id: "L1", name: "Tent", paid_cents: 20000 }], open_dispute: false };
  const read = readOrder({ ok: true, data: { order }, error: null });
  assert.deepEqual([read.order_id, read.lines[0].paid, read.dispute_known], ["HT-9", 20000, true]);
});
