// All the words on the landing page that are not code live here.
// DEMO DATA is clearly marked. Everything else the app shows comes from the C++ server.

export interface CategoryCard { id: string; title: string; blurb: string; category: string; online: boolean }
export const CATEGORIES: CategoryCard[] = [
  { id: 'shopping', title: 'Online shopping disputes', blurb: 'Wrong item, not delivered, or a seller who stopped replying.', category: 'nondelivery', online: true },
  { id: 'refunds', title: 'Refunds and returns', blurb: 'A refund or return that was promised and then refused.', category: 'refund_refused', online: false },
  { id: 'banking', title: 'Banking and payment issues', blurb: 'Service failures, wrong charges and unresolved complaints.', category: 'deficient_service', online: false },
  { id: 'digital', title: 'Digital services and subscriptions', blurb: 'Charges that continue after you cancelled.', category: 'deficient_service', online: true },
  { id: 'fraud', title: 'Fraud and misleading practices', blurb: 'False claims, fake offers and misleading advertisements.', category: 'misleading_ad', online: false },
  { id: 'warranty', title: 'Product warranties and defective goods', blurb: 'Something broke and the warranty is being ignored.', category: 'defective_product', online: false },
]

export interface Article {
  id: string; title: string; label: string; minutes: number; intro: string
  sections: { h: string; p: string }[]; sources: string
}
export const ARTICLES: Article[] = [
  {
    id: 'refund', title: 'What to do when an online seller refuses a refund', label: 'Refunds', minutes: 5,
    intro: 'A refusal is not the end of the road. There is a clear ladder of steps, and most of them are free.',
    sections: [
      { h: '1. Save your proof first', p: 'Keep the order confirmation, the payment record, a screenshot of the product listing and every chat or email with the seller. Listings can be edited or removed later, so capture them now.' },
      { h: '2. Complain in writing', p: 'Write to the seller and to the platform. Online platforms and marketplace sellers must have a grievance officer. Under the Consumer Protection (E-Commerce) Rules, 2020 the officer must acknowledge a complaint within 48 hours and resolve it within one month. These rules were amended with effect from 1 January 2027, so check the current wording.' },
      { h: '3. Try the free helpline', p: 'The National Consumer Helpline (1915, or its app and website) works before any court case. It contacts the company on your behalf and costs nothing.' },
      { h: '4. Consider a legal notice', p: 'The Act does not require a notice before filing. Many lawyers still send one, giving the seller 15 days to reply, because it shows you tried to settle.' },
      { h: '5. File on e-Jagriti', p: 'If it is still unresolved, file a complaint on e-Jagriti within two years of the problem (Section 69). Which Commission hears it depends on the amount you paid: up to Rs 50 lakh goes to the District Commission, and the filing fee is nil up to Rs 5 lakh.' },
    ],
    sources: 'Consumer Protection (E-Commerce) Rules, 2020; Section 69 of the Consumer Protection Act, 2019; Consumer Protection (Jurisdiction) Rules, 2021; Rule 7(2) of the Consumer Disputes Redressal Commissions Rules, 2020 (as amended in 2023).',
  },
  {
    id: 'subscription', title: 'Understanding your rights when a digital subscription keeps charging you', label: 'Digital services', minutes: 5,
    intro: 'Charges that continue after you cancelled are one of the most common complaints about digital services.',
    sections: [
      { h: 'Prove that you cancelled', p: 'Cancel inside the app or website and take a screenshot of the confirmation. Also save the email that confirms the cancellation, and the bank or card statement lines that show the later charges.' },
      { h: 'Write to the company', p: 'Send a short written complaint that states the date you cancelled, lists each charge after that date, and asks for a refund. Keep the date and the reply.' },
      { h: 'Talk to your bank', p: 'Most banks let you stop a recurring payment from the banking app or by writing to them, and let you raise a dispute for charges you did not agree to. Ask your bank which option it offers.' },
      { h: 'Know about unfair practices', p: 'Making cancellation deliberately hard or hidden can count as an unfair trade practice. India\u2019s consumer authority has issued guidelines on "dark patterns", which include subscription traps. Check the current text of those guidelines.' },
      { h: 'Do not wait', p: 'The two-year limit in Section 69 runs from when the wrong arose. If charges repeat over several months, ask a legal-aid lawyer how the dates apply to you, and escalate early through the grievance officer and the helpline 1915.' },
    ],
    sources: 'Section 69 of the Consumer Protection Act, 2019; Consumer Protection (E-Commerce) Rules, 2020. Dark-patterns guidelines: not checked in this project, confirm on the consumer-affairs website.',
  },
  {
    id: 'file', title: 'How to file a consumer complaint in India', label: 'Filing guide', minutes: 7,
    intro: 'Filing is designed to be possible without a lawyer. This is the path in plain language.',
    sections: [
      { h: 'Are you a consumer?', p: 'You are if you paid for goods or a service for personal use, or to earn your own livelihood through self-employment. Goods bought to resell, or services that were free, are generally outside the Act.' },
      { h: 'Check the deadline', p: 'A complaint must normally be filed within two years from the date the cause of action arose. A late complaint can be accepted only if you show a sufficient reason for the delay.' },
      { h: 'Pick the right Commission', p: 'It depends on the amount you paid, not the amount you claim. Up to Rs 50 lakh: District Commission. Above Rs 50 lakh and up to Rs 2 crore: State Commission. Above Rs 2 crore: National Commission. You can usually file where you live or work.' },
      { h: 'Know the fee', p: 'Nil up to Rs 5 lakh, Rs 200 up to Rs 10 lakh, Rs 400 up to Rs 20 lakh and Rs 1,000 up to Rs 50 lakh at the District Commission. Higher bands apply above that.' },
      { h: 'Prepare and file online', p: 'Draft the complaint, sign an affidavit, and gather your annexures: invoice, payment proof, messages and photos. Then register on the e-Jagriti portal, upload them and pay the fee online.' },
      { h: 'After filing', p: 'Commissions are expected to try to decide a case within three months, or five months where testing of goods is needed, but real cases often take longer. Keep copies of everything and note every hearing date.' },
    ],
    sources: 'Sections 2(7) and 69 of the Consumer Protection Act, 2019; Jurisdiction Rules, 2021; Rule 7(2) fee table as amended 17 Aug 2023; PIB releases on e-Jagriti.',
  },
]

export interface InfoPage { title: string; body: string[] }
export const INFO_PAGES: Record<string, InfoPage> = {
  about: { title: 'About Rightly', body: [
    'Rightly is a student project that helps people in India work through consumer disputes: who is covered, how long they have, where to file, what it costs, and what to send.',
    'It is not a law firm, it is not connected to any government body, and it does not offer professional legal services.',
    'The legal decisions are made by plain code in the C++ server, and each one shows the rule and source behind it. AI is used only to read a person\u2019s story and, if they choose, to polish the wording of a draft.' ] },
  contact: { title: 'Contact', body: [
    'This prototype has no support desk.',
    'For immediate help, call the National Consumer Helpline on 1915, or contact your district legal services authority for free legal aid. Please verify numbers on the official websites.' ] },
  privacy: { title: 'Privacy', body: [
    'Your cases are saved only in this browser on this device. Rightly has no accounts and does not keep a database of users.',
    'If the AI helper is switched on, the text of your story is sent to the AI provider chosen by whoever runs this server, to read it or polish a draft. Do not type ID numbers, bank details or other sensitive data.',
    'Files you attach to a case are not uploaded: only the file name is remembered here. Keep the originals safe on your device.' ] },
  terms: { title: 'Terms of use', body: [
    'Rightly is provided as a prototype, as it is, with no guarantee that it is complete, correct or up to date.',
    'Laws, fees and procedures change. You are responsible for checking every figure and draft before you rely on it or file anything.',
    'Using Rightly does not create a lawyer-client relationship.' ] },
  disclaimer: { title: 'Disclaimer', body: [
    'Rightly provides legal information and organisation tools. It is not a substitute for individualised legal advice from a qualified lawyer.',
    'Sample lawyers and organisations in the directory are fictional examples unless clearly marked as real. Results such as deadlines, fees and the compensation illustration are estimates made with stated assumptions and are not predictions of any outcome.' ] },
}
