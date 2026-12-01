/* SpyOptionaire trade diary: prop firm optimizer.
   Replays a trader's own closed trades (net $ per trade, in order, grouped by trading day) through every major futures prop firm's 50K plan
   and a personal account. Runs in the browser on the trader's own data; nothing is sent anywhere.
   Rules as researched Nov 19-28, 2026 and refreshed Dec 1, 2026 from firm help centers and rule aggregators (firms change them often). Where a firm does not publish a
   number, the plan is marked "some rules assumed". Prices are typical prices with common discount codes in Dec 2026 and can be edited.
   Limits: checked at trade closes only (no swings inside a trade); contract limits, news rules and firm reviews are not modelled. */
(function (root) {
  'use strict';
  var INF = 1e12, MONTH = 21;   // trading days in a month of a monthly subscription

  /* ---------- rule builders ----------
     eval  E: target, mll (max loss), trail 'eod'|'intraday', lock (floor stops at lockat, default +100), static, dll (soft: the day stops there;
              hardDll: touching it fails), cons (best day <= cons x profit, else the target grows), mind (min days), maxd (time limit), next (2nd step)
     funded F: mll, trail, lockat, static, dll / hardDll, scale (dll by balance), split (or splits by payout #), maxpays, amin, kind:
       flex   : qd days of qmin+, cycle >= cmin, first payout needs first_bal; pays frac x profit up to cap
       buffer : balance >= B and cycle >= cmin; pays min(cap of payout #, profit - B, cycx x cycle)
       direct : cycle >= B + amin and best day <= cons x cycle; pays min(cap, cycle - B)
       bulenox: tdays >= days and best <= cons x balance; pays min(cap (after 3: capAfter, default half the balance), profit - B)
       gen    : qd/qmin, tmin, cmin, gap, first_bal, cons (cycle) / cons_total; pays min(caps[#], frac x profit or profit - lockat - keep,
                profit - B, cycx x cycle, life_cap left)  (*_first variants of qd, qmin, tmin, cmin, gap, cons apply to the first payout)
       staticUntilPay: static floor until the first payout, then the floor moves to lockat. smallSplit [x, s]: payouts under $x are paid at split s. */
  function E(target, mll, o) { var r = { target: target, mll: mll, trail: 'eod', lock: true, lockat: 100, static: false, dll: 0, hardDll: false, cons: 0, mind: 1, maxd: 0 }; return mix(r, o); }
  function F(kind, o) { var r = { kind: kind, mll: 2000, trail: 'eod', lockat: 100, static: false, dll: 0, hardDll: false, split: 0.9, maxpays: INF, amin: 250 }; return mix(r, o); }
  function mix(r, o) { for (var k in (o || {})) r[k] = o[k]; return r; }
  var OK = 'ok', AS = 'assumed', OPT = 'optimistic';
  var PLANS = [];
  function P(id, firm, name, ev, fu, price, basis, act, status, note) { PLANS.push({ id: id, firm: firm, name: name, eval: ev, funded: fu, price: price, basis: basis, act: act || 0, status: status, note: note }); }

  // FundedNext Futures
  P('fnf_flex', 'FundedNext', 'FundedNext Flex 50K', E(2500, 1500, { cons: 0.4, mind: 3 }),
    F('flex', { mll: 1500, qd: 5, qmin: 200, cmin: 500, first_bal: 1600, frac: 0.5, cap: 1500, split: 0.95, maxpays: 5 }), 74.99, 'one', 0, OK,
    'Eval: $2,500 target, $1,500 end-of-day trailing, 40% consistency, 3 days. Funded: 5 days of $200+, $500 in the cycle, 50% of profit up to $1,500, 95% split, 5 payouts. $74.99 for the first 2 purchases.');
  P('fnf_rapid_daily', 'FundedNext', 'FundedNext Rapid Daily 50K', E(3000, 2000, { dll: 1000 }),
    F('buffer', { dll: 1000, B: 2100, cmin: 500, caps: [1200], maxpays: 5 }), 149.99, 'one', 0, OK,
    'Eval: $3,000 / $2,000, $1,000 daily loss limit, 1-day pass. Funded: daily payouts above $52,100 with $500 in the cycle, up to $1,200 each, 90%, 5 payouts. First-purchase price with code RAPID.');
  P('fnf_rapid_pro', 'FundedNext', 'FundedNext Rapid Pro 50K', E(3000, 2000),
    F('gen', { cons: 0.4, cmin: 500, gap: 3, caps: [1200], maxpays: 5 }), 149.99, 'one', 0, OK,
    'Eval: $3,000 / $2,000, no daily limit, no consistency. Funded: every 3 days, $500 in the cycle, best day 40%, up to $1,200, 5 payouts. First-purchase price with code RAPID.');
  P('fnf_direct', 'FundedNext', 'FundedNext Direct 50K (no eval)', null,
    F('direct', { dll: 1000, B: 2100, amin: 800, cap: 1200, cons: 0.2, maxpays: 5, lockFirstOnly: true }), 144.99, 'one', 0, OK,
    'No eval. $2,000 end-of-day trailing, $1,000 daily loss limit, best day 20% of the cycle, withdraw over a $2,100 buffer ($800 - $1,200), 90%, 5 payouts. First-purchase price.');
  // Tradeify
  P('tfy_select_flex', 'Tradeify', 'Tradeify Select 50K (Flex funded)', E(3000, 2000, { lock: false, cons: 0.4, mind: 3 }),
    F('flex', { qd: 5, qmin: 150, cmin: 0.01, frac: 0.5, cap: 2500 }), 99, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day (never locks), 40% consistency, 3 days. Funded Flex: 5 days of $150+, 50% of profit up to $2,500, 90%. Tradeify can move you to Elite live after 3 payouts on one account (or 10 in total).');
  P('tfy_select_daily', 'Tradeify', 'Tradeify Select 50K (Daily funded)', E(3000, 2000, { lock: false, cons: 0.4, mind: 3 }),
    F('buffer', { dll: 1000, B: 2100, cmin: 0.01, caps: [1250], cycx: 2 }), 99, 'one', 0, OK,
    'Eval as Select. Funded Daily: $1,000 daily loss limit, daily payouts above a $2,100 buffer, up to 2x the cycle profit and $1,250, 90%.');
  P('tfy_growth', 'Tradeify', 'Tradeify Growth 50K', E(3000, 2000, { lock: false, dll: 1250 }),
    F('gen', { dll: 1250, scale: [[3000, 1250], [INF, 2000]], B: 3000, qd: 5, qmin: 150, cons: 0.35, caps: [1500, 2000, 2500, 3000], amin: 500 }), 87, 'one', 0, OK,
    'Eval: $3,000 / $2,000, $1,250 daily loss limit, 1-day pass. Funded: daily limit $1,250 (rises to $2,000 at $53,000), 5 days of $150+, best day 35% of the cycle, withdraw above $53,000: $1,500, $2,000, $2,500, then $3,000 ($500 min), 90%.');
  // Lucid Trading
  P('lucid_flex', 'Lucid Trading', 'LucidFlex 50K', E(3000, 2000, { dll: 1200, cons: 0.4, mind: 3 }),
    F('flex', { dll: 1200, qd: 5, qmin: 150, cmin: 0.01, frac: 0.5, cap: 2000, amin: 500, maxpays: 5, lockFirstOnly: true }), 88.9, 'one', 0, OK,
    'Eval: $3,000 / $2,000, $1,200 daily loss limit (optional at checkout, on here), 40% consistency. Funded: 5 days of $150+, 50% of profit up to $2,000 (min $500), 90%, 5 payouts then live.');
  P('lucid_pro', 'Lucid Trading', 'LucidPro 50K', E(3000, 2000, { dll: 1200 }),
    F('gen', { dll: 1200, B: 2100, cmin: 500, cons: 0.4, caps: [2000, 2500], amin: 500, maxpays: 6 }), 126, 'one', 0, AS,
    'Eval: no consistency, daily limit optional (on here). Funded: $2,100 buffer, $500 a cycle, best day 40% of the cycle, $2,000 then $2,500. Number of payouts (6) assumed.');
  P('lucid_daily', 'Lucid Trading', 'LucidDaily 50K', E(3000, 2000, { dll: 1200, cons: 0.4, mind: 3 }),
    F('gen', { dll: 1200, B: 2100, amin: 500 }), 85.4, 'one', 0, OK,
    'End-of-day, $1,200 daily limit on, 40% consistency (all chosen at checkout). Funded: daily payouts above a $2,100 buffer, no cap, no consistency, 90%. An $8,000 day moves you to live.');
  P('lucid_maxx', 'Lucid Trading', 'LucidMaxx 50K (invite only)', E(3000, 2000, { cons: 0.4, mind: 5, next: E(2000, 2000, {}) }),
    F('gen', { amin: 500, maxpays: 5 }), 180, 'one', 0, AS,
    'Invite only. Two steps: $3,000 / $2,000 at 40% (5 days), then $2,000 / $2,000. Live: end-of-day drawdown, no daily limit, daily payouts, no cap, 90%. Step 2, live drawdown size and price assumed.');
  P('lucid_direct', 'Lucid Trading', 'LucidDirect 50K (no eval)', null,
    F('gen', { dll: 1200, cmin_first: 3000, cmin: 2500, cons: 0.2, caps: [2000, 2000, 2000, 2500], amin: 500 }), 360.5, 'one', 0, AS,
    'No eval. $2,000 end-of-day trailing (locks at $50,100), $1,200 daily limit, $3,000 profit for the first payout then $2,500 a cycle, best day 20% of the cycle, $2,000 for payouts 1-3 then $2,500, 90%. How much of the cycle you can take and the payout limit assumed.');
  // Apex Trader Funding (4.0)
  var APEX_SCALE = [[1500, 1000], [3000, 1000], [6000, 2000], [INF, 3000]];
  P('apex_eod', 'Apex Trader Funding', 'Apex 50K End of Day', E(3000, 2000, { dll: 1000, maxd: 21 }),
    F('gen', { dll: 1000, scale: APEX_SCALE, qd: 5, qmin: 250, cons: 0.5, B: 2100, caps: [1500, 1500, 2000, 2500, 2500, 3000], amin: 500, split: 1.0, splitTo: [25000, 0.9], maxpays: 6 }), 59, 'one', 129, AS,
    'Eval: $3,000 / $2,000 end-of-day, $1,000 daily limit (pauses the day), 30 days. PA: activation about $129 (sources say $119 - $139), 5 days of $250+, 50% consistency, safety net $52,100, ladder $1,500 - $3,000, 6 payouts, 100% of the first $25K.');
  P('apex_eod_naf', 'Apex Trader Funding', 'Apex 50K End of Day (no activation fee)', E(3000, 2000, { dll: 1000, maxd: 21 }),
    F('gen', { dll: 1000, scale: APEX_SCALE, qd: 5, qmin: 250, cons: 0.5, B: 2100, caps: [1500, 1500, 2000, 2500, 2500, 3000], amin: 500, split: 1.0, splitTo: [25000, 0.9], maxpays: 6 }), 119, 'one', 0, AS,
    'Same rules as Apex End of Day, higher eval price, no PA activation fee. Price from a rule aggregator.');
  P('apex_intraday', 'Apex Trader Funding', 'Apex 50K Intraday Trail', E(3000, 2000, { trail: 'intraday', maxd: 21 }),
    F('gen', { trail: 'intraday', qd: 5, qmin: 200, cons: 0.5, B: 2100, caps: [1500, 2000, 2500, 2500, 3000, 3000], amin: 500, split: 1.0, splitTo: [25000, 0.9], maxpays: 6 }), 24.9, 'one', 99, AS,
    'Eval: $3,000 / $2,000 trailing intraday, no daily limit, 30 days. PA: about $99 activation, trails intraday to +$100, 5 days of $200+, 50% consistency, 6 payouts. Ladder and price from rule aggregators.');
  // Topstep
  P('topstep_std', 'Topstep', 'Topstep 50K (XFA Standard)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [2000], amin: 125 }), 49, 'month', 149, OK,
    'Combine: $49/month, $3,000 / $2,000 end-of-day, best day under 55% of the target, 2 days. XFA: $149 activation, floor stops at the start, 5 winning days of $150+, 50% of the balance up to $2,000 a request, 90%.');
  P('topstep_cons', 'Topstep', 'Topstep 50K (XFA Consistency)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [3000], amin: 125 }), 49, 'month', 149, OK,
    'Combine as Standard. XFA Consistency path: 3 days traded, best day 40% of the cycle, 50% of the balance up to $3,000 a request, 90%.');
  P('topstep_dll_std', 'Topstep', 'Topstep 50K + daily limit (XFA Standard)', E(3000, 2000, { dll: 1000, cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [4000], amin: 125 }), 49, 'month', 149, AS,
    'Combine: $49/month with the $1,000 daily limit added at checkout, $149 activation (a smaller activation with the daily limit is mentioned but not priced). XFA: 5 winning days of $150+, 50% of the balance up to $4,000 (doubled cap, limited-time offer), 90%.');
  P('topstep_dll_cons', 'Topstep', 'Topstep 50K + daily limit (XFA Consistency)', E(3000, 2000, { dll: 1000, cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [6000], amin: 125 }), 49, 'month', 149, AS,
    'As above, XFA Consistency path: 3 days, best day 40%, 50% of the balance up to $6,000 (doubled cap, limited-time offer), 90%.');
  P('topstep_naf95_std', 'Topstep', 'Topstep 50K No Activation Fee (XFA Standard)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [2000], amin: 125 }), 95, 'month', 0, OK,
    'Combine: $95/month, no activation fee. XFA: 5 winning days of $150+, 50% of the balance up to $2,000 a request, 90%.');
  P('topstep_naf95_cons', 'Topstep', 'Topstep 50K No Activation Fee (XFA Consistency)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [3000], amin: 125 }), 95, 'month', 0, OK,
    'Combine: $95/month, no activation fee. XFA Consistency path: 3 days, best day 40% of the cycle, 50% of the balance up to $3,000 a request, 90%.');
  P('topstep_naf_std', 'Topstep', 'Topstep 50K No Activation Fee + daily limit (XFA Standard)', E(3000, 2000, { dll: 1000, cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [4000], amin: 125 }), 85, 'month', 0, OK,
    'Combine: $85/month with the $1,000 daily limit added at checkout, no activation fee. XFA: 5 winning days of $150+, 50% of the balance up to $4,000 (caps doubled by the daily-limit offer since June 2026, no end date yet, can end without notice), 90%.');
  P('topstep_naf_cons', 'Topstep', 'Topstep 50K No Activation Fee + daily limit (XFA Consistency)', E(3000, 2000, { dll: 1000, cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [6000], amin: 125 }), 85, 'month', 0, OK,
    'As above, XFA Consistency path: 3 days, best day 40%, 50% of the balance up to $6,000 (doubled cap, limited-time offer), 90%.');
  P('topstep_labs_static', 'Topstep', 'Topstep Labs 50K Static Drawdown', E(4000, 2000, { static: true, dll: 1000, cons: 0.55, mind: 2, maxd: 63 }),
    F('gen', { static: true, staticUntilPay: true, lockat: 0, dll: 1000, qd: 5, qmin: 150, frac: 0.5, caps: [8000], amin: 125 }), 149, 'one', 0, AS,
    'Labs, $149 one-time, no activation. Combine: $4,000 target, STATIC $2,000 max loss, $1,000 daily limit, 55% consistency, 90 days. Funded: static $2,000 until the first payout, then the floor moves to the start; up to $8,000 a payout. Payout days, 50% share and split assumed like the normal XFA.');
  // MyFundedFutures
  P('mffu_rapid', 'MyFundedFutures', 'MyFundedFutures Rapid 50K', E(3000, 2000, { cons: 0.5, mind: 2 }),
    F('gen', { trail: 'intraday', B: 2100, amin: 500 }), 125.4, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day, 50% consistency, 2 days. Funded: trails intraday to +$100, daily payouts above a $2,100 buffer, no cap, 90%.');
  P('mffu_rapid_eod', 'MyFundedFutures', 'MyFundedFutures Rapid EOD 50K', E(3000, 2000, { cons: 0.3, mind: 4 }),
    F('gen', { B: 2100, cmin: 500, cmin_first: 0.01, amin: 500 }), 165, 'one', 0, AS,
    'Eval: 30% consistency, 4 days. Funded: end-of-day trailing, payouts above $2,100, then each $500 of new profit, 90%. Price from a rule aggregator.');
  P('mffu_rapid_eod_dll', 'MyFundedFutures', 'MyFundedFutures Rapid EOD 50K + daily limit', E(3000, 2000, { dll: 1000, cons: 0.3, mind: 4 }),
    F('gen', { dll: 1000, B: 2100, cmin: 500, cmin_first: 0.01, amin: 500 }), 120, 'one', 0, AS,
    'As Rapid EOD with a $1,000 daily limit (pauses the day) in eval and funded, cheaper. Price from a rule aggregator.');
  P('mffu_pro', 'MyFundedFutures', 'MyFundedFutures Pro 50K', E(3000, 2000, { cons: 0.5, mind: 2 }),
    F('gen', { B: 2100, gap: 10, amin: 1000, split: 0.8, life_cap: 100000 }), 159, 'one', 0, AS,
    'Eval: 50% consistency, 2 days. Funded (redesigned Nov 23): end-of-day, floor fixed at $50,100 after the first payout, payouts every 14 days above a $2,100 buffer (min $1,000), 80%, $100K per trader. Days between payouts modelled as 10 trading days.');
  P('mffu_pro_oneday', 'MyFundedFutures', 'MyFundedFutures Pro One Day 50K', E(4000, 2000, {}),
    F('gen', { B: 2100, gap: 10, amin: 1000, split: 0.8, life_cap: 100000 }), 227, 'one', 0, AS,
    'Eval: $4,000 / $2,000, no consistency, 1-day pass. Funded as Pro. Price from a rule aggregator.');
  P('mffu_builder', 'MyFundedFutures', 'MyFundedFutures Builder 50K', E(3000, 2000, { dll: 1000 }),
    F('gen', { dll: 1000, B: 2100, tmin: 2, gap: 2, cons: 0.5, cmin: 500, caps: [2000], amin: 500, split: 0.8, maxpays: 5 }), 107, 'one', 0, OK,
    'Eval: $3,000 / $2,000, $1,000 daily limit, no consistency, 1 day. Funded: $2,100 buffer, $500 of new profit a payout, every 2 trading days, best day 50% of the cycle, $500 - $2,000, 80%, 5 payouts then live.');
  // Take Profit Trader
  P('tpt_pro', 'Take Profit Trader', 'Take Profit Trader 50K Classic (PRO)', E(3000, 2000, { cons: 0.5, mind: 3 }),
    F('gen', { trail: 'intraday', lockat: 0, B: 2000, amin: 250, split: 0.8 }), 102, 'month', 0, OK,
    'Test: $102/month with code NOFEE40 (no $130 activation fee), $3,000 / $2,000 end-of-day, 50% consistency, 3 days, no daily limit. PRO: trails intraday to the start, withdraw anything above $52,000 from day 1, no cap, 80%.');
  P('tpt_intraday', 'Take Profit Trader', 'Take Profit Trader 50K Intraday', E(3000, 2000, { trail: 'intraday', cons: 0.5, mind: 3 }),
    F('gen', { trail: 'intraday', lockat: 0, B: 2000, amin: 250, split: 0.8 }), 90, 'month', 0, AS,
    'New Nov 23. $90/month with code (no activation with NOFEE40). Test trails intraday, 50% consistency, 3 days. PRO: trails intraday to the start, above $52,000, 80%. From rule aggregators.');
  P('tpt_eod', 'Take Profit Trader', 'Take Profit Trader 50K EOD', E(3000, 2000, { cons: 0.5, mind: 3 }),
    F('gen', { dll: 1000, B: 2000, amin: 250, split: 0.8 }), 125.4, 'month', 0, AS,
    'New Nov 23. $125.40/month with code (no activation with NOFEE40). PRO: end-of-day trailing, $1,000 daily limit (account lost if hit below the start), daily payouts above $52,000, 80%. Lock point and daily-limit detail assumed.');
  // Bulenox
  P('bulenox_2', 'Bulenox', 'Bulenox 50K Option 2 (EOD)', E(3000, 2500, { dll: 1100, maxd: 21 }),
    F('bulenox', { mll: 2500, dll: 1100, days: 10, B: 2600, cap: 1500, capAfter: INF, amin: 1000, cons: 0.4, split: 1.0, splitTo: [10000, 0.9] }), 35, 'one', 148, OK,
    'One-time, 30 days. Eval: $3,000 / $2,500 end-of-day, $1,100 daily limit. Master: $148 activation, payouts every 10 trading days, $1,000 - $1,500 for the first 3 then no cap, $2,600 kept in the account, 100% of the first $10K then 90%.');
  P('bulenox_1', 'Bulenox', 'Bulenox 50K Option 1 (trailing)', E(3000, 2500, { trail: 'intraday', maxd: 21 }),
    F('bulenox', { mll: 2500, trail: 'intraday', days: 10, B: 2600, cap: 1500, capAfter: INF, amin: 1000, cons: 0.4, split: 1.0, splitTo: [10000, 0.9] }), 17.5, 'one', 148, AS,
    'One-time, 30 days. Eval: $3,000 / $2,500 trailing intraday, no daily limit. Master as Option 2 but trailing intraday. Master rules assumed the same as Option 2.');
  P('bulenox_momentum', 'Bulenox', 'Bulenox Momentum 50K', E(3000, 2000, { dll: 1200, maxd: 21 }),
    F('gen', { dll: 1200, qd: 5, qmin: 150, cons: 0.35, first_bal: 3000, B: 2600, caps: [1500, 2000, 2500, 3000], amin: 1000, split: 1.0, splitTo: [10000, 0.9] }), 100, 'one', 0, AS,
    'One price for both stages ($143 list, about 30% off), no activation. Eval: $3,000 / $2,000 end-of-day, $1,200 daily limit, 30 days. Master: 5 days of $150+, best day 35%, $53,000 for the first payout, $1,500 - $3,000 ladder. Payout rules from rule aggregators.');
  P('bulenox_fasttrack', 'Bulenox', 'Bulenox Fast Track 50K (no eval)', null,
    F('gen', { dll: 1200, hardDll: true, cmin_first: 3000, cmin: 2000, cons_first: 0.2, cons: 0.3, caps: [2000, 2000, 2000, 2500], amin: 1000, split: 1.0, splitTo: [10000, 0.9] }), 292.8, 'one', 0, AS,
    'No eval, $488 list. $2,000 end-of-day (locks at $50,100), a HARD $1,200 daily limit. $3,000 for the first payout then $2,000 a cycle, best day 20% then 30% (25% on payout 2), $2,000 - $2,500. Payout rules from rule aggregators.');
  // TradeDay (one-time pricing since TradeDay 2.0)
  P('tradeday_fastpass', 'TradeDay', 'TradeDay Fast Pass EOD 50K', E(3000, 2000, { cons: 0.45, mind: 3 }),
    F('gen', { lockat: 0, qd: 5, qmin: 150, cons: 0.45, frac: 0.5, caps: [1500], split: 0.8, maxpays: 5 }), 99, 'one', 0, OK,
    'One-time with code SALE60. Eval: 45% consistency, 3 days. Funded: floor moves to the start at the first payout, 5 days of $150+, best day 45%, 50% of the balance up to $1,500, 80%, live at payout 5.');
  P('tradeday_qp_intraday', 'TradeDay', 'TradeDay Quick Pay Intraday 50K', E(3000, 2000, { trail: 'intraday', cons: 0.3, mind: 5 }),
    F('gen', { trail: 'intraday', lockat: 0, amin: 250, split: 0.5, splitTo: [4000, 0.8], life_cap: 10000 }), 49, 'one', 0, AS,
    'One-time with code SALE60. Eval: trailing intraday, 30% consistency. Funded: trails intraday to the start, payouts from day 1 ($250 min), 50% split up to $4,000 profit then 80%, live review at $10,000. Amount you can take assumed: above the floor less $500.');
  P('tradeday_qp_eod', 'TradeDay', 'TradeDay Quick Pay EOD 50K', E(3000, 2000, { cons: 0.3, mind: 5 }),
    F('gen', { trail: 'intraday', lockat: 0, amin: 250, split: 0.5, splitTo: [4000, 0.8], life_cap: 10000 }), 69, 'one', 0, AS,
    'One-time with code SALE60. Eval: end-of-day trailing, 30% consistency. Funded as Quick Pay Intraday (trails intraday).');
  // Alpha Futures (no activation fee since Jul 2026)
  P('alpha_advanced', 'Alpha Futures', 'Alpha Futures Advanced 50K', E(4000, 1750, { lockat: 0, cons: 0.4, mind: 3 }),
    F('gen', { mll: 1750, lockat: 0, qd: 5, qmin: 200, frac: 0.5, caps: [15000], amin: 1000 }), 104.5, 'month', 0, OK,
    '$104.50/month with code MYALPHA50, no activation. Eval: $4,000 / $1,750 end-of-day (stops at the start), 40% consistency, 3 days. Funded: no consistency, 5 winning days of $200+, half the profit per request ($1,000 min, cap $15,000), 90%.');
  P('alpha_standard', 'Alpha Futures', 'Alpha Futures Standard 50K', E(3000, 2000, { lockat: 0, cons: 0.5, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, qd: 5, qmin: 200, cons: 0.4, frac: 0.5, caps: [3000], amin: 500 }), 64.5, 'month', 0, OK,
    '$64.50/month with code MYALPHA50, no activation. Eval: $3,000 / $2,000 end-of-day, 50% consistency. Funded: $1,000 daily guard, 5 winning days of $200+, best day 40%, half the profit up to $3,000, 90%.');
  P('alpha_zero', 'Alpha Futures', 'Alpha Futures Zero 50K', E(3000, 2000, { lockat: 0, dll: 1000 }),
    F('gen', { lockat: 0, dll: 1000, qd: 5, qmin: 200, cons: 0.4, frac: 0.5, caps: [1500], amin: 200 }), 83.4, 'month', 0, OK,
    'No activation fee. Eval: $3,000 / $2,000, $1,000 daily guard, no consistency, 1-day pass. Funded: $1,000 daily guard, 40% consistency, 5 winning days of $200+, half the profit up to $1,500, 90%.');
  P('alpha_direct', 'Alpha Futures', 'Alpha Futures Direct 50K (no eval)', null,
    F('gen', { lockat: 0, dll: 1000, cons: 0.2, cmin_first: 3000, cmin: 2000, frac: 0.5, caps: [2000], amin: 500 }), 259.5, 'one', 0, AS,
    'No eval, one-time with code MYALPHA50. $2,000 end-of-day (stops at the start), $1,000 daily guard, $3,000 for the first payout then $2,000 a cycle, best day 20%, half the profit up to $2,000, 90%. Activation fee not published (none assumed).');
  // Top One Futures
  P('topone_daily', 'Top One Futures', 'Top One Elite Daily 50K', E(3000, 2000, { dll: 1000, cons: 0.4 }),
    F('gen', { dll: 1000, B: 2500, caps: [1000], amin: 500 }), 98, 'one', 0, AS,
    'Eval: $1,000 daily limit, 40% consistency. Funded: daily payouts $500 - $1,000 with $2,500 kept in the account; after the first, half of each request must be new profit. Billing (one-time or monthly) assumed one-time.');
  P('topone_access', 'Top One Futures', 'Top One Elite Access 50K', E(3000, 2000, { maxd: 21 }),
    F('gen', { dll: 1000, qd: 5, qmin: 250, B: 2000, first_bal: 2500, cons: 0.4, caps: [1500], amin: 500 }), 39, 'one', 189, AS,
    '$39 eval + $189 activation. Funded: $1,000 daily limit, 5 days of $250+, withdraw above $52,500, 40% consistency, up to $1,500. Activation from rule aggregators.');
  P('topone_access_static', 'Top One Futures', 'Top One Elite Access Static 50K', E(3000, 2000, { static: true, maxd: 21 }),
    F('gen', { dll: 1000, qd: 5, qmin: 250, B: 2000, first_bal: 2500, cons: 0.4, caps: [1500], amin: 500 }), 39, 'one', 189, AS,
    'As Elite Access but the eval max loss is STATIC at $48,000. Funded end-of-day. Price assumed the same as Elite Access.');
  P('topone_ignite', 'Top One Futures', 'Top One Ignite 50K (no eval)', null,
    F('gen', { dll: 1000, cons: 0.15, cmin: 2500, caps: [1000], amin: 250 }), 159, 'one', 0, OK,
    'No eval, $159 with code BLACKFRIDAY. $2,000 end-of-day (locks at $50,100), $1,000 daily limit, $2,500 profit a cycle, best day 15%, up to $1,000, 90%, live review after 3 payouts.');
  P('topone_instant', 'Top One Futures', 'Top One Instant Sim Funded 50K (no eval)', null,
    F('gen', { dll: 1250, cons: 0.2, cmin_first: 3000, cmin: 2500, caps: [2000] }), 475, 'one', 0, AS,
    'No eval, $475 with code BLACKFRIDAY. $2,000 end-of-day, $1,250 daily limit, $3,000 for the first payout then about $2,500, best day 20%, up to $2,000, 90%. Minimum payout assumed.');
  // FTMO Futures
  P('ftmo_growth', 'FTMO', 'FTMO Futures Growth 50K', E(3000, 2000, { lockat: 0, cons: 0.4 }),
    F('gen', { lockat: 0, dll: 1000, qd: 4, qmin: 150, gap: 4, frac: 0.5, caps: [2500], amin: 20 }), 119, 'month', 0, OK,
    '$119/month. Eval: 40% consistency, drawdown stops at the start. Funded: $1,000 daily limit (pauses the day), 4 days of $150+, 50% of profit up to $2,500, 90%. Half of each request must be new profit (not modelled).');
  P('ftmo_pro', 'FTMO', 'FTMO Futures Pro 50K', E(3000, 3000, { lockat: 0, dll: 1000, hardDll: true, cons: 0.5 }),
    F('gen', { mll: 3000, lockat: 0, dll: 1000, hardDll: true, qd: 5, qmin: 200, gap: 5, caps: [5000], amin: 20 }), 139, 'month', 0, OK,
    '$139/month. $3,000 / $3,000, a HARD $1,000 daily limit (touching it fails), 50% consistency. Funded: 5 days of $200+, all the profit up to $5,000 a request, 90% split.');
  // Blue Guardian Futures (3% payout fee taken out of the split)
  P('bg_reserve', 'Blue Guardian', 'Blue Guardian Reserve 50K', E(3000, 2000, { dll: 1200, cons: 0.4 }),
    F('gen', { dll: 1200, qd: 5, qmin: 150, cmin: 750, cmin_first: 0, frac: 0.5, caps: [2000], amin: 500, maxpays: 5, split: 0.873 }), 87.73, 'one', 0, AS,
    'Eval: $3,000 / $2,000 end-of-day, $1,200 daily limit option, 40% consistency (50% also sold). Funded: 5 days of $150+, $750 made since the last payout, 50% of profit up to $2,000 ($500 min), 90% less a 3% fee. 5 payouts assumed.');
  P('bg_zero', 'Blue Guardian', 'Blue Guardian Zero 50K', E(3000, 2000, { dll: 1200, cons: 0.4 }),
    F('gen', { trail: 'intraday', dll: 1200, B: 2100, amin: 500, split: 0.873 }), 75.2, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day (intraday also sold), $1,200 daily limit option, 30/40/50% consistency (40% shown), no minimum days. Funded: trails intraday to +$100, daily payouts above $52,100, $500 minimum, no cap, 90% less a 3% fee. A $8,000 day ends the account.');
  P('bg_standard', 'Blue Guardian', 'Blue Guardian Elite 50K (was Standard)', E(3000, 2000, { dll: 1000 }),
    F('gen', { dll: 1000, B: 2100, cons: 0.4, gap: 3, caps: [2500, 3000], amin: 500, split: 0.873 }), 135.85, 'one', 0, AS,
    'Eval: $1,000 daily limit, no consistency. Funded: $1,000 daily limit, best day 40%, $2,100 buffer, every 3 days, $2,500 then $3,000, 90% less a 3% fee. Days between payouts assumed.');
  P('bg_direct', 'Blue Guardian', 'Blue Guardian Direct 50K (no eval)', null,
    F('gen', { dll: 1250, cmin_first: 3000, cmin: 2000, cons_first: 0.2, cons: 0.3, caps: [2000, 2000, 2000, 2500], amin: 500, split: 0.873 }), 315, 'one', 0, AS,
    'No eval. $2,000 end-of-day (locks at $50,100), $1,250 daily limit, $3,000 for the first payout then $2,000 a cycle, best day 20% then 30% (25% on payout 2), $2,000 then $2,500, 90% less a 3% fee. Price from a rule aggregator.');
  // AquaFutures (3% payout fee)
  P('aqua_flex', 'AquaFutures', 'AquaFutures Flex 50K', E(3000, 2000, { lockat: 0, dll: 1200, cons: 0.5 }),
    F('gen', { qd: 5, qmin: 200, frac: 0.5, caps: [2000], cmin: 1000, cmin_first: 0.01, amin: 500, split: 0.873 }), 85.15, 'one', 0, AS,
    'Flex with the $1,200 daily limit (a no-limit version is also sold). Eval: 50% consistency, floor stops at the start. Funded: 5 days of $200+, 50% of profit up to $2,000, $1,000 of new profit after the first, 90% less a 3% fee. Price with a 35% code.');
  P('aqua_standard', 'AquaFutures', 'AquaFutures Standard 50K', E(3000, 2000, { dll: 1000 }),
    F('gen', { dll: 1000, B: 2100, cons: 0.4, caps: [2000, 2500], amin: 500, split: 0.873 }), 150, 'one', 0, AS,
    'Eval: $1,000 daily limit, no consistency. Funded: $1,000 daily limit, 40% consistency, on demand above $2,100, $2,000 then $2,500, 90% less a 3% fee. Price assumed.');
  // Phidias
  P('phidias_fund', 'Phidias', 'Phidias Fundamental 50K', E(4000, 2500, { mind: 3 }),
    F('gen', { mll: 2500, B: 100, keep: 0, first_bal: 2600, tmin: 10, cons_total: 0.3, caps: [2000], amin: 500, split: 0.8 }), 116, 'one', 0, AS,
    '$4,000 / $2,500 end-of-day. Funded: every 10 trading days, $52,600 for the first, balance may not drop under $50,100, best day 30% of total profit, up to $2,000, 80%. Billing (one-time or monthly) unclear.');
  P('phidias_static', 'Phidias', 'Phidias Express to Live 50K (static)', E(2500, 650, { static: true }),
    F('gen', { mll: 650, static: true, first_bal: 2500, caps: [2000, INF], amin: 500, split: 0.8 }), 144.6, 'one', 0, AS,
    '$650 STATIC drawdown, $2,500 target. Then a cash account: make $2,500 again for a $2,000 bonus (80%) and a live account with daily payouts, no cap, 80%. Live drawdown modelled as staying $650 static.');
  // Purdia
  P('purdia_eod', 'Purdia', 'Purdia EOD Evaluation 50K', E(3000, 2000, { dll: 1000, mind: 5 }),
    F('gen', { dll: 1000, tmin_first: 10, qd_first: 5, qmin_first: 200, B: 3000, caps: [2500, INF], amin: 100 }), 134.25, 'month', 130, AS,
    'Monthly ($179 list, 25% off). Eval: $1,000 daily limit, 5 days. Funded: first payout after 10 days with 5 days of $200+, then daily above $3,000 kept. Purdia rewrote its rules in Oct 2026 and its pages could not be read; funded rules assumed.');
  // Earn2Trade
  P('e2t_gauntlet', 'Earn2Trade', 'Earn2Trade Gauntlet Mini 50K', E(3000, 2000, { lockat: 0, dll: 1100, hardDll: true, cons: 0.3 }),
    F('gen', { lockat: 0, dll: 1100, hardDll: true, qd: 5, qmin: 150, gap: 5, caps: [5000], amin: 100, split: 0.8, smallSplit: [2250, 0.5] }), 85, 'month', 139, AS,
    '$85/month + $139. A HARD $1,100 daily limit, 30% consistency. LiveSim: 5 days of $150+ a request, weekly, 80% (50% on withdrawals under $2,250), $5,000 cap (per payout or lifetime: sources differ).');
  // Funded Futures Family
  P('fff_prime', 'Funded Futures Family', 'FFF Prime 50K', E(3000, 2000, {}),
    F('gen', { B: 2100, cmin: 500, gap: 3, qd: 3, qmin: 200, cons: 0.4, caps: [2000, 2500] }), 125.3, 'month', 0, AS,
    'Monthly. No eval consistency, 1-day pass. Funded: $2,100 buffer, 3 days of $200+, $500 a cycle, 3 days between requests, best day 40%, $2,000 then $2,500, 90%. Price from a rule aggregator.');
  P('fff_premier', 'Funded Futures Family', 'FFF Premier+ EOD 50K', E(3000, 1500, { lockat: 0, mind: 2 }),
    F('gen', { mll: 1500, lockat: 0, qd: 5, qmin: 200, cons: 0.4, frac: 0.5, caps: [2000], maxpays: 5 }), 87, 'month', 0, AS,
    'Monthly. $3,000 / $1,500 end-of-day (stops at the start), 2 days (1 with Fast Pass). Funded: 5 days of $200+, 40% consistency, 50% of profit up to $2,000. Price and payout limit unconfirmed.');
  P('fff_payday', 'Funded Futures Family', 'FFF Payday 50K (no eval)', null,
    F('gen', { lockat: 0, dll: 1000, hardDll: true, cons: 0.4, qd: 7, qmin: 200, cmin: 3000, caps: [1000, 1000, 1250] }), 79.99, 'one', 0, AS,
    'No eval. $2,000 end-of-day (stops at the start), a HARD $1,000 daily limit, 40% consistency, 7 days of $200+ and $3,000 a cycle, $1,000, $1,000 then $1,250. From a rule aggregator; split assumed 90%.');
  // E8 Markets
  P('e8_signature', 'E8 Markets', 'E8 Signature Futures 50K', E(3000, 2000, { lockat: 0 }),
    F('gen', { lockat: 0, dll: 1000, B: 2000, cons: 0.35, qd: 5, qd_first: 0, qmin: 150, caps: [1250, 1250, 2000, 2000], amin: 100, split: 0.8, maxpays: 4 }), 104, 'one', 0, OK,
    'Funded: $1,000 daily pause, $2,000 buffer, best day 35%, 5 days of $150+ between payouts (not before the first), $1,250, $1,250, $2,000, $2,000, 80%, closes after 4 payouts.');
  P('e8_zero_starter', 'E8 Markets', 'E8 Zero Starter 50K', E(3000, 1500, { cons: 0.4 }),
    F('gen', { mll: 1500, lockat: 0, caps: [1000], amin: 100, split: 0.8, maxpays: 4 }), 115.7, 'one', 0, AS,
    '$3,000 / $1,500 end-of-day, 40% consistency. Funded: floor stops at the start, daily payouts up to $1,000, no consistency, 80%, 4 payouts. Buffer not published.');
  P('e8_zero_max', 'E8 Markets', 'E8 Zero Max 50K', E(3000, 1500, { cons: 0.4 }),
    F('gen', { mll: 1500, lockat: 0, caps: [3000], amin: 100, split: 0.8, maxpays: 4 }), 213.2, 'one', 0, AS,
    'As Zero Starter with payouts up to $3,000. Buffer not published.');
  // Legends Trading
  P('legends_elite', 'Legends Trading', 'Legends Elite 50K', E(2700, 2200, { cons: 0.4, mind: 3 }),
    F('gen', { mll: 2200, dll: 1200, B: 1500, qd: 5, qmin: 150, cons: 0.4, gap: 5, caps: [2000], amin: 500 }), 98, 'one', 0, OK,
    '$2,700 / $2,200 end-of-day, 40% consistency. Master: $1,500 buffer (+$500), $1,200 daily limit, 5 days of $150+, best day 40%, up to $2,000.');
  P('legends_apprentice', 'Legends Trading', 'Legends Apprentice 50K', E(3000, 2000, {}),
    F('gen', { dll: 1200, B: 1500, first_bal: 3000, cmin: 2000, cmin_first: 0.01, qd: 7, qmin: 200, cons: 0.35, gap: 5, caps: [2000], amin: 1000 }), 26.55, 'month', 74, AS,
    '$26.55/month + $74. Master: $3,000 for the first payout then $2,000 rebuilt, 7 days of $200+, best day 35%, $1,000 - $2,000, 90%. From rule aggregators.');
  // Hola Prime
  P('hola_1step', 'Hola Prime', 'Hola Prime 1-Step 50K', E(3000, 2000, { cons: 0.4, lockat: 0 }),
    F('gen', { lockat: 0, cons: 0.35, qd: 5, qmin: 150, gap: 5, caps: [1500, 2000, 2500, 3000], amin: 500, split: 0.8775 }), 159, 'month', 0, OK,
    '40% eval consistency. Funded: weekly, best day 35%, 5 days of $150+, $1,500 - $3,000 ladder, 90% less a 2.5% fee.');
  // The Trading Pit
  P('tradingpit_prime', 'The Trading Pit', 'Trading Pit Futures Prime 50K', E(3000, 2000, { lockat: 0, dll: 1000, cons: 0.4, mind: 3, maxd: 21 }),
    F('gen', { lockat: 0, qd: 5, qmin: 150, gap: 5, frac: 0.5, caps: [2500], amin: 100, split: 0.8 }), 99, 'one', 0, AS,
    '$99, no activation. 30-day eval, $1,000 daily limit, 40% consistency. Funded: 5 days of $150+, weekly, 50% of profit up to $2,500, 80%. Minimum payout assumed.');
  // Futureify (FXIFY Futures until Oct 2026)
  P('futureify_flex', 'Futureify', 'Futureify Flex 50K', E(3000, 1750, { dll: 1000, cons: 0.5, maxd: 21 }),
    F('gen', { mll: 1750, dll: 1000, cons_total: 0.4, qd: 5, qmin: 150, frac: 0.5, caps: [2000], amin: 500 }), 98.45, 'one', 0, AS,
    'One-time with code CM45. Eval: $3,000 / $1,750 end-of-day, $1,000 daily limit, 50% consistency, 30 days. Funded: 5 days of $150+, best day 40% of total profit, 50% of profit up to $2,000, 90%. Lock and payout limit assumed.');
  P('futureify_direct', 'Futureify', 'Futureify Direct 50K (no eval)', null,
    F('gen', { mll: 1750, dll: 1000, cons_total: 0.25, first_bal: 3000, caps: [2000], amin: 500 }), 318.45, 'one', 0, AS,
    'No eval, one-time with code CM45. $1,750 end-of-day, $1,000 daily limit, best day 25%, $3,000 profit before the first payout, then any time, up to $2,000, 90%.');
  // DayTraders.com
  P('daytraders_eod', 'DayTraders.com', 'DayTraders EOD 50K', E(3000, 2500, { dll: 1250, hardDll: true, cons: 0.5, mind: 2 }),
    F('gen', { mll: 2500, lockat: 0, dll: 1250, qd: 8, qmin: 200, B: 2000, first_bal: 2600, cons: 0.3, caps: [2000], amin: 500, split: 1.0 }), 105, 'one', 5, AS,
    '$3,000 / $2,500 end-of-day, a HARD $1,250 daily limit, 50% consistency. Pro: stops at the start, 8 days of $200+, $52,600 to ask, keep $52,000, best day 30%, up to $2,000, 100%. Price from aggregators; activation $5 (some pages still say $130).');
  // Elite Trader Funding
  P('etf_eod', 'Elite Trader Funding', 'Elite Trader Funding EOD 50K', E(3000, 2000, { dll: 1100, hardDll: true, mind: 5 }),
    F('gen', { dll: 1100, hardDll: true, qd: 10, qd_first: 8, qmin: 200, B: 2100, caps: [1250, 1500, 1750, 2000], amin: 100, split: 1.0, life_cap: 25000 }), 347, 'month', 175, AS,
    'Monthly. $3,000 / $2,000 end-of-day, a hard $1,100 daily limit, 5 days. Funded: $175 activation, 8 then 10 days of $200+, $2,100 safety net, $1,250 - $2,000 ladder, 100% up to $25,000 then live. Price from aggregators.');
  P('etf_dtf', 'Elite Trader Funding', 'Elite Trader Funding DTF 50K (no eval)', null,
    F('gen', { mll: 5000, B: 5100, qd: 15, qmin: 600, caps: [2500, 2500, 5000, 5000], amin: 1000, split: 1.0, life_cap: 25000 }), 699, 'one', 0, AS,
    'No eval. $5,000 end-of-day drawdown, $5,100 safety net, 15 days of $600+ a cycle, $2,500, $2,500 then $5,000, 100% up to $25,000 then live. Price from an aggregator; daily limit not published.');
  // FuturesElite
  P('fe_elite', 'FuturesElite', 'FuturesElite Elite 50K', E(3000, 2000, { cons: 0.4, mind: 3 }),
    F('gen', { qd: 6, qmin: 150, frac: 0.5, caps: [2000], amin: 500 }), 96, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day, no daily limit, 40% (or 50%) consistency, 3 days, no activation fee. Funded: end-of-day, no consistency, no buffer, 6 profitable days of $150+ per payout, 50% of the profit up to $2,000 ($500 minimum), 90%.');
  P('fe_prime', 'FuturesElite', 'FuturesElite Prime 50K', E(3000, 2000, { dll: 1200 }),
    F('gen', { dll: 1200, B: 2100, cons: 0.4, tmin: 3, gap: 1, caps: [2000, 2500, 2800], amin: 500 }), 75.4, 'one', 0, AS,
    'Eval: $3,000 / $2,000 end-of-day, $1,200 daily limit, no consistency, 1 day. Funded: $2,100 buffer, 40% consistency, 3 days, $2,000, $2,500 then $2,800 ($500 min), 90%. Price with a 35% code.');
  P('fe_nitro', 'FuturesElite', 'FuturesElite Nitro 50K', E(3000, 2000, { cons: 0.4, mind: 3 }),
    F('gen', { trail: 'intraday', B: 2100, caps: [2000], amin: 500 }), 79.3, 'one', 0, AS,
    'Eval: $3,000 / $2,000 end-of-day, 40% (or 50%) consistency, 3 days. Funded: trails intraday, $2,100 buffer, daily payouts $500 - $2,000, no tier-1 news, 3 accounts max, 90%. Price with a 35% code.');
  // OneUp Trader
  P('oneup_std', 'OneUp Trader', 'OneUp Trader 50K', E(3000, 2500, { trail: 'intraday', mind: 10 }),
    F('gen', { mll: 2500, trail: 'intraday', lockat: 0, B: 2500, amin: 1000, split: 1.0, splitTo: [10000, 0.9] }), 75, 'month', 75, AS,
    '$75/month + one month on passing. Eval: $3,000 / $2,500 trailing (real time), 10 days, best-day rule. Funded: starts at 2 contracts, floor stops at the start at $52,500, withdraw above $52,500, $1,000 minimum, 100% of the first $10K then 90%.');
  // BrightFunded Futures
  P('bright_plus', 'BrightFunded', 'BrightFunded BrightPlus 50K', E(3000, 2000, { trail: 'intraday', cons: 0.5 }),
    F('gen', { trail: 'intraday', B: 2100, cmin: 500, cmin_first: 0.01, caps: [2000], amin: 250, split: 0.8 }), 99, 'one', 0, OK,
    'One-time with code CYBER. Eval: $3,000 / $2,000 trailing intraday, 50% consistency. Funded: daily payouts above $52,100, $500 of new profit between payouts, up to $2,000, 80%.');
  P('bright_core', 'BrightFunded', 'BrightFunded BrightCore 50K', E(3000, 2000, { cons: 0.4 }),
    F('gen', { lockFirstOnly: true, B: 100, qd: 5, qmin: 200, frac: 0.5, caps: [2000], amin: 250, split: 0.8 }), 95, 'one', 0, OK,
    'One-time with code FBF50. Eval: $3,000 / $2,000 end-of-day, 40% consistency. Funded: end-of-day until the first payout (then $50,100), 5 days of $200+, 50% of profit up to $2,000, 80%.');
  // MilTraders
  P('mil_pro', 'MilTraders', 'MilTraders Pro 50K', E(3000, 2000, { cons: 0.5 }),
    F('gen', { B: 2100, qd: 5, qmin: 100, cons: 0.3, caps: [1500, 2000, 2000, 2500, 2500, 3000], amin: 500 }), 94.99, 'one', 0, OK,
    'One-time with code MIL50, no daily limit. Eval: 50% consistency. Funded: above $52,100, 5 days of $100+, best day 30% of the cycle, $1,500 rising to $3,000, 90%. No overnight holds.');
  P('mil_zero', 'MilTraders', 'MilTraders Zero 50K', E(3000, 2000, { cons: 0.5 }),
    F('gen', { first_bal: 2100, B: 100, frac: 0.5, fracExcess: true, qd: 5, qmin: 100, caps: [2000], amin: 500 }), 125, 'one', 0, OK,
    'One-time with code MIL50, no daily limit. Eval: 50% consistency. Funded: once the floor locks at $50,100, 5 days of $100+, 50% of the gains above the lock up to $2,000, no consistency, 90%.');
  // FunderPro Futures
  P('funderpro_beginner', 'FunderPro Futures', 'FunderPro Beginner 50K', E(3000, 2000, { lockat: 0, cons: 0.4 }),
    F('gen', { lockat: 0, lockFirstOnly: true, dll: 1000, cons: 0.5, qd: 5, qmin: 100, caps: [1000], amin: 250, split: 0.8 }), 79, 'month', 0, AS,
    '$79/month. Eval: end-of-day (stops at the start), 40% consistency. Funded: $1,000 daily pause, best day 50%, 5 days of $100+, $250 - $1,000, 80%. Buffer not published.');
  P('funderpro_mid', 'FunderPro Futures', 'FunderPro Mid-Level 50K', E(3000, 2000, { lockat: 0, cons: 0.4 }),
    F('gen', { lockat: 0, dll: 1000, cons: 0.5, qd: 5, qmin: 200, caps: [1500, 1750, 2000, 2500, 3500], amin: 200, splits: [0.8, 0.8, 0.85, 0.9] }), 89, 'month', 129, AS,
    '$89/month + $129. Funded: $1,000 daily pause, best day 50%, 5 days of $200+, $1,500 rising to $3,500, 80% rising to 90%. Buffer not published.');
  // Zenit Funding
  P('zenit_expert', 'Zenit Funding', 'Zenit Expert 50K', E(3000, 2000, { dll: 1000, cons: 0.5, mind: 2 }),
    F('gen', { dll: 1000, qd: 5, qmin: 150, tmin: 5, cons: 0.4, frac: 0.5, caps: [2000], amin: 800 }), 49, 'month', 149, AS,
    '$49/month + $149 (or $115/month, no activation). Eval: $1,000 daily limit, 50% consistency, 2 days. Funded: 5 days of $150+, best day 40%, 50% of the balance up to $2,000 ($800 min), 90%. Daily limit soft or hard: the site says both.');
  // GOAT Funded Futures (3% payout fee)
  P('goat_flex', 'GOAT Funded Futures', 'GOAT Flex 50K', E(3000, 2000, { lockat: 0, cons: 0.5 }),
    F('gen', { qd: 5, qmin: 250, gap: 10, frac: 0.5, caps: [2000], amin: 500, split: 0.776 }), 79, 'one', 0, AS,
    'One-time. Eval: end-of-day (stops at the start), 50% consistency. Funded: 5 days of $250+, 50% of profit up to $2,000, requests twice a month, 80% less a 3% fee. Buffer not published.');
  P('goat_daily', 'GOAT Funded Futures', 'GOAT Daily 50K', E(3000, 2000, { cons: 0.4, mind: 3 }),
    F('gen', { trail: 'intraday', B: 2100, caps: [1000], amin: 500, split: 0.776 }), 119, 'one', 0, AS,
    'One-time. Eval: end-of-day, 40% consistency. Funded: trails intraday to +$100, daily payouts above $52,100, $500 - $1,000, 80% less a 3% fee. Half of each request must be new profit (not modelled).');
  // BluSky
  P('blusky_orbit', 'BluSky', 'BluSky Orbit 50K', E(3000, 2000, { maxd: 21 }),
    F('gen', { lockat: 0, B: 2000, cons: 0.4, gap: 3, caps: [2000], amin: 250 }), 199, 'one', 0, AS,
    'One-time. Eval: $3,000 / $2,000 end-of-day, no daily limit, no consistency, 30 days. Funded: floor locks at the start, every 3 trading days above $52,000, best day 40%, up to $2,000 a week, 90%.');
  // Funded Futures Network
  P('ffn_max', 'Funded Futures Network', 'FFN MAX Standard 50K', E(3000, 2000, { dll: 1250, cons: 0.4, mind: 5 }),
    F('gen', { dll: 1250, B: 2000, cons: 0.4, caps: [1000, 1000, 1000, 1250], amin: 500, split: 0.8, maxpays: 4 }), 53.4, 'one', 0, AS,
    'One-time with code NEXUS. Eval: $1,250 daily limit, 40% consistency, 5 days. Funded: same-day payouts above $52,000, best day 40%, $1,000 then $1,250 (sources differ), 80%, live review after 4 payouts.');

  var NOT_MODELLED = 'Not modelled yet (rules or 50K price not published clearly): Tick Tick Trader, EmergeProfit, Swiss Firmup, LifeUpTrading, Leeloo Trading, Finotive Futures (no price), '
    + 'FFN Steady / Express, BluSky Launch / Propel, GOAT EOD / 1-Day Pass, AquaFutures Daily / Instant, FFF Choice, Hola Prime Direct, Trading Pit Instant, Legends Straight to Master, Purdia Instant, '
    + 'Elite Trader Funding 1-Step / Static, FuturesElite Instant, Top One Access Intraday, Topstep Labs Daily Payouts+ (limited edition), Take Profit Trader PRO+ (invite only). '
    + 'Closed: Blue Guardian Express (Nov 16, 2026), FXIFY Futures (now Futureify), FundingTicks, 10FOUR futures.';

  /* ---------- one day through an account ----------
     day.trades: net $ per trade in order. Returns {pnl, breached, hitDll}. o: {bal, floorAt(peak) for intraday, floor, dll, hard, intraday, onPeak} */
  function runDay(trades, bal, floor, dll, hard, intraday, floorOf, peakRef) {
    var p = 0;
    for (var i = 0; i < trades.length; i++) {
      p += trades[i];
      if (dll && p <= -dll) {
        if (hard) return { pnl: p, breached: true };
        p = -dll;
        if (bal + p <= floor + 1e-9) return { pnl: p, breached: true };
        return { pnl: p, breached: false };
      }
      if (intraday && floorOf) { peakRef.peak = Math.max(peakRef.peak, bal + p); floor = floorOf(peakRef.peak); }
      if (bal + p <= floor + 1e-9) return { pnl: p, breached: true };
    }
    return { pnl: p, breached: false };
  }

  /* ---------- evaluation ---------- */
  function simEval(days, i0, e0) {
    var e = e0, prof = 0, high = 0, best = 0, td = 0, used = 0, step = 1;
    function tgt() { return e.cons ? Math.max(e.target, best / e.cons) : e.target; }
    function floorOf(hi) { if (e.static) return -e.mll; return e.lock ? Math.min(hi - e.mll, e.lockat) : hi - e.mll; }
    for (var k = i0; k < days.length; k++) {
      var ref = { peak: high }, d = runDay(days[k].trades, prof, floorOf(high), e.dll, e.hardDll, e.trail === 'intraday', floorOf, ref);
      used++;
      if (d.breached) return { res: 'fail', end: k, days: k - i0 + 1, why: 'drawdown' };
      prof += d.pnl; td++; if (d.pnl > best) best = d.pnl;
      high = Math.max(high, prof, e.trail === 'intraday' ? ref.peak : -INF);
      if (prof >= tgt() - 1e-9 && td >= e.mind) {
        if (e.next && step === 1) { e = e.next; prof = 0; high = 0; best = 0; td = 0; used = 0; step = 2; continue; }
        return { res: 'pass', end: k, days: k - i0 + 1 };
      }
      if (e.maxd && used >= e.maxd) return { res: 'fail', end: k, days: k - i0 + 1, why: 'time' };
    }
    return { res: 'open', end: days.length - 1, days: days.length - i0 };
  }

  /* ---------- funded account ---------- */
  function simFunded(days, i0, r) {
    var bal = 0, high = 0, cyc = 0, best = 0, abest = 0, q = 0, tdays = 0, pays = 0, paid = 0, gross = 0, flock = false, used = 0, last = 0, first = -1;
    function g(key, dflt) { if (pays === 0 && r[key + '_first'] != null) return r[key + '_first']; return r[key] != null ? r[key] : dflt; }
    function fl(hi) { if (r.static && !(r.staticUntilPay && flock)) return -r.mll; if (flock) return r.lockat; return Math.min(hi - r.mll, r.lockat); }
    function dllNow() { if (r.scale) { for (var s = 0; s < r.scale.length; s++) if (bal < r.scale[s][0]) return r.scale[s][1]; } return r.dll; }
    for (var k = i0; k < days.length; k++) {
      var ref = { peak: high }, d = runDay(days[k].trades, bal, fl(high), dllNow(), r.hardDll, r.trail === 'intraday', fl, ref);
      used++;
      if (d.breached) return { res: 'blown', end: k, days: k - i0 + 1, paid: paid, gross: gross, payouts: pays, first: first };
      var p = d.pnl; bal += p; cyc += p; tdays++;
      if (p > best) best = p; if (p > abest) abest = p;
      if (p >= g('qmin', INF)) q++;
      high = Math.max(high, bal, r.trail === 'intraday' ? ref.peak : -INF);
      if (!flock && !r.static && !r.lockFirstOnly && high >= r.mll + r.lockat) flock = true;
      var amt = 0, cap;
      if (r.kind === 'flex') {
        if (q >= r.qd && cyc >= r.cmin && (pays > 0 || bal >= (r.first_bal || 0))) { amt = Math.min(r.frac * bal, r.cap); if (amt < r.amin) amt = 0; }
      } else if (r.kind === 'buffer') {
        if (bal >= r.B && cyc >= r.cmin) { cap = r.caps[Math.min(pays, r.caps.length - 1)]; amt = Math.min(cap, bal - r.B, (r.cycx || INF) * cyc); if (amt < r.amin) amt = 0; }
      } else if (r.kind === 'direct') {
        if (cyc >= r.B + r.amin && abest <= r.cons * cyc + 1e-9) amt = Math.min(r.cap, cyc - r.B);
      } else if (r.kind === 'bulenox') {
        if (tdays >= r.days && best <= r.cons * Math.max(bal, 1e-9) + 1e-9) { cap = pays < 3 ? r.cap : (r.capAfter != null ? r.capAfter : 0.5 * bal); amt = Math.min(cap, bal - r.B); if (amt < r.amin) amt = 0; }
      } else {   // gen
        var ok = q >= g('qd', 0) && tdays >= g('tmin', 0) && cyc >= g('cmin', 0.01) - 1e-9 && used - last >= g('gap', 0) && (pays > 0 || bal >= (r.first_bal || 0));
        var cn = g('cons', 0);
        if (ok && cn) ok = best <= cn * cyc + 1e-9;
        if (ok && r.cons_total) ok = abest <= r.cons_total * bal + 1e-9;
        if (ok) {
          var B = r.B || 0, fr = r.frac || 1, avail;
          if (r.fracExcess) avail = fr * (bal - B);
          else if (fr < 1) avail = fr * bal;
          else if (r.static) avail = bal;
          else avail = bal - r.lockat - (r.keep != null ? r.keep : 500);   // leave a little room above the locked floor
          if (B > 0) avail = Math.min(avail, bal - B);
          var caps = r.caps || [INF]; cap = caps[Math.min(pays, caps.length - 1)];
          amt = Math.min(cap, avail, (r.cycx || INF) * cyc, (r.life_cap || INF) - gross);
          if (amt < r.amin) amt = 0;
        }
      }
      if (amt > 0) {
        var sp = r.splits ? r.splits[Math.min(pays, r.splits.length - 1)] : (r.splitTo && gross >= r.splitTo[0] ? r.splitTo[1] : r.split);
        if (r.smallSplit && amt < r.smallSplit[0]) sp = r.smallSplit[1];
        gross += amt; paid += amt * sp; pays++; bal -= amt; last = used; if (first < 0) first = k - i0 + 1;
        cyc = 0; best = 0; q = 0; tdays = 0; flock = true;
        if (pays >= r.maxpays || gross >= (r.life_cap || INF) - 1e-6) return { res: 'done', end: k, days: k - i0 + 1, paid: paid, gross: gross, payouts: pays, first: first };
      }
    }
    return { res: 'open', end: days.length - 1, days: days.length - i0, paid: paid, gross: gross, payouts: pays, first: first };
  }

  function evalCost(plan, price, nDays) { return plan.basis === 'month' ? price * Math.max(1, Math.ceil(nDays / MONTH)) : price; }

  /* walk the whole history the way a trader would: buy an eval, if it fails buy another the next day, when it passes trade the funded
     account until it blows or ends, then start over. One account at a time. Monthly plans pay a month for every 21 trading days in eval. */
  function walk(days, plan, price) {
    var i = 0, evals = 0, passes = 0, fails = 0, funded = 0, blown = 0, payouts = 0, paid = 0, fees = 0, firstPay = -1, log = [];
    while (i < days.length) {
      if (plan.eval) {
        evals++;
        var e = simEval(days, i, plan.eval); fees += evalCost(plan, price, e.days);
        if (e.res === 'fail') { fails++; log.push([e.why === 'time' ? 'Eval ran out of time' : 'Eval failed', days[e.end].date]); i = e.end + 1; continue; }
        if (e.res === 'open') { log.push(['Eval still open', days[e.end].date]); break; }
        passes++; fees += plan.act; log.push(['Eval passed' + (plan.act ? ' (activation ' + plan.act + ')' : ''), days[e.end].date]); i = e.end + 1;
        if (i >= days.length) break;
      } else { fees += price; }
      funded++;
      var f = simFunded(days, i, plan.funded);
      payouts += f.payouts; paid += f.paid;
      if (f.first > 0 && firstPay < 0) firstPay = i + f.first;
      if (f.payouts) log.push([f.payouts + (f.payouts > 1 ? ' payouts' : ' payout') + ', $' + Math.round(f.paid).toLocaleString() + ' to you', days[f.end].date]);
      if (f.res === 'blown') { blown++; log.push(['Funded account blown', days[f.end].date]); i = f.end + 1; continue; }
      if (f.res === 'done') { log.push(['Account finished (payout limit)', days[f.end].date]); i = f.end + 1; continue; }
      break;
    }
    return { evals: evals, passes: passes, fails: fails, funded: funded, blown: blown, payouts: payouts, paid: paid, fees: fees, net: paid - fees, firstPay: firstPay, log: log };
  }

  function rolling(days, plan) {
    // a fresh eval (or funded account for no-eval plans) started on every trading day
    var ev = [], fd = [];
    for (var s = 0; s < days.length; s++) {
      if (plan.eval) { var e = simEval(days, s, plan.eval); if (e.res !== 'open') ev.push(e); }
      var f = simFunded(days, s, plan.funded); if (f.res !== 'open' || f.payouts) fd.push(f);
    }
    var pass = ev.filter(function (x) { return x.res === 'pass'; });
    var dd = pass.map(function (x) { return x.days; }).sort(function (a, b) { return a - b; });
    var paidAny = fd.filter(function (x) { return x.payouts > 0; });
    var fp = paidAny.map(function (x) { return x.first; }).sort(function (a, b) { return a - b; });
    return {
      evalStarts: ev.length, passRate: ev.length ? pass.length / ev.length : null, medPassDays: dd.length ? dd[Math.floor(dd.length / 2)] : null,
      fundedStarts: fd.length, payRate: fd.length ? paidAny.length / fd.length : null, medFirstPay: fp.length ? fp[Math.floor(fp.length / 2)] : null,
      avgPaid: fd.length ? fd.reduce(function (a, x) { return a + x.paid; }, 0) / fd.length : null
    };
  }

  function personal(days, startBal, sizePct) {
    var bal = startBal, dep = startBal, refills = 0, peak = startBal, drop = 0, f = sizePct / 100;
    for (var k = 0; k < days.length; k++) {
      for (var i = 0; i < days[k].trades.length; i++) {
        bal += days[k].trades[i] * f;
        peak = Math.max(peak, bal); drop = Math.max(drop, peak - bal);
        if (bal <= startBal * 0.2) { refills++; dep += startBal - bal; bal = startBal; peak = bal; }
      }
    }
    return { end: bal, deposited: dep, refills: refills, net: bal - dep, drop: drop };
  }

  function optimize(days, opts) {
    opts = opts || {};
    var out = [];
    PLANS.forEach(function (p) {
      if (opts.firm && p.firm !== opts.firm) return;
      var price = (opts.prices && opts.prices[p.id] != null) ? opts.prices[p.id] : p.price;
      var w = walk(days, p, price), r = opts.noRolling ? null : rolling(days, p);
      out.push({ id: p.id, firm: p.firm, name: p.name, note: p.note, status: p.status, price: price, basis: p.basis, act: p.act, walk: w, roll: r, net: w.net, kind: 'prop' });
    });
    var pb = opts.personalBalance || 2500, ps = opts.personalSize || 100, pr = personal(days, pb, ps);
    out.push({ id: 'personal', firm: 'Personal', name: 'Personal account ($' + pb.toLocaleString() + ' at ' + ps + '% of your size)', net: pr.net, personal: pr, kind: 'personal',
               note: 'Your trades at ' + ps + '% of the size you took them, in your own account. Refilled to $' + pb.toLocaleString() + ' if it falls under 20% of that.' });
    out.sort(function (a, b) { return b.net - a.net; });
    return out;
  }
  function firms() { var m = {}; PLANS.forEach(function (p) { m[p.firm] = (m[p.firm] || 0) + 1; }); return Object.keys(m).sort().map(function (k) { return { firm: k, plans: m[k] }; }); }

  root.DiaryFirms = { PLANS: PLANS, NOT_MODELLED: NOT_MODELLED, firms: firms, simEval: simEval, simFunded: simFunded, walk: walk, rolling: rolling, personal: personal, optimize: optimize };
})(typeof window !== 'undefined' ? window : globalThis);
