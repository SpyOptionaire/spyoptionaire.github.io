---
layout: post
title: "The Strategy Gauntlet #1: The 9/21 EMA Crossover"
kind: Strategy Gauntlet
description: "The 9/21 EMA cross is the first strategy most traders learn. We ran it through 7.5 years of ES and NQ, 6,945 trades after costs. ES kept $340. NQ gave back $240k from its peak. Verdict: it didn't survive."
image: /assets/og/2026-12-20-strategy-gauntlet-ema-9-21.png
---

New series guys. Every Sunday one strategy people actually trade runs the gauntlet... what it is, how people use it, and how it held up over years of real futures data, after costs. Winners and losers both get posted.

First up is the one almost everybody learns first. The 9/21 EMA crossover.

![The verdict card: The Strategy Gauntlet #1, the 9/21 EMA crossover](/assets/charts/2026-12-20/gauntlet01_card.png)

### What it is

Two exponential moving averages on your chart. The 9 is the fast line, the 21 is the slow line.

- 9 crosses OVER the 21: go long
- 9 crosses UNDER the 21: go short (or get out)

That's the whole thing. No other rules.

![ES 15-min with the 9 and 21 EMA and each cross marked](/assets/charts/2026-12-20/gauntlet01_how.png)

### How people use it

- **Day traders:** 5-min and 15-min charts on ES, NQ, SPY and QQQ. Flip on every cross, flat by the close.
- **Swing traders:** the daily chart. Hold while the 9 is over the 21, step aside when it crosses under.
- **As a trend light:** only take longs while the 9 is over the 21.

The pitch is simple... catch the trend early, ride it, and let the next cross get you out.

### How we tested it

- **Markets:** ES and NQ futures, 15-min bars, regular session only (9:30 AM – 4:00 PM ET).
- **Dates:** Jun 3 2019 – Dec 11 2026. 1,877 sessions (half days and contract roll days left out).
- **Rules, textbook, no tweaks:** at every 15-min close, 9 over 21 = long, 9 under 21 = short. Flip on the cross, filled at that bar's close. Flat at the 4 PM close. Each morning it takes whatever side the lines are on at the first 15-min close.
- **Size and costs:** one full contract. Every trade pays 1 tick of slippage in, 1 tick out and $4 commission. That's $29 a trade on ES and $14 on NQ.
- **Luck check:** we also show it with the 5 best days taken out. If a handful of days carry the whole thing, you'll see it.
- **Swing version:** SPY daily closes, Jan 2007 – Dec 14 2026. Long while the 9 is over the 21, cash when it's under. Price only, no dividends.

All of this is a hypothetical backtest. The disclaimer is at the bottom.

![Running total after costs, ES and NQ, Jun 2019 to Dec 2026](/assets/charts/2026-12-20/gauntlet01_equity.png)

### ES: it made money... for the broker

Before costs the 9/21 made **$101,638** on one ES contract. Not bad right?

Then costs. 3,493 trades at $29 each = **$101,297**.

What it kept after 7.5 years: **$340**. Almost 2 trades a day for seven and a half years to make $340. It only won 42% of its trades. And along the way it went from +$109,590 (Sep 2022) down to −$38,995 (Mar 2026). A $148,586 drawdown just to end up flat.

### NQ: the roller coaster

NQ looks better on paper. It finished **+$108,622**. But look at how it got there:

- **Sep 13 2022:** up **$225,861**. Looks like a genius strategy.
- **The next 3 years and 4 months:** it gave back **$240,807**, down to −$14,946 by Jan 21 2026.
- **End of 2025:** after 6.5 years and about 3,000 trades... **−$170**.
- **2026:** its best year, +$108,792 so far.
- **Take out the 5 best days** (out of 1,877): **+$6,636**.

Anybody who saw that 2022 run and started trading it sat through a $240k drawdown on one NQ contract. That's roughly $24k on a micro.

### Year by year

![Net after costs by year, ES and NQ](/assets/charts/2026-12-20/gauntlet01_by_year.png)

| Year | ES | NQ |
| --- | --- | --- |
| 2019 (Jun – Dec) | −$827 | +$1,802 |
| 2020 | +$22,069 | +$48,925 |
| 2021 | +$7,772 | +$26,537 |
| 2022 | +$56,902 | +$107,277 |
| 2023 | +$7,162 | +$21,685 |
| 2024 | −$26,976 | −$48,060 |
| 2025 | −$95,926 | −$158,336 |
| 2026 (to Dec 11) | +$30,166 | +$108,792 |

See the pattern? 2020 and 2022 paid big. In 2024 and 2025 the crosses kept getting faked out... price would cross, then turn right back. Same rules, opposite results. A crossover needs moves that keep going. When they don't, it buys the top of every pop and sells the bottom of every dip.

### The swing version: SPY daily

![$10,000 in SPY since 2007: buy and hold vs the daily 9/21 cross](/assets/charts/2026-12-20/gauntlet01_spy.png)

| $10,000 in SPY, Jan 2007 – Dec 14 2026 | Ended at | Worst drop | 2008 | 2022 |
| --- | --- | --- | --- | --- |
| Buy and hold | $49,330 | −56.5% | −38.3% | −19.5% |
| 9/21 long-only | $26,477 | −31.6% | −13.7% | −8.1% |

On the daily chart it does what the pitch says... it gets you out of the big drops. But you pay for it. Every fake cross gets you out low and back in higher, so it made less than half of what just holding SPY made. It won 38% of its 103 trades. Shorting the cross on top of that lost money: −16% over 20 years.

### Verdict: didn't survive

1. **Costs are real.** About 2 trades a day on ES cost $101k over 7.5 years. That was the whole profit.
2. **Look at the worst stretch, not the total.** NQ's total looks great. Living through −$240k doesn't.
3. **Check if a few days carry it.** Take NQ's 5 best days out of 1,877 and it's +$6,636.
4. **One great year can make anything look like genius.** Test it across every kind of market, not just the one you're in.

The 9/21 cross tells you which way price HAS been going. It doesn't tell you it'll keep going. It reads the trend... it's not an edge on its own.

### Next Sunday

#2: the MACD cross runs the gauntlet. Same test, same costs, same receipt.

*Hypothetical backtest. These results come from applying fixed rules to past data with hindsight. No real money was traded. Real fills and costs can be worse, and none of this captures the pressure of trading live. Past results, real or simulated, don't promise future results. Education only... opinion, not financial advice.*
