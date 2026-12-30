// tests.cpp - automated tests for the Rightly rules engine.
// Build and run:   g++ -std=c++17 tests.cpp -o tests   then   ./tests
#include <fstream>
#include <iostream>
#include <sstream>
#include "rules.hpp"
using namespace cp;

static int passed = 0, failed = 0;
#define CHECK(cond, name) do { if (cond) { ++passed; } else { ++failed; std::cout << "FAIL: " << name << "\n"; } } while (0)

static json loadKb() {
    std::ifstream f("knowledge.json");
    std::stringstream ss; ss << f.rdbuf();
    return json::parse(ss.str(), nullptr, false);
}

// a typical valid case; tests change one field at a time
static json baseCase() {
    return json{{"category", "defective_product"}, {"product", "Mobile phone"}, {"seller", "ABC Mobiles"}, {"online", false},
                {"purpose", "personal"}, {"amount_paid", 30000}, {"claim_amount", 30000}, {"purchase_date", "2026-11-01"},
                {"problem_date", "2026-11-10"}, {"issue", "The screen stopped working."}, {"complained_to_seller", false},
                {"name", "Asha"}, {"city", "Bengaluru"}, {"evidence", json::object()}};
}

int main() {
    json kb = loadKb();
    CHECK(kb.is_object() && kb.size() >= 10, "knowledge.json loads");

    // ---- dates
    CHECK(parseDate("2026-02-29") == BAD_DATE, "2026 is not a leap year");
    CHECK(parseDate("2028-02-29") != BAD_DATE, "2028 is a leap year");
    CHECK(parseDate("2026-13-01") == BAD_DATE, "month 13 rejected");
    CHECK(parseDate("26-01-01") == BAD_DATE, "bad format rejected");
    CHECK(fmtDate(parseDate("2026-12-27")) == "2026-12-27", "date round trip");
    CHECK(parseDate("2026-12-28") - parseDate("2026-12-27") == 1, "consecutive days");
    CHECK(fmtDate(addYears(parseDate("2028-02-29"), 2)) == "2030-02-28", "29 Feb plus 2 years");
    CHECK(fmtDate(addYears(parseDate("2025-01-10"), 2)) == "2027-01-10", "plus 2 years");

    // ---- money
    CHECK(inr(1234567) == "Rs 12,34,567", "Indian grouping lakh");
    CHECK(inr(999) == "Rs 999", "small amount");
    CHECK(inr(50000) == "Rs 50,000", "five digits");

    // ---- forum thresholds (based on amount PAID)
    CHECK(forumTier(5000000) == "district", "Rs 50 lakh is District");
    CHECK(forumTier(5000001) == "state", "just above Rs 50 lakh is State");
    CHECK(forumTier(20000000) == "state", "Rs 2 crore is State");
    CHECK(forumTier(20000001) == "national", "above Rs 2 crore is National");

    // ---- fees (Rule 7(2) table)
    CHECK(filingFee(500000) == 0, "fee up to 5 lakh is nil");
    CHECK(filingFee(500001) == 200, "fee just above 5 lakh");
    CHECK(filingFee(1000000) == 200, "fee at 10 lakh");
    CHECK(filingFee(5000000) == 1000, "fee at 50 lakh");
    CHECK(filingFee(5000001) == 2000, "fee just above 50 lakh");
    CHECK(filingFee(20000000) == 2500, "fee at 2 crore");
    CHECK(filingFee(20000001) == 3000, "fee just above 2 crore");
    CHECK(filingFee(100000001) == 7500, "fee above 10 crore");

    // ---- limitation
    CHECK(fmtDate(limitationDate(parseDate("2025-01-10"))) == "2027-01-10", "limitation date");

    // ---- evidence score
    CHECK(evidenceScore(json::object())["score"] == 0, "no evidence scores 0");
    json all = json::object();
    for (const EvItem& e : EV) all[e.key] = true;
    CHECK(evidenceScore(all)["score"] == 100, "all evidence scores 100");
    CHECK(evidenceScore(json{{"invoice", true}, {"payment_proof", true}})["score"] == 35, "partial evidence");
    CHECK(evidenceScore(all)["level"] == "strong", "level strong");
    CHECK(evidenceScore(json::object())["level"] == "weak", "level weak");

    // ---- full analysis of a normal case
    json r = analyze(baseCase(), "2026-12-27", kb);
    CHECK(r["errors"].empty(), "valid case has no errors");
    CHECK(r["coverage"]["status"] == "covered", "personal purchase is covered");
    CHECK(r["forum"]["tier"] == "district", "Rs 30,000 goes to District");
    CHECK(r["fee"]["amount"] == 0, "Rs 30,000 has nil fee");
    CHECK(r["limitation"]["deadline"] == "2028-11-10", "deadline = problem date + 2 years");
    CHECK(r["limitation"]["status"] == "ok", "plenty of time");
    CHECK(r["mode"] == "normal", "normal plan");
    CHECK(r["roadmap"].size() >= 5, "roadmap has steps");
    CHECK(r["documents"]["legal_notice"].get<string>().find("Rs 30,000") != string::npos, "notice mentions the amount");
    CHECK(r["ics"].get<string>().find("BEGIN:VEVENT") != string::npos, "calendar has events");

    // ---- coverage rules
    json b = baseCase(); b["purpose"] = "business";
    CHECK(analyze(b, "2026-12-27", kb)["coverage"]["status"] == "not_covered", "business purchase not covered");
    b = baseCase(); b["purpose"] = "livelihood";
    CHECK(analyze(b, "2026-12-27", kb)["coverage"]["status"] == "covered", "livelihood use is covered");
    b = baseCase(); b["amount_paid"] = 0;
    CHECK(analyze(b, "2026-12-27", kb)["coverage"]["status"] == "not_covered", "free service not covered");
    b = baseCase(); b["category"] = "payment_fraud";
    CHECK(analyze(b, "2026-12-27", kb)["coverage"]["status"] == "check", "payment fraud flagged");
    CHECK(!analyze(b, "2026-12-27", kb)["notes"].empty(), "fraud gets an urgent note");

    // ---- big amounts
    b = baseCase(); b["amount_paid"] = 7500000; b["claim_amount"] = 100000;
    CHECK(analyze(b, "2026-12-27", kb)["forum"]["tier"] == "state", "forum uses amount paid, not claim");

    // ---- deadlines
    b = baseCase(); b["purchase_date"] = "2024-01-01"; b["problem_date"] = "2024-01-05";
    r = analyze(b, "2026-12-27", kb);
    CHECK(r["limitation"]["status"] == "expired" && r["mode"] == "expired", "expired case detected");
    b = baseCase(); b["purchase_date"] = "2025-01-20"; b["problem_date"] = "2025-01-20";
    r = analyze(b, "2026-12-27", kb);   // 24 days left
    CHECK(r["limitation"]["status"] == "urgent" && r["mode"] == "urgent", "urgent case compresses the plan");
    bool fileBeforeDeadline = false;
    for (const json& e : r["roadmap"]) if (e["tag"] == "file") fileBeforeDeadline = e["date"].get<string>() < r["limitation"]["deadline"].get<string>();
    CHECK(fileBeforeDeadline, "urgent plan files before the deadline");

    // ---- validation
    b = baseCase(); b["purchase_date"] = "2027-05-01";
    CHECK(!analyze(b, "2026-12-27", kb)["errors"].empty(), "future purchase rejected");
    b = baseCase(); b["problem_date"] = "2026-10-01";
    CHECK(!analyze(b, "2026-12-27", kb)["errors"].empty(), "problem before purchase rejected");
    b = baseCase(); b["category"] = "nonsense";
    CHECK(!analyze(b, "2026-12-27", kb)["errors"].empty(), "unknown category rejected");

    // ---- cite or refuse: every source id used must exist in the knowledge base
    b = baseCase(); b["online"] = true; b["category"] = "payment_fraud";
    r = analyze(b, "2026-12-27", kb);
    int missing = 0;
    std::vector<const json*> whys = {&r["coverage"]["why"], &r["limitation"]["why"], &r["forum"]["why"], &r["fee"]["why"],
                                     &r["evidence"]["why"], &r["compensation"]["why"], &r["roadmap_why"]};
    for (const json* w : whys) for (const json& x : *w) if (x["source"].contains("missing")) ++missing;
    for (const json& n : r["notes"]) if (n["source"].contains("missing")) ++missing;
    CHECK(missing == 0, "every cited source exists in knowledge.json");

    std::cout << passed << " passed, " << failed << " failed\n";
    return failed == 0 ? 0 : 1;
}
