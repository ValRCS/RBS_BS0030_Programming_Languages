"""Optional browser smoke checks for the public Week 14 lecture.
Start python -m http.server 8000 --directory docs first.
Install playwright and browsers as described in TESTING.md.
"""
import os
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("WEEK14_URL", "http://localhost:8000/weeks/week14/index.html")


def run(browser):
    context = browser.new_context()
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    expect(page.locator(".lecture-section")).to_have_count(14)
    expect(page.locator(".experiment")).to_have_count(11)
    expect(page.locator(".quiz-item")).to_have_count(14)
    expect(page.locator(".scenario")).to_have_count(7)
    assert page.locator("img").evaluate_all(
        "(images) => images.every(i => i.complete && i.naturalWidth > 0)"
    ), "Diagram load failure"
    assert page.locator("#section-nav a").evaluate_all(
        "(links) => links.every(a => document.getElementById(a.hash.slice(1)))"
    )
    def click(id):
        page.locator("#" + id).click()
    def contains(id, expected):
        expect(page.locator("#" + id)).to_contain_text(expected)
    def choose(id, value):
        page.locator("#" + id).select_option(value)

    click("p-resolve")
    click("p-reject")
    contains("p-output", "Observed fulfillment: 42")
    click("p-reset")
    click("p-reject")
    click("p-resolve")
    contains("p-output", "Observed rejection")
    click("chain-run")
    contains("chain-output", "Fulfilled: 7")
    page.locator("#chain-fail").check()
    page.locator("#chain-recover").check()
    click("chain-run")
    contains("chain-output", "Fulfilled: 0")
    choose("return-mode", "returned")
    click("return-run")
    contains("return-output", "Before release: outer completed = false")
    choose("return-mode", "missing")
    click("return-run")
    contains("return-output", "Before release: outer completed = true")
    choose("trace-prediction", "start,outside,42")
    click("trace-run")
    contains("trace-output", "Correct prediction.")
    for _ in range(4):
        click("trace-step")
    contains("step-output", "start, outside, 42")
    contains("overlap-output", "600 ms; peak active 2")
    choose("overlap-mode", "sequential")
    contains("overlap-output", "1000 ms; peak active 1")
    click("overlap-run")
    click("overlap-reset")
    contains("overlap-output", "600 ms; peak active 2")
    for mode, duration in [("pool", 1200), ("batch", 1500), ("sequential", 2000)]:
        choose("worker-mode", mode)
        contains("worker-output", "Idealized total " + str(duration) + " ms")
    choose("worker-mode", "pool")
    click("worker-run")
    click("worker-reset")
    contains("worker-output", "At 0 ms")
    for i in [2, 1, 0]:
        click("agg-ok-" + str(i))
    contains("agg-output", 'Aggregate fulfilled: ["A","B","C"]')
    choose("aggregate-mode", "allSettled")
    click("agg-no-1")
    click("agg-ok-2")
    click("agg-ok-0")
    contains("agg-output", '"status":"rejected"')
    choose("error-policy", "fallback")
    click("error-run")
    contains("error-output", "Final fulfillment: 0")
    choose("error-policy", "finallyFail")
    click("error-run")
    contains("error-output", "cleanup failed")
    for mode, result in [("none", "History (A)"), ("guard", "Programming (B)"), ("abort", "Programming (B)")]:
        choose("race-mode", mode)
        click("race-reset")
        for _ in range(4):
            click("race-step")
        contains("race-display", result)
        contains("race-output", "Active operations: 0")
        if mode == "abort":
            contains("race-output", "AbortError")
    click("timeout-run")
    contains("timeout-output", "operation still active=true")
    contains("timeout-output", "Underlying operation later completed: 42")
    page.locator("#stream-value").fill("2")
    click("stream-emit")
    click("stream-emit")
    contains("stream-output", "Suppress repeated 4")
    click("stream-unsubscribe")
    contains("stream-output", "Unsubscribed")
    page.locator(".scenario").first.locator("input").first.check()
    page.locator(".scenario-check").first.click()
    expect(page.locator(".scenario-feedback").first).to_contain_text("Good fit")
    page.locator(".weight").first.fill("0")
    expect(page.locator(".weight-value").first).to_have_text("0/10")
    page.locator(".quiz-item").first.locator("input").nth(1).check()
    click("quiz-check")
    contains("quiz-score", "1 / 14 correct")
    click("quiz-reset")
    page.locator(".a7-check").first.check()
    contains("a7-count", "1/10")
    page.reload()
    contains("a7-count", "1/10")
    click("a7-reset")
    page.goto(URL + "#history")
    expect(page.locator("#history")).to_have_attribute("open", "")
    click("present")
    expect(page.locator("body")).to_have_class("week14 classroom")
    expect(page.locator(".toc")).not_to_be_visible()
    click("exit-class")
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), "Horizontal page overflow"
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        for engine in [p.chromium, p.firefox]:
            browser = engine.launch()
            try:
                run(browser)
                print(engine.name + ": smoke checks passed")
            finally:
                browser.close()
