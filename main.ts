// Deterministic BotArena bidding strategy.
//
// How it chooses a bid:
// Capacity is the scarce resource: 24 units against 30 orders averaging
// 3 units each, so most orders cannot be served. This strategy therefore
// only bids when the order's margin per capacity unit,
// (ceiling - 3 * size) / size, is at least 3.5 points, and it bids the
// ceiling (one point less from seat 2, which loses ties). A high bid
// either wins a rich order at full price or loses it while keeping the
// capacity for later orders; opponents who bid low spend their capacity
// early on thin orders and leave later rich orders uncontested. When the
// remaining capacity is plentiful relative to the orders left
// (capacity >= 1.5 * orders left), the margin threshold drops to 1.5 so
// capacity is not left unused at the end of a duel. Where no valid bid
// exists (ceiling not above the 3-points-per-unit cost, or the order is
// larger than the capacity left) it passes. The decision is a pure
// function of the five numbers on the line: no randomness, no clock,
// no network, no state between lines.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Strategy constants (values unchanged from the A4 selective-scarcity
// winner): cost is 3 points per capacity unit; an order must clear a
// margin of 3.5 points per unit while capacity is scarce, dropping to
// 1.5 points per unit once remaining capacity reaches 1.5 units per
// order left. Orders are numbered 1..30, so orders left (including the
// current one) is 31 - order.
const COST_PER_UNIT = 3;
const SCARCE_MARGIN_PER_UNIT = 3.5;
const PLENTIFUL_MARGIN_PER_UNIT = 1.5;
const PLENTIFUL_CAPACITY_PER_ORDER_LEFT = 1.5;
const ORDERS_LEFT_OFFSET = 31;

export function decide(
  order: number,
  size: number,
  ceiling: number,
  capacity: number,
  seat: number,
): number | null {
  const cost = COST_PER_UNIT * size;
  if (size > capacity || ceiling <= cost) return null;
  const ordersLeft = ORDERS_LEFT_OFFSET - order;
  let threshold = SCARCE_MARGIN_PER_UNIT;
  if (capacity >= PLENTIFUL_CAPACITY_PER_ORDER_LEFT * ordersLeft)
    threshold = PLENTIFUL_MARGIN_PER_UNIT;
  const marginPerUnit = (ceiling - cost) / size;
  if (marginPerUnit < threshold) return null;
  let bid = ceiling;
  if (seat === 2 && bid > cost + 1) bid -= 1;
  return bid;
}

export function solve(text: string): string {
  // Blank lines are ignored, and the loop is bounded by the lines that
  // actually exist, so a header count larger than the body cannot read
  // past the end. A malformed line (fewer than five fields, or a
  // non-numeric field) answers "pass" instead of producing a NaN bid.
  // For well-formed input the output is exactly one answer per order.
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  const declared = Number(lines[0]);
  const n = Number.isFinite(declared)
    ? Math.min(declared, lines.length - 1)
    : 0;
  const answers: string[] = [];
  for (let i = 1; i <= n; i++) {
    const fields = lines[i].trim().split(/\s+/).map(Number);
    if (fields.length < 5 || fields.some((value) => !Number.isFinite(value))) {
      answers.push("pass");
      continue;
    }
    const [order, size, ceiling, capacity, seat] = fields;
    const bid = decide(order, size, ceiling, capacity, seat);
    answers.push(bid === null ? "pass" : String(bid));
  }
  return answers.join("\n") + "\n";
}

const invokedAsScript =
  process.argv[1] !== undefined && process.argv[1].endsWith("main.ts");
if (invokedAsScript) {
  const inputName = readdirSync("/input").find((name) =>
    name.endsWith(".in"),
  ) as string;
  const text = readFileSync("/input/" + inputName, "utf8");
  mkdirSync("/output", { recursive: true });
  writeFileSync(
    "/output/" + inputName.replace(/\.in$/, ".out"),
    solve(text),
    { mode: 0o644 },
  );
}
