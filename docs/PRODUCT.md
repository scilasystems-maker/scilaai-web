# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 + TypeScript + plain CSS (no Tailwind) + GSAP, running as a Node server (`output: "standalone"`) on a Hostinger VPS with EasyPanel. The contact form sends email over SMTP from a server route. Exploratory prototypes of single surfaces ship first as standalone static HTML pages for review, then get ported into the Next.js build.

## Users

Owners and managers of Spanish small businesses (pymes): clinics, restaurants, shops, workshops, advisory offices, transport companies, agricultural warehouses. They run the business themselves, live on WhatsApp and the phone all day, lose calls and messages at rush hour and after closing time, and handle paperwork (appointments, quotes, invoices, reviews) by hand. Many will arrive from a link opened on their phone. They are not technical and judge a provider by whether it plainly understands their day.

## Product Purpose

ScilaAI (Lorca, Murcia, Spain) designs and deploys AI agents ("empleados digitales") for these businesses: custom agents built for a specific process, plus two predefined agents (a WhatsApp agent and a phone-call agent) sold in two or three versions each. The website must make a visitor think "esta gente sabe de esto" and leave wanting an agent for their own business. Success: the visitor understands what an agent would do in their business and asks for one.

## Positioning

The site shows the agent working instead of describing it. Its centerpiece, Scila Intelligence, is ScilaAI's own assistant presence: the visitor meets Scila, picks a job (appointments, customer service, calls, quotes, invoices, reviews…) and watches, very visually, how an agent would do that job in a business like theirs.

## Operating Context

Visitors are business owners evaluating a provider, often on a phone, often between tasks. The demonstrations they watch mirror their own tools: a customer's chat or call, their agenda, order list, invoices spreadsheet, reviews.

## Capabilities and Constraints

- Scila Intelligence demo mode: scripted scenarios with synthetic example data, always available. A later live mode (chat inside the web, voice call through the browser) depends on agents and a voice provider not yet built or chosen.
- Predefined agents: WhatsApp agent and call agent, 2–3 versions each. Version names and prices are UNDECIDED: use the placeholders "NOMBRE" and "XX€".
- The demo is named "Scila Intelligence" (decided on 11-11-2026; previously "Scila Intelligent").
- Spanish only. Address visitors with "tú".
- Anything live runs in the site's own server routes (`/api/contacto`, and `/api/scila` for the demo AI in phase 2); keys live only in server environment variables. The contact form must not go through n8n.

## Brand Commitments

- Main colours: the purple family of the current scilaai.com (violeta #7865FF, lila #9C8CFF, lavanda #CDBDFF, púrpura #8B3DFF, deep violet grounds #1A1D4A / #0B0D22). Nothing else is taken from the current site.
- Scila is presented as a living assistant presence (the user's reference: "like Siri"), with options to choose from and a spectacular, very visual transformation when one is chosen.
- No team photos for now. Logo pending from the user.

## Evidence on Hand

None yet: no clients, testimonials, logos, case studies or metrics can be published. Never fabricate them. Demonstration content is synthetic and must be labeled as example data.

## Product Principles

- Show the agent working; never just claim it.
- Speak the owner's language: their day, their tools, their words, never AI jargon.
- Honest by default: the agent says it is an AI, does not improvise, and hands difficult cases to a person.
- Every demonstration ends in a clear next step toward getting that agent.

## Accessibility & Inclusion

Must work well on phones and respect reduced-motion preferences; readable for non-technical, middle-aged owners.
