/*
 * CIO Landing self-assessments: one shared engine for every assessment.
 *
 * Embed on a page:
 *   <div id="cio-assessment" data-assessment="ai"></div>
 *   <script src="https://ciomkt.github.io/it-maturity-assessment/engine/cio-assessments.js?v=VERSION" defer></script>
 *
 * data-assessment: ai | cyber | debt | maturity
 * data-preview (attribute) or ?preview=1 in the URL: nothing is sent to Attio or analytics.
 *
 * Flow (same for every assessment):
 *   intro -> questions (no contact info needed) -> "your report is ready" form
 *   (first name, last name, work email, number of computers) -> report on screen.
 *   The completed run is sent to the Attio "Website Leads" webhook, which adds the lead,
 *   creates the follow-up task and enrolls them in the report email sequence.
 *
 * Anonymous counts: each step pushes a dataLayer event "cio_assessment" with
 *   cio_action = start | gate_view | complete, cio_assessment = key.
 */
(function () {
  'use strict';

  var CONFIG = {
    webhook: 'https://hooks.attio.com/w/c154bf13-f9a2-4c01-bb12-d59914a39bf7/d1857f1e-7e22-4a9d-9bec-8ce06b94c0f4',
    bookingUrl: 'https://ciolanding.timezest.com/discovery-call/teams-meeting-30',
    salesPhone: '312-858-8886',
    computerRanges: ['1\u20139', '10\u201324', '25\u201349', '50\u201399', '100\u2013249', '250+'],
    freeDomains: ['gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'hotmail.com', 'outlook.com', 'live.com',
      'msn.com', 'aol.com', 'icloud.com', 'me.com', 'mac.com', 'proton.me', 'protonmail.com', 'pm.me', 'gmx.com',
      'mail.com', 'zoho.com', 'yandex.com', 'comcast.net', 'att.net', 'sbcglobal.net', 'verizon.net'],
    logo: 'https://www.ciolanding.com/wp-content/uploads/2026/10/CIO-Landing-Logo-440.webp',
    // One scale for every assessment (the Dark Web Scan uses the same one).
    levelMins: [0, 40, 60, 80],
    levelColors: ['#c2362f', '#d98a00', '#0d65ce', '#1f9d6b'],
    // The whole suite, in the order we suggest taking them. Used for "Your Technology Profile".
    suite: [
      { key: 'cyber', name: 'Cybersecurity Readiness', url: '/cybersecurity-self-assessment/', time: '3 minutes' },
      { key: 'darkweb', name: 'Dark Web Scan', url: '/resources/darkweb/', time: '1 minute' },
      { key: 'debt', name: 'Technical Debt', url: '/technical-debt-self-assessment/', time: '3 minutes' },
      { key: 'maturity', name: 'IT Maturity', url: '/maturity/', time: '6 minutes' },
      { key: 'ai', name: 'AI Readiness', url: '/ai-readiness-self-assessment/', time: '3 minutes' }
    ],
    storeKey: 'cio_assessment_results'
  };

  var ASSESSMENTS = {"ai":{"key":"ai","name":"AI Readiness Self-Assessment","short":"AI Readiness","form":"Self-Assessment - AI Readiness","intro":"Find out how ready your business is to use AI to work smarter and grow faster. 10 quick questions, about 3 minutes. You get your score, your level and a prioritized action list at the end, plus a copy by email.","scoreLabel":"AI Readiness Score","higherIsBetter":true,"levels":[{"min":0,"name":"Level 1 \u00b7 At Risk","page":"/ai-readiness-results-foundations-level/","summary":"You're at the start of the AI journey. The biggest wins now come from building the foundation that makes AI work: organized data, standard cloud tools, documented processes and a secure environment.","focus":["Get company data out of personal devices and local servers and into a structured, secured cloud","Standardize on Microsoft 365 or Google Workspace and use it fully before adding AI tools","Name one owner for AI and automation, even part-time","Write down the 5 processes your team repeats most"]},{"min":40,"name":"Level 2 \u00b7 Developing","page":"/ai-readiness-results-developing-level/","summary":"Part of the foundation is in place: some data lives in the cloud and a few people are trying AI tools on their own. The next step is organizing your data, naming an owner and picking your first real use cases.","focus":["Finish moving files into Microsoft 365 or Google Workspace with clear permissions","Name one owner for AI and automation","Approve one business-grade AI tool and write a short usage policy","Document the 5 processes your team repeats most"]},{"min":60,"name":"Level 3 \u00b7 Managed","page":"/ai-readiness-results-developing-level/","summary":"You have a solid foundation. The next step is connecting systems, cleaning up data and moving from scattered experiments to a short list of AI use cases with clear owners and results.","focus":["Pick 2\u20133 high-value use cases and pilot them with real licenses","Set data-quality and access rules so AI tools only see what they should","Automate approvals and hand-offs with Power Automate or similar tools","Give staff structured training on Copilot, Gemini or your approved tools"]},{"min":80,"name":"Level 4 \u00b7 Optimized","page":"/ai-readiness-results-ai-ready-level/","summary":"Your systems, data and people are ready to put AI to work for measurable results. The focus now is scaling what works, governing it, and measuring the return.","focus":["Roll out AI assistants by department with usage and ROI tracking","Formalize an AI acceptable-use and data governance policy","Connect AI to line-of-business systems, not just email and documents","Review your AI roadmap quarterly with leadership"]}],"categories":["Strategy & Leadership","Data Foundation","Tools & Automation","People & Process"],"questions":[{"cat":0,"q":"How would you describe your company's overall approach to new technology?","opts":[["We wait until tools are mainstream and proven",0],["We adopt new tools when the ROI is clear",1],["We pilot new technology with select teams",2],["We have a formal innovation plan and regularly test emerging tech like AI",3]],"fix":"Set aside a small budget and one team to pilot one new tool per quarter, with a simple success measure."},{"cat":0,"q":"Does your leadership team have a defined vision for how AI could improve the business?","opts":[["No, we haven't discussed it yet",0],["It's been discussed but not written down or prioritized",1],["We've identified a few use cases (e.g. automation, reporting)",2],["We have a written AI roadmap or strategy",3]],"fix":"Hold a 60-minute leadership session to list where time is lost today, then turn the top 3 into a one-page AI roadmap."},{"cat":0,"q":"Is someone responsible for AI and automation in your company?","opts":[["No one",0],["It's informally part of an IT or operations role",1],["We have a designated \"AI champion\"",2],["We have a formal AI/automation lead or cross-functional team",3]],"fix":"Name an AI champion with a few hours a week and a clear mandate. Without an owner, pilots stall."},{"cat":1,"q":"How confident are you in the accuracy and organization of your business data?","opts":[["Data is scattered, inconsistent or outdated",0],["Somewhat organized, but rarely cleaned or reviewed",1],["Mostly clean, with occasional reviews",2],["Consistently maintained, validated and governed",3]],"fix":"AI is only as good as your data. Start with your client and financial data: remove duplicates, set owners, and schedule a quarterly cleanup."},{"cat":1,"q":"Where is most of your company's data stored?","opts":[["On individual computers or local servers",0],["Shared network drives with no consistent structure",1],["Microsoft 365 or Google Workspace, with some structure",2],["Fully cloud-based, secured and standardized across departments",3]],"fix":"Move files into SharePoint/OneDrive or Google Drive with a clear folder and permission structure. AI assistants like Copilot and Gemini can only use data that lives there."},{"cat":2,"q":"How much of Microsoft 365 or Google Workspace does your team use every day?","opts":[["Mainly email and documents",0],["Email, spreadsheets and chat/meetings (Teams or Google Chat/Meet)",1],["The full suite plus shared drives (SharePoint/OneDrive or Google Drive)",2],["The full ecosystem, including reporting and AI assistants (Power BI, Copilot, Gemini)",3]],"fix":"Most companies already pay for tools they don't use. A licensing and adoption review often finds quick wins in chat, shared drives and reporting at no extra cost."},{"cat":2,"q":"Have you automated any workflows (Power Automate, Google AppSheet, Zapier, etc.)?","opts":[["None",0],["A few small ones (notifications, approvals)",1],["Moderate automation for key processes",2],["Extensive automation connected to several business systems",3]],"fix":"Automate one repetitive approval or hand-off this quarter. It builds the habits and data you need for AI."},{"cat":2,"q":"Do employees use AI tools like Copilot, Gemini or ChatGPT today?","opts":[["No exposure yet",0],["A few people use free or trial tools on their own",1],["We've piloted paid licenses",2],["AI assistants are deployed across departments",3]],"fix":"Unmanaged free AI tools are a data-leak risk. Approve one business-grade tool, set a usage policy, and pilot it with a small group."},{"cat":3,"q":"Do employees get digital-skills or AI training?","opts":[["None",0],["Occasional optional sessions",1],["Structured training for key tools",2],["Ongoing learning that includes AI and automation",3]],"fix":"Schedule short, role-based training on the tools you already have. Adoption, not licenses, drives the return."},{"cat":3,"q":"Are your business processes documented (SOPs, workflows)?","opts":[["No, it's mostly in people's heads",0],["Some are documented but outdated",1],["Most key workflows are documented and standard",2],["Fully documented, mapped and ready for automation",3]],"fix":"Document your top 5 repeatable processes. You can't automate, or hand to AI, what isn't written down."}]},"cyber":{"key":"cyber","name":"Cybersecurity Readiness Self-Assessment","short":"Cybersecurity Readiness","form":"Self-Assessment - Cybersecurity","intro":"Find out how ready your business is to withstand cyber threats and protect what matters. 10 quick questions, about 3 minutes. You get your score, your level and a prioritized action list at the end, plus a copy by email.","scoreLabel":"Cybersecurity Readiness Score","higherIsBetter":true,"levels":[{"min":0,"name":"Level 1 \u00b7 At Risk","page":"/cybersecurity-readiness-results-reactive-level/","summary":"You have some basic protection, but important gaps leave the business exposed to downtime, data loss and ransomware. The fundamentals below will cut your risk the fastest.","focus":["Turn on MFA everywhere, starting with email and remote access","Verify backups and test a restore","Replace basic antivirus with managed endpoint protection (EDR)","Put a written onboarding/offboarding checklist in place"]},{"min":40,"name":"Level 2 \u00b7 Developing","page":"/cybersecurity-readiness-results-managed-level/","summary":"Some important protections are in place, but gaps in logins, backups or monitoring still leave the business exposed. Closing them is usually quick and affordable.","focus":["Enforce MFA on every account, with no exceptions","Move to managed endpoint protection (EDR) on every device","Back up email, files and servers to an isolated copy and test a restore","Remove shared accounts and review who has admin rights"]},{"min":60,"name":"Level 3 \u00b7 Managed","page":"/cybersecurity-readiness-results-managed-level/","summary":"Many core controls are in place. The next step is visibility and response: knowing when something is wrong, testing your recovery, and preparing your people.","focus":["Add 24/7 monitoring and response, not just business hours","Test your incident response plan with a tabletop exercise","Start ongoing phishing simulations and training","Review access and permissions quarterly"]},{"min":80,"name":"Level 4 \u00b7 Optimized","page":"/cybersecurity-readiness-results-proactive-level/","summary":"You have strong controls, visibility and awareness. The focus now is keeping it that way through regular testing, reporting and continuous improvement.","focus":["Run an annual third-party risk assessment or penetration test","Map controls to your cyber insurance and compliance requirements","Report security metrics to leadership quarterly","Extend data loss prevention to all sensitive data"]}],"categories":["Devices & Network","Identity & Access","Data Protection","People & Response"],"questions":[{"cat":0,"q":"How are your computers, laptops and servers protected?","opts":[["Basic antivirus each user installs",0],["Centrally managed antivirus and firewall",1],["Managed endpoint protection with patching and monitoring",2],["Managed EDR/XDR with 24/7 response and reporting",3]],"fix":"Upgrade to managed EDR (endpoint detection and response). Traditional antivirus misses most modern ransomware."},{"cat":0,"q":"How is your firewall and network security managed?","opts":[["Default internet-provider modem/router",0],["Business firewall set up once",1],["Firewall updated regularly with rule reviews",2],["Next-gen firewall that is monitored, patched and audited",3]],"fix":"Put a business-grade firewall in place with firmware updates and an annual rule review."},{"cat":0,"q":"How often are systems and applications patched?","opts":[["When someone remembers or something breaks",0],["Manually, about monthly",1],["Automated for most systems",2],["Centrally managed and monitored, with compliance reports",3]],"fix":"Automate patching for Windows, macOS and third-party apps, with a monthly report of what's missing."},{"cat":1,"q":"Do all users have their own logins, with the right permissions?","opts":[["Shared accounts are common",0],["Mostly unique accounts, permissions never reviewed",1],["Unique accounts with periodic access reviews",2],["Role-based access, MFA and least privilege everywhere",3]],"fix":"Eliminate shared accounts and enforce MFA. Stolen passwords are the #1 way attackers get in."},{"cat":1,"q":"How do you handle new hires and departures in IT?","opts":[["Manually, no checklist",0],["A basic checklist, not always followed",1],["A standard IT procedure for every add and termination",2],["Automated provisioning and removal with audit logs",3]],"fix":"Create a hire/termination checklist so access is removed the same day someone leaves."},{"cat":2,"q":"How are your critical files and data backed up?","opts":[["Not sure, or done manually",0],["Basic local backup (USB drive or NAS)",1],["Cloud backup for key data",2],["Managed cloud and local backups, tested regularly",3]],"fix":"Back up Microsoft 365 or Google Workspace and your servers to an isolated cloud copy, and test a restore every quarter. Untested backups often fail when you need them."},{"cat":2,"q":"Do you use encryption or data loss prevention (DLP)?","opts":[["None",0],["Some files encrypted manually",1],["Device and email encryption turned on",2],["Company-wide DLP and encryption, monitored",3]],"fix":"Turn on full-disk encryption for all laptops and DLP rules for sensitive data in Microsoft 365 or Google Workspace."},{"cat":3,"q":"Do employees receive cybersecurity awareness training?","opts":[["Never",0],["Once, during onboarding",1],["Annual or quarterly training",2],["Ongoing phishing simulations and adaptive training",3]],"fix":"Start monthly phishing simulations with short training. Most breaches start with one click."},{"cat":3,"q":"Do you have an incident response or recovery plan?","opts":[["None",0],["Informal: \"call IT\"",1],["A written plan stored internally",2],["A documented, tested plan with roles and communication steps",3]],"fix":"Write a one-page incident plan (who to call, what to shut off, how to communicate) and walk through it once a year."},{"cat":3,"q":"Who watches your network and systems for threats?","opts":[["No one, we react when something happens",0],["Internal IT when issues come up",1],["An MSP or IT team during business hours",2],["24/7 monitoring and alerts with automated response",3]],"fix":"Attacks happen nights and weekends. Add 24/7 monitoring with a team that can isolate a device in minutes."}]},"debt":{"key":"debt","name":"Technical Debt Self-Assessment","short":"Technical Debt","form":"Self-Assessment - Technical Debt","intro":"Find out how much technical debt may be affecting your business and where your biggest technology risks are. 10 quick questions, about 3 minutes. You get your score, your level and a prioritized action list at the end, plus a copy by email.","scoreLabel":"Technology Health Score","higherIsBetter":true,"levels":[{"min":0,"name":"Level 1 \u00b7 At Risk","page":"/technical-debt-results-high-level/","summary":"Several parts of your technology may be creating real operational, security or business risk. The goal isn't to replace everything at once. It's to fix the most urgent risks first, in the right order.","focus":["Verify backups and recovery first","Replace or isolate unsupported systems","Get patching and security tools under management","Build a 12-month remediation roadmap and budget"]},{"min":40,"name":"Level 2 \u00b7 Developing","page":"/technical-debt-results-moderate-level/","summary":"Several parts of your technology are aging or depend on one or two people. Nothing may be on fire today, but the risk and the cost grow every year it waits.","focus":["Verify backups and test a restore","Inventory hardware and software with end-of-support dates","Document the network, vendors and admin access","Set a 4-year device replacement cycle and budget for it"]},{"min":60,"name":"Level 3 \u00b7 Managed","page":"/technical-debt-results-moderate-level/","summary":"Some areas work well while others are adding risk, inefficiency or cost. A phased plan will keep debt from growing as the business grows.","focus":["Inventory aging and end-of-life hardware and software","Test backups and document recovery steps","Fill the documentation gaps","Plan upgrades in your budget before they become urgent"]},{"min":80,"name":"Level 4 \u00b7 Optimized","page":"/technical-debt-results-low-level/","summary":"Your technology is generally current, well-maintained and proactively managed. Staying there takes ongoing attention and planned refresh cycles.","focus":["Keep a 4-year hardware refresh plan and track software end-of-support dates","Review IT strategy annually with leadership","Keep testing backups and security controls","Keep documentation current as systems change"]}],"categories":["Lifecycle","Operations & Support","Risk & Security"],"questions":[{"cat":0,"q":"How old are most of the computers your team uses every day?","opts":[["Mostly under 3 years old and under warranty",3],["Mostly 3\u20135 years old, some slowing down",1.5],["Several are 5\u20137 years old and cause regular frustration",0.5],["Many are over 7 years old or unsupported",0]],"fix":"Set a 4-year replacement cycle and budget for it. Old devices cost more in lost time than they save."},{"cat":1,"q":"How often are operating systems, applications and security tools updated?","opts":[["Automatically, reviewed monthly by IT",3],["Updates happen, but not on a schedule",1.5],["Only when something breaks",0.5],["We're not sure what's patched or when",0]],"fix":"Put patching under central management with a monthly compliance report."},{"cat":0,"q":"Are any systems or software past the vendor's end-of-support date?","opts":[["No, we track end-of-life dates and plan ahead",3],["Maybe one or two, and we have a plan",1.5],["Yes, some legacy systems we haven't replaced",0.5],["Yes, and we're not sure what's still supported",0]],"fix":"Build an inventory with end-of-support dates. Unsupported systems no longer get security fixes."},{"cat":2,"q":"How would you describe your backup and disaster recovery?","opts":[["Automated daily backups, tested quarterly, with a written recovery plan",3],["Backups exist but aren't tested; the plan is informal",1.5],["Backups are inconsistent; some data may not be covered",0.5],["No formal backup, or it's never been verified",0]],"fix":"This is the first thing to fix. Confirm what's backed up, test a restore, and write down the recovery steps."},{"cat":1,"q":"How well is your IT documented? (network diagram, passwords, vendors, inventory)","opts":[["Fully documented and kept current",3],["Partly documented; some of it relies on memory",1.5],["Minimal; knowledge lives with one or two people",0.5],["Little to none; if a key person left, we'd be stuck",0]],"fix":"Document the network, vendors, licenses and admin access in a secure, shared system so no one person is a single point of failure."},{"cat":1,"q":"How is day-to-day IT support handled?","opts":[["An IT partner or internal team with proactive monitoring",3],["We have a provider but mostly call when something breaks",1.5],["Someone whose main job isn't IT handles it",0.5],["We figure it out ourselves",0]],"fix":"Move from break-fix to proactive support with monitoring, so problems are fixed before people notice."},{"cat":2,"q":"Which best describes your cybersecurity protection?","opts":[["EDR, email filtering, MFA and firewall, all managed",3],["Basic antivirus and firewall; MFA on some systems",1.5],["Antivirus only, or unsure what's deployed",0.5],["No formal security tools or review",0]],"fix":"Close the basics: managed EDR, email filtering and MFA on every account."},{"cat":2,"q":"How do you manage passwords and access to business systems?","opts":[["Company password manager, MFA on all key systems, formal offboarding",3],["Password manager for some, MFA on some, informal offboarding",1.5],["Shared passwords are common; MFA rarely used",0.5],["Passwords shared freely; former employees may still have access",0]],"fix":"Roll out a company password manager and MFA, and audit for accounts of former employees."},{"cat":0,"q":"How is your core infrastructure hosted and managed?","opts":[["Cloud or hybrid, documented and reviewed regularly",3],["Mix of cloud and aging on-site servers",1.5],["Mainly on-site servers not reviewed in years",0.5],["We're not sure how it's hosted or who owns it",0]],"fix":"Review on-site servers for a move to the cloud. It usually lowers risk and removes a hardware refresh."},{"cat":1,"q":"When did you last do a formal IT or technology review?","opts":[["Within the last 12 months; we review IT yearly",3],["1\u20132 years ago; we know we're overdue",1.5],["3+ years ago, or only after an incident",0.5],["Never",0]],"fix":"Schedule an annual IT review with a written roadmap and budget. It's how debt stays visible."}]},"maturity":{"key":"maturity","name":"IT Maturity Self-Assessment","short":"IT Maturity","form":"Self-Assessment - IT Maturity","intro":"See how your technology stacks up across security, devices, network, cloud and operations. 20 plain-English questions, about 6 minutes. At the end you get your maturity score, your level and a clear list of what to improve next, plus a copy by email.","scoreLabel":"IT Maturity Score","higherIsBetter":true,"levels":[{"min":0,"name":"Level 1 \u00b7 At Risk","summary":"IT mostly reacts to problems. Key security controls and standards are missing, which means more downtime, more risk and higher hidden costs.","focus":["Close the security basics: MFA, conditional access, no local admin","Bring every device under central management","Move files and core systems to the cloud","Standardize hiring and termination steps"]},{"min":40,"name":"Level 2 \u00b7 Developing","summary":"The basics are in place, but standards are uneven. Closing the gaps below will cut tickets, risk and surprise costs.","focus":["Finish the security controls that are only partial","Set hardware standards and a replacement cycle","Segment the network and add backup internet","Move to a Microsoft 365 or Google Workspace plan that includes the security features"]},{"min":60,"name":"Level 3 \u00b7 Managed","summary":"Your IT is well managed and standardized. The remaining gaps are about advanced security and investing ahead of problems.","focus":["Add SASE/PAM and DLP for advanced protection","Track tickets per user and fix root causes","Invest a set share of the IT budget in improvements","Review cyber insurance coverage against your controls"]},{"min":80,"name":"Level 4 \u00b7 Optimized","summary":"Your technology is a strategic asset: secure, standardized, cloud-first and continuously improved. Keep measuring and reinvesting to stay here.","focus":["Keep a 3-year technology roadmap tied to business goals","Review security posture and insurance every year","Keep tickets per user low by fixing root causes","Keep investing in automation and AI"]}],"categories":["Security","Device & Endpoint","Network & Connectivity","Cloud & Platform","Policy & Operations"],"questions":[{"cat":0,"name":"Data Loss Prevention","w":3,"q":"If an employee tried to email a sensitive file, such as customer data or financial information, to someone outside the company, would anything prevent the email from being sent or alert someone that sensitive information was being shared?","why":"A single data breach can trigger regulatory fines, reputational damage, and loss of customer trust. DLP is a primary control required by most cyber insurers and compliance frameworks.","opts":[["Fully Implemented",3,"Yes \u2014 we automatically block or flag sensitive data before it can leave the company, across email, cloud storage, and devices."],["Partially Implemented",1.5,"Somewhat \u2014 we catch it in some places (like email) but not everywhere (like cloud uploads or USB drives)."],["Not Implemented",0,"No \u2014 sensitive data could leave the company and nobody would know."]],"fix":"Turn on DLP policies in Microsoft 365 or Google Workspace for client, financial and personal data."},{"cat":0,"name":"Conditional Access Policy","w":3,"q":"Does every login need a second verification step and an approved device, or could someone log in from any laptop or phone with just a password?","why":"Without Conditional Access, stolen credentials alone can compromise your entire environment. This is a foundational Zero Trust control required by most cyber liability insurers.","opts":[["Fully Implemented",3,"Yes \u2014 every login requires a second verification step (such as a phone approval), and access is only allowed from devices that have been approved and secured."],["Partially Implemented",1.5,"Somewhat \u2014 this is required for some employees or apps, but not everyone."],["Not Implemented",0,"No \u2014 an employee could access their work email from a home computer, personal phone, or other device using only their password."]],"fix":"Enforce Conditional Access so only trusted users on trusted devices can sign in."},{"cat":0,"name":"SASE \u2014 Secure Access Service Edge","w":2,"q":"When employees work from home, at a coffee shop, or while traveling, are they protected by the same level of security as they would be if they were working in the office?","why":"Traditional perimeter security fails in a cloud-first, hybrid-work world. SASE extends security policy to every user and device wherever they connect, eliminating the concept of a trusted internal network.","opts":[["Fully Implemented",3,"Yes \u2014 no matter where they connect from, employees get the same protection (blocked threats, filtered web access) as if they were in the office."],["Partially Implemented",1.5,"Somewhat \u2014 some of that protection follows them, but not all of it."],["Not Implemented",0,"No \u2014 once employees leave the office, they're largely on their own, protected only by a basic VPN (or nothing at all)."]],"fix":"Add SASE so remote and traveling staff get the same protection as the office."},{"cat":0,"name":"PAM \u2014 Privileged Access Management","w":2,"q":"For the handful of \"master key\" admin accounts that can access everything, are those passwords properly secured and monitored, or could someone use them without anyone knowing?","why":"Privileged accounts are the highest-value target in any breach. PAM eliminates persistent admin credentials that attackers can steal and reuse, and provides a full audit trail of every privileged action.","opts":[["Fully Implemented",3,"Locked down \u2014 admin passwords are stored in a secure vault, changed automatically, and every use is logged. Nobody has \"always-on\" admin access."],["Partially Implemented",1.5,"Somewhat \u2014 some admin accounts are managed this way, but not all of them."],["Not Implemented",0,"No \u2014 admin passwords are shared or never changed, and there's no record of who used them or when."]],"fix":"Use Privileged Access Management to control, time-limit and log every admin account."},{"cat":0,"name":"No Local Admin Rights","w":3,"q":"Can employees install any software they want on their work laptop, or does IT need to approve it first?","why":"Local admin rights are how malware spreads and attackers escalate privileges after initial compromise. Removing them is a key benchmark in CIS Controls and NIST frameworks.","opts":[["Fully Implemented",3,"IT must approve \u2014 employees can't install software or change system settings on their own."],["Partially Implemented",1.5,"Somewhat \u2014 most employees need approval, but a few people can still install anything they want."],["Not Implemented",0,"No \u2014 any employee can install anything on their laptop, including things that could carry malware."]],"fix":"Remove local admin rights. It stops most malware from installing."},{"cat":0,"name":"Cyber Insurance","w":2,"q":"If your company got hit by ransomware or a data breach tomorrow, would cyber insurance help cover the cost?","why":"Cyber insurers now conduct rigorous control assessments before issuing policies. Active coverage confirms your organization has cleared a documented baseline security review and is financially protected.","opts":[["Fully Implemented",3,"Yes \u2014 we have an active policy that covers ransomware, breach response, and lost business, and our security controls meet what the insurer requires."],["Partially Implemented",1.5,"Somewhat \u2014 we have a policy, but it may be outdated or we haven't fully met what the insurer requires to actually pay out."],["Not Implemented",0,"No \u2014 we have no coverage. If something happens, the company pays for all of it out of pocket."]],"fix":"Get cyber insurance and check that your controls meet the policy\u2019s requirements, or claims can be denied."},{"cat":1,"name":"MDM \u2014 Mobile Device Management","w":3,"q":"If an employee's laptop or phone was lost or stolen, could IT remotely lock it or wipe the company data off of it?","why":"Without MDM, IT has zero visibility or control over devices once they leave the office. MDM enables remote wipe, patch enforcement, and the compliance signals that feed Conditional Access decisions.","opts":[["Fully Implemented",3,"Yes \u2014 every company device can be remotely locked, wiped, or checked for security compliance at any time."],["Partially Implemented",1.5,"Somewhat \u2014 this works for some devices, but not all of them are set up this way."],["Not Implemented",0,"No \u2014 if a device was lost or stolen, IT would have no way to lock it or erase company data remotely."]],"fix":"Enroll every device in central management for patching, monitoring and remote wipe."},{"cat":1,"name":"Standardized Device Fleet & Refresh Cycle","w":2,"q":"Are employee laptops replaced on a regular schedule (every few years), or do people keep using the same computer until it breaks?","why":"Hardware older than 4 years introduces firmware/TPM gaps for modern security features, increases support ticket volume, and degrades employee productivity. Standardization reduces support complexity.","opts":[["Fully Implemented",3,"Yes \u2014 every laptop is replaced on a set schedule, and nothing in use is older than 4 years."],["Partially Implemented",1.5,"Somewhat \u2014 we have a plan, but some laptops are older than 4 years or only get replaced when they break."],["Not Implemented",0,"No \u2014 laptops are only replaced when they die, so we have a mix of old and new equipment with no real schedule."]],"fix":"Set a hardware standard and a 4-year replacement cycle so aging laptops don\u2019t slow people down."},{"cat":1,"name":"Endpoint Detection & Response","w":3,"q":"If malware or ransomware landed on an employee's laptop, would it be caught and stopped automatically \u2014 or could it spread before anyone noticed?","why":"Traditional antivirus only catches known threats. EDR detects suspicious behavior in real time and can automatically isolate an infected device before ransomware spreads to the rest of the network.","opts":[["Fully Implemented",3,"Yes \u2014 it's detected and isolated automatically, and IT is alerted immediately."],["Partially Implemented",1.5,"Somewhat \u2014 we have antivirus, but no automatic isolation or 24/7 monitoring."],["Not Implemented",0,"No \u2014 we'd likely find out only after something broke."]],"fix":"Replace basic antivirus with managed EDR that isolates an infected device automatically."},{"cat":2,"name":"Managed Network Hardware with VLAN Segmentation","w":2,"q":"Is your network separated so that if a guest's laptop or a printer got infected, the infection couldn't spread to your core business systems?","why":"A single-vendor managed stack provides centralized visibility and consistent policy enforcement. VLANs contain lateral movement \u2014 a compromised IoT or guest device cannot reach corporate systems.","opts":[["Fully Implemented",3,"Yes \u2014 our network is divided into separate lanes (corporate, guest, printers, phones), so a problem in one area can't spread to the others."],["Partially Implemented",1.5,"Somewhat \u2014 some separation exists, but not everything is divided cleanly."],["Not Implemented",0,"No \u2014 everything (computers, guest devices, printers) is on one shared network, so a problem anywhere could spread everywhere."]],"fix":"Segment the network so a compromised guest device or printer can\u2019t reach business data."},{"cat":2,"name":"Redundant Internet Connectivity","w":2,"q":"If your main internet connection went down, would the office switch to a backup automatically, or would everyone just stop working?","why":"For a cloud-first organization, internet connectivity is functionally equivalent to power. A single point of failure here stops all operations. Tested redundancy is a foundational business continuity control.","opts":[["Fully Implemented",3,"Yes \u2014 we have a backup internet connection that kicks in automatically, and we test it regularly to make sure it actually works."],["Partially Implemented",1.5,"Somewhat \u2014 we have a backup, but someone has to switch to it manually, or it's untested, or not every office has one."],["Not Implemented",0,"No \u2014 if our internet goes down, the entire office stops working until it's fixed."]],"fix":"Add a second internet connection with automatic failover."},{"cat":2,"name":"VoIP \u2014 Cloud Phone System","w":1,"q":"If the office building lost power or an employee worked from home, would your phone system still work?","why":"Cloud VoIP eliminates on-premise hardware maintenance, enables full phone functionality for remote employees, and integrates natively with Microsoft 365, Google Workspace and other collaboration platforms.","opts":[["Fully Implemented",3,"Yes \u2014 our phone system runs entirely in the cloud, so calls, voicemail, and conferencing work from anywhere, even if the office loses power."],["Partially Implemented",1.5,"Somewhat \u2014 some of our phone system is cloud-based, but we still rely on physical phone equipment in the office."],["Not Implemented",0,"No \u2014 our phones depend on equipment physically sitting in the office. If it loses power or fails, the phones go down."]],"fix":"Move to cloud phones (e.g. Teams Phone, Google Voice or a hosted VoIP service) to cut cost and work from anywhere."},{"cat":2,"name":"Cloud-Managed Print Solution","w":1,"q":"Are your office printers managed and monitored remotely by IT, or are they just sitting on the network as an open door for anyone to find?","why":"Legacy network-attached printers are a frequently exploited attack vector \u2014 typically running outdated firmware. Cloud print management removes printers from direct network exposure and centralizes access governance.","opts":[["Fully Implemented",3,"Managed \u2014 printers are controlled through a secure cloud service, and new employees automatically get the right printers set up without IT manually configuring each one."],["Partially Implemented",1.5,"Somewhat. Some printers are managed this way, but others are manually added."],["Not Implemented",0,"Open door. We add the printer that someone needs when they need it, with no central oversight, which hackers commonly target."]],"fix":"Use cloud print management so printers are secured and new employees get them automatically."},{"cat":3,"name":"No On-Premise Servers","w":2,"q":"If a fire, flood, or hardware failure destroyed your office overnight, would your business systems and data still be safe and accessible?","why":"Eliminating on-premise servers removes the burden of physical security, power, cooling, and hardware refresh. Disaster recovery and resilience are handled by cloud providers built for that purpose.","opts":[["Fully Implemented",3,"Yes \u2014 everything runs in the cloud. There's no physical server in our office that could be destroyed or fail."],["Partially Implemented",1.5,"Somewhat \u2014 most of our systems are in the cloud, but a few still depend on a physical server in the office."],["Not Implemented",0,"No \u2014 we still rely heavily on physical servers sitting in our office, which means real physical risk and ongoing maintenance costs."]],"fix":"Plan a move off local servers to remove hardware risk and refresh costs."},{"cat":3,"name":"Cloud Document Management Platform","w":2,"q":"Do you have one official place where all company files live with controlled access, or are files scattered across personal Dropbox accounts, USB drives, and random folders?","why":"Centralizing on a professional cloud document platform enables consistent access governance, SSO-based authentication, group-level permissions, and audit logging across all company files. Data sprawl across unmanaged storage makes breach containment and offboarding nearly impossible.","opts":[["Fully Implemented",3,"Yes \u2014 all company files live in one secure, official system, and access is controlled by role. No personal Dropbox folders or random storage floating around."],["Partially Implemented",1.5,"Somewhat \u2014 we have an official system, but some files still live outside it in personal accounts or unmanaged drives."],["Not Implemented",0,"No \u2014 files are scattered across personal accounts, local drives, and random storage with no consistent control over who can access what."]],"fix":"Centralize files in SharePoint/OneDrive or Google Drive with clear permissions."},{"cat":3,"name":"Microsoft 365 / Google Workspace Licensing","w":3,"q":"Are you paying for the Microsoft 365 or Google Workspace plan that actually includes the security tools (device management, antivirus, data protection), or a cheaper plan that doesn't have them?","why":"The right plan (Microsoft 365 Business Premium, or Google Workspace Enterprise) is the prerequisite for most items on this assessment. Without it, device management, conditional access, endpoint protection and data loss prevention are unavailable \u2014 making a modern security stack impossible.","opts":[["Fully Implemented",3,"Yes \u2014 everyone is on the plan that includes device management, built-in antivirus, and data protection tools."],["Partially Implemented",1.5,"Somewhat \u2014 some employees have the higher plan, but others are on a cheaper plan without those security tools."],["Not Implemented",0,"No \u2014 we're on a cheaper plan, which means we don't have access to key security tools at all."]],"fix":"Plans like Microsoft 365 Business Premium (Intune, Defender, Conditional Access) or Google Workspace Enterprise include the security features most other answers depend on."},{"cat":4,"name":"Hire / Termination IT Policy","w":3,"q":"When someone leaves the company, is their access to email, files, and systems cut off immediately, or could a former employee still log in weeks later?","why":"Orphaned accounts from former employees are one of the most preventable and frequently exploited breach vectors. A well-executed offboarding process ensures terminated users lose all access instantly.","opts":[["Fully Implemented",3,"Cut off immediately \u2014 access is revoked the moment someone leaves, every time, following a documented checklist."],["Partially Implemented",1.5,"Somewhat \u2014 we have a process, but it's not always followed consistently, so access sometimes lingers."],["Not Implemented",0,"No \u2014 there's no formal process, so former employees could still have working access after they leave."]],"fix":"Standardize IT onboarding and offboarding so access is set and removed the same day."},{"cat":4,"name":"Data Retention & Disposition Policy","w":2,"q":"Do you have rules for how long different types of data are kept \u2014 and are those rules automatically enforced, or does everything just pile up forever?","why":"Keeping data longer than necessary increases breach exposure and legal liability. A documented, enforced retention policy is a baseline requirement for SOC 2, HIPAA, GDPR, and most cyber insurance questionnaires.","opts":[["Fully Implemented",3,"Yes \u2014 we have written rules for how long different data is kept, and the system automatically enforces them."],["Partially Implemented",1.5,"Somewhat \u2014 we have written rules, but nothing actually enforces them, so data often sticks around longer than it should."],["Not Implemented",0,"No \u2014 there are no rules. Data just piles up indefinitely with no oversight."]],"fix":"Write a retention policy covering how long data is kept and what happens to a leaver\u2019s data."},{"cat":4,"name":"Low Reactive Ticket Rate","w":2,"q":"How often do employees run into IT problems that need a help ticket \u2014 rarely, occasionally, or constantly?","why":"Ticket volume is a direct proxy for infrastructure health and IT posture. High ticket rates signal aging hardware, poor onboarding, or reactive management. Low rates reflect environments designed and maintained proactively.","opts":[["Excellent",3,"Rarely \u2014 most employees go a month or more without needing IT help. Problems are usually caught before anyone notices."],["At Target",1.5,"Occasionally \u2014 most employees submit a ticket every couple of months. Things work, but a few recurring annoyances pop up."],["At Risk / Failing",0,"Constantly \u2014 employees are frequently stuck waiting on IT, which usually points to aging equipment or a support team that's always playing catch-up."]],"fix":"Track tickets per user and fix the root causes behind repeat issues."},{"cat":4,"name":"IT Continuous Improvement Investment","w":1,"q":"Does your company have a real budget and plan to proactively improve IT, or does IT spending only happen when something breaks?","why":"Organizations that consistently invest in IT improvement build compounding maturity \u2014 each completed project reduces future risk and lowers operational overhead. A documented roadmap with active execution carries weight independent of the exact spend percentage. Without one, IT is permanently reactive.","opts":[["Budgeted + Active Roadmap",3,"Yes \u2014 we have a dedicated budget and a real plan that gets reviewed and acted on regularly, not just talked about."],["Roadmap Exists, Spend Varies",1.5,"Somewhat \u2014 we have ideas and a rough plan, but spending is inconsistent and things get done only when there's time."],["No Budget or Roadmap",0,"No \u2014 we only spend on IT when something breaks or a vendor forces our hand. There's no forward-looking plan."]],"fix":"Set aside a fixed share of the IT budget for planned improvements, so upgrades don\u2019t wait for emergencies."}]}};

  var CSS = "#cio-assessment{--navy:#0b1844;--blue:#0d65ce;--blue-2:#e7f0fb;--peach:#b5520f;--peach-d:#93420c;--ink:#0e1a40;--muted:#5b6475;--line:#e3e7ef;--bg:#ffffff;--soft:#f6f8fb;--good:#1f9d6b;--mid:#e0a100;--bad:#d6453d}#cio-assessment,#cio-assessment *{box-sizing:border-box}#cio-assessment{background:var(--bg);color:var(--ink);font-family:\"Noto Sans\",-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}#cio-assessment .cio-wrap{max-width:760px;margin:0 auto;padding:24px 16px 40px}#cio-assessment .cio-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:28px;box-shadow:0 6px 24px rgba(14,31,77,.06)}#cio-assessment .cio-eyebrow{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue);margin:0 0 6px}#cio-assessment .cio-h{font-size:28px;line-height:1.2;margin:0 0 10px;color:var(--navy)}#cio-assessment h2.cio-h2{font-size:20px;margin:28px 0 12px;color:var(--navy)}#cio-assessment p.cio-p{margin:0 0 14px;color:var(--muted)}#cio-assessment .cio-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media (max-width:560px){.cio-grid{grid-template-columns:1fr}#cio-assessment .cio-card{padding:20px}#cio-assessment .cio-h{font-size:24px}}#cio-assessment .cio-field label{display:block;font-size:14px;font-weight:600;margin:0 0 6px;color:var(--ink)}#cio-assessment .cio-field input{width:100%;height:46px;padding:0 14px;font-size:16px;border:1px solid #cdd4e1;border-radius:10px;background:#fff;color:var(--ink)}#cio-assessment .cio-field input:focus{outline:0;border-color:var(--blue);box-shadow:0 0 0 3px rgba(13,101,206,.15)}#cio-assessment .cio-field.full{grid-column:1/-1}#cio-assessment .cio-err{color:var(--bad);font-size:13px;margin-top:6px;min-height:0}#cio-assessment .cio-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}#cio-assessment .cio-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 22px;border:0;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer;text-decoration:none;transition:background .15s,transform .05s}#cio-assessment .cio-btn:active{transform:translateY(1px)}#cio-assessment .cio-btn.primary{background:var(--blue);color:#fff}#cio-assessment .cio-btn.primary:hover{background:#0a51a5}#cio-assessment .cio-btn.cta{background:var(--peach);color:#fff}#cio-assessment .cio-btn.cta:hover{background:var(--peach-d)}#cio-assessment .cio-btn.ghost{background:0 0;color:var(--blue);border:1px solid #cdd4e1}#cio-assessment .cio-btn[disabled]{opacity:.5;cursor:not-allowed}#cio-assessment .cio-actions{display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:22px;flex-wrap:wrap}#cio-assessment .cio-fine{font-size:12px;color:var(--muted);margin-top:14px}#cio-assessment .cio-progress{height:8px;background:var(--soft);border-radius:99px;overflow:hidden;margin:4px 0 18px}#cio-assessment .cio-progress>i{background:var(--blue);transition:width .25s}#cio-assessment .cio-step{font-size:13px;color:var(--muted);display:flex;justify-content:space-between}#cio-assessment .cio-q{font-size:21px;font-weight:700;color:var(--navy);margin:6px 0 18px;line-height:1.3}#cio-assessment .cio-opts{display:grid;gap:10px}#cio-assessment .cio-opt{display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;padding:14px 16px;border:1px solid #cdd4e1;border-radius:10px;background:#fff;font-size:16px;color:var(--ink);cursor:pointer;line-height:1.35}#cio-assessment .cio-opt.sel,#cio-assessment .cio-opt:hover{border-color:var(--blue);background:var(--blue-2)}#cio-assessment .cio-opt.sel{box-shadow:inset 0 0 0 1px var(--blue)}#cio-assessment .cio-opt .dot{flex:0 0 18px;height:18px;border:2px solid #9aa6bc;border-radius:50%;margin-top:1px}#cio-assessment .cio-opt.sel .dot{border-color:var(--blue);background:radial-gradient(circle,var(--blue) 45%,transparent 50%)}#cio-assessment .cio-unsure{background:0 0;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;font-size:14px;margin-top:10px;padding:0}#cio-assessment .cio-unsure.sel{color:var(--blue);font-weight:700}#cio-assessment .cio-cat{display:inline-block;font-size:12px;font-weight:600;color:var(--blue);background:var(--blue-2);border-radius:99px;padding:2px 10px}#cio-assessment .cio-score{display:flex;gap:24px;align-items:center;flex-wrap:wrap;margin:8px 0 6px}#cio-assessment .cio-gauge{position:relative;width:150px;height:150px;flex:0 0 150px}#cio-assessment .cio-gauge svg{transform:rotate(-90deg)}#cio-assessment .cio-gauge .num,#cio-assessment .cio-prio li:before{position:absolute;display:flex;align-items:center;justify-content:center}#cio-assessment .cio-gauge .num{inset:0;flex-direction:column}#cio-assessment .cio-gauge .num b{font-size:38px;color:var(--navy);line-height:1}#cio-assessment .cio-gauge .num span{font-size:12px;color:var(--muted)}#cio-assessment .cio-level{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}#cio-assessment .cio-level-name{font-size:26px;font-weight:800;color:var(--navy);margin:2px 0 6px}#cio-assessment .cio-scale{display:flex;gap:4px;margin:10px 0 0}#cio-assessment .cio-scale div{flex:1;height:8px;border-radius:99px;background:var(--line)}#cio-assessment .cio-scale div.on{background:var(--blue)}#cio-assessment .cio-scale-l{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:4px;gap:4px}#cio-assessment .cio-bars{display:grid;gap:12px}#cio-assessment .cio-bar .t{display:flex;justify-content:space-between;font-size:14px;font-weight:600;margin-bottom:4px}#cio-assessment .cio-bar .track{height:10px;background:var(--soft);border-radius:99px;overflow:hidden}#cio-assessment .cio-bar .track i,#cio-assessment .cio-progress>i{display:block;height:100%;border-radius:99px}#cio-assessment .cio-prio{counter-reset:p;display:grid;gap:10px;padding:0;margin:0;list-style:none}#cio-assessment .cio-prio li{counter-increment:p;position:relative;padding:12px 14px 12px 48px;border:1px solid var(--line);border-radius:10px;background:#fff}#cio-assessment .cio-prio li:before{content:counter(p);left:14px;top:12px;width:24px;height:24px;border-radius:50%;background:var(--navy);color:#fff;font-size:13px;font-weight:700}#cio-assessment .cio-prio .qq{font-size:13px;color:var(--muted);margin-bottom:2px}#cio-assessment .cio-tag{display:inline-block;font-size:11px;font-weight:700;border-radius:99px;padding:1px 8px;margin-left:6px;vertical-align:middle}#cio-assessment .cio-tag.bad{background:#fde8e7;color:var(--bad)}#cio-assessment .cio-tag.mid{background:#fff4d6;color:#8a6400}#cio-assessment .cio-tag.unk{background:#eef0f4;color:var(--muted)}#cio-assessment .cio-focus{margin:0;padding-left:20px}#cio-assessment .cio-focus li{margin:4px 0}#cio-assessment .cio-table{width:100%;border-collapse:collapse;font-size:14px}#cio-assessment .cio-table td{border-top:1px solid var(--line);padding:8px 6px;vertical-align:top}#cio-assessment .cio-table td:last-child{text-align:right;white-space:nowrap;font-weight:600}#cio-assessment .cio-cta{background:var(--navy);color:#fff;border-radius:14px;padding:24px;margin-top:28px}#cio-assessment .cio-cta h3{margin:0 0 6px;font-size:20px}#cio-assessment .cio-cta p{margin:0 0 16px;color:#c9d3ea}#cio-assessment .cio-cta .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}#cio-assessment .cio-cta a.tel{color:#fff;font-weight:600}#cio-assessment .cio-sent{font-size:14px;color:var(--good);background:#e8f6ef;border-radius:10px;padding:10px 14px;margin:0 0 18px}#cio-assessment details.cio-ans summary{cursor:pointer;color:var(--blue);font-weight:600;margin-top:24px}@media print{.cio-noprint{display:none!important}#cio-assessment .cio-card{box-shadow:none;border:0;padding:0}#cio-assessment .cio-cta{background:#fff;color:var(--ink);border:1px solid var(--line)}#cio-assessment .cio-cta p{color:var(--muted)}}#cio-assessment .cio-field select{width:100%;height:46px;padding:0 12px;font-size:16px;border:1px solid #cdd4e1;border-radius:10px;background:#fff;color:var(--ink);font-family:inherit}#cio-assessment .cio-field select:focus{outline:0;border-color:var(--blue);box-shadow:0 0 0 3px rgba(21,101,216,.15)}#cio-assessment .cio-opt .lbl{display:flex;flex-direction:column;gap:3px}#cio-assessment .cio-opt .lbl b{color:var(--navy);font-size:16px}#cio-assessment .cio-opt .lbl .desc{font-size:14px;color:var(--muted)}#cio-assessment .cio-opt{white-space:normal!important;height:auto!important;min-width:0;max-width:100%;overflow-wrap:anywhere;word-break:normal;text-transform:none;letter-spacing:normal;font-family:inherit}#cio-assessment .cio-opt .lbl{min-width:0;flex:1 1 auto;white-space:normal}#cio-assessment .cio-opts,#cio-assessment .cio-card{min-width:0;max-width:100%}#cio-assessment .cio-why{margin-top:16px;padding:12px 14px;border-left:3px solid var(--blue);background:var(--soft);border-radius:0 10px 10px 0;font-size:14px;color:var(--muted)}#cio-assessment .cio-why b{display:block;color:var(--blue);font-weight:700;margin:0 0 4px}#cio-assessment .cio-why p{margin:0}#cio-assessment a{color:var(--blue)}#cio-assessment .cio-cta a.cio-btn{color:#fff}#cio-assessment .cio-cta span{color:#fff}#cio-assessment .cio-actions .cio-fine{margin-top:0}#cio-assessment .cio-btn,#cio-assessment .cio-unsure{text-transform:none;letter-spacing:normal;font-family:inherit}#cio-assessment .cio-h,#cio-assessment .cio-h2,#cio-assessment .cio-q,#cio-assessment .cio-level-name,#cio-assessment .cio-cta h3,#cio-assessment .cio-profile h3,#cio-assessment .cio-gauge .num b{font-family:\"Plus Jakarta Sans\",\"Noto Sans\",-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif}#cio-assessment .cio-h{font-weight:800}@media (max-width:560px){#cio-assessment .cio-q{font-size:18px}#cio-assessment .cio-opt{padding:12px 14px}#cio-assessment .cio-why{font-size:13px}}#cio-assessment .cio-brand{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:14px;margin:0 0 18px;border-bottom:3px solid var(--blue)}#cio-assessment .cio-brand img{height:38px;width:auto;display:block}#cio-assessment .cio-brand span{font-size:13px;color:var(--muted);font-weight:600}#cio-assessment .cio-scale-l span.on{color:var(--ink);font-weight:700}#cio-assessment .cio-profile{margin-top:28px;border:1px solid var(--line);border-radius:14px;padding:22px;background:var(--soft)}#cio-assessment .cio-profile h3{margin:0 0 6px;font-size:20px;color:var(--navy)}#cio-assessment .cio-profile ul{list-style:none;margin:0 0 16px;padding:0}#cio-assessment .cio-profile li{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--line)}#cio-assessment .cio-profile li .n{font-weight:600;color:var(--ink)}#cio-assessment .cio-profile li.me .n{color:var(--blue)}#cio-assessment .cio-chip{display:inline-block;color:#fff;font-size:13px;font-weight:700;border-radius:99px;padding:3px 12px;text-decoration:none}#cio-assessment a.cio-chip{color:#fff}#cio-assessment .cio-start{font-size:14px;font-weight:700;text-decoration:none}#cio-assessment .cio-printonly{display:none}@media print{html.cio-printing body *{visibility:hidden!important}html.cio-printing #cio-assessment,html.cio-printing #cio-assessment *{visibility:visible!important}html.cio-printing #cio-assessment{position:absolute;left:0;top:0;width:100%}html.cio-printing #cio-assessment .cio-noprint{display:none!important}#cio-assessment .cio-printonly{display:block}#cio-assessment .cio-wrap{max-width:none;padding:0}#cio-assessment .cio-prio li,#cio-assessment .cio-bar,#cio-assessment .cio-score{break-inside:avoid}#cio-assessment *{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}}";

  // ---------- helpers ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function track(action, key) {
    if (window.CIO_PREVIEW) return;
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'cio_assessment', cio_action: action, cio_assessment: key });
    } catch (e) {}
  }
  function levelIndex(pct) { var k = 0; CONFIG.levelMins.forEach(function (m, i) { if (pct >= m) k = i; }); return k; }
  function color(pct) { return CONFIG.levelColors[levelIndex(pct)]; }

  // Results kept in this browser only, so each report can show the whole profile.
  function loadResults() {
    try { return JSON.parse(localStorage.getItem(CONFIG.storeKey) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveResult(key, rec) {
    try { var all = loadResults(); all[key] = rec; localStorage.setItem(CONFIG.storeKey, JSON.stringify(all)); } catch (e) {}
  }

  // ---------- scoring ----------
  function weight(q) { return q.w || 1; }
  function maxPts(q) { return Math.max.apply(null, q.opts.map(function (o) { return o[1]; })); }
  function score(a, answers) {
    var got = 0, max = 0;
    a.questions.forEach(function (q, i) {
      max += maxPts(q) * weight(q);
      var ans = answers[i];
      if (ans && !ans.unsure) got += ans.pts * weight(q);
    });
    return max ? Math.round(got / max * 100) : 0;
  }
  function levelFor(a, pct) {
    var lv = a.levels[0];
    a.levels.forEach(function (l) { if (pct >= l.min) lv = l; });
    return lv;
  }
  function levelLabel(a, lv) { return lv.name; }
  function shortLevel(name) { return String(name).replace(/^Level \d \u00b7 /, ''); }
  function catScores(a, answers) {
    return a.categories.map(function (name, c) {
      var got = 0, max = 0;
      a.questions.forEach(function (q, i) {
        if (q.cat !== c) return;
        max += maxPts(q) * weight(q);
        var ans = answers[i];
        if (ans && !ans.unsure) got += ans.pts * weight(q);
      });
      return { name: name, pct: max ? Math.round(got / max * 100) : 0 };
    });
  }

  // ---------- report link (answers live in the URL hash) ----------
  function encode(a, answers, lead) {
    var r = answers.map(function (x) { return !x || x.unsure ? 'u' : String(x.idx); }).join('.');
    var p = 'a=' + a.key + '&r=' + r;
    if (lead && lead.first_name) p += '&n=' + encodeURIComponent(lead.first_name);
    if (lead && lead.computers) p += '&c=' + encodeURIComponent(lead.computers);
    return p;
  }
  function decode(a, hash) {
    var h = (hash || '').replace(/^#/, '');
    if (!h) return null;
    var p = {};
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
    });
    if (p.a !== a.key || !p.r) return null;
    var parts = p.r.split('.');
    if (parts.length !== a.questions.length) return null;
    var answers = parts.map(function (s, i) {
      var q = a.questions[i], n = parseInt(s, 10);
      if (isNaN(n) || n < 0 || n >= q.opts.length) return { idx: -1, pts: 0, unsure: true };
      return { idx: n, pts: q.opts[n][1], unsure: false };
    });
    return { answers: answers, first: p.n || '', computers: p.c || '' };
  }

  // ---------- one assessment instance ----------
  function mount(root) {
    var params = new URLSearchParams(location.search);
    var key = root.getAttribute('data-assessment') || params.get('a') || 'ai';
    var a = ASSESSMENTS[key];
    if (!a) { root.textContent = 'Unknown assessment.'; return; }
    var preview = root.hasAttribute('data-preview') || params.get('preview') === '1';
    if (preview) window.CIO_PREVIEW = true;

    var s = { step: -1, answers: [], lead: null, started: false };
    var curScore = 0;
    var wrap = el('div', { class: 'cio-wrap' });
    root.innerHTML = '';
    root.appendChild(wrap);

    function show(card) {
      wrap.innerHTML = '';
      wrap.appendChild(card);
    }
    function scrollTop() {
      var y = root.getBoundingClientRect().top + window.pageYOffset - 120;
      if (window.pageYOffset > y) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }

    // intro
    function intro() {
      show(el('div', { class: 'cio-card' }, [
        el('p', { class: 'cio-eyebrow', text: 'Free self-assessment' }),
        el('h2', { class: 'cio-h', text: a.name }),
        el('p', { class: 'cio-p', text: a.intro }),
        el('div', { class: 'cio-actions' }, [
          el('button', { type: 'button', class: 'cio-btn primary', text: 'Start the assessment \u2192', onclick: function () {
            if (!s.started) { s.started = true; track('start', a.key); }
            s.step = 0; question();
          } }),
          el('span', { class: 'cio-fine', text: 'No sign-up to start. ' + a.questions.length + ' questions.' })
        ])
      ]));
    }

    // question screens
    function question() {
      var i = s.step, q = a.questions[i], n = a.questions.length, cur = s.answers[i];
      var nextBtn = el('button', { type: 'button', class: 'cio-btn primary', text: i === n - 1 ? 'See my results \u2192' : 'Next \u2192', disabled: !cur, onclick: next });
      function pick(ans) {
        s.answers[i] = ans;
        question();
      }
      function next() {
        if (!s.answers[i]) return;
        if (i < n - 1) { s.step++; question(); } else { gate(); }
        scrollTop();
      }
      var order = q.opts.map(function (o, k) { return k; }).sort(function (x, y) { return q.opts[y][1] - q.opts[x][1] || x - y; });
      var opts = el('div', { class: 'cio-opts', role: 'radiogroup' }, order.map(function (k) {
        var o = q.opts[k];
        var sel = cur && !cur.unsure && cur.idx === k;
        var label = o[2] ? el('span', { class: 'lbl' }, [el('b', { text: o[0] }), el('span', { class: 'desc', text: o[2] })]) : el('span', { class: 'lbl', text: o[0] });
        return el('button', { type: 'button', role: 'radio', 'aria-checked': sel ? 'true' : 'false', class: 'cio-opt' + (sel ? ' sel' : ''), onclick: function () { pick({ idx: k, pts: o[1], unsure: false }); } },
          [el('span', { class: 'dot' }), label]);
      }));
      var unsure = el('button', { type: 'button', class: 'cio-unsure' + (cur && cur.unsure ? ' sel' : ''), text: 'Not sure', onclick: function () { pick({ idx: -1, pts: 0, unsure: true }); } });
      var why = q.why ? el('div', { class: 'cio-why' }, [el('b', { text: 'Why this matters' }), el('p', { text: q.why })]) : null;
      show(el('div', { class: 'cio-card' }, [
        el('div', { class: 'cio-step' }, [el('span', { text: 'Question ' + (i + 1) + ' of ' + n }), el('span', { class: 'cio-cat', text: a.categories[q.cat] })]),
        el('div', { class: 'cio-progress' }, [el('i', { style: 'width:' + Math.round((i + 1) / n * 100) + '%' })]),
        el('div', { class: 'cio-q', text: q.q }),
        opts, unsure, why,
        el('div', { class: 'cio-actions' }, [
          el('button', { type: 'button', class: 'cio-btn ghost', text: '\u2190 Back', onclick: function () { if (i === 0) intro(); else { s.step--; question(); } } }),
          nextBtn
        ])
      ]));
    }

    // gate: details are asked only once the questions are done
    function gate() {
      track('gate_view', a.key);
      var err = el('div', { class: 'cio-err', role: 'alert' });
      function field(name, label, input, full) {
        input.id = 'cio-' + name; input.name = name; input.required = true;
        return el('div', { class: 'cio-field' + (full ? ' full' : '') }, [el('label', { for: 'cio-' + name, text: label }), input]);
      }
      var comp = el('select', {}, [el('option', { value: '', text: 'Select\u2026' })].concat(CONFIG.computerRanges.map(function (r) { return el('option', { value: r, text: r }); })));
      var btn = el('button', { type: 'submit', class: 'cio-btn cta', text: 'Show my report' });
      var form = el('form', { novalidate: true, onsubmit: function (e) {
        e.preventDefault();
        var f = form.elements;
        if (f.website.value) return; // honeypot
        var first = f.first_name.value.trim(), last = f.last_name.value.trim();
        var email = f.email.value.trim().toLowerCase(), computers = f.computers.value;
        var msg = '';
        if (!first || !last) msg = 'Please enter your first and last name.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) msg = 'Please enter a valid work email.';
        else if (CONFIG.freeDomains.indexOf(email.split('@')[1]) > -1) msg = 'Please use your work email (not Gmail, Yahoo, Outlook.com, etc.).';
        else if (!computers) msg = 'Please choose how many computers your company has.';
        err.textContent = msg;
        if (msg) return;
        btn.disabled = true;
        s.lead = { first_name: first, last_name: last, email: email, computers: computers, company: email.split('@')[1] };
        send();
        track('complete', a.key);
        var pct0 = score(a, s.answers);
        if (!preview) saveResult(a.key, { score: pct0, level: levelLabel(a, levelFor(a, pct0)), date: new Date().toISOString().slice(0, 10),
          url: location.pathname + '#' + encode(a, s.answers, s.lead) });
        try { history.replaceState(null, '', location.pathname + location.search + '#' + encode(a, s.answers, s.lead)); } catch (x) {}
        results(s.answers, s.lead, true);
        scrollTop();
      } }, [
        el('div', { class: 'cio-grid' }, [
          field('first_name', 'First name', el('input', { type: 'text', autocomplete: 'given-name', maxlength: '60' })),
          field('last_name', 'Last name', el('input', { type: 'text', autocomplete: 'family-name', maxlength: '60' })),
          field('email', 'Work email', el('input', { type: 'email', autocomplete: 'email', maxlength: '120', placeholder: 'you@company.com' }), true),
          field('computers', 'Number of computers in your company', comp, true)
        ]),
        el('div', { class: 'cio-hp', 'aria-hidden': 'true' }, [el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' })]),
        err,
        el('div', { class: 'cio-actions' }, [
          el('button', { type: 'button', class: 'cio-btn ghost', text: '\u2190 Back', onclick: function () { s.step = a.questions.length - 1; question(); } }),
          btn
        ]),
        el('p', { class: 'cio-fine', text: 'Your report appears right away and we\u2019ll email you a copy. No spam, and we never share your information.' })
      ]);
      show(el('div', { class: 'cio-card' }, [
        el('div', { class: 'cio-progress' }, [el('i', { style: 'width:100%' })]),
        el('p', { class: 'cio-eyebrow', text: 'All ' + a.questions.length + ' questions answered' }),
        el('h2', { class: 'cio-h', text: 'Your report is ready' }),
        el('p', { class: 'cio-p', text: 'Tell us where to send it and we\u2019ll show your score, your level and your top priorities.' }),
        form
      ]));
      setTimeout(function () { try { form.elements.first_name.focus({ preventScroll: true }); } catch (x) {} }, 50);
    }

    // send the completed run to Attio
    function payload() {
      var pct = score(a, s.answers), lv = levelFor(a, pct);
      var reportUrl = location.origin + location.pathname + '#' + encode(a, s.answers, s.lead);
      var lines = [a.short + ' self-assessment \u2014 completed', 'Computers: ' + s.lead.computers,
        'Score: ' + pct + '/100 (' + a.scoreLabel + ')', 'Level: ' + levelLabel(a, lv)];
      catScores(a, s.answers).forEach(function (c) { lines.push(c.name + ': ' + c.pct + '%'); });
      lines.push('Report: ' + reportUrl, '');
      a.questions.forEach(function (q, i) {
        var x = s.answers[i];
        lines.push((i + 1) + '. ' + q.q + ' \u2192 ' + (!x || x.unsure ? 'Not sure' : q.opts[x.idx][0]));
      });
      return {
        form: a.form, page_url: location.href.split('#')[0],
        email: s.lead.email, first_name: s.lead.first_name, last_name: s.lead.last_name,
        company: s.lead.company, phone: null, details: lines.join('\n'),
        assessment: a.key, assessment_name: a.form.replace('Self-Assessment - ', ''), status: 'completed', computers: s.lead.computers,
        score: pct, level: levelLabel(a, lv), report_url: reportUrl
      };
    }
    function send() {
      if (preview) return;
      try {
        var body = new URLSearchParams({ payload: JSON.stringify(payload()) });
        fetch(CONFIG.webhook, { method: 'POST', mode: 'no-cors', body: body, keepalive: true }).catch(function () {});
      } catch (e) {}
    }

    // report
    function gauge(pct) {
      var c = 2 * Math.PI * 64, off = c * (1 - pct / 100);
      return el('div', { class: 'cio-gauge' }, [
        el('div', { html: '<svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="64" fill="none" stroke="#eef1f6" stroke-width="14"/><circle cx="75" cy="75" r="64" fill="none" stroke="' + color(pct) + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' }),
        el('div', { class: 'num' }, [el('b', { text: String(pct) }), el('span', { text: 'out of 100' })])
      ]);
    }
    function results(answers, lead, fresh) {
      var pct = score(a, answers), lv = levelFor(a, pct), li = a.levels.indexOf(lv);
      curScore = pct;
      var name = lead && lead.first_name ? lead.first_name + ', here are your results' : 'Your results';
      var prios = a.questions.map(function (q, i) { return { q: q, a: answers[i], i: i }; })
        .filter(function (x) { return x.a && (x.a.unsure || x.a.pts < maxPts(x.q)); })
        .sort(function (x, y) { return (x.a.pts / maxPts(x.q)) - (y.a.pts / maxPts(y.q)) || weight(y.q) - weight(x.q) || x.i - y.i; })
        .slice(0, 5);
      var kids = [];
      var today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      kids.push(el('div', { class: 'cio-brand' }, [
        el('img', { src: CONFIG.logo, alt: 'CIO Landing', width: '150', height: '38' }),
        el('span', { text: a.short + ' Report \u00b7 ' + today })
      ]));
      if (fresh && lead && lead.email) kids.push(el('p', { class: 'cio-sent cio-noprint', text: 'Done! A copy of this report is on its way to ' + lead.email + '.' }));
      kids.push(el('h2', { class: 'cio-h', text: name }));
      kids.push(el('div', { class: 'cio-score' }, [gauge(pct), el('div', { style: 'flex:1;min-width:240px' }, [
        el('div', { class: 'cio-level', text: a.scoreLabel }),
        el('div', { class: 'cio-level-name', style: 'color:' + CONFIG.levelColors[li], text: levelLabel(a, lv) }),
        el('p', { class: 'cio-p', text: lv.summary }),
        el('div', { class: 'cio-scale' }, a.levels.map(function (l, k) { return el('div', { style: k <= li ? 'background:' + CONFIG.levelColors[li] : null }); })),
        el('div', { class: 'cio-scale-l' }, a.levels.map(function (l, k) { return el('span', { class: k === li ? 'on' : '', text: shortLevel(l.name) }); }))
      ])]));
      kids.push(el('h2', { class: 'cio-h2', text: 'Score by area' }));
      kids.push(el('div', { class: 'cio-bars' }, catScores(a, answers).map(function (c) {
        return el('div', { class: 'cio-bar' }, [el('div', { class: 't' }, [el('span', { text: c.name }), el('span', { text: c.pct + '%' })]),
          el('div', { class: 'track' }, [el('i', { style: 'width:' + Math.max(c.pct, 3) + '%;background:' + color(c.pct) })])]);
      })));
      if (prios.length) {
        kids.push(el('h2', { class: 'cio-h2', text: 'Your top priorities' }));
        kids.push(el('ol', { class: 'cio-prio' }, prios.map(function (x) {
          var tag = x.a.unsure ? el('span', { class: 'cio-tag unk', text: 'Not sure' }) : x.a.pts === 0 ? el('span', { class: 'cio-tag bad', text: 'Gap' }) : el('span', { class: 'cio-tag mid', text: 'Partial' });
          return el('li', {}, [el('div', { class: 'qq' }, [(x.q.name || a.categories[x.q.cat]), tag]), el('div', { text: x.q.fix })]);
        })));
      }
      kids.push(el('h2', { class: 'cio-h2', text: 'What companies at your level focus on' }));
      kids.push(el('ul', { class: 'cio-focus' }, lv.focus.map(function (f) { return el('li', { text: f }); })));
      if (lv.page) kids.push(el('p', { class: 'cio-noprint', style: 'margin-top:14px' }, [el('a', { href: lv.page, text: 'Read our guide for companies at this stage \u2192' })]));
      kids.push(profile());
      kids.push(el('div', { class: 'cio-cta cio-noprint' }, [
        el('h3', { text: 'Want a second opinion on your results?' }),
        el('p', { text: 'Book a free 30-minute call. We\u2019ll walk through your report ' + (lead && lead.computers ? '(' + lead.computers + ' computers) ' : '') + 'and give you a practical, prioritized plan. No pressure, no jargon.' }),
        el('div', { class: 'row' }, [
          el('a', { class: 'cio-btn cta', href: CONFIG.bookingUrl, target: '_blank', rel: 'noopener', text: 'Book my free call' }),
          el('span', {}, ['or call ', el('a', { class: 'tel', href: 'tel:' + CONFIG.salesPhone.replace(/\D/g, ''), text: CONFIG.salesPhone })])
        ])
      ]));
      kids.push(el('details', { class: 'cio-ans' }, [el('summary', { text: 'See all your answers' }),
        el('table', { class: 'cio-table' }, [el('tbody', {}, a.questions.map(function (q, i) {
          var x = answers[i];
          return el('tr', {}, [el('td', { text: (i + 1) + '. ' + q.q }), el('td', { text: !x || x.unsure ? 'Not sure' : q.opts[x.idx][0] })]);
        }))])]));
      kids.push(el('div', { class: 'cio-actions cio-noprint' }, [
        el('button', { type: 'button', class: 'cio-btn ghost', text: 'Download PDF report', onclick: printReport }),
        el('button', { type: 'button', class: 'cio-btn ghost', text: 'Retake', onclick: function () {
          s = { step: -1, answers: [], lead: null, started: false };
          try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {}
          intro(); scrollTop();
        } })
      ]));
      kids.push(el('p', { class: 'cio-printonly cio-fine', text: 'CIO Landing \u00b7 ' + CONFIG.salesPhone + ' \u00b7 ciolanding.com \u00b7 Book a free call: ' + CONFIG.bookingUrl }));
      show(el('div', { class: 'cio-card cio-report' }, kids));
    }

    // "Your Technology Profile": every assessment, with results from this browser and what to take next
    function profile() {
      var all = loadResults(), next = null;
      var rows = CONFIG.suite.map(function (x) {
        var r = all[x.key], me = x.key === a.key;
        if (!r && !me && !next) next = x;
        var right;
        if (me) right = el('span', { class: 'cio-chip', style: 'background:' + color(curScore) }, [curScore + ' \u00b7 ' + shortLevel(levelLabel(a, levelFor(a, curScore))) + ' (this report)']);
        else if (r) right = el('a', { class: 'cio-chip', href: r.url || x.url, style: 'background:' + color(r.score) }, [r.score + ' \u00b7 ' + shortLevel(r.level)]);
        else right = el('a', { class: 'cio-start', href: x.url }, ['Start (' + x.time + ') \u2192']);
        return el('li', { class: me ? 'me' : '' }, [el('span', { class: 'n', text: x.name }), right]);
      });
      var box = el('div', { class: 'cio-profile cio-noprint' }, [
        el('h3', { text: 'Your Technology Profile' }),
        el('p', { class: 'cio-p', text: 'Each assessment looks at a different side of your technology, and all five use the same 0\u2013100 scale and the same four levels, so you can compare them side by side.' }),
        el('ul', {}, rows)
      ]);
      if (next) box.appendChild(el('a', { class: 'cio-btn primary', href: next.url, text: 'Next: ' + next.name + ' (' + next.time + ') \u2192' }));
      return box;
    }
    function printReport() {
      var d = wrap.querySelectorAll('details');
      for (var k = 0; k < d.length; k++) d[k].open = true;
      document.documentElement.classList.add('cio-printing');
      window.print();
      setTimeout(function () { document.documentElement.classList.remove('cio-printing'); }, 500);
    }

    var fromLink = decode(a, location.hash);
    if (fromLink) results(fromLink.answers, { first_name: fromLink.first, computers: fromLink.computers }, false);
    else intro();
  }

  function init() {
    if (!document.getElementById('cio-assessment-css')) {
      var st = document.createElement('style');
      st.id = 'cio-assessment-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var nodes = document.querySelectorAll('#cio-assessment');
    for (var i = 0; i < nodes.length; i++) if (!nodes[i].getAttribute('data-ready')) { nodes[i].setAttribute('data-ready', '1'); mount(nodes[i]); }
  }
  window.CIO_ASSESSMENTS = ASSESSMENTS;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
