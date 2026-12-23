# 17 — Amharic terminology

**Status:** Draft for the owner's review (2026-12-22)

Screens use only the wording in this list. The owner reviews every entry; reviewed entries move from `draft` to `approved`, and a corrected entry is marked `changed` until the screens use the new wording. Keys are the message keys used in `apps/*/messages/*.json` (status keys use the API's upper-case codes, e.g. `status.loan.IN_ARREARS`).

How to review: correct the Amharic column where needed, and add a note in Context when a word depends on the situation. Where two wordings are common, the second is given in brackets; please choose one.

## Roles (docs/01 §2)

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| role.TENANT_ADMIN | Tenant Admin | የሥርዓት አስተዳዳሪ | Manages users, roles, branches, settings of one SACCO | draft |
| role.MANAGER | Manager | ሥራ አስኪያጅ | Approvals, overrides, reports, period close | draft |
| role.MASTER_DATA_OFFICER | Master Data Officer | የመሠረታዊ መረጃ ባለሙያ | Creates products, rates, fees (maker) | draft |
| role.LOAN_OFFICER | Loan Officer | የብድር ባለሙያ (የብድር ኦፊሰር) | Applications, appraisal, guarantors | draft |
| role.CREDIT_COMMITTEE | Credit Committee Member | የብድር ኮሚቴ አባል | Votes on and approves loans | draft |
| role.TELLER | Teller / Cashier | ገንዘብ ተቀባይ (ገንዘብ ያዥ) | Deposits, withdrawals, repayments, cash drawer | draft |
| role.ACCOUNTANT | Accountant | የሂሳብ ባለሙያ | Journals, reconciliation, statements | draft |
| role.AUDITOR | Auditor | ኦዲተር | Read-only access to everything | draft |
| role.EMPLOYER_LIAISON | Employer Liaison | የአሠሪ ግንኙነት ባለሙያ | Payroll deduction files | draft |
| role.MEMBER | Member | አባል | Member portal | draft |
| role.NO_ACCESS | No module access (development only) | የክፍል ፈቃድ የሌለው | Dev sign-in test role | draft |

## Navigation and shell

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| nav.home | Home | መነሻ | First page after sign-in | draft |
| nav.members | Members | አባላት | Sidebar group (already in use) | draft |
| nav.savings | Savings | ቁጠባ | Sidebar group (already in use) | draft |
| nav.loans | Loans | ብድር | Sidebar group (already in use) | draft |
| nav.guarantees | Guarantees | ዋስትና | Sidebar group | draft |
| nav.teller | Teller | ገንዘብ ተቀባይ | Sidebar group: cash counter work (already in use) | draft |
| nav.payroll | Payroll deductions | የደመወዝ ተቀናሽ | Sidebar group: employer check-off | draft |
| nav.accounting | Accounting | ሂሳብ አያያዝ | Sidebar group (currently "ሂሳብ" in the app) | draft |
| nav.reports | Reports | ሪፖርቶች | Sidebar group (already in use) | draft |
| nav.settings | Settings | ቅንብሮች | Sidebar group (already in use) | draft |
| nav.approvals | Approvals | ማጽደቂያዎች | Approval inbox | draft |
| shell.branch | {name} branch | {name} ቅርንጫፍ | Top bar, e.g. "Bole branch" | draft |
| shell.businessDate | Business date | የሥራ ቀን | Top bar (already in use) | draft |
| shell.approvalsWaiting | {count} approvals waiting for you | እርስዎን የሚጠብቁ {count} ማጽደቂያዎች | Top bar count (screen readers) | draft |
| shell.language | Language | ቋንቋ | Top bar (already in use) | draft |
| shell.calendar | Calendar | የቀን መቁጠሪያ | Top bar switch | draft |
| shell.userMenu | Account | መለያ | User menu button | draft |
| shell.signOut | Sign out | ውጣ | User menu | draft |
| shell.sampleData | Sample data. These are not real members or transactions. | የናሙና መረጃ ነው። እውነተኛ አባላት ወይም ግብይቶች አይደሉም። | Banner in sample-data mode | draft |
| shell.noModules | No modules are available for your role yet. Ask your system administrator for access. | ለእርስዎ ሚና እስካሁን የተፈቀደ ክፍል የለም። ፈቃድ እንዲሰጥዎ የሥርዓት አስተዳዳሪውን ይጠይቁ። | Empty navigation | draft |
| shell.menu | Menu | ማውጫ | Phone menu button | draft |
| calendar.ethiopian | Ethiopian calendar | የኢትዮጵያ ዘመን አቆጣጠር | Calendar switch | draft |
| calendar.gregorian | Gregorian calendar | የግሪጎሪያን ዘመን አቆጣጠር (የአውሮፓ) | Calendar switch | draft |
| calendar.dateSuffix | (day word after the day number) | ቀን | Date format "ታኅሣሥ 13 ቀን 2019" (already in use) | draft |

## Statuses

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| status.tenant.ACTIVE | Active | ንቁ | FR-TEN-004 | draft |
| status.tenant.SUSPENDED | Suspended | የታገደ | FR-TEN-004 | draft |
| status.tenant.CLOSED | Closed | የተዘጋ | FR-TEN-004 | draft |
| status.product.DRAFT | Draft | ረቂቅ | FR-MD-017 | draft |
| status.product.ACTIVE | Active | ንቁ | FR-MD-017 | draft |
| status.product.SUSPENDED | Suspended | የታገደ | FR-MD-017 | draft |
| status.product.RETIRED | Retired | ከአገልግሎት የወጣ | FR-MD-017 | draft |
| status.member.APPLICANT | Applicant | አመልካች | FR-MEM-007 | draft |
| status.member.ACTIVE | Active | ንቁ | FR-MEM-007 | draft |
| status.member.DORMANT | Dormant | እንቅስቃሴ የሌለው | FR-MEM-007 | draft |
| status.member.SUSPENDED | Suspended | የታገደ | FR-MEM-007 | draft |
| status.member.DECEASED | Deceased | በሞት የተለየ | FR-MEM-007; respectful wording | draft |
| status.member.EXIT_IN_PROGRESS | Exit in progress | በመልቀቅ ሂደት ላይ | FR-MEM-007 | draft |
| status.member.EXITED | Exited | የለቀቀ | FR-MEM-007 | draft |
| status.loan.DRAFT | Draft | ረቂቅ | FR-LN-017 | draft |
| status.loan.SUBMITTED | Submitted | የቀረበ | FR-LN-017 | draft |
| status.loan.UNDER_APPRAISAL | Under appraisal | በግምገማ ላይ | FR-LN-017 | draft |
| status.loan.PENDING_APPROVAL | Pending approval | ማጽደቅ በመጠባበቅ ላይ | FR-LN-017 | draft |
| status.loan.APPROVED | Approved | የጸደቀ | FR-LN-017 | draft |
| status.loan.REJECTED | Rejected | ውድቅ የተደረገ | FR-LN-017 | draft |
| status.loan.ACTIVE | Active (disbursed) | ንቁ (የተለቀቀ) | FR-LN-017 | draft |
| status.loan.IN_ARREARS | In arrears | ውዝፍ ያለበት | FR-LN-017 | draft |
| status.loan.RESTRUCTURED | Restructured | እንደገና የተዋቀረ | FR-LN-017 | draft |
| status.loan.CLOSED | Closed | የተዘጋ | FR-LN-017 | draft |
| status.loan.WRITTEN_OFF | Written off | ከመዝገብ የተሰረዘ | FR-LN-017 | draft |
| status.guarantorConsent.PENDING | Pending | በመጠባበቅ ላይ | Guarantor's answer (docs/05) | draft |
| status.guarantorConsent.ACCEPTED | Accepted | የተቀበለ | docs/05 | draft |
| status.guarantorConsent.DECLINED | Declined | ያልተቀበለ | docs/05 | draft |
| status.guarantor.ACTIVE | Active | ንቁ | docs/05 | draft |
| status.guarantor.RELEASED | Released | ከዋስትና የተለቀቀ | docs/05 | draft |
| status.guarantor.REPLACED | Replaced | የተተካ | docs/05 | draft |
| status.guarantor.INVOKED | Invoked | ዋስትናው የተጠራ | Guarantee called to cover a default | draft |
| status.approval.PENDING | Pending | በመጠባበቅ ላይ | Maker-checker | draft |
| status.approval.APPROVED | Approved | የጸደቀ | Maker-checker | draft |
| status.approval.REJECTED | Rejected | ውድቅ የተደረገ | Maker-checker | draft |
| status.approval.RETURNED | Returned for changes | ለማስተካከያ የተመለሰ | Maker-checker | draft |

## Actions

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| action.save | Save | አስቀምጥ | | draft |
| action.cancel | Cancel | ይቅር | Leaves a form without saving | draft |
| action.delete | Delete | ሰርዝ | | draft |
| action.edit | Edit | አስተካክል | | draft |
| action.view | View | ተመልከት | | draft |
| action.submit | Submit for approval | ለማጽደቅ አቅርብ | Maker sends a change | draft |
| action.approve | Approve | አጽድቅ | Checker | draft |
| action.reject | Reject | ውድቅ አድርግ | Checker | draft |
| action.return | Return for changes | ለማስተካከያ መልስ | Checker | draft |
| action.reverse | Reverse | ቀልብስ | Reverses a posted transaction | draft |
| action.export | Export | ወደ ውጭ ላክ | Excel/PDF export | draft |
| action.print | Print | አትም | | draft |
| action.search | Search | ፈልግ | | draft |
| action.filter | Filter | አጣራ | | draft |
| action.next | Next | ቀጣይ | Wizard | draft |
| action.back | Back | ተመለስ | Wizard | draft |
| action.close | Close | ዝጋ | | draft |
| action.retry | Try again | እንደገና ሞክር | Error state | draft |
| action.recordDeposit | Record deposit | ተቀማጭ መዝግብ | Teller | draft |
| action.recordWithdrawal | Record withdrawal | ወጪ መዝግብ | Teller | draft |
| action.signIn | Sign in | ግባ | Dev sign-in | draft |

## Screen states

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| state.empty | Nothing here yet | እስካሁን ምንም የለም | Empty list | draft |
| state.loading | Loading | በመጫን ላይ | Screen readers; skeletons are shown visually | draft |
| state.error | Something went wrong | ችግር ተፈጥሯል | Error panel title; the error code is shown beside it | draft |
| state.noPermission | You don't have permission to see this | ይህን ለማየት ፈቃድ የለዎትም | No-permission page | draft |
| state.pendingApproval | This change is waiting for approval | ይህ ለውጥ ማጽደቅ እየጠበቀ ነው | Record banner | draft |
| state.notConnected | Available when the service is connected | አገልግሎቱ ሲገናኝ ይገኛል | Calculators in sample-data mode | draft |

## SACCO and money terms (from docs/10)

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| term.sacco | Savings and credit cooperative | የገንዘብ ቁጠባና ብድር ኅብረት ሥራ ማኅበር (ሳኮ) | | draft |
| term.member | Member | አባል | | draft |
| term.memberNumber | Member number | የአባልነት ቁጥር | | draft |
| term.shareCapital | Share capital | የዕጣ ካፒታል (አክሲዮን) | Members' shares | draft |
| term.compulsorySaving | Compulsory saving | የግዴታ ቁጠባ | Blocked/compulsory saving | draft |
| term.voluntarySaving | Voluntary saving | የፈቃደኝነት ቁጠባ | | draft |
| term.fixedDeposit | Fixed-term deposit | የጊዜ ገደብ ተቀማጭ | | draft |
| term.recurringDeposit | Recurring deposit | መደበኛ ተቀማጭ | | draft |
| term.pledge | Pledge (locked amount) | የታገደ መጠን | Savings frozen as loan security | draft |
| term.guarantor | Guarantor | ዋስ | | draft |
| term.guarantee | Guarantee | ዋስትና | | draft |
| term.guaranteeCapacity | Guarantee capacity | የዋስትና አቅም | | draft |
| term.collateral | Collateral | መያዣ | | draft |
| term.payrollDeduction | Payroll deduction | የደመወዝ ተቀናሽ | | draft |
| term.balance | Balance | ቀሪ ሂሳብ | | draft |
| term.availableBalance | Available balance | ሊወጣ የሚችል ቀሪ ሂሳብ | | draft |
| term.deposit | Deposit | ተቀማጭ | | draft |
| term.withdrawal | Withdrawal | ወጪ | | draft |
| term.transaction | Transaction | ግብይት | | draft |
| term.statement | Statement | የሂሳብ መግለጫ | | draft |
| term.loan | Loan | ብድር | | draft |
| term.principal | Principal | ዋና ገንዘብ | | draft |
| term.interest | Interest | ወለድ | | draft |
| term.interestRate | Interest rate | የወለድ መጠን | | draft |
| term.flatInterest | Flat interest | ቋሚ ወለድ | Interest on the original principal | draft |
| term.decliningBalance | Declining balance | በቀሪ ዋና ገንዘብ ላይ የሚታሰብ ወለድ | | draft |
| term.installment | Installment | የክፍያ ድርሻ | One scheduled payment | draft |
| term.repaymentSchedule | Repayment schedule | የክፍያ መርሐ ግብር | | draft |
| term.gracePeriod | Grace period | የእፎይታ ጊዜ | | draft |
| term.disbursement | Disbursement | የብድር መለቀቅ | | draft |
| term.repayment | Repayment | የብድር ክፍያ | | draft |
| term.arrears | Arrears | ውዝፍ | | draft |
| term.daysPastDue | Days past due | ከጊዜው ያለፉ ቀናት | | draft |
| term.par30 | Portfolio at risk (30 days) | ከ30 ቀን በላይ የዘገየ ብድር (PAR30) | | draft |
| term.penalty | Penalty | ቅጣት | | draft |
| term.fee | Fee | የአገልግሎት ክፍያ | | draft |
| term.writeOff | Write-off | ከመዝገብ መሰረዝ | | draft |
| term.topUp | Top-up loan | የብድር ጭማሪ | | draft |
| term.reschedule | Reschedule | የክፍያ ጊዜ ማሻሻያ | | draft |
| term.dividend | Dividend | የትርፍ ድርሻ | | draft |
| term.product | Product | የአገልግሎት ዓይነት | A saving or loan product | draft |
| term.branch | Branch | ቅርንጫፍ | | draft |
| term.makerChecker | Maker-checker | አስገቢና አጽዳቂ | | draft |
| term.journalEntry | Journal entry | የሂሳብ መዝገብ ግቤት | | draft |
| term.generalLedger | General ledger | ዋና መዝገብ | | draft |
| term.chartOfAccounts | Chart of accounts | የሂሳብ መደቦች ዝርዝር | | draft |
| term.accountingPeriod | Accounting period | የሂሳብ ጊዜ | | draft |
| term.businessDate | Business date | የሥራ ቀን | | draft |
| term.approval | Approval | ማጽደቅ | | draft |
| term.etb | Birr | ብር | Currency label (already in use) | draft |
| term.santim | Santim | ሳንቲም | | draft |
| term.iqub | Iqub | ዕቁብ | | draft |
| term.idir | Idir | ዕድር | | draft |
| term.murabaha | Murabaha | ሙራባሃ | | draft |
| term.qardHasan | Qard Hasan | ቀርድ ሐሰን | | draft |
| term.region | Region | ክልል | | draft |
| term.zone | Zone | ዞን | | draft |
| term.woreda | Woreda | ወረዳ | | draft |
| term.kebele | Kebele | ቀበሌ | | draft |
| term.fayda | Fayda (national ID) | ፋይዳ | | draft |

## Words added by the first designs (Subframe, 2026-12-22)

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| role.staffLabel | Staff | ሠራተኛ | Under the SACCO name in the sidebar | draft |
| action.registerMember | Register member | አባል መዝግብ | Members list | draft |
| action.previous | Previous | ቀዳሚ | Paging | draft |
| action.clearFilters | Clear filters | ማጣሪያዎችን አጽዳ | Empty list | draft |
| action.runReport | Run report | ሪፖርቱን አውጣ | Report page | draft |
| list.all | All | ሁሉም | Filter value | draft |
| list.none | None | የለም | Empty cell | draft |
| list.showing | Showing {from} to {to} of {total} | ከ{total} ውስጥ ከ{from} እስከ {to} | Paging summary | draft |
| list.searchMembers | Search by name, member number or phone | በስም፣ በአባልነት ቁጥር ወይም በስልክ ይፈልጉ | Members list search | draft |
| field.status | Status | ሁኔታ | Column and filter | draft |
| field.savingProduct | Saving product | የቁጠባ ዓይነት | Filter | draft |
| field.loansOutstanding | Loans outstanding | ያልተከፈለ ብድር | Column | draft |
| field.joined | Joined | የተመዘገበበት ቀን | Column | draft |
| field.name | Name | ስም | Column | draft |
| field.membersInBranch | {count} members in {branch} branch | በ{branch} ቅርንጫፍ {count} አባላት | List subtitle | draft |
| devSignIn.title | Development sign-in | የሙከራ መግቢያ | Sample-data mode only | draft |
| devSignIn.description | Choose a role to try the staff app with sample data. This page exists only in sample-data mode. | በናሙና መረጃ የሠራተኛውን መተግበሪያ ለመሞከር ሚና ይምረጡ። ይህ ገጽ በናሙና መረጃ ሁነታ ብቻ ይገኛል። | Sample-data mode only | draft |
| shell.noModulesTitle | No modules yet | እስካሁን ክፍል የለም | Empty navigation | draft |
| home.comingSoon | No modules are open yet. They appear here when they become available. | እስካሁን የተከፈተ ክፍል የለም። ክፍሎች ሲገኙ እዚህ ይታያሉ። | Home page | draft |
| errors.title | Something went wrong | የሆነ ችግር ተፈጥሯል | Error page | draft |
| errors.description | This page could not be loaded. Try again. If it keeps happening, tell your system administrator. | ይህ ገጽ ሊጫን አልቻለም። እንደገና ይሞክሩ። ችግሩ ከቀጠለ ለሥርዓት አስተዳዳሪው ያሳውቁ። | Error page | draft |
| errors.reference | Reference: {digest} | መለያ ቁጥር፦ {digest} | Error page (log reference) | draft |
| errors.retry | Try again | እንደገና ይሞክሩ | Error page button | draft |
| errors.notFoundTitle | Page not found | ገጹ አልተገኘም | Not-found page | draft |
| errors.notFound | The page you asked for does not exist or has moved. | የጠየቁት ገጽ የለም ወይም ተዛውሯል። | Not-found page | draft |
| errors.goHome | Go to home | ወደ መነሻ ይሂዱ | Not-found page link | draft |
| errors.noAccessTitle | You can't use the staff app | የሠራተኞች መተግበሪያውን መጠቀም አይችሉም | No-access page | draft |
| errors.noAccess | Your account is not a staff account of an active SACCO. If you think this is wrong, contact your system administrator. | መለያዎ የንቁ ሳኮ የሠራተኛ መለያ አይደለም። ስህተት ነው ብለው ካሰቡ የሥርዓት አስተዳዳሪውን ያነጋግሩ። | No-access page | draft |
| shell.closeMenu | Close menu | ማውጫውን ዝጋ | Phone menu | draft |
| shell.skipToContent | Skip to content | ወደ ዋናው ይዘት ይለፉ | Keyboard users | draft |
| calendar.ethiopianShort | Ethiopian | ኢትዮጵያ | Calendar switch | draft |
| calendar.gregorianShort | Gregorian | ግሪጎሪያን | Calendar switch | draft |
| calendar.previousMonth | Previous month | ያለፈው ወር | Date picker | draft |
| calendar.nextMonth | Next month | የሚቀጥለው ወር | Date picker | draft |
| home.modules | Your modules | ክፍሎችዎ | Home page | draft |

## Module 1a — approvals and organisation settings (2026-12-23)

| Key | English | Amharic | Context | Status |
|---|---|---|---|---|
| approvals.title | Approvals | ማጽደቂያዎች | Inbox page title | draft |
| approvals.tabs.toDecide | To decide | የሚወሰኑ | Inbox tab: requests the user can decide | draft |
| approvals.tabs.mine | Submitted by me | በእኔ የቀረቡ | Inbox tab | draft |
| approvals.tabs.all | All | ሁሉም | Inbox tab | draft |
| approvals.changeRequest | Change request | የለውጥ ጥያቄ | Page title | draft |
| approvals.columns.entity | Record | መዝገብ | Inbox column | draft |
| approvals.columns.action | Change | ለውጥ | Inbox column | draft |
| approvals.columns.submittedBy | Submitted by | ያቀረበው | Inbox column, request facts | draft |
| approvals.columns.submittedAt | Submitted | የቀረበበት ቀን | Inbox column, request facts | draft |
| approvals.columns.status | Status | ሁኔታ | Inbox column | draft |
| approvals.filters.entityType | Record type | የመዝገብ ዓይነት | Inbox filter | draft |
| approvals.filters.status | Status | ሁኔታ | Inbox filter | draft |
| approvals.field | Field | መስክ | Change table header | draft |
| approvals.current | Current value | አሁን ያለው | Change table header | draft |
| approvals.proposed | Proposed value | የቀረበው | Change table header | draft |
| approvals.approve | Approve | አጽድቅ | Decision button | draft |
| approvals.return | Return for correction | ለማስተካከያ መልስ | Decision button | draft |
| approvals.reject | Reject | ውድቅ አድርግ | Decision button | draft |
| approvals.comment | Comment (optional) | አስተያየት (አማራጭ) | Approve dialog | draft |
| approvals.reason | Reason | ምክንያት | Return and reject dialogs | draft |
| approvals.confirmApprove | Approve this change? | ይህ ለውጥ ይጽደቅ? | Dialog title | draft |
| approvals.confirmReturn | Return this change for correction? | ይህ ለውጥ ለማስተካከያ ይመለስ? | Dialog title | draft |
| approvals.confirmReject | Reject this change? | ይህ ለውጥ ውድቅ ይደረግ? | Dialog title | draft |
| approvals.ownChange | You submitted this change. Another user with approval rights must decide it. | ይህን ለውጥ ያቀረቡት እርስዎ ነዎት። የማጽደቅ መብት ያለው ሌላ ተጠቃሚ መወሰን አለበት። | Notice on own pending request | draft |
| approvals.alreadyDecided | Someone else has already decided this request. | ይህ ጥያቄ በሌላ ሰው ተወስኗል። | After a 409 | draft |
| approvals.decidedBy | Decided by | የወሰነው | Request facts | draft |
| approvals.decidedAt | Decided | የተወሰነበት ቀን | Request facts | draft |
| approvals.decisionComment | Reason given | የተሰጠው ምክንያት | Request facts | draft |
| approvals.makerComment | Note from the submitter | የአቅራቢው ማስታወሻ | Request facts | draft |
| approvals.openRecord | Open the record | መዝገቡን ክፈት | Link on request page | draft |
| approvals.empty | Nothing is waiting for you. | እርስዎን የሚጠብቅ ነገር የለም። | Empty inbox | draft |
| approvals.emptyMine | You have not submitted any changes. | ምንም ለውጥ አላቀረቡም። | Empty tab | draft |
| approvals.emptyAll | No change requests match. | የሚዛመድ የለውጥ ጥያቄ የለም። | Empty list with filters | draft |
| approvals.description | Changes to settings wait here until a second person decides them. | የቅንብር ለውጦች ሁለተኛ ሰው እስኪወስንባቸው ድረስ እዚህ ይቆያሉ። | Inbox page description | draft |
| approvals.count | {count, plural, one {# request} other {# requests}} | {count, plural, one {# ጥያቄ} other {# ጥያቄዎች}} | Inbox table footer | draft |
| approvals.decided | The decision is saved. | ውሳኔው ተቀምጧል። | After a decision | draft |
| change.action.CREATE | New | አዲስ | Change kind | draft |
| change.action.UPDATE | Change | ማሻሻያ | Change kind | draft |
| change.action.ACTIVATE | Activate | ማንቃት | Change kind | draft |
| change.action.DEACTIVATE | Deactivate | ማቦዘን | Change kind | draft |
| change.action.DELETE | Remove | ማስወገድ | Change kind | draft |
| change.entity.TENANT_SETTINGS | Organisation settings | የድርጅት ቅንብሮች | Record type | draft |
| change.entity.BRANCH | Branch | ቅርንጫፍ | Record type | draft |
| change.entity.REFERENCE_ITEM | Reference list item | የማጣቀሻ ዝርዝር ንጥል | Record type | draft |
| change.entity.HOLIDAY | Holiday | በዓል | Record type | draft |
| change.pendingTitle | Waiting for approval | ማጽደቅ በመጠባበቅ ላይ | Pending banner | draft |
| change.pendingText | Submitted by {name} on {date}. | በ{name} {date} ቀርቧል። | Pending banner | draft |
| change.viewRequest | View request | ጥያቄውን ይመልከቱ | Pending banner link | draft |
| change.submit | Submit for approval | ለማጽደቅ አቅርብ | Form button | draft |
| change.sent | Sent for approval. Nothing changes until another user approves it. | ለማጽደቅ ተልኳል። ሌላ ተጠቃሚ እስኪያጸድቀው ድረስ ምንም አይለወጥም። | After submitting | draft |
| change.stale | Someone else changed this record. Reload to see the latest version; your edits stay until you leave the page. | ይህን መዝገብ ሌላ ሰው ለውጦታል። የቅርብ ጊዜውን ለማየት እንደገና ይጫኑ፤ ገጹን እስኪለቁ ድረስ ያደረጉት ለውጥ ይቆያል። | After a 412 | draft |
| change.reload | Reload | እንደገና ጫን | Button | draft |
| change.locked | A change is waiting for approval. You can edit again after it is decided. | ለውጥ ማጽደቅ እየጠበቀ ነው። ከተወሰነ በኋላ እንደገና ማስተካከል ይችላሉ። | Why edit is disabled | draft |
| change.none | None | የለም | Empty value in a change | draft |
| change.history | History | ታሪክ | Button and sheet title | draft |
| change.loadMore | Load more | ተጨማሪ ጫን | History sheet | draft |
| change.fromIp | from {ip} | ከ{ip} | History entry | draft |
| change.noHistory | No changes recorded yet. | እስካሁን የተመዘገበ ለውጥ የለም። | Empty history | draft |
| change.audit.SUBMIT | Submitted | ቀረበ | History action | draft |
| change.audit.APPROVE | Approved | ጸደቀ | History action | draft |
| change.audit.REJECT | Rejected | ውድቅ ተደረገ | History action | draft |
| change.audit.RETURN | Returned | ተመለሰ | History action | draft |
| status.record.PENDING_APPROVAL | Pending approval | ማጽደቅ በመጠባበቅ ላይ | Settings record status | draft |
| status.record.ACTIVE | Active | ንቁ | Settings record status | draft |
| status.record.INACTIVE | Inactive | ንቁ ያልሆነ | Settings record status | draft |
| common.cancel | Cancel | ሰርዝ | Dialog button | draft |
| common.yes | Yes | አዎ | Boolean value | draft |
| common.no | No | አይ | Boolean value | draft |
| common.all | All | ሁሉም | Filter option | draft |
| common.search | Search | ፈልግ | Search box | draft |
| common.edit | Edit | አስተካክል | Action | draft |
| common.retry | Try again | እንደገና ይሞክሩ | After a failed load | draft |
| common.loadFailed | This could not be loaded. | ይህ ሊጫን አልቻለም። | Load error | draft |
| common.errorCode | Error code | የስህተት ኮድ | Before an API error code | draft |
| common.previous | Previous | ያለፈው | Table pager | draft |
| common.next | Next | ቀጣይ | Table pager | draft |
| common.breadcrumb | Breadcrumb | የገጽ መንገድ | Screen-reader name of the breadcrumb trail | draft |
| common.pageOf | Page {page} of {pages} | ገጽ {page} ከ{pages} | Table pager | draft |
| common.noPermissionTitle | You can't open this page | ይህን ገጽ መክፈት አይችሉም | No-permission state | draft |
| common.noPermission | Your role does not include this. Ask your administrator if you need it. | ሚናዎ ይህን አያካትትም። ካስፈለገዎ አስተዳዳሪዎን ይጠይቁ። | No-permission state | draft |
| common.notFound | This record does not exist or was removed. | ይህ መዝገብ የለም ወይም ተወግዷል። | Missing record | draft |
| settings.title | Settings | ቅንብሮች | Page title | draft |
| settings.organisation | Organisation | ድርጅት | Settings section | draft |
| settings.organisationDesc | Calendar, rounding, working days, taxes and reserves. | ቀን መቁጠሪያ፣ ማጠጋጋት፣ የሥራ ቀናት፣ ታክስ እና መጠባበቂያ። | Settings index | draft |
| settings.branches | Branches | ቅርንጫፎች | Settings section | draft |
| settings.branchesDesc | Branch offices and their managers. | የቅርንጫፍ ቢሮዎች እና ሥራ አስኪያጆቻቸው። | Settings index | draft |
| settings.referenceLists | Reference lists | የማጣቀሻ ዝርዝሮች | Settings section | draft |
| settings.referenceListsDesc | Member categories, document types, loan purposes and other lists. | የአባላት ምድቦች፣ የሰነድ ዓይነቶች፣ የብድር ዓላማዎች እና ሌሎች ዝርዝሮች። | Settings index | draft |
| settings.holidays | Holidays | በዓላት | Settings section | draft |
| settings.holidaysDesc | Public holidays and non-working days. | ሕዝባዊ በዓላት እና የሥራ ያልሆኑ ቀናት። | Settings index | draft |
| settings.profile | SACCO details | የሳኮ ዝርዝሮች | Organisation page block | draft |
| settings.profileNote | The platform administrator updates these details. | እነዚህን ዝርዝሮች የመድረኩ አስተዳዳሪ ያሻሽላል። | Organisation page | draft |
| settings.sectionCalendar | Calendar and dates | ቀን መቁጠሪያ እና ቀናት | Organisation section | draft |
| settings.sectionMoney | Money and interest | ገንዘብ እና ወለድ | Organisation section | draft |
| settings.sectionTaxes | Taxes and reserves | ታክስ እና መጠባበቂያ | Organisation section | draft |
| settings.sectionLanguage | Language | ቋንቋ | Organisation section | draft |
| settings.notApplied | Leave empty if not applied | የማይተገበር ከሆነ ባዶ ይተዉት | Withholding tax hint | draft |
| settings.workingDaysRequired | Choose at least one working day. | ቢያንስ አንድ የሥራ ቀን ይምረጡ። | Validation | draft |
| settings.fiscalMonth | Month | ወር | Fiscal year start | draft |
| settings.fiscalDay | Day | ቀን | Fiscal year start | draft |
| settings.profileFields.legalName | Legal name | ሕጋዊ ስም | SACCO details | draft |
| settings.profileFields.registrationNumber | Registration number | የምዝገባ ቁጥር | SACCO details | draft |
| settings.profileFields.registeringAuthority | Registering authority | መዝጋቢ አካል | SACCO details | draft |
| settings.profileFields.region | Region | ክልል | SACCO details | draft |
| settings.profileFields.address | Address | አድራሻ | SACCO details | draft |
| settings.profileFields.contactPhone | Phone | ስልክ | SACCO details | draft |
| settings.profileFields.contactEmail | Email | ኢሜይል | SACCO details | draft |
| settings.profileFields.status | Status | ሁኔታ | SACCO details | draft |
| codes.registeringAuthority.FEDERAL | Federal | ፌዴራል | Registering authority | draft |
| codes.registeringAuthority.REGIONAL | Regional | ክልላዊ | Registering authority | draft |
| changeFields.TENANT_SETTINGS.displayCalendar | Display calendar | የማሳያ ቀን መቁጠሪያ | Organisation field | draft |
| changeFields.TENANT_SETTINGS.fiscalYearStart | Fiscal year starts | የበጀት ዓመት መጀመሪያ | Organisation field | draft |
| changeFields.TENANT_SETTINGS.scheduleCalendar | Repayment schedule calendar | የክፍያ መርሐ ግብር ቀን መቁጠሪያ | Organisation field | draft |
| changeFields.TENANT_SETTINGS.pagumeRule | Pagume | ጳጉሜ | Organisation field (read-only) | draft |
| changeFields.TENANT_SETTINGS.roundingMode | Rounding | ማጠጋጋት | Organisation field | draft |
| changeFields.TENANT_SETTINGS.dayCountBasis | Day count basis | የቀን ቆጠራ መሠረት | Organisation field | draft |
| changeFields.TENANT_SETTINGS.workingDays | Working days | የሥራ ቀናት | Organisation field | draft |
| changeFields.TENANT_SETTINGS.holidayShiftRule | Due date on a holiday | በበዓል ቀን የሚውል የክፍያ ቀን | Organisation field | draft |
| changeFields.TENANT_SETTINGS.accountingBasis | Accounting basis | የሂሳብ አያያዝ መሠረት | Organisation field | draft |
| changeFields.TENANT_SETTINGS.defaultLanguage | Default language | ነባሪ ቋንቋ | Organisation field | draft |
| changeFields.TENANT_SETTINGS.withholdingTaxOnInterest | Withholding tax on interest | በወለድ ላይ ተቀናሽ ግብር | Organisation field | draft |
| changeFields.TENANT_SETTINGS.withholdingTaxOnDividend | Withholding tax on dividends | በትርፍ ድርሻ ላይ ተቀናሽ ግብር | Organisation field | draft |
| changeFields.TENANT_SETTINGS.statutoryReserveRate | Statutory reserve | ሕጋዊ መጠባበቂያ | Organisation field | draft |
| changeFields.TENANT_SETTINGS.loanableFundsCapRate | Loanable funds limit | ለብድር የሚውል ገንዘብ ገደብ | Organisation field | draft |
| changeFields.TENANT_SETTINGS.baseCurrency | Currency | ገንዘብ | Organisation field (read-only) | draft |
| changeFields.TENANT_SETTINGS.currencyDecimals | Decimal places | የአስርዮሽ ቦታዎች | Organisation field (read-only) | draft |
| codes.displayCalendar.ETHIOPIAN | Ethiopian | ኢትዮጵያ | Calendar option | draft |
| codes.displayCalendar.GREGORIAN | Gregorian | ግሪጎሪያን | Calendar option | draft |
| codes.scheduleCalendar.ETHIOPIAN | Ethiopian | ኢትዮጵያ | Calendar option | draft |
| codes.scheduleCalendar.GREGORIAN | Gregorian | ግሪጎሪያን | Calendar option | draft |
| codes.pagumeRule.SKIP_PAGUME | Pagume never holds a due date | ጳጉሜ የክፍያ ቀን አይሆንም | docs/03 §6 | draft |
| codes.roundingMode.HALF_UP | Half up (0.005 rounds up) | ግማሽ ወደ ላይ (0.005 ወደ ላይ) | Rounding option | draft |
| codes.roundingMode.HALF_EVEN | Half to even | ግማሽ ወደ ጥንድ ቁጥር | Rounding option | draft |
| codes.dayCountBasis.ACTUAL_365 | Actual/365 | ትክክለኛ/365 | Day count option | draft |
| codes.dayCountBasis.ACTUAL_360 | Actual/360 | ትክክለኛ/360 | Day count option | draft |
| codes.dayCountBasis.THIRTY_360 | 30/360 | 30/360 (ወር 30 ቀን) | Day count option | draft |
| codes.holidayShiftRule.NEXT_WORKING_DAY | Move to the next working day | ወደ ቀጣዩ የሥራ ቀን ይዛወራል | Holiday rule option | draft |
| codes.holidayShiftRule.PREVIOUS_WORKING_DAY | Move to the previous working day | ወደ ቀዳሚው የሥራ ቀን ይዛወራል | Holiday rule option | draft |
| codes.holidayShiftRule.NO_SHIFT | Keep the date | ቀኑ አይለወጥም | Holiday rule option | draft |
| codes.accountingBasis.ACCRUAL | Accrual | በተጠራቀመ መሠረት | Accounting option | draft |
| codes.accountingBasis.CASH | Cash | በጥሬ ገንዘብ መሠረት | Accounting option | draft |
| codes.defaultLanguage.am | Amharic | አማርኛ | Language option | draft |
| codes.defaultLanguage.en | English | እንግሊዝኛ | Language option | draft |
| branches.new | New branch | አዲስ ቅርንጫፍ | Button | draft |
| branches.editTitle | Edit branch | ቅርንጫፍ አስተካክል | Form title | draft |
| branches.activate | Activate | አንቃ | Action | draft |
| branches.deactivate | Deactivate | አቦዝን | Action | draft |
| branches.confirmActivate | Activate this branch? | ይህ ቅርንጫፍ ይንቃ? | Dialog | draft |
| branches.confirmDeactivate | Deactivate this branch? | ይህ ቅርንጫፍ ይቦዝን? | Dialog | draft |
| branches.codeLocked | This code is in use and can't change. | ይህ ኮድ በጥቅም ላይ ስለሆነ መለወጥ አይቻልም። | Form hint | draft |
| branches.search | Search branches | ቅርንጫፎችን ፈልግ | Search box | draft |
| branches.empty | No branches match. | የሚዛመድ ቅርንጫፍ የለም። | Empty list | draft |
| branches.count | {count, plural, one {# branch} other {# branches}} | {count, plural, one {# ቅርንጫፍ} other {# ቅርንጫፎች}} | Branch table footer | draft |
| branches.name | Name | ስም | Branch table column: the name in the page language | draft |
| branches.details | Details | ዝርዝሮች | Record section | draft |
| branches.choose | Choose… | ይምረጡ… | Empty select | draft |
| changeFields.BRANCH.code | Code | ኮድ | Branch field | draft |
| changeFields.BRANCH.nameEn | Name (English) | ስም (እንግሊዝኛ) | Branch field | draft |
| changeFields.BRANCH.nameAm | Name (Amharic) | ስም (አማርኛ) | Branch field | draft |
| changeFields.BRANCH.regionId | Region | ክልል | Branch field | draft |
| changeFields.BRANCH.zoneId | Zone or sub-city | ዞን ወይም ክፍለ ከተማ | Branch field | draft |
| changeFields.BRANCH.woredaId | Woreda | ወረዳ | Branch field | draft |
| changeFields.BRANCH.kebele | Kebele | ቀበሌ | Branch field | draft |
| changeFields.BRANCH.phone | Phone | ስልክ | Branch field | draft |
| changeFields.BRANCH.managerId | Manager | ሥራ አስኪያጅ | Branch field | draft |
| changeFields.BRANCH.status | Status | ሁኔታ | Branch field | draft |
| references.list.MEMBER_CATEGORY | Member categories | የአባላት ምድቦች | Reference list | draft |
| references.list.KYC_DOCUMENT_TYPE | KYC document types | የማንነት ማረጋገጫ ሰነድ ዓይነቶች | Reference list | draft |
| references.list.RELATIONSHIP_TYPE | Relationship types | የዝምድና ዓይነቶች | Reference list | draft |
| references.list.OCCUPATION | Occupations | ሙያዎች | Reference list | draft |
| references.list.LOAN_PURPOSE | Loan purposes | የብድር ዓላማዎች | Reference list | draft |
| references.list.COLLATERAL_TYPE | Collateral types | የመያዣ ዓይነቶች | Reference list | draft |
| references.list.EXIT_REASON | Exit reasons | የመልቀቂያ ምክንያቶች | Reference list | draft |
| references.list.REJECTION_REASON | Rejection reasons | ውድቅ የማድረጊያ ምክንያቶች | Reference list | draft |
| references.list.REVERSAL_REASON | Reversal reasons | የመሰረዣ ምክንያቶች | Reference list | draft |
| references.list.HOLD_REASON | Hold reasons | የእገዳ ምክንያቶች | Reference list | draft |
| references.add | Add item | ንጥል አክል | Button | draft |
| references.addTitle | New item | አዲስ ንጥል | Dialog title | draft |
| references.editTitle | Edit item | ንጥል አስተካክል | Dialog title | draft |
| references.empty | This list has no items yet. | ይህ ዝርዝር እስካሁን ንጥል የለውም። | Empty list | draft |
| references.actions | Actions | ተግባራት | Reference list table column with Edit and Activate/Deactivate | draft |
| references.confirmActivate | Activate this item? | ይህ ንጥል ይንቃ? | Dialog | draft |
| references.confirmDeactivate | Deactivate this item? | ይህ ንጥል ይቦዝን? | Dialog | draft |
| changeFields.REFERENCE_ITEM.code | Code | ኮድ | Item field | draft |
| changeFields.REFERENCE_ITEM.nameEn | Name (English) | ስም (እንግሊዝኛ) | Item field | draft |
| changeFields.REFERENCE_ITEM.nameAm | Name (Amharic) | ስም (አማርኛ) | Item field | draft |
| changeFields.REFERENCE_ITEM.sortOrder | Order | ቅደም ተከተል | Item field | draft |
| changeFields.REFERENCE_ITEM.isMandatory | Mandatory | ግዴታ | KYC document types | draft |
| changeFields.REFERENCE_ITEM.hasExpiry | Has an expiry date | የማብቂያ ቀን አለው | KYC document types | draft |
| changeFields.REFERENCE_ITEM.defaultHaircutRate | Default haircut | ነባሪ የዋጋ ቅናሽ | Collateral types | draft |
| changeFields.REFERENCE_ITEM.status | Status | ሁኔታ | Item field | draft |
| holidays.add | Add holiday | በዓል አክል | Button | draft |
| holidays.addTitle | New holiday | አዲስ በዓል | Dialog title | draft |
| holidays.editTitle | Edit holiday | በዓል አስተካክል | Dialog title | draft |
| holidays.remove | Remove | አስወግድ | Action | draft |
| holidays.confirmRemove | Remove this holiday? | ይህ በዓል ይወገድ? | Dialog | draft |
| holidays.year | Year | ዓመት | Year switcher | draft |
| holidays.previousYear | Previous year | ያለፈው ዓመት | Year switcher | draft |
| holidays.nextYear | Next year | የሚቀጥለው ዓመት | Year switcher | draft |
| holidays.empty | No holidays in this year. | በዚህ ዓመት በዓል የለም። | Empty list | draft |
| holidays.ruleNote | Due dates on a holiday or non-working day: {rule}. Working days: {days}. | በበዓል ወይም በሥራ ያልሆነ ቀን የሚውሉ የክፍያ ቀናት፦ {rule}። የሥራ ቀናት፦ {days}። | Holidays page note | draft |
| holidays.changeRule | Change in organisation settings | በድርጅት ቅንብሮች ይቀይሩ | Link | draft |
| changeFields.HOLIDAY.date | Date | ቀን | Holiday field | draft |
| changeFields.HOLIDAY.nameEn | Name (English) | ስም (እንግሊዝኛ) | Holiday field | draft |
| changeFields.HOLIDAY.nameAm | Name (Amharic) | ስም (አማርኛ) | Holiday field | draft |
| changeFields.HOLIDAY.recurrence | Repeats | ይደገማል | Holiday field | draft |
| codes.recurrence.NONE | Does not repeat | አይደገምም | Holiday option | draft |
| codes.recurrence.YEARLY_ETHIOPIAN | Every year on the same Ethiopian date | በየዓመቱ በተመሳሳይ የኢትዮጵያ ቀን | Holiday option | draft |
| codes.recurrence.YEARLY_GREGORIAN | Every year on the same Gregorian date | በየዓመቱ በተመሳሳይ የግሪጎሪያን ቀን | Holiday option | draft |
| problems.APR_SELF_APPROVAL | You can't approve your own change. | የራስዎን ለውጥ ማጽደቅ አይችሉም። | API error | draft |
| problems.APR_ALREADY_DECIDED | Someone else has already decided this request. | ይህ ጥያቄ በሌላ ሰው ተወስኗል። | API error | draft |
| problems.APR_COMMENT_REQUIRED | A reason is required. | ምክንያት ያስፈልጋል። | API error, validation | draft |
| problems.NETWORK_ERROR | Could not reach the server. Check the connection and try again; it will not be sent twice. | ከአገልጋዩ ጋር መገናኘት አልተቻለም። ግንኙነቱን አረጋግጠው እንደገና ይሞክሩ፤ ሁለት ጊዜ አይላክም። | Submit failed before any answer | draft |
| problems.MD_NO_CHANGES | Nothing has changed. | ምንም የተለወጠ ነገር የለም። | Submit without changes | draft |
| problems.MD_CHANGE_PENDING | A change is already waiting for approval. | ለውጥ ቀደም ሲል ማጽደቅ እየጠበቀ ነው። | API error | draft |
| problems.MD_CODE_LOCKED | This code is in use and can't change. | ይህ ኮድ በጥቅም ላይ ስለሆነ መለወጥ አይቻልም። | API error | draft |
| problems.BR_CODE_TAKEN | Another branch already uses this code. | ይህን ኮድ ሌላ ቅርንጫፍ ይጠቀምበታል። | API error | draft |
| problems.REF_CODE_TAKEN | Another item in this list already uses this code. | ይህን ኮድ በዚህ ዝርዝር ውስጥ ሌላ ንጥል ይጠቀምበታል። | API error | draft |
| problems.REF_FIELD_NOT_ALLOWED | This field doesn't apply to this list. | ይህ መስክ ለዚህ ዝርዝር አይሠራም። | API error | draft |
| problems.HOL_DATE_TAKEN | There is already a holiday on this date. | በዚህ ቀን ቀደም ሲል በዓል አለ። | API error | draft |
| problems.HOL_RANGE_TOO_LONG | Choose a period of one year or less. | አንድ ዓመት ወይም ከዚያ ያነሰ ጊዜ ይምረጡ። | API error | draft |
| problems.PRECONDITION_REQUIRED | Reload the page and try again. | ገጹን እንደገና ጭነው ይሞክሩ። | API error | draft |
| problems.VALIDATION_FAILED | Check the highlighted fields. | ምልክት የተደረገባቸውን መስኮች ያረጋግጡ። | API error, validation | draft |
| problems.required | Required | ያስፈልጋል | Field validation | draft |
| problems.invalidCode | Use capital letters, digits and hyphens. | ትላልቅ ፊደላትን፣ አሃዞችን እና ሰረዝን ይጠቀሙ። | Code field validation | draft |
| problems.invalidPhone | Enter 9 to 13 digits, optionally starting with +. | ከ9 እስከ 13 አሃዞች ያስገቡ፤ በ+ መጀመር ይችላል። | Phone validation | draft |
| problems.rateRange | Enter a value from 0 to 100%. | ከ0 እስከ 100% ያለ ዋጋ ያስገቡ። | Rate validation | draft |
