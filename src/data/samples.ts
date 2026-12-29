import { DemoSample } from '../types';

export const HERO_VISUAL_SRC = '/src/assets/images/hero_shield_visual_1798525110404.jpg';
export const SCAM_VISUAL_SRC = '/src/assets/images/scam_education_visual_1798525108963.jpg';
export const NEWS_VISUAL_SRC = '/src/assets/images/news_verification_visual_1798525110663.jpg';

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'demo-bank-otp',
    mode: 'scam',
    title: 'Urgent Bank KYC & OTP Text',
    category: 'Bank Impersonation',
    snippet:
      'URGENT: Your bank account will be frozen in 2 hours due to incomplete KYC. Update immediately at http://secure-bank-kyc-update.xyz/verify and reply with the 6-digit OTP sent to your phone to avoid suspension.',
    result: {
      id: 'demo_bank_otp',
      timestamp: '2026-12-28T10:00:00.000Z',
      mode: 'scam',
      isDemo: true,
      demoLabel: 'Sample Demo Result (Illustrative)',
      hadImage: false,
      inputPreview:
        'URGENT: Your bank account will be frozen in 2 hours due to incomplete KYC. Update immediately at http://secure-bank-kyc-update.xyz/verify...',
      verdict: 'RED',
      verdictLabel: 'Likely Fake or Scam',
      contentCategory: 'Government / Bank Alert',
      assessmentType: 'Scam Risk Assessment',
      confidenceLevel: 'High',
      confidenceExplanation:
        'Multiple well-documented phishing traits appear together: an urgent account-freeze threat, a direct OTP request, and an unencrypted look-alike domain.',
      uncertaintyNote:
        'This is an illustrative demo result, not a live check. Even for real alerts, always confirm account status directly through your bank’s official app or the phone number on your card.',
      summary:
        'This message strongly resembles a bank impersonation phishing scam designed to steal your one-time password (OTP) and account access.',
      detailedExplanation:
        'Legitimate banks never send unsolicited text messages demanding that you reply with an OTP or visit an unrelated third-party website under threat of a two-hour account freeze. The link uses unencrypted HTTP, a generic low-cost ".xyz" ending, and stacked security keywords to imitate an official portal.',
      suspiciousPhrases: [
        {
          phrase: 'account will be frozen in 2 hours',
          reason: 'Artificial countdown pressure meant to rush you into reacting before thinking.',
        },
        {
          phrase: 'reply with the 6-digit OTP',
          reason: 'A classic credential-theft tactic; banks never ask customers to share OTP codes.',
        },
        {
          phrase: 'http://secure-bank-kyc-update.xyz/verify',
          reason: 'Unencrypted link using a generic ".xyz" ending instead of an official bank domain.',
        },
      ],
      scamTechniques: [
        'Manufactured urgency and fear',
        'Authority and bank impersonation',
        'One-time passcode (OTP) harvesting',
        'Deceptive look-alike link',
      ],
      evidencePoints: [
        {
          type: 'red_flag',
          detail: 'Requests an OTP directly, which gives attackers immediate access to approve transfers or logins.',
        },
        {
          type: 'red_flag',
          detail: 'Links to an unencrypted HTTP address on a ".xyz" domain rather than a verified bank website.',
        },
        {
          type: 'red_flag',
          detail: 'Uses vague "Your bank account" wording instead of naming an authentic institution or verified reference.',
        },
      ],
      recommendedSteps: [
        'Do not click the link and never share OTPs, PINs, or passwords with anyone.',
        'Close the message and open your bank’s official mobile app directly if you want to check your account status.',
        'Block the sender and report the message to your mobile carrier or national cybercrime helpline.',
      ],
      scamIndicators: [
        { id: 'otp_password', label: 'OTP, PIN, or password request', detected: true, note: 'Explicitly asks you to reply with a 6-digit OTP.' },
        { id: 'payment_demand', label: 'Suspicious payment or fee demand', detected: false, note: 'No direct transfer or fee is demanded in this text.' },
        { id: 'fake_investment', label: 'Unrealistic profit or investment promise', detected: false, note: 'No investment returns are mentioned.' },
        { id: 'urgent_pressure', label: 'Urgent threats or pressure tactics', detected: true, note: 'Threatens account suspension within 2 hours.' },
        { id: 'impersonation', label: 'Bank, brand, or government impersonation', detected: true, note: 'Poses as an official bank KYC compliance alert.' },
        { id: 'suspicious_url', label: 'Suspicious link or look-alike domain', detected: true, note: 'Uses HTTP and a hyphenated ".xyz" verification link.' },
      ],
      groundingSources: [],
      liveSearchAttempted: false,
      liveSearchPerformed: false,
      searchStatusNote:
        'Demo preview: Live web search was not performed for this pre-built example. Run "VERIFY NOW" to analyze with live Gemini verification.',
      urlInspections: [
        {
          rawUrl: 'http://secure-bank-kyc-update.xyz/verify',
          hostname: 'secure-bank-kyc-update.xyz',
          protocol: 'http',
          isHttps: false,
          riskHint: 'high',
          signals: [
            { label: 'Unencrypted HTTP link', status: 'warning', detail: 'Uses http:// instead of encrypted https://.' },
            { label: 'Higher-risk domain ending', status: 'caution', detail: 'Ends in ".xyz", frequently used for short-lived phishing sites.' },
            { label: 'Multiple hyphens in domain', status: 'caution', detail: 'Common pattern in look-alike domains imitating security portals.' },
            { label: 'Sensitive action keywords in URL', status: 'warning', detail: 'Contains "secure", "kyc", "update", and "verify".' },
          ],
        },
      ],
    },
  },
  {
    id: 'demo-viral-health',
    mode: 'news',
    title: 'Viral WhatsApp Medical Forward',
    category: 'Unverified Health Claim',
    snippet:
      'Forwarded as received: Drinking warm lemon water mixed with baking soda every morning at 6 AM completely eliminates all seasonal viruses within 24 hours. Share with 10 family members right away!',
    result: {
      id: 'demo_viral_health',
      timestamp: '2026-12-28T09:30:00.000Z',
      mode: 'news',
      isDemo: true,
      demoLabel: 'Sample Demo Result (Illustrative)',
      hadImage: false,
      inputPreview:
        'Forwarded as received: Drinking warm lemon water mixed with baking soda every morning at 6 AM completely eliminates all seasonal viruses...',
      verdict: 'YELLOW',
      verdictLabel: 'Unverified / Needs More Checking',
      contentCategory: 'News Article / Claim',
      assessmentType: 'Factual Claim Assessment',
      confidenceLevel: 'Moderate',
      confidenceExplanation:
        'The message makes an extraordinary "completely eliminates all viruses" claim with zero named researchers, clinical trials, or official health agency citations.',
      uncertaintyNote:
        'This is an illustrative demo result. For medical or health advice, always consult qualified doctors or recognized public health organizations.',
      summary:
        'This viral chain message lacks credible medical sources and makes an overstated cure claim. It should not be relied on as health advice or forwarded.',
      detailedExplanation:
        'Viral messages opening with "Forwarded as received" and urging readers to share with family members often exaggerate home remedies into guaranteed cures. While staying hydrated with warm fluids may soothe comfort, no clinical evidence shows that lemon water and baking soda completely eliminate viruses within 24 hours.',
      suspiciousPhrases: [
        {
          phrase: 'Forwarded as received',
          reason: 'Removes original authorship so readers cannot trace who made the claim.',
        },
        {
          phrase: 'completely eliminates all seasonal viruses within 24 hours',
          reason: 'Absolute cure language is a common hallmark of misleading health misinformation.',
        },
        {
          phrase: 'Share with 10 family members right away',
          reason: 'Chain-message nudge designed to accelerate spread without fact-checking.',
        },
      ],
      scamTechniques: ['Emotional family-sharing pressure', 'Unverifiable miracle-cure framing'],
      evidencePoints: [
        {
          type: 'needs_verification',
          detail: 'No hospital, peer-reviewed journal, or named public health agency is referenced.',
        },
        {
          type: 'red_flag',
          detail: 'Promises a 100% elimination of "all seasonal viruses" from a single home mixture.',
        },
        {
          type: 'supports_genuine',
          detail: 'Does not ask for money, passwords, or click-through links.',
        },
      ],
      recommendedSteps: [
        'Pause before forwarding health tips to family group chats.',
        'Check recognized health authorities or consult a licensed healthcare professional.',
        'Remember that home remedies cannot replace prescribed medical care.',
      ],
      scamIndicators: [
        { id: 'otp_password', label: 'OTP, PIN, or password request', detected: false, note: 'No login details or codes requested.' },
        { id: 'payment_demand', label: 'Suspicious payment or fee demand', detected: false, note: 'No financial demand appears in the text.' },
        { id: 'fake_investment', label: 'Unrealistic profit or investment promise', detected: false, note: 'No financial promises present.' },
        { id: 'urgent_pressure', label: 'Urgent threats or pressure tactics', detected: true, note: 'Urges immediate sharing with 10 contacts.' },
        { id: 'impersonation', label: 'Bank, brand, or government impersonation', detected: false, note: 'No specific organization is impersonated.' },
        { id: 'suspicious_url', label: 'Suspicious link or look-alike domain', detected: false, note: 'Contains no URLs.' },
      ],
      groundingSources: [],
      liveSearchAttempted: false,
      liveSearchPerformed: false,
      searchStatusNote:
        'Demo preview: Live web search was not performed for this pre-built example. Submit your own text for live Gemini verification.',
      urlInspections: [],
    },
  },
  {
    id: 'demo-official-notice',
    mode: 'url',
    title: 'Standard HTTPS Public Agency Link',
    category: 'Official Domain Pattern',
    snippet: 'https://www.weather.gov/safety',
    result: {
      id: 'demo_official_notice',
      timestamp: '2026-12-28T09:00:00.000Z',
      mode: 'url',
      isDemo: true,
      demoLabel: 'Sample Demo Result (Illustrative)',
      hadImage: false,
      inputPreview: 'https://www.weather.gov/safety',
      verdict: 'GREEN',
      verdictLabel: 'Likely Genuine',
      contentCategory: 'Phishing / Website URL',
      assessmentType: 'URL Safety Assessment',
      confidenceLevel: 'High',
      confidenceExplanation:
        'Uses an official ".gov" top-level domain restricted to verified U.S. government entities, uses HTTPS, and has no phishing indicators.',
      uncertaintyNote:
        'This is an illustrative demo result. Always check the spelling of the address bar directly in your browser—never trust display text inside an email alone.',
      summary:
        'This URL follows the expected structure of an official U.S. National Weather Service safety page with no suspicious domain patterns.',
      detailedExplanation:
        'The link points cleanly to "weather.gov", a restricted ".gov" domain reserved for authorized government agencies. It uses HTTPS encryption, contains no suspicious redirects or hyphens, and directs to a straightforward "/safety" informational path.',
      suspiciousPhrases: [],
      scamTechniques: [],
      evidencePoints: [
        {
          type: 'supports_genuine',
          detail: 'Uses the restricted ".gov" domain ending, which cannot be registered by anonymous scammers.',
        },
        {
          type: 'supports_genuine',
          detail: 'Clean structure with HTTPS and no "@", IP hosts, shorteners, or deceptive subdomain stacking.',
        },
        {
          type: 'needs_verification',
          detail: 'Always make sure the clickable hyperlink in an email actually leads to the same text shown.',
        },
      ],
      recommendedSteps: [
        'Confirm your browser’s address bar displays weather.gov exactly before reading or downloading files.',
        'If accessed from an email or SMS, bookmark official sites instead of clicking embedded links.',
      ],
      scamIndicators: [
        { id: 'otp_password', label: 'OTP, PIN, or password request', detected: false, note: 'No credentials requested.' },
        { id: 'payment_demand', label: 'Suspicious payment or fee demand', detected: false, note: 'No payment terms present.' },
        { id: 'fake_investment', label: 'Unrealistic profit or investment promise', detected: false, note: 'No financial promises present.' },
        { id: 'urgent_pressure', label: 'Urgent threats or pressure tactics', detected: false, note: 'No threatening language present.' },
        { id: 'impersonation', label: 'Bank, brand, or government impersonation', detected: false, note: 'Matches genuine .gov domain structure.' },
        { id: 'suspicious_url', label: 'Suspicious link or look-alike domain', detected: false, note: 'No lexical obfuscation detected.' },
      ],
      groundingSources: [],
      liveSearchAttempted: false,
      liveSearchPerformed: false,
      searchStatusNote:
        'Demo preview: Static example only. Click "VERIFY NOW" to run a real check on any link you want to inspect.',
      urlInspections: [
        {
          rawUrl: 'https://www.weather.gov/safety',
          hostname: 'www.weather.gov',
          protocol: 'https',
          isHttps: true,
          riskHint: 'low',
          signals: [
            { label: 'HTTPS protocol', status: 'safe', detail: 'Uses HTTPS notation. Note that HTTPS alone does not prove legitimacy.' },
            { label: 'No obvious lexical tricks', status: 'safe', detail: 'No hyphens, shorteners, IP hosts, or suspicious path keywords detected.' },
          ],
        },
      ],
    },
  },
  {
    id: 'demo-job-offer',
    mode: 'scam',
    title: 'Work-From-Home Task Scam',
    category: 'Fake Job Offer',
    snippet:
      'Congratulations! You are selected for a part-time remote job earning $400 daily by rating hotel listings. Just pay a refundable $35 registration deposit to unlock your task wallet today.',
    result: {
      id: 'demo_job_offer',
      timestamp: '2026-12-28T08:45:00.000Z',
      mode: 'scam',
      isDemo: true,
      demoLabel: 'Sample Demo Result (Illustrative)',
      hadImage: false,
      inputPreview:
        'Congratulations! You are selected for a part-time remote job earning $400 daily by rating hotel listings. Just pay a refundable $35 registration deposit...',
      verdict: 'RED',
      verdictLabel: 'Likely Fake or Scam',
      contentCategory: 'Job / Prize Offer',
      assessmentType: 'Scam Risk Assessment',
      confidenceLevel: 'High',
      confidenceExplanation:
        'Combines hallmark traits of an advance-fee "task scam": unsolicited selection, unrealistic daily pay for simple clicks, and an upfront registration deposit.',
      uncertaintyNote:
        'This is an illustrative demo result. Legitimate employers never charge applicants money to unlock paychecks or start basic training.',
      summary:
        'This offer closely matches a widespread online "task scam" that lures victims with easy high pay and then demands escalating upfront deposits.',
      detailedExplanation:
        'Genuine employers recruit through verifiable company websites and interview processes—they never randomly message strangers offering hundreds of dollars per day for rating hotels or clicking buttons. Once victims pay a small "refundable" deposit, scammers typically invent additional fees to trap larger sums.',
      suspiciousPhrases: [
        {
          phrase: 'earning $400 daily by rating hotel listings',
          reason: 'Outsized pay for minimal unskilled tasks is a primary bait tactic.',
        },
        {
          phrase: 'refundable $35 registration deposit',
          reason: 'Upfront fees to start work or unlock a "task wallet" are definitive red flags.',
        },
      ],
      scamTechniques: ['Too-good-to-be-true earnings', 'Advance-fee deposit trap', 'Unsolicited selection flattery'],
      evidencePoints: [
        {
          type: 'red_flag',
          detail: 'Requires an upfront payment before any verified employment contract exists.',
        },
        {
          type: 'red_flag',
          detail: 'Uses vague, anonymous wording with no registered company name or official hiring domain.',
        },
      ],
      recommendedSteps: [
        'Do not pay any registration, deposit, or "wallet activation" fee.',
        'Ignore and block the recruiter message without sharing ID documents or bank details.',
        'Search any named company’s official careers page independently if unsure.',
      ],
      scamIndicators: [
        { id: 'otp_password', label: 'OTP, PIN, or password request', detected: false, note: 'No OTP requested directly.' },
        { id: 'payment_demand', label: 'Suspicious payment or fee demand', detected: true, note: 'Requests a "$35 registration deposit" upfront.' },
        { id: 'fake_investment', label: 'Unrealistic profit or investment promise', detected: true, note: 'Promises $400/day for minimal rating tasks.' },
        { id: 'urgent_pressure', label: 'Urgent threats or pressure tactics', detected: true, note: 'Pushes unlocking the task wallet "today".' },
        { id: 'impersonation', label: 'Bank, brand, or government impersonation', detected: false, note: 'No specific brand named.' },
        { id: 'suspicious_url', label: 'Suspicious link or look-alike domain', detected: false, note: 'No URL included in this excerpt.' },
      ],
      groundingSources: [],
      liveSearchAttempted: false,
      liveSearchPerformed: false,
      searchStatusNote:
        'Demo preview: Illustrative example only. Paste a real message above to verify with Gemini AI.',
      urlInspections: [],
    },
  },
];

export const COMMON_SCAM_GUIDES = [
  {
    id: 'otp-banking',
    category: 'Banking',
    title: 'OTP & Account Freeze Scams',
    description:
      'Fraudsters impersonate banks, payment apps, or tax departments claiming your account or KYC is suspended to pressure you into reading back an OTP or clicking a fake link.',
    warningSigns: [
      'Threatens account suspension within hours',
      'Asks for a 4-to-6 digit OTP, PIN, or CVV',
      'Sends a shortened or look-alike login link',
    ],
    protection: 'Hang up immediately and open your bank’s official app or call the number printed on the back of your card.',
  },
  {
    id: 'job-tasks',
    category: 'Employment',
    title: 'Fake Job & Rating Task Scams',
    description:
      'Unsolicited WhatsApp or SMS messages promise high daily income for liking videos, reviewing hotels, or simple data entry—then charge "activation" or "commission unlock" deposits.',
    warningSigns: [
      'Zero interview before offering high pay',
      'Requires a refundable deposit or crypto top-up',
      'Uses Telegram or WhatsApp groups instead of company email',
    ],
    protection: 'Never pay money to get a job or unlock wages. Verify roles directly on the company’s official website.',
  },
  {
    id: 'phishing-links',
    category: 'Phishing',
    title: 'Deceptive Websites & Fake Delivery Alerts',
    description:
      'Fake parcel redelivery texts, utility bills, or brand coupons imitate trusted logos on look-alike domains designed to harvest login credentials or card details.',
    warningSigns: [
      'Misspelled domain names (e.g., paypa1, amaz0n)',
      'Extra words attached with hyphens or ".xyz" / ".top" endings',
      'Small urgent redelivery fee requests',
    ],
    protection: 'Check the root domain carefully before the first single slash (/). Type official addresses manually.',
  },
  {
    id: 'shopping',
    category: 'Shopping',
    title: 'Online Shopping & Flash Sale Traps',
    description:
      'Cloned storefronts advertise luxury electronics or clothing at 80–90% off via social media ads, accept direct transfers or unverified payments, and ship nothing or counterfeits.',
    warningSigns: [
      'Unrealistic deep discounts on high-demand items',
      'Missing physical address, returns policy, or real reviews',
      'Demands wire transfer, gift cards, or direct bank transfer',
    ],
    protection: 'Stick to established retailers and use payment methods that offer buyer dispute protection.',
  },
  {
    id: 'lottery-prize',
    category: 'Prizes',
    title: 'Lottery, Sweepstakes & Inheritance Claims',
    description:
      'Messages announce surprise cash prizes, smartphones, or unclaimed inheritances that require paying "customs clearance," "processing tax," or "courier insurance" upfront.',
    warningSigns: [
      'You never entered the contest or raffle',
      'Requires an upfront tax or processing fee to claim winnings',
      'Pressures you to keep the prize confidential',
    ],
    protection: 'Real lotteries deduct taxes from payouts—they never ask winners to wire money beforehand.',
  },
  {
    id: 'investments',
    category: 'Investments',
    title: 'Guaranteed Crypto & Investment Schemes',
    description:
      'Social media groups or impersonated celebrities promise risk-free doubled returns, displaying fabricated dashboard profits to convince victims to deposit larger life savings.',
    warningSigns: [
      'Promises guaranteed or fixed weekly/daily profits',
      'Uses high-pressure VIP chat groups or fake testimonials',
      'Blocks withdrawals until extra "release fees" are paid',
    ],
    protection: 'No legitimate investment guarantees high returns without risk. Verify broker licensing with national regulators.',
  },
];

export const OFFICIAL_PORTALS = [
  { name: 'Reuters Fact Check', url: 'https://www.reuters.com/fact-check/', desc: 'Independent global verification desk' },
  { name: 'AP Fact Check', url: 'https://apnews.com/hub/ap-fact-check', desc: 'Associated Press claim verification' },
  { name: 'Snopes', url: 'https://www.snopes.com/', desc: 'Urban legends, rumors, and viral claims' },
  { name: 'FTC Scam Alerts', url: 'https://consumer.ftc.gov/scam-alerts', desc: 'Official U.S. consumer fraud warnings' },
];
