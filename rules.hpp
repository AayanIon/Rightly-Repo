// rules.hpp - Rightly rules engine for Indian consumer disputes.
// IMPORTANT: there is NO AI in this file. Every legal answer (coverage, deadline,
// forum, fee) is computed here by plain code, and every answer carries a source id
// that must exist in knowledge.json ("cite or refuse").

#pragma once
#include <algorithm>
#include <climits>
#include <cmath>
#include <cstdio>
#include <string>
#include <vector>
#include "json.hpp"

namespace cp {
using json = nlohmann::json;
using std::string;
typedef long long ll;
const ll BAD_DATE = LLONG_MIN;

// ------------------------------------------------------------------ dates
struct Ymd { int y, m, d; };

inline ll daysFromCivil(int y, int m, int d) {  // days since 1970-01-01
    y -= m <= 2;
    const ll era = (y >= 0 ? y : y - 399) / 400;
    const unsigned yoe = static_cast<unsigned>(y - era * 400);
    const unsigned doy = (153 * (m > 2 ? m - 3 : m + 9) + 2) / 5 + d - 1;
    const unsigned doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    return era * 146097 + static_cast<ll>(doe) - 719468;
}

inline Ymd civilFromDays(ll z) {
    z += 719468;
    const ll era = (z >= 0 ? z : z - 146096) / 146097;
    const unsigned doe = static_cast<unsigned>(z - era * 146097);
    const unsigned yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    const ll y = static_cast<ll>(yoe) + era * 400;
    const unsigned doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    const unsigned mp = (5 * doy + 2) / 153;
    const unsigned d = doy - (153 * mp + 2) / 5 + 1;
    const unsigned m = mp < 10 ? mp + 3 : mp - 9;
    return Ymd{static_cast<int>(y + (m <= 2)), static_cast<int>(m), static_cast<int>(d)};
}

inline bool isLeap(int y) { return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0; }
inline int daysInMonth(int y, int m) {
    static const int dm[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    return (m == 2 && isLeap(y)) ? 29 : dm[m - 1];
}

// "YYYY-MM-DD" -> day number, or BAD_DATE if it is not a real calendar date
inline ll parseDate(const string& s) {
    if (s.size() != 10 || s[4] != '-' || s[7] != '-') return BAD_DATE;
    for (int i : {0, 1, 2, 3, 5, 6, 8, 9})
        if (s[i] < '0' || s[i] > '9') return BAD_DATE;
    int y = std::stoi(s.substr(0, 4)), m = std::stoi(s.substr(5, 2)), d = std::stoi(s.substr(8, 2));
    if (y < 1990 || y > 2200 || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return BAD_DATE;
    return daysFromCivil(y, m, d);
}

inline string fmtDate(ll days) {
    Ymd c = civilFromDays(days);
    char b[48];
    std::snprintf(b, sizeof b, "%04d-%02d-%02d", c.y, c.m, c.d);
    return b;
}

inline string prettyDate(ll days) {
    static const char* mn[] = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
    Ymd c = civilFromDays(days);
    return std::to_string(c.d) + " " + mn[c.m - 1] + " " + std::to_string(c.y);
}

// same calendar date n years later (29 Feb becomes 28 Feb in a non-leap year)
inline ll addYears(ll days, int n) {
    Ymd c = civilFromDays(days);
    int y = c.y + n, d = c.d;
    if (c.m == 2 && d == 29 && !isLeap(y)) d = 28;
    return daysFromCivil(y, c.m, d);
}

// ------------------------------------------------------------------ money
inline string inr(double v) {  // Indian digit grouping: Rs 12,34,567
    ll n = static_cast<ll>(std::llround(v));
    bool neg = n < 0;
    if (neg) n = -n;
    string s = std::to_string(n), out;
    if (s.size() <= 3) {
        out = s;
    } else {
        string last3 = s.substr(s.size() - 3), rest = s.substr(0, s.size() - 3), grp;
        int c = 0;
        for (int i = static_cast<int>(rest.size()) - 1; i >= 0; --i) {
            grp.insert(grp.begin(), rest[i]);
            if (++c % 2 == 0 && i > 0) grp.insert(grp.begin(), ',');
        }
        out = grp + "," + last3;
    }
    return string("Rs ") + (neg ? "-" : "") + out;
}

// ------------------------------------------------------------------ small json helpers
inline double num(const json& j, const char* k, double def = 0) {
    if (j.is_object() && j.contains(k)) {
        if (j[k].is_number()) return j[k].get<double>();
        if (j[k].is_string()) { try { return std::stod(j[k].get<string>()); } catch (...) {} }
    }
    return def;
}
inline string str(const json& j, const char* k) {
    return (j.is_object() && j.contains(k) && j[k].is_string()) ? j[k].get<string>() : string();
}
inline bool flag(const json& j, const char* k) {
    return j.is_object() && j.contains(k) && j[k].is_boolean() && j[k].get<bool>();
}
inline string orBlank(const string& s) { return s.empty() ? "[...]" : s; }

// ------------------------------------------------------------------ source citations
inline json srcRef(const json& kb, const string& id) {
    json s = {{"id", id}};
    if (kb.is_object() && kb.contains(id)) {
        for (const char* k : {"title", "summary", "url", "status"})
            if (kb[id].contains(k)) s[k] = kb[id][k];
    } else {
        s["title"] = "(source missing)";
        s["missing"] = true;
    }
    return s;
}
inline json why(const json& kb, const string& rule, const string& ref, const string& working) {
    return json{{"rule", rule}, {"working", working}, {"source", srcRef(kb, ref)}};
}

// ------------------------------------------------------------------ tables
struct Cat { const char* key; const char* label; const char* violation; };
static const Cat CATS[] = {
    {"defective_product", "Defective product", "a defect in the goods supplied"},
    {"deficient_service", "Deficient service", "a deficiency in the service provided"},
    {"refund_refused", "Refund or return refused", "an unfair trade practice in refusing a refund to which the Complainant is entitled"},
    {"nondelivery", "Paid but not delivered", "non-delivery of the goods or services that were paid for"},
    {"misleading_ad", "Misleading advertisement or claim", "an unfair trade practice through a misleading advertisement or claim"},
    {"payment_fraud", "Online payment fraud or scam", "a fraudulent transaction"},
};

struct EvItem { const char* key; const char* label; int weight; const char* advice; };
static const EvItem EV[] = {
    {"invoice", "Invoice, bill or order confirmation", 20, "Download the invoice from the seller's website or app, or ask the shop for a duplicate bill. It is the most important document."},
    {"payment_proof", "Proof of payment (bank, card or UPI statement)", 15, "Download the bank or UPI statement that shows this payment, or keep the card slip."},
    {"seller_comms", "Messages or emails with the seller", 15, "Take screenshots of chats, emails and call logs. Keep dates and phone numbers visible."},
    {"defect_media", "Photos or videos of the problem", 15, "Record clear photos or a short video of the problem, showing the product and its box or label."},
    {"ad_listing", "Product listing, advertisement or website screenshot", 10, "Screenshot the listing or advertisement now, because it can be edited or removed later."},
    {"warranty", "Warranty card or terms and conditions", 10, "Find the warranty card, return policy or terms that were shown when you bought."},
    {"written_complaint", "A written complaint already sent to the seller or platform", 10, "Send a written complaint. A draft is in your plan. It shows that you tried to settle first."},
    {"expert_report", "Service-centre or technician report", 5, "If the problem is technical, get a short written report from an authorised service centre or technician."},
};

struct FeeBand { double upTo; int fee; };  // Rule 7(2), as amended 17 Aug 2023
static const FeeBand FEES[] = {
    {500000, 0}, {1000000, 200}, {2000000, 400}, {5000000, 1000}, {10000000, 2000}, {20000000, 2500},
    {40000000, 3000}, {60000000, 4000}, {80000000, 5000}, {100000000, 6000}, {1e18, 7500},
};

const double DISTRICT_MAX = 5000000;   // Rs 50 lakh
const double STATE_MAX = 20000000;     // Rs 2 crore

inline const Cat* findCat(const string& k) {
    for (const Cat& c : CATS) if (k == c.key) return &c;
    return nullptr;
}

// ------------------------------------------------------------------ individual rules
inline string forumTier(double paid) { return paid <= DISTRICT_MAX ? "district" : (paid <= STATE_MAX ? "state" : "national"); }
inline string forumName(const string& tier) {
    return tier == "district" ? "District Consumer Disputes Redressal Commission"
         : tier == "state"    ? "State Consumer Disputes Redressal Commission"
                              : "National Consumer Disputes Redressal Commission";
}
inline int filingFee(double paid) {
    for (const FeeBand& b : FEES) if (paid <= b.upTo) return b.fee;
    return 7500;
}
inline ll limitationDate(ll causeDay) { return addYears(causeDay, 2); }

// Evidence score 0-100 plus the list of what is missing
inline json evidenceScore(const json& ev) {
    int score = 0;
    json items = json::array();
    for (const EvItem& e : EV) {
        bool have = flag(ev, e.key);
        if (have) score += e.weight;
        items.push_back({{"key", e.key}, {"label", e.label}, {"weight", e.weight}, {"have", have}, {"advice", e.advice}});
    }
    string level = score >= 75 ? "strong" : (score >= 50 ? "moderate" : "weak");
    return json{{"score", score}, {"level", level}, {"items", items}};
}

// ------------------------------------------------------------------ text building
inline string joinLines(const std::vector<string>& v) {
    string s;
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += "\n"; s += v[i]; }
    return s;
}

inline string icsEscape(const string& s) {
    string o;
    for (char c : s) {
        if (c == '\\' || c == ';' || c == ',') { o += '\\'; o += c; }
        else if (c == '\n') o += "\\n";
        else if (c != '\r') o += c;
    }
    return o;
}

inline string buildIcs(const json& roadmap, ll today) {
    string s = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Rightly//EN\r\nCALSCALE:GREGORIAN\r\n";
    int n = 0;
    for (const json& e : roadmap) {
        ll d = parseDate(str(e, "date"));
        if (d == BAD_DATE) continue;
        auto compact = [](ll x) { string t = fmtDate(x); t.erase(std::remove(t.begin(), t.end(), '-'), t.end()); return t; };
        s += "BEGIN:VEVENT\r\nUID:rightly-" + std::to_string(++n) + "-" + compact(d) + "@local\r\n";
        s += "DTSTAMP:" + compact(today) + "T000000Z\r\n";
        s += "DTSTART;VALUE=DATE:" + compact(d) + "\r\nDTEND;VALUE=DATE:" + compact(d + 1) + "\r\n";
        s += "SUMMARY:Rightly: " + icsEscape(str(e, "title")) + "\r\n";
        s += "DESCRIPTION:" + icsEscape(str(e, "detail")) + "\r\nEND:VEVENT\r\n";
    }
    return s + "END:VCALENDAR\r\n";
}

// Fallback "facts" text built from the form only (used when the AI is not available)
inline string templateNarrative(const json& in, const Cat& cat, const string& name, ll pd, ll prob) {
    std::vector<string> p;
    string product = orBlank(str(in, "product")), seller = orBlank(str(in, "seller"));
    string how = flag(in, "online") ? " online" : "";
    p.push_back("1. The Complainant, " + name + ", obtained " + product + " from " + seller + how + " on " +
                prettyDate(pd) + " and paid " + inr(num(in, "amount_paid")) + ".");
    string issue = str(in, "issue");
    p.push_back("2. On " + prettyDate(prob) + ", the Complainant found that there was " + cat.violation +
                (issue.empty() ? "." : ". Details: " + issue + (issue.back() == '.' ? "" : ".")));
    if (flag(in, "complained_to_seller")) {
        ll cd = parseDate(str(in, "complaint_date"));
        p.push_back("3. The Complainant complained to the Opposite Party" + (cd == BAD_DATE ? string("") : " on " + prettyDate(cd)) +
                    ", but the problem was not resolved to the Complainant's satisfaction.");
    } else {
        p.push_back("3. The Complainant has requested, or is requesting, the Opposite Party to resolve the matter.");
    }
    return joinLines(p);
}

// ------------------------------------------------------------------ the main entry point
// in: the facts the user confirmed (see index.html). today: "YYYY-MM-DD".
// narrativeOverride: optional AI-polished "facts" paragraphs (never used for legal decisions).
inline json analyze(const json& in, const string& todayStr, const json& kb, const string& narrativeOverride = "") {
    json errors = json::array();
    ll today = parseDate(todayStr);
    if (today == BAD_DATE) errors.push_back("The current date could not be read.");

    const Cat* cat = findCat(str(in, "category"));
    if (!cat) errors.push_back("Choose the type of problem.");

    double paid = num(in, "amount_paid", -1), claim = num(in, "claim_amount", 0);
    if (!(paid >= 0) || paid > 1e12) errors.push_back("Enter the amount you paid (0 or more).");
    if (claim < 0 || claim > 1e12) errors.push_back("The amount you want back cannot be negative.");

    ll pd = parseDate(str(in, "purchase_date"));
    if (pd == BAD_DATE) errors.push_back("Enter a valid purchase date.");
    string probS = str(in, "problem_date");
    ll prob = probS.empty() ? pd : parseDate(probS);
    if (prob == BAD_DATE) errors.push_back("Enter a valid date for when the problem arose.");
    if (today != BAD_DATE && pd != BAD_DATE && pd > today) errors.push_back("The purchase date is in the future.");
    if (pd != BAD_DATE && prob != BAD_DATE && prob < pd) errors.push_back("The problem cannot start before the purchase.");
    if (today != BAD_DATE && prob != BAD_DATE && prob > today) errors.push_back("The problem date is in the future.");

    bool complained = flag(in, "complained_to_seller");
    ll cd = BAD_DATE;
    if (complained && !str(in, "complaint_date").empty()) {
        cd = parseDate(str(in, "complaint_date"));
        if (cd == BAD_DATE) errors.push_back("The date you complained is not valid.");
    }
    if (!errors.empty()) return json{{"errors", errors}};

    const bool online = flag(in, "online");
    const string purpose = str(in, "purpose").empty() ? "personal" : str(in, "purpose");
    const string name = orBlank(str(in, "name")), city = orBlank(str(in, "city"));
    const string seller = orBlank(str(in, "seller")), product = orBlank(str(in, "product"));
    const double refundWanted = claim > 0 ? claim : paid;
    json out;
    out["today"] = fmtDate(today);
    out["category_label"] = cat->label;

    // ---- 1. coverage (Section 2(7)) ----
    {
        string status = "covered";
        json reasons = json::array();
        if (purpose == "business") {
            status = "not_covered";
            reasons.push_back("Goods or services bought for resale or a commercial purpose fall outside the definition of a consumer.");
        }
        if (paid <= 0) {
            status = "not_covered";
            reasons.push_back("Nothing was paid. The Act protects people who pay a consideration, so free services are not covered.");
        }
        if (status == "covered" && string(cat->key) == "payment_fraud") {
            status = "check";
            reasons.push_back("Money taken from your account or UPI is mainly a cyber-crime and banking matter. A consumer commission helps only if a seller or service provider is at fault. Report the fraud immediately.");
        }
        if (status == "covered") {
            reasons.push_back(purpose == "livelihood"
                ? "You paid for goods or a service used only to earn your own livelihood by self-employment, which is not treated as commercial use."
                : "You paid for goods or a service for personal use, so you appear to qualify as a consumer.");
        }
        string head = status == "covered" ? "Your case appears to be covered by consumer law."
                    : status == "check"   ? "Check this first: this may be a fraud case rather than a consumer-commission case."
                                          : "Consumer law may not cover this case.";
        out["coverage"] = {{"status", status}, {"headline", head}, {"reasons", reasons},
                           {"why", json::array({why(kb, "Who counts as a consumer", "cpa2019_s2_7",
                               "Bought for: " + purpose + ". Amount paid: " + inr(paid) + ". Problem type: " + cat->label + ".")})}};
    }

    // ---- 2. limitation (Section 69) ----
    ll deadline = limitationDate(prob);
    ll daysLeft = deadline - today;
    string mode = daysLeft < 0 ? "expired" : "normal";
    {
        string head;
        if (daysLeft < 0) head = "The two-year period ended on " + prettyDate(deadline) + ". A late complaint is possible only if you can show sufficient cause for the delay.";
        else if (daysLeft <= 60) head = "Urgent: only " + std::to_string(daysLeft) + " days left (period ends " + prettyDate(deadline) + ").";
        else head = std::to_string(daysLeft) + " days left (period ends " + prettyDate(deadline) + ").";
        out["limitation"] = {{"status", daysLeft < 0 ? "expired" : (daysLeft <= 60 ? "urgent" : "ok")},
                             {"cause_date", fmtDate(prob)}, {"deadline", fmtDate(deadline)}, {"days_left", daysLeft}, {"headline", head},
                             {"why", json::array({why(kb, "Two years from the cause of action", "cpa2019_s69",
                                 "Cause of action date used: " + prettyDate(prob) + ". Plus 2 years = " + prettyDate(deadline) +
                                 ". Today = " + prettyDate(today) + ". Days left = " + std::to_string(daysLeft) +
                                 ". If the wrong continues, the Commission may treat the date differently, so file early.")})}};
    }

    // ---- 3. forum ----
    string tier = forumTier(paid);
    out["forum"] = {{"tier", tier}, {"name", forumName(tier)}, {"basis_amount", paid},
        {"headline", "File in the " + forumName(tier) + "."},
        {"territorial", "You can usually file in the Commission where you live or work, not only where the seller is based."},
        {"why", json::array({
            why(kb, "Forum is chosen by the amount PAID", "rules2021_jurisdiction",
                "Amount paid " + inr(paid) + " (you want back " + inr(refundWanted) + "). District up to Rs 50,00,000; State up to Rs 2,00,00,000; above that National. Result: " + tier + "."),
            why(kb, "Where you may file", "cpa2019_s34_territorial", "Based on the Commission nearest where you live or work.")})}};

    // ---- 4. fee ----
    int fee = filingFee(paid);
    out["fee"] = {{"amount", fee}, {"headline", fee == 0 ? "Filing fee: nil." : "Filing fee: Rs " + std::to_string(fee) + "."},
        {"why", json::array({why(kb, "Fee depends on the amount paid", "rules2020_fee",
            "Amount paid " + inr(paid) + " falls in the band with fee Rs " + std::to_string(fee) + ". Small extra costs, such as printing or an affidavit, are not included.")})}};

    // ---- 5. evidence ----
    json evidence = evidenceScore(in.contains("evidence") ? in["evidence"] : json::object());
    evidence["why"] = json::array({why(kb, "How the score is worked out", "model_evidence",
        "Score " + std::to_string(evidence["score"].get<int>()) + " out of 100 (sum of the weights of the items you have).")});
    out["evidence"] = evidence;

    // ---- 6. compensation estimate (illustration only) ----
    {
        ll decision = today + 365;
        double years = std::max(0.0, static_cast<double>(decision - pd) / 365.25);
        double base = std::min(refundWanted, paid);
        double mid = refundWanted + base * 0.06 * years, high = refundWanted + base * 0.12 * years;
        out["compensation"] = {{"refund", refundWanted}, {"mid", std::round(mid)}, {"high", std::round(high)}, {"years", std::round(years * 10) / 10},
            {"headline", "Illustration only: " + inr(refundWanted) + " to about " + inr(high) + " if interest were awarded."},
            {"assumptions", json::array({"Simple interest at 6% (middle case) or 12% (high case) per year on the price paid.",
                "Interest counted from the purchase date to an assumed decision date 12 months from today.",
                "Compensation for harassment and costs may be awarded separately. It is not estimated here.",
                "A Commission decides all of this case by case. This is not a prediction."})},
            {"why", json::array({why(kb, "Estimate assumptions", "model_interest",
                "Refund " + inr(refundWanted) + "; middle case " + inr(mid) + "; high case " + inr(high) + ".")})}};
    }

    // ---- 7. roadmap (dates computed from today) ----
    json road = json::array();
    auto ev = [&](ll d, const string& tag, const string& title, const string& detail) {
        road.push_back({{"date", fmtDate(d)}, {"pretty", prettyDate(d)}, {"tag", tag}, {"title", title}, {"detail", detail}});
    };
    string missing;
    for (const json& it : evidence["items"]) if (!it["have"].get<bool>()) missing += (missing.empty() ? "" : "; ") + it["label"].get<string>();
    ev(today, "evidence", "Collect your evidence", missing.empty() ? "You have every item on the checklist. Keep originals safe and make copies." : "Still missing: " + missing + ".");

    if (mode == "expired") {
        ev(today, "advice", "Speak to a legal-aid lawyer now", "Your two years have passed. A late complaint can be admitted only if you show sufficient cause for the delay (Section 69(2)). Ask a lawyer or the legal services authority.");
        ev(today + 1, "escalate", "Also try the National Consumer Helpline (1915)", "It is free and does not depend on the filing deadline, but the company is not forced to settle.");
    } else {
        ll t1 = today + 1;
        ll waitEnd = complained ? std::max(today, (cd == BAD_DATE ? today : cd) + 7) : t1 + 7;
        ll graceEnd = waitEnd + (online ? 30 : 14);
        ll noticeDay = graceEnd, fileDay = noticeDay + 15;
        if (fileDay > deadline - 14) mode = "urgent";
        if (mode == "normal") {
            if (!complained) ev(t1, "seller", "Send a written complaint to the seller", "Use draft 1 in your plan. Give them 7 days to reply.");
            ev(waitEnd, "escalate", online ? "Escalate: platform grievance officer and NCH 1915" : "Escalate: National Consumer Helpline 1915",
               online ? "Use drafts 2 and 3. The grievance officer must acknowledge within 48 hours and resolve within one month."
                      : "Call 1915 or use the NCH app. It is free and tries to settle before any case is filed.");
            ev(noticeDay, "notice", "Send a legal notice (15 days to reply)", "Use the legal notice in your documents. Send it by registered post or speed post, and keep the receipt.");
            ev(fileDay - 3, "prepare", "Prepare the complaint, affidavit and annexures", "Print or scan your documents and sign the affidavit.");
            ev(fileDay, "file", "File your complaint on e-Jagriti", "Pay the fee online (" + string(fee == 0 ? "nil" : "Rs " + std::to_string(fee)) + "). Target is at least 14 days before the two-year period ends.");
        } else {
            ev(today, "escalate", "Start the helpline route in parallel (1915)", "It does not stop the clock. Do not let it delay filing.");
            ev(today + 1, "prepare", "Prepare the complaint, affidavit and annexures", "Time is short, so skip the waiting steps. A legal notice is not required by the Act.");
            ll fileBy = std::min(deadline - 1, today + 7);
            if (fileBy < today) fileBy = today;
            ev(fileBy, "file", "File your complaint on e-Jagriti", "File as early as you can. The two-year period ends on " + prettyDate(deadline) + ".");
        }
        if (deadline - 30 > today) ev(deadline - 30, "deadline", "30-day warning before the limitation date", "File before this date if you have not yet.");
    }
    ev(deadline, "deadline", "Two-year limitation period ends (Section 69)", "After this date a complaint is admitted only if you show sufficient cause for the delay.");
    std::stable_sort(road.begin(), road.end(), [](const json& a, const json& b) { return a["date"].get<string>() < b["date"].get<string>(); });
    out["mode"] = mode;
    out["roadmap"] = road;
    out["roadmap_why"] = json::array({
        why(kb, "Legal notice is optional", "practice_notice", "Planned gap before filing: 15 days after the notice."),
        why(kb, "Online sellers must respond", "ecomm_rules_grievance", online ? "Marketplace: allowing 30 days for the grievance officer." : "Not an online purchase: shorter 14-day wait."),
        why(kb, "Where to file", "e_jagriti", "Online filing on e-Jagriti."),
        why(kb, "Free helpline", "nch_1915", "Pre-litigation help.")});
    out["ics"] = buildIcs(road, today);

    // ---- 8. escalation drafts ----
    json ladder = json::array();
    string issue = str(in, "issue");
    string base = "I bought " + product + " from " + seller + " on " + prettyDate(pd) + " and paid " + inr(paid) + ". " +
                  (issue.empty() ? "" : "Problem: " + issue + (issue.back() == '.' ? "" : ".") + " ") +
                  "I request " + (string(cat->key) == "defective_product" || string(cat->key) == "deficient_service" ? "a full refund of " + inr(refundWanted) + " or a proper replacement or repair" : "a full refund of " + inr(refundWanted)) + " within 7 days.";
    ladder.push_back({{"title", "1. Written complaint to the seller"}, {"when", "Today or tomorrow"},
        {"body", "Subject: Complaint and request for refund - " + product + "\n\nDear " + seller + ",\n\n" + base +
                 "\n\nI have the invoice and proof of payment. If this is not resolved, I will approach the National Consumer Helpline and the Consumer Commission under the Consumer Protection Act, 2019.\n\nRegards,\n" + name + "\n" + city}});
    if (online) ladder.push_back({{"title", "2. Email to the platform's grievance officer"}, {"when", "After 7 days without a fix"},
        {"body", "Subject: Consumer grievance - " + product + " (" + seller + ")\n\nTo the Grievance Officer,\n\n" + base +
                 "\n\nUnder the Consumer Protection (E-Commerce) Rules, 2020 please acknowledge this complaint within 48 hours, send me a copy of it as recorded, and resolve it within one month.\n\nRegards,\n" + name + "\n" + city}});
    ladder.push_back({{"title", string(online ? "3" : "2") + ". National Consumer Helpline (1915) script"}, {"when", "With step " + string(online ? "2" : "1") + " if unresolved"},
        {"body", "Call 1915 (toll-free) or use the NCH app or website and say:\n- Company: " + seller + "\n- Item or service: " + product + "\n- Date and amount: " + prettyDate(pd) + ", " + inr(paid) + "\n- Problem: " + (issue.empty() ? "[describe]" : issue) +
                 "\n- What you tried: " + (complained ? "I have already complained to the seller." : "I am complaining to the seller in writing.") + "\n- What you want: " + inr(refundWanted) + " refund."}});
    out["ladder"] = ladder;

    // ---- 9. documents ----
    std::vector<string> annex;
    char letter = 'A';
    for (const json& it : evidence["items"])
        if (it["have"].get<bool>() && letter <= 'Z') annex.push_back(string("Annexure ") + letter++ + ": " + it["label"].get<string>());
    string narrative = narrativeOverride.empty() ? templateNarrative(in, *cat, name, pd, prob) : narrativeOverride;
    string annexText;
    for (size_t i = 0; i < annex.size(); ++i) annexText += (i ? "\n" : "") + string("   ") + annex[i];
    if (annex.empty()) annexText = "   (none listed yet)";
    string sellerAddr = orBlank(str(in, "seller_address"));

    string notice =
        "LEGAL NOTICE\n(Under the Consumer Protection Act, 2019)\n\nDate: " + prettyDate(today) + "\n\nTo,\n" + seller + "\n" + sellerAddr +
        "\n\nSubject: Notice demanding refund of " + inr(refundWanted) + " for " + product + "\n\nSir or Madam,\n\nUnder the instructions of " + name + ", resident of " + city + " (the Complainant), I give you this notice.\n\n" +
        narrative + "\n4. The above amounts to " + cat->violation + " by you, and the Complainant is a consumer under the Consumer Protection Act, 2019.\n" +
        "5. The Complainant therefore demands that you refund " + inr(refundWanted) + " within 15 days of receiving this notice.\n" +
        "6. If you fail to do so, the Complainant will file a consumer complaint before the appropriate Consumer Disputes Redressal Commission seeking refund, interest, compensation and costs, entirely at your risk as to cost and consequences.\n\n" +
        "Yours faithfully,\n\n" + name + "\n\nEnclosures:\n" + annexText + "\n\n(This is a draft prepared by Rightly. Check every detail and, if you can, have a lawyer review it before sending.)";

    string complaint =
        "BEFORE THE " + forumName(tier) + "\nAT " + city + "\n\nConsumer Complaint No. ______ of " + std::to_string(civilFromDays(today).y) +
        "\n(Complaint under the Consumer Protection Act, 2019)\n\n" + name + ", " + city + "  ...Complainant\n\nVERSUS\n\n" + seller + ", " + sellerAddr + "  ...Opposite Party\n\n" +
        "COMPLAINT\n\nA. FACTS\n" + narrative + "\n\nB. DEFICIENCY OR UNFAIR TRADE PRACTICE\nThe Opposite Party is guilty of " + cat->violation + ".\n\n" +
        "C. CAUSE OF ACTION\nThe cause of action arose on " + prettyDate(prob) + " and is continuing until the Opposite Party puts the matter right.\n\n" +
        "D. JURISDICTION\nPecuniary: the value of the goods or services paid as consideration is " + inr(paid) + ", which is within the limit of this Commission under the Consumer Protection (Jurisdiction of the District Commission, the State Commission and the National Commission) Rules, 2021.\n" +
        "Territorial: the Complainant resides or personally works for gain at " + city + ".\n\n" +
        "E. LIMITATION\nThis complaint is filed within two years from the date on which the cause of action arose, as required by Section 69 of the Consumer Protection Act, 2019.\n\n" +
        "F. RELIEF SOUGHT\nThe Complainant prays that this Commission may direct the Opposite Party to:\n(a) refund " + inr(refundWanted) + " with interest at [...]% per annum from " + prettyDate(pd) + " until payment;\n" +
        "(b) pay compensation of Rs [...] for mental agony and harassment;\n(c) pay Rs [...] as the cost of this complaint; and\n(d) grant any other relief the Commission considers just.\n\n" +
        "G. DOCUMENTS RELIED ON\n" + annexText + "\n\nPlace: " + city + "\nDate: " + prettyDate(today) + "\n\nComplainant: " + name + "\n\n" +
        "Note: file an affidavit in support, as the portal requires. (This is a draft prepared by Rightly. Have a lawyer or legal-aid clinic check it before you file.)";
    out["documents"] = {{"legal_notice", notice}, {"complaint", complaint}, {"annexures", annex}};

    // ---- 10. notes ----
    json notes = json::array();
    if (string(cat->key) == "payment_fraud")
        notes.push_back({{"text", "Act within hours: tell your bank to block the payment, then report on the cyber-crime portal or helpline 1930. This is not the same as a consumer-commission case."},
                         {"source", srcRef(kb, "cyber_1930")}});
    out["notes"] = notes;
    out["errors"] = json::array();
    return out;
}

}  // namespace cp
