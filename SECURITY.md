<!--
This comment is used to simplify checking local copies of the file. Bump this
number every time a significant change is made to this file.

AdGuard-Project-Version: 1
-->

# Security Policy

## Scope

Popup Blocker by AdGuard is a userscript that blocks unwanted pop-up and pop-under windows in browsers
with a userscript manager. It is not a browser sandbox or a general content filter.

The browser, userscript manager, and chosen settings, such as the allowed and silenced domain lists, are
trusted. Page content, URLs, cross-frame messages, and downloaded data are untrusted inputs.

The attacker controls a website the user visits, including its scripts and frames. They can call browser
APIs, open or navigate windows, dispatch events, send messages, and supply arbitrary URLs.

The closer a report matches the threat model above, the faster we act on it. See [How we triage
reports](#how-we-triage-reports).

## Reporting vulnerabilities

Please report vulnerabilities through [GitHub Security Advisories][advisories].

> [!IMPORTANT]
> Please don’t open public issues for security vulnerabilities.

Please attach a minimal reproduction: a short HTML page, a browser console snippet, or a sequence of
steps with a userscript manager. Tell us what the attacker controls and what they need.

### Email

You can also send a copy of your report by email to <security@adguard.com>. To make sure that your report
reaches us, please:

1. Include the words “Popup Blocker” and “vulnerability” in the subject line as well as a short
   description of the vulnerability. For example:

   > Popup Blocker vulnerability: possible pop-up blocking bypass

1. Make sure that the message body contains a clear description of the vulnerability.

1. Keep the report short: describe the problem and how to reproduce it.

If we have not replied within 7 days, send a follow-up to <security@adguard.com> with the word
“vulnerability” in the subject line.

> [!TIP]
> See also AdGuard’s [Responsible Disclosure Program (PDF)][rdp].

[advisories]: https://github.com/AdguardTeam/PopupBlocker/security/advisories/new
[rdp]:        https://agrd.io/rdp

## How we triage reports

We read every report and reply to each one that describes a concrete, reproducible problem. If the report
matches the threat model above, we aim for a fix in a regular release and credit you in the advisory.

If a similar report has already been submitted, we will inform you about that.

Some reports only make sense with an attacker who already controls the browser, the userscript manager,
or the stored configuration. For such reports, we may not publish an advisory. If you are not sure where
your report falls, write to <security@adguard.com> and describe the issue.
