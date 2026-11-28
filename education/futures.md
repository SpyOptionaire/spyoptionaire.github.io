---
layout: lesson
slug: futures
title: "Futures"
description: "What futures are, contract sizes, market hours, account size, brackets, sizing, and moving over from options."
permalink: /education/futures/
---

## What a future is

A futures contract is an agreement to buy or sell something at a set price on a set date. Equity index futures like **ES** (S&P 500) and **NQ** (Nasdaq-100) expire quarterly. For a day trader the important part is simple:

- **Long** is like buying a call: you make money when price goes up.
- **Short** is like buying a put: you make money when price goes down.
- Every point is worth a fixed dollar amount, with no time decay.

## Contract sizes

| Contract | Index | $ per point | One tick (0.25) |
|---|---|---|---|
| ES | S&P 500 | $50 | $12.50 |
| MES (micro) | S&P 500 | $5 | $1.25 |
| NQ | Nasdaq-100 | $20 | $5.00 |
| MNQ (micro) | Nasdaq-100 | $2 | $0.50 |

One micro is one tenth of the full contract, which makes micros the place to learn.

## Pros and cons vs options

**Pros**
- Very liquid, and trades nearly 24 hours (Sunday 6 PM to Friday 5 PM ET, with a daily break 5-6 PM).
- No Greeks and no time decay. You're not punished for being early.
- Pure price action: if you're right on direction, you're paid.
- Cheaper than lots of option contracts for an active scalper.

**Cons**
- Very easy to over-leverage without noticing.
- Losses aren't capped like a bought option. Your stop is your protection.
- No IV to help you; it's all price.
- Rolling a losing contract to the next expiration realizes the loss.

## Account size

You want real cushion. For one full ES or NQ contract, think at least $2,500 and really $5,000+. For one micro, a few hundred dollars. Four 10-point losses in a row on ES can liquidate a small account. (Margins vary by broker and change; check yours.)

## Stops, targets and brackets

> "You should NEVER enter a position without a stop loss set, and preferably a take profit set."

- Prices move in **ticks** (4 ticks per point on ES and NQ). Brackets are usually set in ticks or points.
- Put the stop **beyond the level** you're trading from, and the target **just before the next level**, not at a random number of points.
- Avoid stop-limit orders for stops. A plain stop fills in a fast market.
- Auto breakeven (stop moves to entry after X points) and auto trail are useful tools once you understand them.

## Sizing: risk per trade, not per account

Pick the dollars you'll risk, find where the trade is wrong, then choose the contracts.

**Example:** you'll risk $250, and the level says your stop belongs 10 points below your entry.
- 1 ES × 10 points × $50 = $500. Too big.
- 5 MES × 10 points × $5 = $250. That fits.

When I moved from options, I first converted my option risk into points. Better is to let the level set the stop and let the stop set the size.

## The path I recommend

1. **Paper trade** first: learn the platform, brackets and how futures move.
2. **Prop firm** next: it bridges fake money and real money for a small fee. See [Prop firms]({{ '/education/prop-firms/' | relative_url }}).
3. **Your own money**, starting with micros.
4. **Add size slowly.**

> "It took a very long weekend converting my stops and targets. Three to six months to feel confident, but really a year before I was consistently good. You also have to learn the curve of prop firms."

{% include yt.html id="5n_UT9PYf3k" title="Introduction to Trading Futures" len="54 min" %}

<div class="key" markdown="1">
**Key takeaways**
- Know your dollars per point before you trade a contract.
- Learn on micros; leverage is the danger.
- Stop beyond the level, target before the next one, size to the stop.
- Paper, then prop, then your own money with micros.
</div>
