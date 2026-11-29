/* SpyOptionaire trade diary: prop firm optimizer.
   Replays a trader's own closed trades (net $ per trade, in order, grouped by trading day) through every major futures prop firm's 50K plan
   and a personal account. Runs in the browser on the trader's own data; nothing is sent anywhere.
   Rules as researched Nov 19-28, 2026 (Blue Guardian Zero, Topstep no-activation, FuturesElite and OneUp added Nov 28) from firm help centers and rule aggregators (firms change them often). Where a firm does not publish a
   number, the plan is marked "some rules assumed". Prices are typical prices with common discount codes in Nov 2026 and can be edited.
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
       bulenox: tdays >= days and best <= cons x balance; pays min(cap (half the balance after 3), profit - B)
       gen    : qd/qmin, tmin, cmin, gap, first_bal, cons (cycle) / cons_total; pays min(caps[#], frac x profit or profit - lockat - keep,
                profit - B, cycx x cycle, life_cap left)  (*_first variants apply to the first payout) */
  function E(target, mll, o) { var r = { target: target, mll: mll, trail: 'eod', lock: true, lockat: 100, static: false, dll: 0, hardDll: false, cons: 0, mind: 1, maxd: 0 }; return mix(r, o); }
  function F(kind, o) { var r = { kind: kind, mll: 2000, trail: 'eod', lockat: 100, static: false, dll: 0, hardDll: false, split: 0.9, maxpays: INF, amin: 250 }; return mix(r, o); }
  function mix(r, o) { for (var k in (o || {})) r[k] = o[k]; return r; }
  var OK = 'ok', AS = 'assumed', OPT = 'optimistic';
  var PLANS = [];
  function P(id, firm, name, ev, fu, price, basis, act, status, note) { PLANS.push({ id: id, firm: firm, name: name, eval: ev, funded: fu, price: price, basis: basis, act: act || 0, status: status, note: note }); }

  // FundedNext Futures
  P('fnf_flex', 'FundedNext', 'FundedNext Flex 50K', E(2500, 1500, { cons: 0.4, mind: 3 }),
    F('flex', { mll: 1500, qd: 5, qmin: 200, cmin: 500, first_bal: 1600, frac: 0.5, cap: 1500, split: 0.95, maxpays: 5 }), 79.99, 'one', 0, OK,
    'Eval: $2,500 target, $1,500 end-of-day trailing, 40% consistency, 3 days. Funded: 5 days of $200+, $500 in the cycle, 50% of profit up to $1,500, 95% split, 5 payouts.');
  P('fnf_rapid_daily', 'FundedNext', 'FundedNext Rapid Daily 50K', E(3000, 2000, { dll: 1000 }),
    F('buffer', { dll: 1000, B: 2100, cmin: 500, caps: [1000, 1250], maxpays: 5 }), 149.99, 'one', 0, OK,
    'Eval: $3,000 / $2,000, $1,000 daily loss limit, 1-day pass. Funded: daily payouts above $52,100 with $500 in the cycle, $1,000 then $1,250, 90%, 5 payouts.');
  P('fnf_rapid_pro', 'FundedNext', 'FundedNext Rapid Pro 50K', E(3000, 2000),
    F('gen', { cons: 0.4, cmin: 500, gap: 3, caps: [1200], maxpays: 5 }), 159.99, 'one', 0, OK,
    'Eval: $3,000 / $2,000, no daily limit, no consistency. Funded: every 3 days, $500 in the cycle, best day 40% of the cycle, up to $1,200, 5 payouts.');
  P('fnf_direct', 'FundedNext', 'FundedNext Direct 50K (no eval)', null,
    F('direct', { dll: 1000, B: 2100, amin: 800, cap: 1200, cons: 0.2, maxpays: 5, lockFirstOnly: true }), 169.99, 'one', 0, OK,
    'No eval. $2,000 end-of-day trailing, $1,000 daily loss limit, best day 20% of the cycle, withdraw over a $2,100 buffer ($800 - $1,200), 90%, 5 payouts.');
  // Tradeify
  P('tfy_select_flex', 'Tradeify', 'Tradeify Select 50K (Flex funded)', E(3000, 2000, { lock: false, cons: 0.4, mind: 3 }),
    F('flex', { qd: 5, qmin: 150, cmin: 0.01, frac: 0.5, cap: 2500 }), 99, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day (never locks), 40% consistency, 3 days. Funded Flex: 5 days of $150+, 50% of profit up to $2,500, 90%. Tradeify can move you to Elite live after 10 payouts.');
  P('tfy_select_daily', 'Tradeify', 'Tradeify Select 50K (Daily funded)', E(3000, 2000, { lock: false, cons: 0.4, mind: 3 }),
    F('buffer', { dll: 1000, B: 2100, cmin: 0.01, caps: [1250], cycx: 2 }), 99, 'one', 0, OK,
    'Eval as Select. Funded Daily: $1,000 daily loss limit, daily payouts above a $2,100 buffer, up to 2x the cycle profit and $1,250, 90%.');
  P('tfy_growth', 'Tradeify', 'Tradeify Growth 50K', E(3000, 2000, { lock: false, dll: 1250 }),
    F('gen', { dll: 1250, qd: 5, qmin: 150, cons: 0.35, frac: 0.5, caps: [2000] }), 87, 'one', 0, AS,
    'Eval: $3,000 / $2,000, $1,250 daily loss limit, 1-day pass. Funded: 5 winning days, best day 35% of the cycle, up to $2,000. Day minimum ($150) and 50% share assumed.');
  // Lucid Trading
  P('lucid_flex', 'Lucid Trading', 'LucidFlex 50K', E(3000, 2000, { dll: 1200, cons: 0.4, mind: 3 }),
    F('flex', { dll: 1200, qd: 5, qmin: 150, cmin: 0.01, frac: 0.5, cap: 2000, amin: 500, maxpays: 5, lockFirstOnly: true }), 69, 'one', 0, OK,
    'Eval: $3,000 / $2,000, $1,200 daily loss limit, 40% consistency. Funded: 5 days of $150+, 50% of profit up to $2,000 (min $500), 90%, 5 payouts then live.');
  P('lucid_pro', 'Lucid Trading', 'LucidPro 50K', E(3000, 2000, { dll: 1200 }),
    F('gen', { dll: 1200, B: 2100, cmin: 500, cons: 0.4, caps: [2000, 2500], amin: 500, maxpays: 6 }), 103, 'one', 0, AS,
    'Eval: no consistency. Funded: $2,100 buffer, $500 a cycle, best day 40% of the cycle, $2,000 then $2,500, 6 payouts. Price assumed.');
  P('lucid_daily', 'Lucid Trading', 'LucidDaily 50K', E(3000, 2000, { dll: 1200, cons: 0.4, mind: 3 }),
    F('gen', { dll: 1200, B: 2100, amin: 500 }), 81.6, 'one', 0, AS,
    'Eval as LucidFlex. Funded: daily payouts above a $2,100 buffer, no cap, no consistency. Funded daily limit assumed.');
  P('lucid_maxx', 'Lucid Trading', 'LucidMaxx 50K (invite only)', E(3000, 2000, { cons: 0.4, mind: 5, next: E(2000, 2000, {}) }),
    F('gen', { static: true, amin: 500, maxpays: 5 }), 180, 'one', 0, AS,
    'Invite only. Two steps: $3,000 / $2,000 at 40% (5 days), then $2,000 / $2,000. Live: static $2,000 drawdown, daily payouts, no cap. Live drawdown and price assumed.');
  // Apex Trader Funding (4.0)
  var APEX_SCALE = [[1500, 1000], [3000, 1000], [6000, 2000], [INF, 3000]];
  P('apex_eod', 'Apex Trader Funding', 'Apex 50K End of Day', E(3000, 2000, { dll: 1000, maxd: 21 }),
    F('gen', { dll: 1000, scale: APEX_SCALE, qd: 5, qmin: 250, cons: 0.5, B: 2100, caps: [1500, 1500, 2000, 2500, 2500, 3000], amin: 500, split: 1.0, splitTo: [25000, 0.9], maxpays: 6 }), 59, 'one', 99, OK,
    'Eval: $3,000 / $2,000 end-of-day, $1,000 daily limit (pauses the day), 30 days. PA: $99 activation, 5 days of $250+, 50% consistency, safety net $52,100, ladder $1,500 - $3,000, 6 payouts, 100% of the first $25K.');
  P('apex_intraday', 'Apex Trader Funding', 'Apex 50K Intraday Trail', E(3000, 2000, { trail: 'intraday', maxd: 21 }),
    F('gen', { trail: 'intraday', qd: 5, qmin: 250, cons: 0.5, B: 2100, caps: [1500, 2000, 2500, 2500, 3000, 3000], amin: 500, split: 1.0, splitTo: [25000, 0.9], maxpays: 6 }), 39, 'one', 79, AS,
    'Eval: $3,000 / $2,000 trailing intraday, no daily limit, 30 days. PA: $79 activation, trails intraday to +$100, 5 days of $250+, 50% consistency, 6 payouts. Ladder after the 2nd payout and price assumed.');
  // Topstep
  P('topstep_std', 'Topstep', 'Topstep 50K (XFA Standard)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [2000], amin: 125 }), 49, 'month', 149, OK,
    'Combine: $49/month, $3,000 / $2,000 end-of-day, best day under 55% of the target, 2 days. XFA: $149 activation, floor stops at the start, 5 winning days of $150+, 50% of the balance up to $2,000 a request, 90%.');
  P('topstep_cons', 'Topstep', 'Topstep 50K (XFA Consistency)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [3000], amin: 125 }), 49, 'month', 149, OK,
    'Combine as Standard. XFA Consistency path: 3 days traded, best day 40% of the cycle, 50% of the balance up to $3,000 a request, 90%.');
  P('topstep_naf95_std', 'Topstep', 'Topstep 50K No Activation Fee (XFA Standard)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [2000], amin: 125 }), 95, 'month', 0, OK,
    'Combine: $95/month, no activation fee. XFA: 5 winning days of $150+, 50% of the balance up to $2,000 a request, 90%.');
  P('topstep_naf95_cons', 'Topstep', 'Topstep 50K No Activation Fee (XFA Consistency)', E(3000, 2000, { cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [3000], amin: 125 }), 95, 'month', 0, OK,
    'Combine: $95/month, no activation fee. XFA Consistency path: 3 days, best day 40% of the cycle, 50% of the balance up to $3,000 a request, 90%.');
  P('topstep_naf_std', 'Topstep', 'Topstep 50K No Activation Fee + daily limit (XFA Standard)', E(3000, 2000, { dll: 1000, cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, qd: 5, qmin: 150, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [4000], amin: 125 }), 85, 'month', 0, AS,
    'Combine: $85/month with the $1,000 daily limit added at checkout, no activation fee. XFA: 5 winning days of $150+, 50% of the balance up to $4,000 (caps doubled by the daily-limit offer since June 2026, limited time), 90%.');
  P('topstep_naf_cons', 'Topstep', 'Topstep 50K No Activation Fee + daily limit (XFA Consistency)', E(3000, 2000, { dll: 1000, cons: 0.55, mind: 2 }),
    F('gen', { lockat: 0, dll: 1000, tmin: 3, cons: 0.4, cmin: 0.01, cmin_first: 0, frac: 0.5, caps: [6000], amin: 125 }), 85, 'month', 0, AS,
    'As above, XFA Consistency path: 3 days, best day 40%, 50% of the balance up to $6,000 (doubled cap, limited-time offer), 90%.');
  // MyFundedFutures
  P('mffu_rapid', 'MyFundedFutures', 'MyFundedFutures Rapid 50K', E(3000, 2000, { cons: 0.5, mind: 2 }),
    F('gen', { trail: 'intraday', B: 2100, amin: 500 }), 125.4, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day, 50% consistency, 2 days. Funded: trails intraday to +$100, daily payouts above a $2,100 buffer, no cap, 90%.');
  P('mffu_rapid_eod', 'MyFundedFutures', 'MyFundedFutures Rapid EOD 50K', E(3000, 2000, { cons: 0.3, mind: 4 }),
    F('gen', { B: 2100, cmin: 500, cmin_first: 0.01, amin: 500 }), 125.4, 'one', 0, AS,
    'Eval: 30% consistency, 4 days. Funded: end-of-day trailing, payouts above $2,100, then each $500 of new profit, 90%. Price assumed = Rapid.');
  P('mffu_pro', 'MyFundedFutures', 'MyFundedFutures Pro 50K', E(3000, 2000, { cons: 0.5, mind: 2 }),
    F('gen', { B: 2100, gap: 10, amin: 1000, split: 0.8, life_cap: 100000 }), 159, 'one', 0, AS,
    'Eval: 50% consistency, 2 days. Funded: end-of-day, payouts every 14 days above a $2,100 buffer (min $1,000), 80%, $100K lifetime cap then live. Days between payouts modelled as 10 trading days.');
  P('mffu_builder', 'MyFundedFutures', 'MyFundedFutures Builder 50K', E(3000, 2000, { dll: 1000 }),
    F('gen', { dll: 1000, B: 2100, tmin: 2, gap: 2, cons: 0.5, caps: [2000], amin: 250, split: 0.8, maxpays: 5 }), 107, 'one', 0, AS,
    'Eval: $3,000 / $2,000, $1,000 daily limit, no consistency, 1 day. Funded: every 2 days (2 trading days a cycle), best day 50% of the cycle, up to $2,000, 80%, 5 payouts then live. Buffer assumed $2,100.');
  // Take Profit Trader
  P('tpt_pro', 'Take Profit Trader', 'Take Profit Trader 50K (PRO)', E(3000, 2000, { cons: 0.5, mind: 5 }),
    F('gen', { trail: 'intraday', lockat: 0, B: 2000, amin: 250, split: 0.8 }), 102, 'month', 130, OK,
    'Test: $3,000 / $2,000 end-of-day, 50% consistency, 5 days, no daily limit. PRO: $130 activation, trails intraday to the start, withdraw anything above $52,000 from day 1, no cap, 80%.');
  // Bulenox
  P('bulenox_2', 'Bulenox', 'Bulenox 50K Option 2 (EOD)', E(3000, 2500, { dll: 1100 }),
    F('bulenox', { mll: 2500, dll: 1100, days: 10, B: 2600, cap: 1500, amin: 1000, cons: 0.4 }), 19.25, 'one', 148, OK,
    'Eval: $3,000 / $2,500 end-of-day, $1,100 daily limit. Master: $148 activation, payouts every 10 trading days, $1,000 - $1,500 (then 50% of the balance), $2,600 kept in the account, 90%.');
  P('bulenox_1', 'Bulenox', 'Bulenox 50K Option 1 (trailing)', E(3000, 2500, { trail: 'intraday' }),
    F('bulenox', { mll: 2500, trail: 'intraday', days: 10, B: 2600, cap: 1500, amin: 1000, cons: 0.4 }), 19.25, 'one', 148, AS,
    'Eval: $3,000 / $2,500 trailing intraday, no daily limit. Master as Option 2 but trailing intraday. Master rules assumed the same as Option 2.');
  // TradeDay
  P('tradeday_fastpass', 'TradeDay', 'TradeDay Fast Pass EOD 50K', E(3000, 2000, { cons: 0.3, mind: 5 }),
    F('gen', { qd: 5, qmin: 150, cons: 0.45, caps: [1500], split: 0.8, maxpays: 5 }), 85, 'month', 0, AS,
    'Monthly. Eval: 30% consistency, 5 days. Funded: 5 days of $150+, best day 45% of the cycle, 80%, live at payout 5. Payout cap assumed $1,500.');
  P('tradeday_qp_intraday', 'TradeDay', 'TradeDay Quick Pay Intraday 50K', E(3000, 2000, { trail: 'intraday', mind: 5 }),
    F('gen', { trail: 'intraday', B: 2100, amin: 250, split: 0.8 }), 59, 'month', 0, AS,
    'Monthly. Eval: $3,000 / $2,000 trailing intraday, 5 days. Funded: trails intraday, payouts from day 1, 80% rising to 95%. Payout rule assumed: anything above $52,100.');
  P('tradeday_qp_eod', 'TradeDay', 'TradeDay Quick Pay EOD 50K', E(3000, 2000, { mind: 5 }),
    F('gen', { trail: 'intraday', B: 2100, amin: 250, split: 0.8 }), 78.75, 'month', 0, AS,
    'Monthly. Eval: end-of-day trailing, 5 days. Funded: trails intraday, payouts from day 1, 80% rising to 95%. Payout rule assumed: anything above $52,100.');
  // Alpha Futures
  P('alpha_advanced', 'Alpha Futures', 'Alpha Futures Advanced 50K', E(4000, 1750, { cons: 0.5, mind: 2 }),
    F('gen', { mll: 1750, qd: 5, qmin: 200, frac: 0.5, caps: [15000], amin: 200 }), 139, 'month', 149, AS,
    '$139/month + $149 activation. Eval: $4,000 / $1,750 end-of-day, 50% consistency. Funded: no consistency, 5 winning days of $200+, half the profit per request (cap $15,000), 90%.');
  P('alpha_standard', 'Alpha Futures', 'Alpha Futures Standard 50K', E(3000, 2000, { cons: 0.5, mind: 2 }),
    F('gen', { dll: 1000, qd: 5, qmin: 200, frac: 0.5, caps: [2500], amin: 200, splits: [0.7, 0.7, 0.8, 0.8, 0.9] }), 99, 'month', 149, AS,
    '$99/month + $149 activation. Eval: $3,000 / $2,000 end-of-day, 50% consistency. Funded: $1,000 daily guard, 5 winning days of $200+, split 70% rising to 90%. Payout size assumed.');
  P('alpha_zero', 'Alpha Futures', 'Alpha Futures Zero 50K', E(3000, 2000, {}),
    F('gen', { dll: 1000, qd: 5, qmin: 200, cons: 0.4, frac: 0.5, caps: [2000], amin: 200 }), 95, 'month', 0, AS,
    'No activation fee. Eval: $3,000 / $2,000, no consistency, 1-day pass. Funded: $1,000 daily guard, 40% consistency, 5 winning days of $200+, 90%. Payout cap assumed $2,000.');
  // Top One Futures
  P('topone_daily', 'Top One Futures', 'Top One Elite Daily 50K', E(3000, 2000, { dll: 1000, cons: 0.45 }),
    F('gen', { dll: 1000, B: 2500, caps: [1000], amin: 500 }), 99, 'one', 0, AS,
    'Eval: $1,000 daily limit, 45% consistency. Funded: daily payouts $500 - $1,000 with $2,500 kept in the account. Price assumed.');
  P('topone_access', 'Top One Futures', 'Top One Elite Access 50K', E(3000, 2000, {}),
    F('gen', { dll: 1000, qd: 5, qmin: 250, B: 2000, first_bal: 2500, cons: 0.4, caps: [1500], amin: 500 }), 99, 'one', 0, AS,
    'Funded: 5 days of $250+, $2,000 buffer (+$500 for the first), 40% consistency, up to $1,500. Price assumed.');
  // FTMO Futures
  P('ftmo_growth', 'FTMO', 'FTMO Futures Growth 50K', E(3000, 2000, { cons: 0.4 }),
    F('gen', { dll: 1000, qd: 4, qmin: 150, gap: 4, frac: 0.5, caps: [2500], amin: 20 }), 119, 'month', 0, OK,
    '$119/month. Eval: 40% consistency. Funded: $1,000 daily limit (pauses the day), 4 days of $150+, every 4 days, 50% of profit up to $2,500, 90%.');
  P('ftmo_pro', 'FTMO', 'FTMO Futures Pro 50K', E(3000, 3000, { dll: 1000, hardDll: true, cons: 0.5 }),
    F('gen', { mll: 3000, dll: 1000, hardDll: true, qd: 5, qmin: 200, gap: 5, caps: [5000], amin: 20, split: 1.0 }), 139, 'month', 0, OK,
    '$139/month. $3,000 / $3,000, a HARD $1,000 daily limit (touching it fails), 50% consistency. Funded: 5 days of $200+, every 5 days, 100% up to $5,000.');
  // Blue Guardian Futures (3% payout fee taken out of the split)
  P('bg_express', 'Blue Guardian', 'Blue Guardian Express 50K', E(3000, 2000, { cons: 0.4, mind: 3 }),
    F('gen', { B: 2100, caps: [1100], amin: 500, split: 0.873 }), 89.5, 'one', 0, AS,
    'Eval: 40% consistency, 3 days. Funded: daily payouts above $2,100, up to $1,100 a day, 90% less a 3% fee.');
  P('bg_reserve', 'Blue Guardian', 'Blue Guardian Reserve 50K', E(3000, 2000, { dll: 1200, cons: 0.4, mind: 3 }),
    F('gen', { dll: 1200, qd: 5, qmin: 150, cmin: 750, cmin_first: 0, frac: 0.5, caps: [2000], maxpays: 5, split: 0.873 }), 87.73, 'one', 0, AS,
    'Eval: $3,000 / $2,000 end-of-day, $1,200 daily limit option, 40% consistency (50% also sold). Funded: starts at 2 minis, 5 days of $150+, $750 made since the last payout, 50% of profit up to $2,000, 90% less a 3% fee. 5 payouts assumed.');
  P('bg_zero', 'Blue Guardian', 'Blue Guardian Zero 50K', E(3000, 2000, { dll: 1200, cons: 0.4, mind: 3 }),
    F('gen', { trail: 'intraday', dll: 1200, B: 2100, amin: 500, split: 0.873 }), 75.2, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day (intraday also sold), $1,200 daily limit option, 30/40/50% consistency (40% shown). Funded: starts at 2 minis, trails intraday to +$100, daily payouts above $52,100, $500 minimum, no cap, no consistency, 90% less a 3% fee. A $8,000 day closes the account.');
  P('bg_standard', 'Blue Guardian', 'Blue Guardian Standard 50K', E(3000, 2000, {}),
    F('gen', { B: 2100, cons: 0.4, gap: 3, caps: [2500, 3000], amin: 500, split: 0.873 }), 135.85, 'one', 0, AS,
    'Eval: no consistency. Funded: best day 40%, $2,100 buffer, every 3 days, $2,500 then $3,000, 90% less a 3% fee.');
  // AquaFutures
  P('aqua_flex', 'AquaFutures', 'AquaFutures Flex 50K', E(3000, 2000, { cons: 0.5 }),
    F('gen', { qd: 5, qmin: 200, frac: 0.5, caps: [2000], cmin: 1000, cmin_first: 0.01, maxpays: 5 }), 150, 'one', 0, AS,
    'Eval: 50% consistency. Funded: 5 days of $200+, 50% of profit up to $2,000, $1,000 of new profit for payouts 2-5. Price assumed.');
  P('aqua_standard', 'AquaFutures', 'AquaFutures Standard 50K', E(3000, 2000, {}),
    F('gen', { B: 2100, cons: 0.4, caps: [1000, 1500], amin: 500 }), 150, 'one', 0, AS,
    'Eval: no consistency. Funded: 40% consistency, on demand. Buffer and caps assumed ($2,100; $1,000 then $1,500).');
  // Phidias
  P('phidias_fund', 'Phidias', 'Phidias Fundamental 50K', E(4000, 2500, { mind: 3 }),
    F('gen', { mll: 2500, B: 2100, first_bal: 2600, tmin: 10, caps: [2000], amin: 500, split: 0.8 }), 116, 'one', 0, AS,
    '$4,000 / $2,500 end-of-day. Funded: every 10 trading days, balance $52,600 to withdraw, up to $2,000, 80%.');
  P('phidias_static', 'Phidias', 'Phidias Express to Live 50K (static)', E(2500, 650, { static: true }),
    F('gen', { mll: 650, static: true, amin: 100, split: 0.8 }), 144.6, 'one', 0, AS,
    '$650 STATIC drawdown, $2,500 target. Live account: daily payouts, no cap, 80%. Live drawdown assumed to stay $650 static.');
  // Purdia
  P('purdia_eod', 'Purdia', 'Purdia EOD Evaluation 50K', E(3000, 2000, { dll: 1000, mind: 5 }),
    F('gen', { dll: 1000, tmin_first: 10, qd_first: 5, qmin_first: 200, B: 3000, caps: [2500, INF], amin: 100 }), 89.5, 'one', 130, AS,
    'Eval: $1,000 daily limit, 5 days. Live: first payout after 10 days with 5 days of $200+, then daily above $3,000 kept. Activation assumed $130.');
  // Earn2Trade
  P('e2t_gauntlet', 'Earn2Trade', 'Earn2Trade Gauntlet Mini 50K', E(3000, 2000, { dll: 1100, hardDll: true, cons: 0.3 }),
    F('gen', { dll: 1100, hardDll: true, gap: 21, amin: 100, split: 0.8 }), 85, 'month', 139, AS,
    '$85/month + $139. A HARD $1,100 daily limit, 30% consistency. LiveSim: monthly payouts, 80%. Payout details assumed.');
  // Funded Futures Family
  P('fff_prime', 'Funded Futures Family', 'FFF Prime 50K', E(3000, 2000, {}),
    F('gen', { qd: 3, qmin: 200, cons: 0.4, caps: [2000] }), 98, 'one', 0, AS,
    'No eval consistency, 1-day pass. Funded: 3 days of $200+, 40% per cycle, 90%. Cap assumed $2,000.');
  P('fff_premier', 'Funded Futures Family', 'FFF Premier+ EOD 50K', E(3000, 1500, {}),
    F('gen', { mll: 1500, qd: 5, qmin: 200, cons: 0.4, frac: 0.5, caps: [2000], maxpays: 5 }), 87, 'month', 0, AS,
    '$87/month. $3,000 / $1,500 end-of-day, 1-day pass. Funded: 5 days of $200+, 40% consistency, 50% of profit up to $2,000.');
  // E8 Markets
  P('e8_signature', 'E8 Markets', 'E8 Signature Futures 50K', E(3000, 2000, { lockat: 0 }),
    F('gen', { lockat: 0, dll: 1000, B: 2000, cons: 0.35, qd: 5, qd_first: 3, qmin: 100, caps: [1250, 1500, 1750, 2000, 2500], amin: 100, split: 0.8, maxpays: 5 }), 98, 'one', 0, AS,
    'Funded: $2,000 buffer, best day 35%, 3 then 5 profitable days, 80%, closes after 5 payouts. Caps after the first assumed.');
  // Legends Trading
  P('legends_elite', 'Legends Trading', 'Legends Elite 50K', E(2700, 2200, { cons: 0.4, mind: 3 }),
    F('gen', { mll: 2200, dll: 1200, B: 1500, cons: 0.4, gap: 5, caps: [2000], amin: 500 }), 98, 'one', 0, OK,
    '$2,700 / $2,200 end-of-day, 40% consistency. Master: $1,500 buffer (+$500), $1,200 daily limit, 40%, weekly, up to $2,000.');
  P('legends_apprentice', 'Legends Trading', 'Legends Apprentice 50K', E(3000, 2000, {}),
    F('gen', { dll: 1200, B: 1500, cons: 0.35, gap: 5, caps: [2000], amin: 500 }), 24, 'month', 99, AS,
    '$24/month + $99. Master rules assumed like Elite with 35%.');
  // Hola Prime
  P('hola_1step', 'Hola Prime', 'Hola Prime 1-Step 50K', E(3000, 2000, { cons: 0.4, lockat: 0 }),
    F('gen', { lockat: 0, cons: 0.35, qd: 5, qmin: 1, gap: 5, caps: [1500, 2000, 2500, 3000], amin: 500, split: 0.8775 }), 159, 'month', 0, AS,
    '40% eval consistency. Funded: weekly, 35%, 5 profitable days, $1,500 - $3,000 ladder, 90% less a 2.5% fee.');
  // The Trading Pit
  P('tradingpit_prime', 'The Trading Pit', 'Trading Pit Futures Prime 50K', E(3000, 2000, { dll: 1000, mind: 3, maxd: 21 }),
    F('gen', { qd: 5, qmin: 200, frac: 0.5, caps: [5000], amin: 100, split: 0.8 }), 99, 'one', 129, AS,
    '$99 + $129. 30-day eval with a $1,000 daily limit. Funded: 5 days of $200+, 50% of profit up to $5,000, 80%.');
  // FXIFY Futures
  P('fxify_standard', 'FXIFY Futures', 'FXIFY Futures Standard 50K', E(3000, 2000, { dll: 1000, mind: 4 }),
    F('gen', { dll: 1000, B: 1000, frac: 0.6, fracExcess: true, cons: 0.3, gap: 10, life_cap: 5000, amin: 100, split: 0.8 }), 89, 'month', 125, AS,
    '$89/month + $125. Funded: every 14 days, 60% of profit over $1,000, 30% consistency, $5,000 lifetime cap then closes, 80%.');
  // DayTraders.com
  P('daytraders_eod', 'DayTraders.com', 'DayTraders EOD 50K', E(3000, 2000, { dll: 1250, cons: 0.5 }),
    F('gen', { dll: 1250, qd: 8, qmin: 200, B: 2100, cons: 0.3, amin: 500, split: 1.0 }), 234.5, 'one', 130, AS,
    '$234.50 + $130. 50% eval consistency. Pro: 8 qualifying days, clear the buffer, 30% consistency, 100%. Day minimum and buffer assumed.');
  // Elite Trader Funding
  P('etf_eod', 'Elite Trader Funding', 'Elite Trader Funding EOD 50K', E(3000, 2000, { dll: 1100, hardDll: true, mind: 5 }),
    F('gen', { dll: 1100, hardDll: true, qd: 8, qmin: 100, B: 2100, cons: 0.23, amin: 250, split: 1.0, splitTo: [12500, 0.9] }), 295, 'month', 0, AS,
    'Monthly. $3,000 / $2,000 end-of-day, a hard $1,100 daily limit, 5 days. Funded: 8 active days and the safety net, 23% consistency, 100% of the first $12,500. Funded details assumed.');

  // FuturesElite
  P('fe_elite', 'FuturesElite', 'FuturesElite Elite 50K', E(3000, 2000, { cons: 0.4, mind: 3 }),
    F('gen', { qd: 6, qmin: 150, frac: 0.5, caps: [2000], amin: 500 }), 96, 'one', 0, OK,
    'Eval: $3,000 / $2,000 end-of-day, no daily limit, 40% (or 50%) consistency, 3 days, no activation fee. Funded: end-of-day, no consistency, no buffer, 6 profitable days of $150+ per payout, 50% of the profit up to $2,000 ($500 minimum), 90%.');
  P('fe_prime', 'FuturesElite', 'FuturesElite Prime 50K', E(3000, 2000, { dll: 1200 }),
    F('gen', { dll: 1200, B: 2100, cons: 0.4, tmin: 3, gap: 1, caps: [2000], amin: 250 }), 75.4, 'one', 0, AS,
    'Eval: $3,000 / $2,000 end-of-day, $1,200 daily limit, no consistency, 1 day. Funded: $2,100 buffer, 40% consistency, 3 days, a day between requests, up to $2,000, 90%. Price with a 35% code.');
  P('fe_nitro', 'FuturesElite', 'FuturesElite Nitro 50K', E(3000, 2000, { cons: 0.4, mind: 3 }),
    F('gen', { trail: 'intraday', B: 2100, caps: [2000], amin: 250 }), 79.3, 'one', 0, AS,
    'Eval: $3,000 / $2,000 end-of-day, 40% (or 50%) consistency, 3 days. Funded: trails intraday, $2,100 buffer, daily payouts up to $2,000, no tier-1 news, 3 accounts max, 90%. Price with a 35% code.');
  // OneUp Trader
  P('oneup_std', 'OneUp Trader', 'OneUp Trader 50K', E(3000, 2500, { trail: 'intraday', mind: 10 }),
    F('gen', { mll: 2500, trail: 'intraday', lockat: 0, B: 2500, amin: 1000, split: 1.0, splitTo: [10000, 0.9] }), 75, 'month', 75, AS,
    '$75/month + one month on passing. Eval: $3,000 / $2,500 trailing (real time), 10 days, best-day rule. Funded: starts at 2 contracts, floor stops at the start at $52,500, withdraw above $52,500, $1,000 minimum, 100% of the first $10K then 90%.');

  var NOT_MODELLED = 'Not modelled yet (rules not published clearly or plan just changed): Funded Futures Network, Zenit Funding, 10FOUR, MilTraders, FunderPro Futures, Swiss Firmup, LifeUpTrading, Finotive Futures, '
    + 'Leeloo Trading and Tick Tick Trader (monthly fees, payout rules not clear), Goat Funded Futures, BluSky, EmergeProfit, BrightFunded, LucidDirect, Take Profit Trader PRO+ (invite only), Topstep Labs static plans, Purdia Instant / Pro, FXIFY Expert, Elite Trader Funding 1-Step / Static / DTF, Top One instant plans.';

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
    function fl(hi) { if (r.static) return -r.mll; if (flock) return r.lockat; return Math.min(hi - r.mll, r.lockat); }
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
        if (tdays >= r.days && best <= r.cons * Math.max(bal, 1e-9) + 1e-9) { cap = pays < 3 ? r.cap : 0.5 * bal; amt = Math.min(cap, bal - r.B); if (amt < r.amin) amt = 0; }
      } else {   // gen
        var ok = q >= g('qd', 0) && tdays >= g('tmin', 0) && cyc >= g('cmin', 0.01) - 1e-9 && used - last >= g('gap', 0) && (pays > 0 || bal >= (r.first_bal || 0));
        if (ok && r.cons) ok = best <= r.cons * cyc + 1e-9;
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
