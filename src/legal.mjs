// Privacy, Terms, About and Contact pages. Update `UPDATED` whenever you change the wording,
// and keep the Privacy Policy truthful: if you add analytics, accounts or another ad network, say so here.
import cfg from './config.mjs';
import { esc } from './templates.mjs';

const UPDATED = '5 December 2026';
const host = new URL(cfg.url).hostname;
const N = esc(cfg.name), M = `<a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>`;
const a = (u, t) => `<a href="${u}" rel="noopener">${t}</a>`;
const doc = (title, html) => `<article class="panel legal"><h1>${title}</h1>${html}</article>`;

export default [
{ path: '/privacy/', name: 'Privacy Policy', body: doc('Privacy Policy', `<p><em>Last updated: ${UPDATED}</em></p>
<p>This policy explains how ${N} ("we", "us"), the website at ${host}, handles information when you visit. For questions or requests, email ${M}.</p>
<h2>1. Information involved when you visit</h2>
<ul><li><strong>Information stored in your browser.</strong> Your theme choice, favorite games and recently played games are saved in your browser's local storage. We do not receive this list. Clearing your browser's site data removes it.</li>
<li><strong>Technical data.</strong> Our hosting and network providers process data such as IP address, browser type, device information, pages requested and time of access to deliver and protect the site.</li>
<li><strong>Messages you send us.</strong> If you email us, we receive your address and whatever you include, and use it to reply and handle your request.</li></ul>
<p>${N} does not offer user accounts and does not ask you to register to play.</p>
<h2>2. Advertising and cookies</h2>
<p>We use, or intend to use, Google AdSense and related Google advertising services to fund the site.</p>
<ul><li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
<li>Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.</li>
<li>Third parties may place and read cookies in your browser, or use web beacons, IP addresses and other identifiers, to collect information as a result of ad serving on this site.</li>
<li>You can opt out of personalised advertising in ${a('https://adssettings.google.com', 'Google Ads Settings')}. You can opt out of some other vendors' use of cookies for personalised advertising at ${a('https://www.aboutads.info/choices/', 'aboutads.info')}.</li></ul>
<p>Read ${a('https://policies.google.com/technologies/partner-sites', 'how Google uses information from sites or apps that use its services')}.</p>
<h2>3. Games provided by third parties</h2>
<p>Some games may be loaded in a frame from third-party developers or distribution networks. When you start such a game, that provider receives technical data such as your IP address and browser details, and may use cookies, local storage, analytics or show its own advertising inside the game. The provider's privacy policy governs that processing. A third-party game receives nothing until you press play.</p>
<h2>4. Consent and legal bases</h2>
<p>Where the law requires consent, for example in the European Economic Area, the United Kingdom and Switzerland, we ask for it through a consent message before personalised advertising cookies are used, and you can withdraw it at any time. Otherwise we process data because it is needed to provide the site you asked for, or for our legitimate interests in keeping it secure, preventing abuse and answering messages.</p>
<p>You can also block or delete cookies in your browser settings. Some games may then not save progress or work correctly.</p>
<h2>5. Sharing and international transfers</h2>
<p>We do not sell your name or contact details. Data is processed by the providers described above (hosting, advertising and game providers), and may be disclosed where the law requires it. These providers may process data in countries other than yours.</p>
<h2>6. Retention</h2>
<p>Browser storage stays until you clear it. We keep emails only as long as needed to deal with your request or meet legal duties. Providers keep data according to their own policies.</p>
<h2>7. Your rights</h2>
<p>Depending on where you live, you may have the right to access, correct, delete, restrict or object to the processing of your personal data, to receive a copy of it, to withdraw consent, and to complain to your data protection authority. Residents of some US states may also opt out of the sale or sharing of personal information for targeted advertising. Email ${M} to make a request.</p>
<h2>8. Children</h2>
<p>${N} is a general-audience website and is not directed to children under 13. We do not knowingly collect personal information from them. If you are under the age of majority where you live, use the site with a parent's or guardian's permission. A parent or guardian who believes a child has sent us personal information can email us to have it deleted.</p>
<h2>9. Security and links</h2>
<p>We take reasonable steps to protect the site, but no online service is completely secure. We are not responsible for the privacy practices of other websites we link to.</p>
<h2>10. Changes</h2><p>We may update this policy. The date at the top shows the latest version.</p>`) },
{ path: '/terms/', name: 'Terms of Service', body: doc('Terms of Service', `<p><em>Last updated: ${UPDATED}</em></p>
<p>These terms apply to your use of ${N} at ${host}. By using the site you agree to them. If you do not agree, please do not use it.</p>
<h2>1. The service</h2><p>${N} offers free browser games, some made for this site and some provided by third parties. We may add, change or remove games and features at any time.</p>
<h2>2. Who may use it</h2><p>If you are under the age of majority where you live, you need a parent's or guardian's permission to use the site.</p>
<h2>3. Acceptable use</h2><p>You must not:</p>
<ul><li>break any law or infringe anyone's rights;</li><li>copy, scrape, frame or redistribute the site or its games without permission;</li><li>attack, overload, probe or disrupt the site, or introduce malicious code;</li><li>use bots or other means to inflate plays, ad views or ad clicks;</li><li>cheat or interfere with other players or with a game provider's systems.</li></ul>
<h2>4. Intellectual property</h2><p>The site's design, text and original games belong to ${N} or its licensors. Third-party games, names and trademarks belong to their owners and are used under their licences or embedding terms. You receive a limited, personal, non-commercial right to play.</p>
<h2>5. Copyright complaints</h2><p>If you believe content here infringes your rights, email ${M} with: your name and contact details; the work concerned; the page address; a statement that you believe in good faith the use is not authorised; a statement that your notice is accurate and that you own the right or may act for the owner; and your signature (a typed name is enough). We will review it and remove material where appropriate.</p>
<h2>6. Advertising and third parties</h2><p>The site is supported by advertising. Ads, third-party games and external links are controlled by others. We do not endorse them and are not responsible for their content, products or practices. Their own terms may apply.</p>
<h2>7. Health and safety</h2><p>Take regular breaks. Some games contain flashing images that may affect people with photosensitive epilepsy. Stop playing and seek medical advice if you feel unwell.</p>
<h2>8. Disclaimer</h2><p>The site and games are provided "as is" and "as available", without warranties of any kind, to the extent the law allows. We do not promise that they will be uninterrupted, error-free or secure, or that saved progress will be kept.</p>
<h2>9. Limitation of liability</h2><p>To the extent the law allows, we are not liable for indirect, incidental, special or consequential losses, or loss of data, arising from your use of the site. Nothing in these terms limits liability or consumer rights that cannot legally be limited.</p>
<h2>10. Suspension and changes</h2><p>We may restrict access for anyone who breaks these terms. We may update the terms; continued use after the date at the top changes means you accept the new version.</p>
<h2>11. Governing law</h2><p>These terms are governed by the laws of Sri Lanka, and its courts have jurisdiction, without removing any mandatory protection you have under the law where you live.</p>
<h2>12. Contact</h2><p>${M}</p>
<p>See also our <a href="/privacy/">Privacy Policy</a>.</p>`) },
{ path: '/about/', name: 'About', body: doc(`About ${N}`, `<p>${N} is a free browser gaming site. Pick a game and play on a computer, tablet or phone, with no download or account.</p>
<h2>What you can do</h2><ul><li>Browse action, driving and racing, puzzle, arcade, skill and 2-player games.</li><li>Search by title or tag.</li><li>Save favorites and jump back into recently played games on the same browser.</li></ul>
<p>The site is funded by advertising. Questions, bug reports and game suggestions are welcome: ${M}.</p>`) },
{ path: '/contact/', name: 'Contact', body: doc('Contact us', `<p>Email ${M}.</p><ul><li><strong>Bug reports:</strong> tell us the game, your device and your browser.</li><li><strong>Developers:</strong> send a playable link and confirm you own the rights.</li><li><strong>Copyright:</strong> include the details listed in our <a href="/terms/">Terms of Service</a>.</li><li><strong>Privacy requests:</strong> see our <a href="/privacy/">Privacy Policy</a>.</li></ul>`) }
];
