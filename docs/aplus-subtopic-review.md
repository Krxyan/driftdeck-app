# A+ subtopic review

See the [baseline audit](aplus-learning-audit.md) for source URLs, versions and the original coverage matrix. These are selected comparisons within each objective. Suggested exercises are open work.

## Core 1 · 220-1201 V15

All 27 objectives have instructional material. Each row identifies one teachable distinction and a remaining gap or a way to test transfer. The sample does not establish full coverage or independent mastery. The source numbers are lines in `src/guides.txt` (G) and the offline summaries in `src/aplus-videos.txt` (S). Additional evidence comes from the Core 1 entries in `src/foundations.json` and `src/worked.json`, the models in `src/aplus-visual.js` and `src/aplus-board.js`, and the separate Network troubleshooting unit (net path) in `src/units.json`. External video content is outside this review.

The baseline audit predates several repairs. Foundations now demonstrates retrying truncated DNS responses over TCP. Worked lessons explain injector sizing, usable /24 addresses, modular power leads and app-specific touch faults. Keep these explanations available before the associated questions.

| ID | What the learner can study | Remaining need and proposed check |
|---|---|---|
| 1.1 | G1, S5 explain battery isolation, keyboard ribbons and antenna routing. | Walk through a memory or wireless card swap. Ask which leads to protect near the hinge and how to verify wireless, camera, microphone and biometric functions after assembly. |
| 1.2 | G2, S10/16 separate plug shape from dock video, power and data support. | Show mini-USB and micro-USB beside USB-C. Have a learner select a cable and input or audio accessory for a device with limited ports. |
| 1.3 | G3, S22/28 explain pairing codes, eSIM profiles and managed sync. | Compare a personal and company phone with different location permissions and cellular limits. Verify work contacts and cloud files separately on Wi-Fi and cellular. |
| 2.1 | G4, S33/38 and Foundations explain transport behavior and DNS fallback. | Trace a lease through UDP 67/68 and contrast active FTP data and control. Add a service selection exercise for POP3, IMAP, NetBIOS and direct SMB. |
| 2.2 | G5, S43 explain channel overlap, 6 GHz compatibility and passive tags. | Supply a regional channel table and two generations of access points and clients. Choose a common standard, band and width in a crowded office. |
| 2.3 | G6, S48 explain clock sync, proxying, log collection and industrial controls. | Trace a request through a load balancer, web server and database. Distinguish authentication, authorization and accounting from filtering by a security appliance. |
| 2.4 | G7, S53/58/63 distinguish DNS record roles, DHCP exclusions and reservations, VLANs and tunnels. | Work through a mail report where SPF passes for a different domain. Explain DKIM signatures and DMARC alignment before asking which policy applies. |
| 2.5 | G8, S68 and the PoE example show the passive patch path and delivered power budget. | Have learners choose a modem or optical terminal for the access line and a managed switch for VLANs, then verify a powered access point. |
| 2.6 | G9, S73/78, the worked /24 and subnet model show local delivery, usable hosts and gateway selection. | Pair wired and wireless outputs. Ask why an IPv6 link-local address alone cannot reach another network and what configuration to check next. |
| 2.7 | G10, S83/88 compare media, latency, geographic scope and block storage. | Compare fixed wireless and cellular offers for a rural branch. Classify the office WLAN and the provider’s metropolitan link separately. |
| 2.8 | G11, S93 distinguish tracing, terminating and testing a cable. | Show stripping and termination, then interpret a failed wire map. Contrast a loopback test with observing traffic through an authorized network tap. |
| 3.1 | G12, S98/103 compare LCD variants, OLED, refresh, response and gamut. | Compare equal-resolution screens of different sizes for pixel density. Identify Mini-LED backlighting and the role of an inverter on older LCDs. |
| 3.2 | G13, S108–148 explain copper pair order, optics, video conversion and storage connections. | Add unlabeled connector views including Molex and legacy USB. Require both ends of a link and distinguish direct-burial and plenum jacket requirements. |
| 3.3 | G14, S153/158 and the board model explain module shape, DDR keying, ECC and channel pairs. | Test transfer with a different board manual and mixed kits. Require the supported modules, slot pair and expected capacity after startup. |
| 3.4 | G15, S163/168 and the drive model separate M.2 size from protocol and explain RAID 0, 1, 5 and 10. | Compare RAID 5 and 6 under two disk failures. Add a legacy mSATA slot and a removable or optical media selection case. |
| 3.5 | G16, S173–218 and the board model cover socket support, slots, power headers, firmware security and cooling. | Give a board manual and deployment constraint. Distinguish setup and boot passwords, restrict USB boot and verify temperatures after fitting an expansion card. |
| 3.6 | G17, S223 and the worked supply example explain input selection, load, efficiency and modular cable safety. | Read a supply label for 3.3, 5 and 12 V output limits. Match a 20+4 board lead and verify remaining capacity after a redundant unit fails. |
| 3.7 | G18, S228 explain stable addressing, badge release, duplex and scan-folder access. | Stage installation from location choice through firmware and PCL or PostScript driver selection. Test feeder and flatbed scans, destination permissions and the audit record. |
| 3.8 | G19, S233–263 distinguish laser wear parts, nozzle blockage, thermal residue and impact ribbon faults. | Supply a service interval and sample output. Ask when to replace consumables, calibrate or clean, then require an appropriate post-service print. |
| 4.1 | G20, S268/273 distinguish hypervisor placement, guest networking, containers, snapshots and hosted desktops. | Design an isolated legacy application test. Choose between application delivery and a guest OS, allocate storage and prove the guest cannot reach production. |
| 4.2 | G21, S278/283 separate infrastructure ownership, service responsibility, elasticity and metering. | Compare a community cloud with dedicated capacity. Use a file synchronization example to identify transfer direction, billable egress and effects of deletion. |
| 5.1 | G22, S288 and the boot model separate power loss, POST faults, boot failure and heat shutdown. | Contrast a crash after sign-in with a burning odor or bulging capacitor. Require safe shutdown and escalation for the hazardous case. |
| 5.2 | G23, S293 prioritize data protection and identifying a degraded array member. | Interpret controller LEDs, alarms, health warnings and I/O rates. Distinguish an absent array from one missing member before considering a rebuild. |
| 5.3 | G24, S298 separate backlight loss, pixel defects and projector overheating. | Compare persistent burn-in with a source-specific distortion. Trace missing HDMI audio and intermittent flashing using a known-good source and cable. |
| 5.4 | G25, S303 and the worked touch case separate battery hazards, accessory interference and app input settings. | Add a liquid exposure stop decision and a separate stylus drift case. Distinguish calibration from app policy and failed installation from low storage. |
| 5.5 | G26, S308 cover link checks, name resolution and interference. Jitter examples appear on the separate net path. | Compare timestamped link changes, authentication failures and voice delay samples. Choose a discriminating test for port flapping versus congestion. |
| 5.6 | G27, S313 and Foundations use internal test pages and another client to isolate driver, queue, feed and drum faults. | Compare speckling with a repeated ghost image. Diagnose an unrecognized tray or jammed finisher and verify the original stapled job. |

## Core 2 · 220-1202

This review compares the V15 v4.0 objectives with the offline lessons. Each row identifies a specific explanation or example and a remaining teaching need. The proposed exercises are recommendations. Neither a topic name nor a guided answer demonstrates independent performance.

References give line numbers under `src/`. G = `guides.txt`, S = `aplus-videos.txt` (offline summaries), F = `foundations.json`, W = `worked.json`, and T = `aplus-windows.js`. The newer worked lessons address the earlier audit’s three flagged prerequisites in 2.9, 3.1 and 3.2.

### Operating systems · 28%

| Objective | What learners can study | Remaining gap and next exercise |
|---|---|---|
| 1.1 OS and file systems | G28, S318–323 and F842 explain support expiry, file size limits and a shared Mac/Windows drive. | Broaden platform choice. Compare iPadOS and desktop app requirements, then match ReFS and XFS to supported storage environments. |
| 1.2 Installation | G29, S328–333 and F883 link backup verification, USB boot, GPT, storage drivers and image deployment. | Contrast a recovery partition, multiboot setup and unattended fleet deployment. Ask which data survives and how to verify a feature update. |
| 1.3 Windows editions | G30, S338–343 and F800 distinguish joining a domain, hosting Remote Desktop and checking Windows 11 eligibility. | Supply edition and hardware specifications. Ask which machine needs a media feature, higher memory ceiling or workstation edition and which can upgrade in place. |
| 1.4 Windows utilities | S348–358 and T11–34 show live CPU, camera status, event timing and a missing drive letter. | Extend tool choice to a missed scheduled job, expired user certificate and local group assignment. Require the relevant console and evidence from each. |
| 1.5 Windows commands | G32, F675 and S363–368 explain navigation, user identity, policy results and DNS checks. | Show read-only examples of drive mapping, disk selection and copy logs. Ask learners to interpret `net use`, `diskpart` listings and `robocopy` results using command help. |
| 1.6 Windows settings | G33, S373–378 and F800 cover scaling, extensions, lid behavior, accessibility and camera permission. | Trace missing search results to indexing scope. Compare USB selective suspend with fast startup using symptoms after idle and shutdown. |
| 1.7 Windows networking | G34, S383–398 and T42–47 distinguish share access, profile rules, gateway, proxy, metering and VPN. | Give a cellular laptop a shared printer and a network path. Require separate tests of routing, access and printing after reconnecting. |
| 1.8 macOS | S403–413 and F968 explain mounting a disk image, app permissions, home paths, Keychain and backups. | Contrast a package installer with a standalone app. Locate user and system libraries, then check managed update and iCloud restrictions before removal. |
| 1.9 Linux | G36, S418–428 and F968 distinguish paths, package managers, permissions and disk usage. | Give a failed mount and a name lookup failure. Trace each to the relevant configuration file and distinguish bootloader, kernel and systemd responsibilities. |
| 1.10 App installation | G37 and S433 explain architecture checks, licensing, pilot rollout and standard-user validation. | Supply a graphics application’s VRAM, token and space requirements. Compare two PCs and plan an ISO deployment around network load and downtime. |
| 1.11 Cloud productivity | G38 and S438 separate online edits from local sync, sharing rights and version recovery. | Walk through onboarding. Verify directory synchronization, license assignment, mailbox availability and a shared meeting document separately. |

### Security · 28%

| Objective | What learners can study | Remaining gap and next exercise |
|---|---|---|
| 2.1 Access controls | G39 and S443–458 compare badge evidence, factor types, least privilege, single sign-on and data loss controls. | Follow a contractor from physical entry to a federated app. Identify the SAML assertion, temporary privileged grant and evidence that access expired. |
| 2.2 Windows security | G40, F758 and S463–478 explain elevation, filtering, encryption, policy scope and local versus shared access. | Calculate inherited file rights after a group change. Verify a redirected folder separately from a home drive and check removable-drive encryption. |
| 2.3 Wireless security | G41 and S483–488 distinguish WPA modes, AES versus TKIP and roles of RADIUS, TACACS+ and Kerberos. | Combine these distinctions in a mixed-client case. Require a compatibility choice, server identity check and explanation of where a second factor applies. |
| 2.4 Malware | G42 and S493–498 connect behavior to classification and distinguish offline scanning from Safe Mode. | Compare fictional alerts for unwanted software, fileless activity and covert tracking. Show what endpoint detection, managed response and cross-system correlation each contribute. |
| 2.5 Threats and weaknesses | S503–553 distinguish deceptive channels, service disruption, application flaws, payment fraud and supplier compromise. | Compare a targeted QR lure, spoofed executive message and unmanaged personal device. Separate delivery channel, intended victim, underlying exposure and safe reporting action. |
| 2.6 Malware recovery | G44, S498 and S558 cover isolation, recovery environment choices and restoring clean checkpoints under policy. | Combine the steps in one Windows Home case. Require the tool update, scan or rebuild decision, clean verification, future scan schedule and user follow-up. |
| 2.7 Workstation hardening | G45 and S563 explain unique credentials, automatic locking, account removal and session revocation. | Give a temporary worker an assigned PC. Set account expiry, permitted hours and lockout policy, then review firmware access and removable-media AutoRun. |
| 2.8 Mobile protection | G46 and S568 explain enrollment, locating a device and the scope of full and selective wipes. | Compare employee-owned and company phones. Verify fallback PIN, failed-attempt limits, content filtering and backup status before authorizing a loss response. |
| 2.9 Media disposal | G47, S573 and W155 explain magnetic versus charge storage, erase prerequisites, failed drives and certificate matching. | Compare format claims with verified sanitization. Have learners reject an unsuitable vendor record and document environmental routing for the retired asset. |
| 2.10 Small-office networks | G48 and S578 explain management restrictions, automatic mappings, forwarding and guest isolation tests. | Draw a screened subnet for a public service. Select filtering rules, then test guest access, approved service reachability and blocked management access. |
| 2.11 Browser security | G49 and S583 distinguish extension changes, site notices, HTTPS trust limits and private browsing traces. | Verify an installer against a trusted published digest. Compare a synchronized browser change with a local proxy or secure DNS setting on a second device. |

### Software troubleshooting · 23%

| Objective | What learners can study | Remaining gap and next exercise |
|---|---|---|
| 3.1 Windows faults | G50, F926, W194 and T35–41 link recovery choices to a dated crash history and corroborating events. | Give separate cases for clock drift, USB controller exhaustion, low memory and slow profile loading. Require one discriminating observation and a repeatable retest per case. |
| 3.2 Mobile faults | G51, S593 and W233 explain storage pressure, cache, battery use and testing cellular access against a second app. | Contrast rotation lock with a sensor issue and failed NFC with a Bluetooth fault. Include a reboot affecting several apps to test scope. |
| 3.3 Mobile security | G52 and S598 connect ads, traffic and unauthorized apps with enrollment and account checks. | Compare approved developer settings, a modified OS and an imitation app displaying a false alarm. Require evidence before escalating possible data leakage. |
| 3.4 PC security | G53 and S603 use profile scope, policy and file changes to separate redirects from wider incidents. | Pair a legitimate update failure with a false antivirus notice. Check certificate scope, protection history and update logs before selecting containment or repair. |

### Operational procedures · 21%

| Objective | What learners can study | Remaining gap and next exercise |
|---|---|---|
| 4.1 Support records | G54 and S608–618 explain prioritization, asset identity, ownership and when to use a procedure or knowledge article. | Link a departing worker’s ticket to a configuration record, offboarding checklist and internal or vendor service deadline. Require a named escalation owner. |
| 4.2 Change control | G55 and S623 connect sandbox results, approval, timing and rollback thresholds. | Classify standard, normal and emergency changes during a freeze. Record the approval route, peer review and user acceptance before closing. |
| 4.3 Backup and restore | G56 and S628 explain incremental and differential dependencies, offsite copies and isolated restore testing. | Add a synthetic full and a missing generation to a rotation calendar. Select a usable recovery date, restore location and recurring test interval. |
| 4.4 Safe servicing | G57 and S633–638 cover power isolation, grounded static controls, component storage, lifting and spill guidance. | Have learners inspect a work area for cable hazards, select eye and respiratory protection from a safety sheet and identify when to evacuate under the fire plan. |
| 4.5 Environmental controls | G58 and S643 distinguish surge suppression from battery support and cover ventilation and disposal. | Supply a voltage sag, outage and load-runtime chart. Calculate shutdown margin and select a manufacturer-approved dust removal method. |
| 4.6 Privacy and licensing | G59 and S648–653 explain evidence transfers, legal holds, health information and per-device licensing. | Prioritize volatile evidence for an authorized responder. Compare payment records and personal IDs under retention rules, then check NDA terms and commercial-use rights. |
| 4.7 Communication | G60 and S658–663 model active listening, discretion, revised estimates and user verification. | Role-play a delayed visit with interruptions. Ask for an appropriate greeting, repair options in plain language, a written summary and later satisfaction check. |
| 4.8 Scripting | G61 and S668–673 connect interpreters, input review and repeated tests with duplicate-output risk. | Add VBScript and JavaScript identification. Trace a harmless inventory report over two runs and predict when a loop would exhaust resources. |
| 4.9 Remote support | G62 and S678 distinguish a shared screen, separate desktop, command shell and VPN path. | Compare VNC, SPICE, WinRM and managed monitoring for four support requests. Identify consent, logging, file-transfer limits and how temporary access ends. |
| 4.10 AI in support | G63 and S683 address data exposure, invented advice, source verification and human review. | Compare an embedded private assistant with a public service. Trace source permissions and retention, then flag biased advice and unattributed reuse in a draft. |
