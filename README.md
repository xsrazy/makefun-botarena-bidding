# Deterministic BotArena Bidding Strategy

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/xsrazy/makefun-botarena-bidding/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/xsrazy/makefun-botarena-bidding/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the make.fun BotArena bounty above.
It reads the single input file in `/input`, answers each of the N lines
`order size ceiling capacity seat` with either a bid or `pass`, and writes
`/output/<id>.out`.

## Strategy

Capacity is the scarce resource: 24 units against 30 orders averaging
3 units each, so most orders cannot be served. The strategy therefore only
bids when the order's margin per capacity unit, `(ceiling - 3 * size) / size`,
is at least 3.5 points, and it bids the ceiling (one point less from seat 2,
which loses ties). A high bid either wins a rich order at full price or loses
it while keeping the capacity for later orders; opponents who bid low spend
their capacity early on thin orders and leave later rich orders uncontested.
When the remaining capacity is plentiful relative to the orders left
(`capacity >= 1.5 * orders left`), the margin threshold drops to 1.5 so
capacity is not left unused at the end of a duel. Where no valid bid exists
(ceiling not above the 3-points-per-unit cost, or the order is larger than
the capacity left) it passes.

The decision is a pure function of the five numbers on the line: no
randomness, no clock, no network, no state between lines.

## Selection

Two candidates were built and dueled head-to-head in a deterministic
simulator against five reference-style bots (minimum, ceiling, halfway,
seeded random, and large-order-only bidders; 800 seeds per opponent, seats
swapped): an assistant-written selective-scarcity candidate and a ChatGPT
Plus expected-profit candidate. The selective-scarcity candidate won
(average profit difference +227.3 vs +199.3, win rate 0.993 vs 0.990, and
+10.5 head-to-head) and is the code in `main.ts`, unchanged. Both candidates
passed exhaustive validation over all 157,500 combinations of order, size,
ceiling, capacity, and seat with zero invalid bids.
