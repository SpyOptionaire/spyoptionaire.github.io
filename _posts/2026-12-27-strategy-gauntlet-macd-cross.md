---
layout: post
title: "The Strategy Gauntlet #2: The MACD Cross (12/26/9)"
kind: Strategy Gauntlet
description: "The MACD cross sits under almost every chart. We ran the textbook 12/26/9 through 7.5 years of ES and NQ, 9,733 trades after costs. ES kept $17,732 of $160k. NQ finished +$148k but peaked back in March 2022. Verdict: it didn't survive."
image: /assets/og/2026-12-27-strategy-gauntlet-macd-cross.png
---

Week 2 of the Strategy Gauntlet guys. One strategy people actually trade, years of real futures data, after costs. Winners and losers both get posted.

This week it's the indicator sitting under almost every chart you've ever seen. The MACD cross.

![The verdict card: The Strategy Gauntlet #2, the MACD cross](/assets/charts/2026-12-27/gauntlet02_card.png)

### What it is

MACD is built from two exponential moving averages and one more average on top.

- **The MACD line:** the 12 EMA minus the 26 EMA
- **The signal line:** a 9 EMA of the MACD line
- MACD crosses OVER the signal line: go long
- MACD crosses UNDER the signal line: go short (or get out)

Those are the default settings on pretty much every platform, 12/26/9. That's the version we tested. No other rules.

![ES 15-min with the MACD and signal line and each cross marked](/assets/charts/2026-12-27/gauntlet02_how.png)

That's ES Dec 14 – 16. Monday's cross under at noon caught the slide into Tuesday. Then Wednesday morning it flipped 4 times in under 2 hours before the move up. You'll see both of those a lot.

### How people use it

- **Day traders:** 5-min and 15-min charts on ES, NQ, SPY and QQQ. Flip on every cross, flat by the close.
- **Swing traders:** the daily chart. Hold while MACD is over the signal line, step aside when it crosses under.
- **As a momentum check:** only take longs while MACD is over the signal line.

The pitch... catch momentum right as it turns, ride it, and let the next cross get you out.

### How we tested it

Same test as every episode.

- **Markets:** ES and NQ futures, 15-min bars, regular session only (9:30 AM – 4:00 PM ET).
- **Dates:** Jun 3 2019 – Dec 11 2026. 1,877 sessions (half days and contract roll days left out).
- **Rules, textbook, no tweaks:** at every 15-min close, MACD over signal = long, MACD under signal = short. Flip on the cross, filled at that bar's close. Flat at the 4 PM close. Each morning it takes whatever side the lines are on at the first 15-min close.
- **Size and costs:** one full contract. Every trade pays 1 tick of slippage in, 1 tick out and $4 commission. That's $29 a trade on ES and $14 on NQ.
- **Luck check:** we also show it with the 5 best days taken out. If a handful of days carry the whole thing, you'll see it.
- **Swing version:** SPY daily closes, Jan 2007 – Dec 16 2026. Long while MACD is over the signal line, cash when it's under. Price only, no dividends.

All of this is a hypothetical backtest. The disclaimer is at the bottom.

![Running total after costs, ES and NQ, Jun 2019 to Dec 2026](/assets/charts/2026-12-27/gauntlet02_equity.png)

### ES: costs ate almost 90% of it

Before costs the MACD cross made **$160,238** on one ES contract.

Then costs. 4,914 trades at $29 each = **$142,506**. That's 89% of everything it made.

What it kept after 7.5 years: **$17,732**. About 2.6 trades a day, every day, for seven and a half years. It won 41% of its trades.

- **May 5 2022:** up $91,082. That was the high.
- **Jul 31 2026:** −$35,136. A **$126,218** drawdown on one contract.
- **End of 2025:** −$20,822.
- **Take out the 5 best days** (out of 1,877): **−$34,550**.

### NQ: it made all its money by 2022

NQ looks a lot better. It finished **+$148,324**. Here's how it got there:

- **Mar 15 2022:** up **$202,917**.
- **The next 4.5 years:** it gave back **$154,811**, down to +$48,106 by Sep 1 2026.
- **End of 2025:** +$78,720.
- **2026:** +$69,604 so far.
- **Take out the 5 best days:** +$57,783. NQ actually passes the luck check.

But look at the dates. Everything it finished with, it already had by March 2022. From that peak to Dec 11 2026 it's **−$54,593**. ES is the same story: −$73,350 from its May 2022 high. Anybody who found this strategy after that 2021 run and started trading it sat through a $155k drawdown on one NQ contract. That's roughly $15.5k on a micro.

For the people following along: that's better than last week's 9/21 EMA cross on both markets (ES +$340, NQ +$108,622). Better still isn't good enough.

### Year by year

![Net after costs by year, ES and NQ](/assets/charts/2026-12-27/gauntlet02_by_year.png)

| Year | ES | NQ |
| --- | --- | --- |
| 2019 (Jun – Dec) | −$178 | +$9,970 |
| 2020 | +$31,004 | +$57,265 |
| 2021 | +$27,904 | +$96,343 |
| 2022 | −$24,202 | −$60,893 |
| 2023 | −$216 | +$55,737 |
| 2024 | +$2,207 | −$12,164 |
| 2025 | −$57,342 | −$67,538 |
| 2026 (to Dec 11) | +$38,553 | +$69,604 |

2020 and 2021 paid on both. 2022 and 2025 took big bites back, and 2025, the last full year, was the worst year on both markets. ES only finished green in 4 of the 8 years. Same rules every year... the market decides when a crossover works.

### The swing version: SPY daily

![$10,000 in SPY since 2007: buy and hold vs the daily MACD cross](/assets/charts/2026-12-27/gauntlet02_spy.png)

| $10,000 in SPY, Jan 2007 – Dec 16 2026 | Ended at | Worst drop | 2008 | 2022 |
| --- | --- | --- | --- | --- |
| Buy and hold | $49,240 | −56.5% | −38.3% | −19.5% |
| MACD long-only | $25,675 | −24.8% | −9.4% | −4.0% |

On the daily chart it does what the pitch says... it gets you out of the big drops. 2008 was −9% instead of −38%. But it sat in cash half the time, so it made less than half of what just holding SPY made. It won 46% of its 213 trades. Shorting the cross on top of that lost money: −21% over 20 years.

### Verdict: didn't survive

1. **Costs are real.** About 2.6 trades a day on ES cost $142.5k over 7.5 years. That was 89% of what it made.
2. **Look at the worst stretch, not the total.** NQ's +$148k looks great. Living through −$155k doesn't.
3. **Check when the money was made.** Both markets peaked in spring 2022. If all the profit is years old, it isn't working now.
4. **Check if a few days carry it.** Take ES's 5 best days out of 1,877 and it's −$34,550.

MACD tells you momentum HAS been turning. It doesn't tell you the move will keep going. It reads momentum... it's not an edge on its own.

### Next Sunday

#3: VWAP trend runs the gauntlet. Same test, same costs, same receipt.

*Hypothetical backtest. These results come from applying fixed rules to past data with hindsight. No real money was traded. Real fills and costs can be worse, and none of this captures the pressure of trading live. Past results, real or simulated, don't promise future results. Education only... opinion, not financial advice.*
