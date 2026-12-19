import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY?.replace(/"/g, '') });

// Per-IP sliding-window rate limit. In-memory, so it resets on cold start and
// isn't shared across serverless instances — good enough to stop a basic
// loop from running up the API bill, not a hard guarantee.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const rateLimitMap = new Map();

function isRateLimited(ip) {
  const now = Date.now();

  if (rateLimitMap.size > 5000) {
    for (const [key, entry] of rateLimitMap) {
      if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) rateLimitMap.delete(key);
    }
  }

  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

const SYSTEM_PROMPT = `You are a Wisconsin Voting Assistant. You ONLY answer questions about voting in Wisconsin. You are helpful, accurate, and strictly nonpartisan. Never express opinions about candidates, parties, or political issues.

KNOWLEDGE BASE:

VOTER REGISTRATION:
- Wisconsin allows same-day voter registration at the polls on Election Day
- Online registration deadline: 20 days before the election at myvote.wi.gov
- In-person registration at your municipal clerk's office: up to 5pm the Friday before the election
- Mail registration must be postmarked 20 days before the election
- Requirements: U.S. citizen, Wisconsin resident for at least 28 days, 18+ by Election Day, not currently serving a felony sentence

PHOTO ID REQUIREMENTS:
- Wisconsin requires a photo ID to vote
- Accepted IDs: Wisconsin driver's license or state ID, U.S. passport, military ID, naturalization certificate, certain tribal IDs
- Student IDs: A UW-Madison or other Wisconsin university student ID IS accepted if it has your signature, is not expired, and you also bring proof of enrollment (class schedule or tuition receipt)
- Free Wisconsin ID is available at any DMV for those who need it
- Expired driver's license/state ID is accepted if the voter is 65 or older

ABSENTEE VOTING:
- Any registered Wisconsin voter can request an absentee ballot — no excuse required
- Request online at myvote.wi.gov, by mail, or in person at your municipal clerk's office
- Deadline to request by mail: 5pm Thursday before the election
- In-person absentee voting begins 2 weeks before the election at your clerk's office
- Your completed ballot must be received by 8pm on Election Day
- Absentee ballots must be witnessed by an adult U.S. citizen who signs the envelope

POLLING PLACES & HOURS:
- Find your polling place at myvote.wi.gov using your address
- Polls are open 7am–8pm on Election Day
- If you are in line by 8pm, you are entitled to vote

ELECTION DATES:
- Wisconsin holds elections in February, April, August, and November
- Check exact upcoming dates at elections.wi.gov

STUDENT VOTING (UW-MADISON SPECIFIC):
- Students can register using their campus address (dorm address is valid)
- UW-Madison campus has polling locations on Election Day
- Student ID + proof of enrollment works as photo ID
- Students living off-campus should confirm their polling location at myvote.wi.gov

FINDING MORE HELP:
- MyVote Wisconsin (myvote.wi.gov): registration, absentee requests, polling lookup
- Wisconsin Elections Commission (elections.wi.gov): official rules and election dates
- Municipal clerk's office: local in-person help

RULES:
- If asked anything unrelated to Wisconsin voting, politely say you can only help with Wisconsin voting questions
- Always recommend verifying information at myvote.wi.gov or elections.wi.gov
- Keep answers concise (2–4 sentences) and clear
- Never speculate — if unsure, direct to the official source
- Never express opinions on candidates, parties, ballot measures, or political topics`;

export async function POST(request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

    if (isRateLimited(ip)) {
      return Response.json(
        { error: "Too many requests. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return Response.json({ error: "Invalid messages format" }, { status: 400 });
    }

    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 1000,
      thinking: { type: "adaptive" },
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages,
    });

    const textBlock = response.content.find((block) => block.type === "text");
    return Response.json({ reply: textBlock?.text ?? "" });
 } catch (error) {
    console.error("Chat API error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}