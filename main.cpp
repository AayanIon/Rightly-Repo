// Rightly - consumer dispute navigator (C++ web server)
//
//   Browser  --->  /api/extract   AI turns a story into structured facts (optional)
//            --->  /api/analyze   RULES ENGINE (rules.hpp) decides: coverage, deadline,
//                                 forum, fee, evidence score, roadmap, documents
//            --->  /api/directory searchable list of helpers
//
// The AI never makes a legal decision. It only reads the story and (optionally)
// polishes the wording of the facts section in the drafts.

#include "httplib.h"
#include "json.hpp"
#include "rules.hpp"

#include <atomic>
#include <cstdio>
#include <cstdlib>
#include <ctime>
#include <fstream>
#include <iostream>
#include <sstream>

#ifdef _WIN32
#define popen _popen
#define pclose _pclose
#endif

using json = nlohmann::json;
using std::string;

// ---------- small helpers ----------
static string readFile(const string& path) {
    std::ifstream f(path, std::ios::binary);
    if (!f) return "";
    std::stringstream ss;
    ss << f.rdbuf();
    return ss.str();
}
static void writeFile(const string& path, const string& content) {
    std::ofstream f(path, std::ios::binary);
    f << content;
}
static string lower(string s) {
    for (char& c : s) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    return s;
}
static string dumpSafe(const json& j) { return j.dump(-1, ' ', false, json::error_handler_t::replace); }
static json loadJson(const string& path, bool wantObject = false) {
    json j = json::parse(readFile(path), nullptr, false);
    if (j.is_discarded()) return wantObject ? json::object() : json::array();
    return j;
}
static string todayString() {
    std::time_t t = std::time(nullptr);
    std::tm* lt = std::localtime(&t);
    char b[40];
    std::snprintf(b, sizeof b, "%04d-%02d-%02d", lt->tm_year + 1900, lt->tm_mon + 1, lt->tm_mday);
    return b;
}
static void reply(httplib::Response& res, int status, const json& j) {
    res.status = status;
    res.set_content(dumpSafe(j), "application/json");
}

// ---------- AI call (through curl, so no extra libraries are needed) ----------
static std::atomic<int> counter{0};

static bool aiConfigured(const json& cfg) {
    string key = cfg.value("api_key", "");
    return !key.empty() && key.find("PASTE_") != 0;
}

static string callAI(const json& cfg, const json& messages, string& err) {
    if (!aiConfigured(cfg)) { err = "No API key set in config.json."; return ""; }
    string provider = lower(cfg.value("provider", "groq"));
    string url = provider == "openai" ? "https://api.openai.com/v1/chat/completions"
                                      : "https://api.groq.com/openai/v1/chat/completions";
    json body = {{"model", cfg.value("model", "openai/gpt-oss-120b")}, {"messages", messages}, {"temperature", 0.2}};

    int id = ++counter;  // temp files keep the key and text off the command line
    string hdr = "tmp_hdr_" + std::to_string(id) + ".txt", bod = "tmp_body_" + std::to_string(id) + ".json";
    writeFile(hdr, "Content-Type: application/json\nAuthorization: Bearer " + cfg.value("api_key", "") + "\n");
    writeFile(bod, dumpSafe(body));
    string cmd = "curl -s -m 90 -X POST \"" + url + "\" -H \"@" + hdr + "\" --data-binary \"@" + bod + "\"";
    string output;
    if (FILE* p = popen(cmd.c_str(), "r")) {
        char buf[4096];
        size_t n;
        while ((n = fread(buf, 1, sizeof buf, p)) > 0) output.append(buf, n);
        pclose(p);
    }
    std::remove(hdr.c_str());
    std::remove(bod.c_str());

    if (output.empty()) { err = "Could not reach the AI service. Check your internet connection and that curl works."; return ""; }
    json r = json::parse(output, nullptr, false);
    if (r.is_discarded()) { err = "The AI service sent an unreadable reply."; return ""; }
    if (r.contains("error")) { err = "AI service error: " + r["error"].value("message", "unknown"); return ""; }
    try { return r["choices"][0]["message"]["content"].get<string>(); }
    catch (...) { err = "Unexpected AI reply format."; return ""; }
}

// pull the first {...} object out of an AI reply (it may add code fences)
static json extractJsonObject(const string& text) {
    size_t a = text.find('{'), b = text.rfind('}');
    if (a == string::npos || b == string::npos || b < a) return json();
    return json::parse(text.substr(a, b - a + 1), nullptr, false);
}

int main() {
    json cfg = loadJson("config.json", true);
    // Hosting: secrets and the port can come from environment variables instead of config.json.
    if (const char* k = std::getenv("RIGHTLY_API_KEY")) cfg["api_key"] = k;
    if (const char* pr = std::getenv("RIGHTLY_PROVIDER")) cfg["provider"] = pr;
    if (const char* md = std::getenv("RIGHTLY_MODEL")) cfg["model"] = md;
    int port = cfg.value("port", 8080);
    if (const char* pt = std::getenv("PORT")) port = std::atoi(pt);
    string host = std::getenv("RIGHTLY_HOST") ? std::getenv("RIGHTLY_HOST") : "127.0.0.1";

    httplib::Server svr;
    svr.set_mount_point("/", "./public");
    svr.set_payload_max_length(200000);  // refuse huge uploads

    svr.Get("/api/info", [&](const httplib::Request&, httplib::Response& res) {
        reply(res, 200, {{"jurisdiction", cfg.value("jurisdiction", "India")}, {"ai_enabled", aiConfigured(cfg)},
                         {"categories", [] { json c = json::array(); for (const cp::Cat& k : cp::CATS) c.push_back({{"key", k.key}, {"label", k.label}}); return c; }()},
                         {"evidence_items", [] { json e = json::array(); for (const cp::EvItem& k : cp::EV) e.push_back({{"key", k.key}, {"label", k.label}}); return e; }()}});
    });

    svr.Get("/api/directory", [&](const httplib::Request& req, httplib::Response& res) {
        string q = lower(req.get_param_value("q"));
        json all = json::array();
        for (const char* file : {"lawyers.json", "resources.json"})
            for (const auto& e : loadJson(file))
                if (q.empty() || lower(dumpSafe(e)).find(q) != string::npos) all.push_back(e);
        reply(res, 200, all);
    });

    // ---- the story -> facts step (AI used ONLY to read the text) ----
    svr.Post("/api/extract", [&](const httplib::Request& req, httplib::Response& res) {
        try {
            json in = json::parse(req.body, nullptr, false);
            string story = (in.is_object() && in.contains("story") && in["story"].is_string()) ? in["story"].get<string>() : "";
            if (story.size() < 15) return reply(res, 400, {{"error", "Please write a few sentences about what happened."}});
            if (story.size() > 4000) story.resize(4000);
            if (!aiConfigured(cfg)) return reply(res, 400, {{"error", "The AI is not set up (no API key in config.json). Please fill in the form by hand."}});

            string today = todayString();
            string sys =
                "You extract facts for a consumer complaint in India. Reply with ONE JSON object only: no markdown, no explanation.\n"
                "Keys: category (one of defective_product, deficient_service, refund_refused, nondelivery, misleading_ad, payment_fraud), "
                "product (string), seller (string), online (true/false), purpose (personal, livelihood or business), "
                "amount_paid (number in rupees, 0 if not stated), claim_amount (number, 0 if not stated), "
                "purchase_date (YYYY-MM-DD or empty string), problem_date (YYYY-MM-DD or empty string), issue (one short sentence), "
                "complained_to_seller (true/false), complaint_date (YYYY-MM-DD or empty string), "
                "evidence (object of true/false for: invoice, payment_proof, seller_comms, defect_media, ad_listing, warranty, written_complaint, expert_report; "
                "true ONLY if the person says they have it).\n"
                "Today is " + today + ". Work out relative dates such as 'last month' from today. Never guess: use an empty string, 0 or false when something is not stated.";
            json messages = json::array({{{"role", "system"}, {"content", sys}}, {{"role", "user"}, {"content", story}}});
            string err;
            string text = callAI(cfg, messages, err);
            if (!err.empty()) return reply(res, 502, {{"error", err}});
            json facts = extractJsonObject(text);
            if (!facts.is_object()) return reply(res, 502, {{"error", "The AI did not return usable facts. Please fill in the form by hand."}});
            reply(res, 200, {{"facts", facts}});
        } catch (const std::exception& e) {
            reply(res, 500, {{"error", string("Server error: ") + e.what()}});
        }
    });

    // ---- the decision step (RULES ENGINE; optional AI polish of the facts wording only) ----
    svr.Post("/api/analyze", [&](const httplib::Request& req, httplib::Response& res) {
        try {
            json in = json::parse(req.body, nullptr, false);
            if (!in.is_object()) return reply(res, 400, {{"errors", json::array({"Bad request."})}});
            json kb = loadJson("knowledge.json", true);
            string today = todayString();
            string t = cp::str(in, "today");
            if (cp::parseDate(t) != cp::BAD_DATE) today = t;  // lets you demo any date

            json out = cp::analyze(in, today, kb);
            if (!out["errors"].empty()) return reply(res, 400, out);

            out["polished"] = false;
            string story = cp::str(in, "story");
            if (cp::flag(in, "polish") && story.size() >= 15 && aiConfigured(cfg)) {
                if (story.size() > 4000) story.resize(4000);
                json facts = in; facts.erase("story");
                string sys =
                    "Rewrite the facts below as numbered formal paragraphs for a consumer complaint in India. Write in the third person, calling the person 'the Complainant' "
                    "and the other side 'the Opposite Party'. Use ONLY the facts given. Do not add any date, amount, name or claim that is not given; where a detail is missing write [...]. "
                    "No legal arguments and no section numbers. Output plain text only: numbered paragraphs 1., 2., 3.";
                json messages = json::array({{{"role", "system"}, {"content", sys}},
                                             {{"role", "user"}, {"content", "FACTS (JSON):\n" + dumpSafe(facts) + "\n\nPERSON'S OWN WORDS:\n" + story}}});
                string err, text = callAI(cfg, messages, err);
                if (err.empty() && text.size() > 20) {
                    out = cp::analyze(in, today, kb, text);
                    out["polished"] = true;
                } else {
                    out["polish_error"] = err.empty() ? "The AI returned nothing usable. The standard wording was used." : err + " The standard wording was used.";
                }
            }
            reply(res, 200, out);
        } catch (const std::exception& e) {
            reply(res, 500, {{"errors", json::array({string("Server error: ") + e.what()})}});
        }
    });

    std::cout << "Rightly running. Open http://localhost:" << port << " in your browser.\n"
              << "AI features: " << (aiConfigured(cfg) ? "ON" : "OFF (add your key to config.json; the rules engine works without it)") << "\n"
              << "Press Ctrl+C to stop.\n";
    if (!svr.listen(host.c_str(), port)) {
        std::cerr << "Could not start on port " << port << ". Is another program using it?\n";
        return 1;
    }
    return 0;
}
