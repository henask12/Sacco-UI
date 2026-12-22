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
