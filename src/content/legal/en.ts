import type { Doc, DocKey, LegalCtx } from './types'

export default function en(c: LegalCtx): Record<DocKey, Doc> {
  const contact = c.email
    ? `by e-mail at ${c.email}${c.phone ? `, by phone at ${c.phone}` : ''} or by post at ${c.addr}`
    : `by post at ${c.addr} or through the request form on the website (mention that it concerns personal data)`
  const controller = `${c.name}, ${c.addr}, Poland, NIP (tax ID) ${c.nip}, REGON ${c.regon}`
  const note = 'This is an English translation for convenience. In case of doubt, the Polish version prevails.'
  return {
    privacy: {
      title: 'Privacy policy',
      metaDesc: 'How Maksikon processes customer personal data: controller, purposes, legal bases, recipients (including the AI pricing service), retention and your GDPR rights.',
      updated: '8 December 2026',
      lead: `We respect your privacy. Below we explain in plain language what data we collect, why and for how long. ${note}`,
      sections: [
        { h: '1. Controller', body: [`The controller of your personal data is ${controller} ("Maksikon", "we").`, `For data protection matters, contact us ${contact}.`] },
        {
          h: '2. What data we process',
          body: [
            'We only process data you give us in forms or during a call:',
            { ul: ['phone number (required so we can call you back),', 'description of the problem and photos, if you add them,', 'e-mail address and first name (optional),', 'service address, preferred time and access details (optional),', 'invoice details, e.g. company tax ID (optional),', 'technical data: IP address (as a hash, to prevent abuse) and whether the request details page is open.'] },
            'Please do not include personal data (names, addresses, ID numbers) or health information in the problem description — it is used only to price the work.',
          ],
        },
        {
          h: '3. Purposes and legal bases',
          body: [
            {
              ul: [
                'Receiving and handling your request, calling you, agreeing the price and time, performing the service — Art. 6(1)(b) GDPR.',
                'Sending the order number and a private link by e-mail and providing the order page (progress, tradesperson, bill, photos after the job, review) — Art. 6(1)(b) GDPR.',
                'Automatic matching of the description to price-list items and showing the price — Art. 6(1)(f) GDPR (our legitimate interest in giving quick price information). It is not a decision producing legal effects — the scope and price are confirmed by a person on the phone.',
                'Handling complaints and establishing, pursuing or defending claims — Art. 6(1)(f) GDPR.',
                'Invoicing and accounting — Art. 6(1)(c) GDPR (tax law obligations).',
                'Protecting the website against spam and abuse (request limits per IP address) — Art. 6(1)(f) GDPR.',
                'Analytics and marketing cookies — only with your consent (Art. 6(1)(a) GDPR), which you can withdraw at any time in "Cookie settings".',
              ],
            },
          ],
        },
        {
          h: '4. Recipients',
          body: [
            'Your data may be received by:',
            {
              ul: [
                'the tradesperson performing the service — as needed to come and do the work (name, phone, address, description, photos, time),',
                'Supabase Inc. — database and file hosting; data is stored in a data centre in the European Union (Ireland),',
                'Anthropic PBC (USA) — an artificial intelligence service that matches the problem description to items from our price list; we send only the description text, without your phone number or other contact details,',
                'Resend Inc. (USA) — e-mail delivery (order number, order link, notifications),',
                'GitHub Inc. (USA) — website hosting; servers may log IP addresses and browser data,',
                'our accountants and IT service providers — as needed for their work,',
                'public authorities — where required by law.',
              ],
            },
            'Transfers to the USA are based on the European Commission adequacy decision (EU-US Data Privacy Framework) for certified recipients or on standard contractual clauses approved by the European Commission. You can obtain a copy of the safeguards by contacting us.',
          ],
        },
        {
          h: '5. Retention',
          body: [
            {
              ul: [
                'Request and service data — while the request is handled, then until claims become time-barred (as a rule 3 years from the end of the year the service was performed) or until a complaint procedure ends.',
                'Accounting documents (e.g. invoices) — 5 years from the end of the tax year.',
                'Requests that did not lead to a service (e.g. cancelled) — up to 12 months.',
                'Problem descriptions cached to speed up pricing (without contact details) — up to 60 days; technical pricing logs — up to 30 days.',
                'The order page link is private: it contains a random key assigned only to that order, works only for it and we do not share it with anyone but you. Do not pass it on to people who should not see the order.',
                'Data processed on the basis of consent — until consent is withdrawn.',
              ],
            },
          ],
        },
        {
          h: '6. Your rights',
          body: [
            'You have the right to:',
            { ul: ['access your data and receive a copy,', 'rectification,', 'erasure,', 'restriction of processing,', 'data portability,', 'object to processing based on legitimate interest,', 'withdraw consent at any time (without affecting the lawfulness of earlier processing).'] },
            `To exercise your rights, contact us ${contact}.`,
            'You may also lodge a complaint with the Polish supervisory authority — the President of the Personal Data Protection Office (PUODO), ul. Stawki 2, 00-193 Warszawa, uodo.gov.pl.',
          ],
        },
        { h: '7. Is providing data required', body: ['Providing a phone number and a description is voluntary, but without them we cannot accept a request. Other data is optional and helps us prepare the visit.'] },
        { h: '8. Cookies and browser storage', body: [`See the Cookie policy: ${c.site}${c.path.cookies}`] },
        { h: '9. Changes', body: ['We may update this policy, e.g. when our services or the law change. The current version is always available on this page.'] },
      ],
    },

    cookies: {
      title: 'Cookie policy',
      metaDesc: 'Which cookies and browser storage the Maksikon website uses, why, and how to change your consent settings.',
      updated: '8 December 2026',
      lead: `Cookies are small files saved in your browser. Browser storage (localStorage and sessionStorage) works similarly. Below we describe what we use and why. ${note}`,
      sections: [
        { h: '1. Who is responsible', body: [`Cookies on ${c.site} are the responsibility of ${controller}.`] },
        {
          h: '2. Necessary (always on)',
          body: [
            'Without them the website and forms would not work properly. They do not require consent.',
            { ul: ['mk.consent — remembers your cookie choices (up to 12 months),', 'mk.ticket — your request number and key, so you can finish adding details after a reload (up to 3 days),', 'mk.req.* — a draft of the request details on your device (up to 3 days),', 'mk.draft, mk.live2, mk.slots.* — temporary session data (deleted when you close the tab).'] },
          ],
        },
        { h: '3. Analytics (with consent)', body: ['Help us understand how the website is used, as aggregated statistics. We currently use no analytics tools; if we add any, they will run only after consent and this list will be updated.'] },
        { h: '4. Marketing (with consent)', body: ['Used to measure ad performance and tailor ads. We currently use no marketing tools; if we add any, they will run only after consent.'] },
        { h: '5. Google Consent Mode', body: ['By default all analytics and advertising consents are set to "denied". They change only after your choice in the banner or in "Cookie settings".'] },
        { h: '6. Changing your settings', body: ['You can change or withdraw consent at any time via "Cookie settings" in the footer. You can also delete cookies and site data in your browser settings.'] },
        { h: '7. More information', body: [`See the Privacy policy: ${c.site}${c.path.privacy}`] },
      ],
    },

    terms: {
      title: 'Terms of service',
      metaDesc: 'Maksikon terms: online requests, prices from the price list, order confirmed by phone, cancellation, complaints and consumer rights.',
      updated: '8 December 2026',
      lead: `These terms set out how to use the website and send requests. Services are performed under an agreement made by phone, as described below. ${note}`,
      sections: [
        { h: '§1. Provider', body: [`${c.site} is run by ${controller} ("Maksikon"). Contact: ${contact}.`] },
        {
          h: '§2. Electronic services',
          body: [
            'Free of charge, the website provides:',
            { ul: ['a request form showing the service price from our price list,', 'a page for adding request details,', 'an order page opened with a private link from the e-mail,', 'a recruitment form for tradespeople.'] },
            'All you need is a device with an up-to-date web browser and internet access. Providing unlawful content or other people’s data without their consent is prohibited.',
            'Electronic services are provided from opening a form until it is closed or sent. You can stop using them at any time by closing the page.',
          ],
        },
        { h: '§3. Requests and price-list prices', body: ['After you describe the problem, the website may show the service price, matched automatically to an item of our price list. It is for information — it is not an offer under the Polish Civil Code, and the scope of work is confirmed by phone.', 'Sending a request does not create a service agreement. After receiving it we call you.'] },
        {
          h: '§4. Price and agreement',
          body: [
            'We confirm the price, scope and time with you by phone before the tradesperson sets off. The service agreement is made when you confirm these terms.',
            `Price rules: ${c.terms}. Travel (at most ${c.fee}) is added to the service price. Materials and parts are not included unless expressly agreed.`,
            'Working time counts from the moment the tradesperson starts work on site until it is finished. The bill (service, travel, any trip for materials and extra time) is shown on your order page.',
            'If on site the scope turns out to be different, the tradesperson will give you a new price before starting. We do not carry out extra work without your consent.',
            'Payment is due after the service — in cash or by card, unless agreed otherwise. Invoices are available on request.',
          ],
        },
        {
          h: '§5. Cancellation and withdrawal',
          body: [
            `You can cancel a request free of charge on your order page (link from the e-mail, ${c.site}${c.path.status}) until the tradesperson sets off, or by telling us by phone or post.`,
            'A consumer who concluded a distance contract (by phone) may withdraw within 14 days without giving a reason. If you ask us to start work before this period ends, you pay for work done until withdrawal. Once the service is fully performed at your express request, after you acknowledged the loss of the right of withdrawal, that right expires.',
            'For urgent repairs where you call us to your home, the right of withdrawal does not apply to the urgent repair itself, only to additional services you did not request.',
          ],
        },
        { h: '§6. Complaints', body: [`You can file a complaint about a service or the website ${contact}. Describe the problem, give your request number and what you expect.`, 'We reply within 14 days. We are liable for the work under applicable law (including statutory liability for conformity of the service with the contract towards consumers).', 'Consumers may use out-of-court dispute resolution, e.g. the help of a municipal or district consumer ombudsman or the Trade Inspection.'] },
        { h: '§7. Personal data', body: [`See the Privacy policy: ${c.site}${c.path.privacy}`] },
        { h: '§8. Final provisions', body: ['Polish law applies, in particular the Civil Code and the Consumer Rights Act. These terms do not limit statutory consumer rights.', 'We may change these terms for important reasons (e.g. a change in law or services). Changes do not affect requests sent earlier.'] },
      ],
    },

    candidates: {
      title: 'Information notice for candidates',
      metaDesc: 'How Maksikon processes the personal data of tradespeople applying to work with us (GDPR).',
      updated: '7 December 2026',
      lead: note,
      sections: [
        { h: '1. Controller', body: [`The controller is ${controller}. Contact: ${contact}.`] },
        { h: '2. Purpose and legal basis', body: ['We process the data from the recruitment form (and attached files) to assess your application and contact you about working together — based on your consent (Art. 6(1)(a) GDPR) and steps taken at your request before entering into a contract (Art. 6(1)(b) GDPR).', 'Please do not send special category data (e.g. health data) or copies of identity documents at this stage.'] },
        { h: '3. Recipients', body: ['Data is stored with Supabase (EU data centre, Ireland). E-mails are sent via Resend Inc. (USA, under standard contractual clauses or the EU-US Data Privacy Framework). Only people running the recruitment have access.'] },
        { h: '4. Retention', body: ['We keep the data until recruitment ends, no longer than 12 months from sending the form, or until you withdraw consent. If we start working together, the data becomes part of the cooperation records.'] },
        { h: '5. Your rights', body: ['You have the right to access, rectify, erase, restrict and port your data and to withdraw consent at any time (without affecting earlier processing). You may complain to the President of the Personal Data Protection Office (PUODO), ul. Stawki 2, 00-193 Warszawa.'] },
        { h: '6. Voluntary', body: ['Providing data is voluntary, but your name, phone and e-mail are needed to consider your application. We do not make decisions based solely on automated processing.'] },
      ],
    },
  }
}
