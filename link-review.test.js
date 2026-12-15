import { test } from "node:test";
import assert from "node:assert/strict";
import {
  expectedTopics,
  inspectPage,
  reviewRedirect,
  reviewReport,
} from "./link-review.js";
import { services } from "./services.js";

const page = (id, title, body = "") =>
  inspectPage(id, 200, "<title>" + title + "</title>" + body);

test("a plausible looking heading on the wrong service needs review", () => {
  assert.equal(page("food", "Food | Work and Income").status, "reachable");
  assert.equal(page("emergency-housing", "Public housing").status, "review");
  assert.equal(
    page("emergency-housing", "Home", "<h1>Emergency <span>housing</span></h1>")
      .status,
    "reachable",
  );
  assert.equal(page("food", "Home", "<footer>Food</footer>").status, "review");
});

test("classify a blocked page, empty app shell, outage and dead link separately", () => {
  for (const code of [403, 406, 429])
    assert.equal(inspectPage("food", code).status, "blocked");
  assert.equal(
    inspectPage(
      "food",
      200,
      '<script src="/_Incapsula_Resource?test"></script>',
    ).status,
    "blocked",
  );
  assert.equal(page("food", "Just a moment...").status, "blocked");
  assert.equal(inspectPage("food", 200, "<html></html>").status, "review");
  assert.equal(inspectPage("food", 503).status, "review");
  assert.equal(inspectPage("food", 404).status, "failed");
  assert.equal(page("food", "Page not found").status, "failed");
});

test("flag redirects to missing destinations or home pages", () => {
  const source = "https://www.example.govt.nz/apply";
  assert.equal(reviewRedirect(source, "/apply/", 0), source + "/");
  assert.throws(() => reviewRedirect(source, null, 0));
  assert.throws(() => reviewRedirect(source, "/", 0));
  assert.throws(() => reviewRedirect(source, "//other.govt.nz/apply", 0));
  assert.throws(() =>
    reviewRedirect(source, "http://www.example.govt.nz/apply", 0),
  );
  assert.throws(() => reviewRedirect(source, "/apply/", 4));
});

test("link directly to the affected page with a reason", () => {
  const food = services.find((s) => s.id === "food");
  const text = reviewReport([{ ...food, ...inspectPage("food", 403) }]);
  assert.ok(text.includes(food.url));
  assert.match(text, /403/);
  assert.match(text, /Blocked/);
});

test("topic checks point at curated routes, including Māori services", () => {
  for (const id of expectedTopics.keys())
    assert.ok(
      services.some((s) => s.id === id),
      id,
    );
  assert.equal(
    page("pataka", "Pātaka Whenua | Māori Land Court").status,
    "reachable",
  );
  assert.equal(page("pataka", "Pataka Whenua").status, "reachable");
  assert.equal(page("pataka", "Māori Land Court").status, "review");
});

test("Action text is checked even on an otherwise reachable page", () => {
  assert.equal(
    inspectPage(
      "ird-message",
      200,
      "<head><title>Send a message</title></head><script>Send a message</script><main>MyIR</main>",
    ).status,
    "review",
  );
  assert.equal(
    page("ird-message", "myIR", "<button>Send <span>a message</span></button>")
      .status,
    "reachable",
  );
});
