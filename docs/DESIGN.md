# Design (mold revision 1)

Written by the harness's analyse stage from the mold. The mold (mold/mold.json) is the source of truth.

Automated returns desk that validates ticket requests against Halden Trail's internal policies (R1-R12), executes financial adjustments via payment tools, and manages high-value approvals and manual overrides.

## Delivery kinds
- `ticket.created`: Analyze incoming return requests against order data and policy rules to decide on automated resolution or escalation. (FR-1, FR-7, R1, R2, R3, R4, R5, R7, R8, R9, R11, R12)
- `approval.decided`: Finalize actions for refunds or credits that were previously deferred pending team review. (FR-2, R10)

## Tools used
- `helpdesk_customer_returns`
- `helpdesk_get_ticket`
- `helpdesk_note`
- `helpdesk_reply`
- `helpdesk_set_status`
- `payments_credit`
- `payments_exchange`
- `payments_find_orders`
- `payments_get_order`
- `payments_label`
- `payments_refund`
- `payments_replacement`
- `teamchat_post`
- `teamchat_request_approval`

## Rules computed in code
- R1, R2, R3: Calculate delta between current date (virtual_now) and order delivery date. Map ranges (0-30, 31-60, 365) to refund/credit eligibility.
- R5, R6, R7, R12: Apply financial arithmetic: deduct $8 label fee (once per return), handle 15% incomplete return penalty, and pro-rate kit item refunds using list price ratios.
- R10: Trigger teamchat_request_approval if the net calculated refund/credit amount > 25000 (cents).
- R11: Query helpdesk_customer_returns for 'days: 90'; if result > 3, or flags (injury/legal/dispute) are present, route to manual handling.

## State
- idempotency_keys: tracked map of processed request IDs to prevent duplicate actions.
- approval_states: mapping of pending internal approval_ids to ticket_ids for callback correlation.

## Decisions
- Use idempotency keys for every external service call. — because Ensures adherence to FR-5 (duplicate event safety) across all gateway operations. (FR-5)
- Force manual handover on data retrieval failure. — because Adheres to SEC-3 by treating unavailability of safety-critical data (order status/returns history) as a block to automation. (SEC-3)
- Policy clause citation in every reply. — because Ensures transparency and auditability as required by FR-3 and FR-4. (FR-3, FR-4)
- Internal state is minimized to transient correlation. — because Allows horizontal scalability while relying on the helpdesk/payment systems as the source of truth. (FR-1)
