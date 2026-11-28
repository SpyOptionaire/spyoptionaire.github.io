---
layout: default
title: "Trading glossary"
description: "Plain-English definitions of the trading words used on SpyOptionaire: options, futures, levels, indicators and prop firm terms."
permalink: /education/glossary/
---
<link rel="stylesheet" href="{{ '/assets/css/education.css' | relative_url }}?v={{ site.time | date: '%s' }}">
<article class="lesson" markdown="1">
<p class="crumb"><a href="{{ '/education/' | relative_url }}">&larr; Education</a></p>

# Trading glossary

Plain-English definitions of the words used across the site.

## Price and levels
<dl class="gl" markdown="0">
<dt>Supply</dt><dd>A price where sellers took over and price turned down. Acts as resistance later.</dd>
<dt>Demand</dt><dd>A price where buyers took over and price turned up. Acts as support later.</dd>
<dt>Support / resistance</dt><dd>A price where a falling market tends to stop (support) or a rising market tends to stall (resistance).</dd>
<dt>Imbalanced</dt><dd>A ticker that closed and held under its previous daily demand (or over its previous supply).</dd>
<dt>Level to level</dt><dd>Trading from one key level to the next, since price tends to travel between them.</dd>
<dt>Break vs test</dt><dd>A candle body closing through a level breaks it; a wick through it only tests it.</dd>
<dt>Double top / double bottom</dt><dd>Price failing twice at about the same high (top) or holding twice at about the same low (bottom). Common reversal signs.</dd>
<dt>Failed breakout / breakdown</dt><dd>Price pushes through a level and can't hold it. A failed breakdown leans bullish; a failed breakout leans bearish.</dd>
<dt>Gap</dt><dd>When a session opens well above or below the prior close, leaving an empty space on the chart.</dd>
<dt>Trend day / range day (chop)</dt><dd>A trend day moves mostly one way; a range day goes back and forth inside a band.</dd>
<dt>Opening range breakout (ORB)</dt><dd>A break above or below the high and low of the first part of the session.</dd>
</dl>

## Indicators
<dl class="gl" markdown="0">
<dt>EMA (exponential moving average)</dt><dd>An average of recent prices that weighs the newest more. The 8 EMA tracks the short-term trend; the 50, 100 and 200 are the big ones.</dd>
<dt>VWAP</dt><dd>Volume-weighted average price for the session: the average price paid, weighted by volume.</dd>
<dt>RSI</dt><dd>Relative Strength Index, a 0-100 momentum gauge. High readings mean stretched up, low readings stretched down.</dd>
<dt>MACD</dt><dd>Moving Average Convergence Divergence: the gap between a fast and a slow moving average, used to read momentum shifts.</dd>
<dt>ADX / DMI</dt><dd>Directional Movement indicators. ADX measures how strong a trend is; DMI shows whether buyers or sellers are in control.</dd>
<dt>ATR / daily range</dt><dd>How far a market typically moves in a day. Useful for setting realistic targets and stops.</dd>
<dt>Volume profile</dt><dd>How much volume traded at each price, showing where the market spent the most time.</dd>
<dt>Extreme momentum</dt><dd>A very strong trend that you don't fight until it breaks; when it breaks, a bigger move the other way often follows.</dd>
<dt>VIX</dt><dd>The market's expected volatility for the S&amp;P 500 over the next 30 days, from option prices. It usually rises when stocks fall.</dd>
<dt>DXY</dt><dd>The US dollar index. Stocks often rise when the dollar falls.</dd>
<dt>TRIN</dt><dd>A breadth gauge comparing advancing and declining stocks and their volume. Near 1 is balanced.</dd>
</dl>

## Options
<dl class="gl" markdown="0">
<dt>Call / put</dt><dd>A call gains when price rises; a put gains when price falls.</dd>
<dt>Strike</dt><dd>The price an option is built around.</dd>
<dt>Expiration / DTE</dt><dd>The day the option expires; DTE is the days left (0DTE expires today).</dd>
<dt>Premium</dt><dd>The price of the option. When buying, it's the most you can lose.</dd>
<dt>ITM / ATM / OTM</dt><dd>In, at, or out of the money: whether the strike is past, at, or short of the current price in the option's favor.</dd>
<dt>Intrinsic / extrinsic value</dt><dd>Intrinsic is how far in the money the option is; extrinsic is the rest (time and volatility).</dd>
<dt>Theta</dt><dd>How much value an option loses each day from time passing.</dd>
<dt>Delta</dt><dd>About how much an option's price moves for a $1 move in the underlying.</dd>
<dt>IV and IV crush</dt><dd>Implied volatility is the movement priced into options. After an event, IV often drops sharply and option prices fall with it.</dd>
<dt>Straddle / strangle</dt><dd>Buying a call and a put together (same strike for a straddle, different strikes for a strangle) to bet on a big move either way.</dd>
<dt>SPX vs SPY</dt><dd>SPX is the S&amp;P 500 index (cash-settled options); SPY is the ETF that tracks it (about one tenth the price).</dd>
</dl>

## Futures and orders
<dl class="gl" markdown="0">
<dt>ES / MES</dt><dd>S&amp;P 500 futures: $50 a point / micro $5 a point.</dd>
<dt>NQ / MNQ</dt><dd>Nasdaq-100 futures: $20 a point / micro $2 a point.</dd>
<dt>Tick</dt><dd>The smallest price move. On ES and NQ it's 0.25 points.</dd>
<dt>Bracket / OCO</dt><dd>An entry sent with a stop and a target attached; when one fills, the other cancels.</dd>
<dt>Stop vs stop-limit</dt><dd>A stop becomes a market order when hit and fills; a stop-limit can skip past in a fast move and not fill.</dd>
<dt>Auto breakeven / auto trail</dt><dd>Platform tools that move your stop to entry, or follow price, after a set number of points.</dd>
<dt>Rolling</dt><dd>Moving a position to the next contract month before expiration.</dd>
</dl>

## Prop firms
<dl class="gl" markdown="0">
<dt>Evaluation (eval)</dt><dd>The paid test: reach the profit target without breaking a rule.</dd>
<dt>Funded account</dt><dd>The account you get after passing, which can pay you out.</dd>
<dt>Drawdown / floor</dt><dd>How far the account can fall before it's closed. It can be static, trail your end-of-day balance, or trail your live high including open profit.</dd>
<dt>Daily loss limit</dt><dd>The most you can lose in one day. A "soft" limit stops you for the day; a "hard" one can close the account.</dd>
<dt>Consistency rule</dt><dd>No single day may be more than a set share of your total profit.</dd>
<dt>Payout split</dt><dd>The share of profit you keep when you're paid.</dd>
</dl>

## Risk
<dl class="gl" markdown="0">
<dt>Breakeven win rate</dt><dd>Average loss ÷ (average win + average loss). Win more often than this and you make money.</dd>
<dt>Profit factor</dt><dd>Total won ÷ total lost. Above 1 makes money.</dd>
<dt>Risk to reward</dt><dd>How much you risk compared with how much you aim to make on a trade.</dd>
<dt>Position sizing</dt><dd>Choosing how many contracts or shares so a loss at your stop costs what you planned.</dd>
<dt>Tilt</dt><dd>Trading on emotion after a loss or a big win, usually bigger and worse.</dd>
</dl>

<p class="note">Education only, not financial advice.</p>
</article>
