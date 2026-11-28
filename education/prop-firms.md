---
layout: lesson
slug: prop-firms
title: "Prop firms"
description: "Evals, funded accounts and payouts, drawdown types and consistency rules with worked math, account size, and how to pass."
permalink: /education/prop-firms/
---

## How prop firms work

> "You pay a small fee up front. They give you an account with $X. Follow these rules and make $Y. Then they give you a new account where, if you follow the same rules, you can withdraw your profits for real cash."

1. **Evaluation (eval):** you pay a fee and trade a simulated account. Hit the profit target without breaking a rule.
2. **Funded account:** you've passed. It's still a simulated account, but now you can request payouts.
3. **Payouts:** you get a share of the profit (often 80-100%), once you meet the firm's payout rules.

> "All accounts are basically paper trading. You pass the eval, get a funded account, and get paid out of it."

Prop firms aren't scams in general, but they are built so that most people fail. The good news: if you'd blow a $50K prop account, you'd likely have blown a real one too, and the prop only cost you the fee.

## Drawdown: the rule that ends most accounts

Your account has a **floor**. Touch it and the account is done. How the floor moves is the most important rule to understand. Example: a $50,000 account with $2,000 of drawdown, so the floor starts at $48,000.

- **Static:** the floor never moves. It stays at $48,000.
- **End-of-day trailing:** the floor follows your **closing** balance up. Close the day at $50,800 and the floor rises to $48,800. Intraday swings don't move it.
- **Live (intraday) trailing:** the floor follows your **highest balance including open profit**. A trade that goes +$500 open and then closes -$1,000 just used $1,500 of your drawdown: the floor rose to $48,500 at the high, and you closed at $49,000.

Most firms **lock** the floor once you've made enough (for example it stops trailing at the starting balance plus $100). Read your firm's exact rule.

## Consistency rules

Many firms say no single day can be more than a set share of your total profit. That means **you can't pass in one day**.

**Example:** $2,500 target, 40% rule. If your best day is $1,200, you need $1,200 ÷ 0.40 = **$3,000** total before you can pass. A huge day raises your target.

## Picking an account size

I like **50K accounts**: they usually have the best ratio of profit target to drawdown, and my approach only needs a small size anyway. A tiny drawdown relative to the target (say $3,000 to make with $1,000 of room) is very hard.

## How to pass (and how not to)

**How not to:** "I'll pass it day one" with max contracts. That's how trailing drawdowns get eaten.

**How to:**
- Have a clear system before you buy the account.
- **Passing is 100% base hits.** Take profits quickly and often.
- Stop for the day when you're within about half a normal stop of the daily loss limit.
- Sometimes a reset beats fighting your way back.
- After passing, **size down**. It's way easier to blow the funded account than the eval.
- After you request a payout, **don't trade that account** until the payout is confirmed.
- Expect to fail and reset at first. Almost everyone does.

## Props as risk management

> "In two days of greed, over-leverage and revenge trading I burned about $12K of prop capital. On my own money that would take far more than two days to win back. With props it cost me about $1,000 in fees, and those accounts had already paid me out."

A bad month in a prop might cost a few hundred dollars to get back to green. A bad month in a personal account can cost thousands. That's why I treat props as a form of risk management.

**Taxes:** payouts are generally taxed as self-employment income, and fees can generally be deducted. A good rule of thumb is to save about 25% of payouts for taxes. Talk to a tax pro; this isn't tax advice.

<div class="key" markdown="1">
**Key takeaways**
- Know exactly how your firm's drawdown floor moves.
- Consistency rules mean big days raise your target.
- Base hits pass evals; max size blows them.
- Size down after passing, and don't trade after requesting a payout.
</div>

<div class="try" markdown="1">
**Try it:** log your trades in the [Trade Diary]({{ '/diary/' | relative_url }}) and open **Best account**. It replays your own trades through several firms' rules and a personal account to show which one fits how you trade. Firm rules and prices change often; always check the firm's current rules.

DaddyDersch's discount codes for Lucid, FundedNext and Tradeify are on the [Discounts]({{ '/discounts/' | relative_url }}) page.
</div>
