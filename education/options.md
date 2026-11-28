---
layout: lesson
slug: options
title: "Options for day traders"
description: "Calls and puts in plain words, choosing DTE and strikes, theta and IV, SPX vs SPY, and why 0DTE changed the market."
permalink: /education/options/
---

## The basics in plain words

- A **call** gains value when the stock goes **up**. A **put** gains value when it goes **down**.
- The **strike** is the price the option is built around. The **expiration** is the day it dies. **DTE** = days to expiration (0DTE expires today).
- The **premium** is what you pay. Buying an option, the most you can lose is the premium.
- **ITM / ATM / OTM:** in the money, at the money, out of the money. A call is ITM when the stock is above the strike, ATM when it's right at it, OTM when it's below. (Flip it for puts.)
- Part of the premium is **intrinsic value** (how far ITM it is) and the rest is **extrinsic value** (time and volatility). Extrinsic melts as expiration gets closer.
- **Theta** is that daily melt. **IV** (implied volatility) is how much movement the market is pricing in; high IV makes options expensive, and when the event passes IV drops (**IV crush**).
- Each option contract controls **100 shares**.

## Choosing DTE

First ask yourself: **are you a scalper or a holder?** In and out in minutes, or hold for the day? Hard stop or trailing stop?

I studied one clean trend day in 2022 (SPY at the money) to see how much the option moved for each move in SPY:

- **1 DTE:** a 0.25% SPY move was about ±20% on the option; 0.75% was about ±50%; a 1.25% move up was about +100%.
- **4 DTE:** 0.25% was about 10-15%; 0.5% about 20-30%; 1-1.25% about 50%.
- **6 DTE:** 0.25% was about 10%; 0.5% about 20%.
- **11 DTE:** it took a 0.5% move to get 10-20%, but being wrong by 0.5% only cost about 20%.

One day, one example, but the shape holds: shorter DTE moves faster both ways.

- **0DTE is "a 1DTE on crack."** Huge moves, and theta eats it the moment price stalls.
- **Clear trend days: 3-4 DTE. Range days, or days you don't trust the trend: 5-6 DTE.**
- Longer DTE lets a wrong day trade become a swing, but you pay overnight decay for that.

## Choosing strikes

For quick 0-1 DTE index scalps I prefer **in the money or at the money**. One strike in the money usually pays and moves the best. One or two strikes out of the money only early in the day when a big move is expected. Far OTM contracts are lottery tickets.

## SPX vs SPY

- **SPX** for 0DTE scalps: more premium, more movement, and index options get different tax treatment (ask a tax pro).
- **SPY** for multi-day plays: smaller size and tighter spreads past 0DTE.

## Why the market changed

> "When we went to 0DTE everything, it changed the game forever. Big money went from hedging with 30-60 DTE options, where VIX mattered, to using 0DTE as hedges."

That's a big reason older volume and volatility tools stopped working the way they used to, and a big reason I moved to futures: "with options you can be right and still be wrong."

## Event plays are lottos

Straddles and strangles into CPI or FOMC only paid when volatility spiked into the event. If you must play one, size it like a lotto ticket and bail fast if it's wrong. More in [News days]({{ '/education/news-calendar/' | relative_url }}).

<div class="key" markdown="1">
**Key takeaways**
- Know what you're buying: strike, expiration, how much is time value.
- Pick DTE from your style: scalper short, holder longer.
- ITM/ATM moves best for scalps; far OTM is a lotto.
- Theta and IV can make you lose while being right on direction.
</div>
