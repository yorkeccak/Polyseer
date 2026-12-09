import assert from "node:assert/strict";
import test from "node:test";
import { buildLLMPayloadFromSlug } from "../polymarket";

test("buildLLMPayloadFromSlug parses Gamma decimal strings, filters closed sub-markets, and reads CLOB best bid/ask & history", async () => {
  const originalFetch = globalThis.fetch;

  const closedMarkets = Array.from({ length: 12 }, (_, idx) => ({
    id: `closed-${idx}`,
    question: `Will closed bracket ${idx} win?`,
    active: true,
    closed: true,
    volume: "999999.50",
    liquidity: "0",
    outcomes: '["Yes", "No"]',
    clobTokenIds: `["closed-yes-${idx}", "closed-no-${idx}"]`,
  }));

  const lowOpenMarkets = Array.from({ length: 11 }, (_, idx) => ({
    id: `open-low-${idx}`,
    question: `Will Candidate ${idx} win?`,
    active: true,
    closed: false,
    volume: "1200.25",
    liquidity: "300.75",
    outcomes: '["Yes", "No"]',
    clobTokenIds: `["low-yes-${idx}", "low-no-${idx}"]`,
  }));

  const leaderMarket = {
    id: "open-leader-18",
    question: "Will Leading Candidate win?",
    active: true,
    closed: false,
    volume: "683950.970623",
    liquidity: "39536.0832",
    outcomes: '["Yes", "No"]',
    clobTokenIds: '["leader-yes", "leader-no"]',
  };

  const requestedUrls: string[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input.toString();
    requestedUrls.push(url);

    if (url.includes("/markets?slug=")) {
      return new Response("[]", { status: 200 });
    }
    if (url.includes("/events?slug=")) {
      return new Response(
        JSON.stringify([
          {
            slug: "multi-candidate-event",
            markets: [...closedMarkets, ...lowOpenMarkets, leaderMarket],
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/price?token_id=leader-yes&side=buy")) {
      return new Response(JSON.stringify({ price: "0.91" }), { status: 200 });
    }
    if (url.includes("/price?token_id=leader-yes&side=sell")) {
      return new Response(JSON.stringify({ price: "0.92" }), { status: 200 });
    }
    if (url.includes("/price?token_id=leader-no&side=buy")) {
      return new Response(JSON.stringify({ price: "0.08" }), { status: 200 });
    }
    if (url.includes("/price?token_id=leader-no&side=sell")) {
      return new Response(JSON.stringify({ price: "0.09" }), { status: 200 });
    }
    if (url.includes("/price?")) {
      return new Response(JSON.stringify({ price: "0.015" }), { status: 200 });
    }
    if (url.includes("/book?token_id=leader-yes")) {
      // Polymarket CLOB /book sorts bids ascending (0.01 first, 0.91 last) and asks descending (0.99 first, 0.92 last).
      return new Response(
        JSON.stringify({
          bids: [
            { price: "0.01", size: "5011.5" },
            { price: "0.50", size: "900.0" },
            { price: "0.91", size: "3443.26" },
          ],
          asks: [
            { price: "0.99", size: "7667.15" },
            { price: "0.95", size: "1200.0" },
            { price: "0.92", size: "405.0" },
          ],
        }),
        { status: 200 }
      );
    }
    if (url.includes("/book?token_id=leader-no")) {
      return new Response(
        JSON.stringify({
          bids: [{ price: "0.08", size: "405.0" }],
          asks: [{ price: "0.09", size: "3443.26" }],
        }),
        { status: 200 }
      );
    }
    if (url.includes("/prices-history?")) {
      return new Response(
        JSON.stringify({
          history: [
            { t: 1700000000, p: 0.88 },
            { t: 1700003600, p: 0.915 },
          ],
        }),
        { status: 200 }
      );
    }
    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const payload = await buildLLMPayloadFromSlug("multi-candidate-event", {
      maxCandidates: 10,
      withBooks: true,
      withTrades: false,
    });

    // Closed sub-markets must never be queried on CLOB /price
    assert.equal(
      requestedUrls.some((u) => u.includes("closed-yes-")),
      false
    );

    // Numeric volume + liquidity sort must retain leader at index >= 10 and select it as primary market
    assert.equal(payload.market_facts.question, "Will Leading Candidate win?");
    assert.equal(typeof payload.market_facts.volume, "number");
    assert.equal(typeof payload.market_facts.liquidity, "number");
    assert.ok(Math.abs((payload.market_facts.volume ?? 0) - 683950.970623) < 1e-6);
    assert.ok(Math.abs((payload.market_facts.liquidity ?? 0) - 39536.0832) < 1e-6);

    // Top-of-book sizes must reflect best bid (0.91 -> 3443.26) and best ask (0.92 -> 405.0), not 0.01/0.99 dust
    const yesState = payload.market_state_now.find((e) => e.token_id === "leader-yes");
    assert.ok(yesState);
    assert.equal(yesState.top_bid_size, 3443.26);
    assert.equal(yesState.top_ask_size, 405);

    // /prices-history { history: [...] } envelope must be unwrapped
    const yesHist = payload.history.find((h) => h.token_id === "leader-yes");
    assert.ok(yesHist);
    assert.equal(yesHist.points.length, 2);
    assert.equal(yesHist.points[1]?.p, 0.915);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
