import CmsModels from "../../admin/cms/cms.model.js";
const { AboutUs, TermsAndConditions, Faq, PrivacyAndPolicy, Blog } = CmsModels;
import ListDetail from "../../admin/listingDetail/listingDetail.model.js";
import baseError from "../../../error/base.error.js";

class cmsRepository {

    async getFaq() {
        try {
            const faq = await Faq.find().select("question answer -_id").lean();
            return faq
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getAboutus() {
        try {
            const aboutUs = await AboutUs.findOne().select("description -_id").lean();
            return aboutUs;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getTerms() {
        try {
            const terms = await TermsAndConditions.findOne().select("description -_id").lean();
            return terms;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getPrivacyAndPolicy() {
        try {
            const { description } = await PrivacyAndPolicy.findOne()
                .select("description").lean();
            return description;
        } catch (error) {
            throw error;
        }
    }

    async getListingDetails(req) {
        try {
            const data = ListDetail.findOne().select("purchaseInfo contactInfo transportCost").lean();
            return data;
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async getBlogList(req) {
        try {
            const filter = {
                isActive: true,
            };
            const data = await Blog.find(filter).select("title  blogImage  addedDate ").lean();
            return data;
        } catch (error) {
            throw error;
        }
    }

    async getBlogById(req) {
        try {
            const data = await Blog.findById(req.blogId).populate('addedBy', 'fullName').lean();
            return data;
        } catch (error) {
            throw error;
        }
    }

    async getAcknowledgement(req) {
        try {
            const aknowledgement =
             `
            <!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Terms, Disclaimer and Privacy - M/s VSB Studio</title>
<style>
body{margin:0;padding:16px;background:#ffffff;color:#1a1a1a;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;}
p{margin:0 0 8px 0;text-align:left;}
ul{margin:0 0 10px 0;padding-left:20px;}
li{margin:0 0 6px 0;text-align:left;}
b{color:#000000;}
a{color:#0563c1;}
</style></head><body>

<p style="margin-bottom:3px;"><span style="font-size:21px"><b>MASTER COMPREHENSIVE DISCLAIMER, TERMS OF USE, PRIVACY NOTICE, AND LIMITATION OF LIABILITY</b></span></p>
<p style="margin-bottom:20px;"><b>M/S VSB STUDIO (</b><b>VANDANA</b><b> BHARGAVA) | COMPREHENSIVE CONSOLIDATED DRAFT</b><b><br>EFFECTIVE DATE: OCTOBER 11, 2026</b></p>
<p style="margin-bottom:3px;"><b>STATUTORY &amp; CONTRACTUAL NOTICE</b></p>
<p style="margin-bottom:3px;"><b><br></b><span style="font-size:13px"><i>THIS LEGAL INSTRUMENT IS A MASTER CONSOLIDATED AGREEMENT COMBINING ALL TERMS OF USE, SALE CONDITIONS, PRIVACY NOTICES, STATUTORY DIGITAL PERSONAL DATA PROTECTION ACT (DPDP ACT 2023 / DPDP RULES 2025) COMPLIANCES, AUCTION DISCLAIMERS, AND DEVELOPER/SERVICE PROVIDER LIABILITY ALLOCATIONS FOR M/S VSB STUDIO (VARUN BHARGAVA) AND COREWAVE TECH PRIVATE LIMITED. BY ACCESSING, BROWSING, REGISTERING ON, OR USING THE PLATFORM, ALL USERS, BUYERS, BIDDERS, SELLERS, AND DEVELOPERS ACKNOWLEDGE AND AGREE TO BE BOUND UNCONDITIONALLY BY ALL PROVISIONS HEREIN.</i></span></p>

<h2 id="p1" style="font-size:17px;line-height:1.35;margin:22px 0 8px 0;padding:0 0 5px 0;border-bottom:1px solid #002060;color:#000;"><b>PART I: DEFINITIONS AND INTERPRETATION</b></h2>
<p style="">For the purposes of this Comprehensive Master Disclaimer, Terms of Use, Privacy Policy, and Limitation of Liability, the following legal definitions shall apply in full force and effect across all transactions, platform interactions, data processing activities, and contractual relationships:</p>
<ul>
<li><b>“Buyer”:</b> a person who is registered as a user to access the Website and/or Mobile Application and buys or agrees to buy an Object from the Website and/or Mobile Application.</li>
<li><b>“Client” / “VSB Studio” / “We” / “Us” / “Our”:</b> Varun Bhargava / VSB Studio (a partnership firm duly incorporated under the laws of India, having its principal place of business located at 104-107, 1st Floor, Square One District Centre, Saket, New Delhi – 110017), their respective employees, directors, officers, partners, agents, successors, and assigns.</li>
<li><b>“Description”:</b> all the details, attributes, cataloguing, and specifications of an Object as set out on the Website and/or Mobile Application of VSB Studio and may include, without limitation: (a) For artworks: the name of the artist, title of the Object, signature of the artist, date of the Object (if any), surface, medium, dimensions, year, provenance, and any additional information related to the Object; (b) For jewellery, watches, and precious stones: any other features, weight, carat, purity, or physical/gemmological characteristics mentioned on the Website and/or Mobile Application.</li>
<li><b>“Developer / Service Provider”:</b> COREWAVE TECH PRIVATE LIMITED, and their respective employees, directors, officers, agents, successors, and assigns. The said term also includes all other developers, technology contractors, software architects, and service providers hired or engaged by the Client for the purpose of conducting or supporting the business of the Client.</li>
<li><b>“Object”:</b> the artwork, jewellery, watches, loose precious stones, antiquities, collectibles, and other such articles offered by VSB Studio for sale either individually or collectively (as a single unit) through the Website and/or Mobile Application.</li>
<li><b>“Platform” or “Sites”:</b> collectively, the websites www.vsbstudio.com, the mobile application of VSB Studio, all other URLs or allied applications forming part thereof, administrative back-ends, APIs, and any associated digital services owned or operated by VSB Studio.</li>
<li><b>“User” or “You”:</b> any person (natural or legal) who accesses, browses, registers on, or uses the Platform, including but not limited to Buyers, Sellers, bidders, visitors, and any member of the public.</li>
<li><b>“Data Principal”:</b> the individual to whom the personal data relates, and where such individual is a child (under 18 years), includes the parent or lawful guardian of such child, and where such individual is a person with disability, includes the lawful guardian acting on her behalf.</li>
<li><b>“Data Fiduciary”:</b> VSB Studio, which alone or in conjunction with other persons determines the purpose and means of processing of personal data.</li>
<li><b>“Data Processor”:</b> any person or entity who processes personal data on behalf of VSB Studio (including Corewave Tech Private Limited, third-party hosting, logistics, payment, or verification providers).</li>
<li><b>“Personal Data”:</b> any data about an individual who is identifiable by or in relation to such data.</li>
<li><b>“Processing”:</b> a wholly or partly automated operation or set of operations performed on digital personal data, including collection, recording, organisation, structuring, storage, adaptation, retrieval, use, alignment or combination, indexing, sharing, disclosure by transmission, dissemination or otherwise making available, restriction, erasure or destruction.</li>
<li><b>“Consent”:</b> consent given by the Data Principal which is free, specific, informed, unconditional and unambiguous with a clear affirmative action, signifying agreement to the processing of her personal data for the specified purpose.</li>
<li><b>“Consent Manager”:</b> a person registered with the Data Protection Board of India who acts as a single point of contact to enable a Data Principal to give, manage, review and withdraw her consent through an accessible, transparent and interoperable platform.</li>
<li><b>“Board” / “Data Protection Board”:</b> the Data Protection Board of India established under Section 18 of the Digital Personal Data Protection Act, 2023.</li>
<li><b>“Data Protection Officer” or “DPO” / “Grievance Officer”:</b> an individual appointed by VSB Studio who shall be the point of contact for grievance redressal and statutory compliance.</li>
<li><b>“Specified Purpose”:</b> the purpose mentioned in the notice given by VSB Studio to the Data Principal in accordance with the DPDP Act and DPDP Rules.</li>
<li><b>“Child”:</b> an individual who has not completed eighteen (18) years of age.</li>
</ul>
<h2 id="p2" style="font-size:17px;line-height:1.35;margin:22px 0 8px 0;padding:0 0 5px 0;border-bottom:1px solid #002060;color:#000;"><b>PART II: TERMS AND CONDITIONS FOR SALE (FOR BUYERS OF FIXED-PRICE OBJECTS)</b></h2>
<p style="">These terms and conditions are applicable strictly to the sale of fixed-price Objects on the Website and/or Mobile Application of VSB Studio and not to auction works. For terms and conditions related to specific auctions, please check Part V below and the specific conditions for sale for that auction.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>2.1 General Commercial Terms &amp; Object Location</b></span></p>
<ul>
<li>The Object made available for sale on the Website and/or Mobile Application may not always be in the physical possession of VSB Studio and may be physically located anywhere in the world. The Buyer acknowledges this physical distribution and risk and agrees that it does not affect the validity or enforceability of the sale.</li>
<li>All Objects made available for sale on the Website and/or Mobile Application will be sold at the price listed and no discounts will be granted to the Buyer. The price of the Object listed does not include duties, customs, taxes, GST, statutory levies, shipping and handling, which will be charged as applicable and would depend on the physical location of the Object as well as the shipping address provided by the Buyer. The information provided during registration or amended at the time of finalizing a purchase shall be the final billing address and shipping address for delivery of the Object.</li>
<li>The Buyer agrees that the Buyer is solely liable for any and all duties, customs, taxes, import/export tariffs, and other governmental levies that might be applicable on the purchase, and such charges shall be payable by the Buyer in addition to the listed price of the Object.</li>
<li>All invoices will be raised by VSB Studio based on the registration information provided by the Buyer or amended at the time of finalizing a purchase. The information provided during registration or amended at the time of finalizing a purchase shall be the final billing address and shipping address for delivery of the Object. Payments will be accepted only from the Buyer so registered.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>2.2 Order Acceptance, Cancellation Rights &amp; Error Correction</b></span></p>
<ul>
<li>Placing an order on <a href="http://www.vsbstudio.com">www.vsbstudio.com</a> and/or the mobile application of VSB Studio constitutes an irrevocable acceptance of the purchase. Unless rescinded/cancelled by VSB Studio within two (2) working days, such acceptance results in an enforceable contract of sale. The contract of sale is strictly between VSB Studio (acting as the agent of the seller) and the Buyer.</li>
<li>The Client / VSB Studio shall have the sole and absolute right to cancel any order placed on the website <a href="http://www.vsbstudio.com">www.vsbstudio.com</a> and/or the mobile application of VSB Studio, at any time prior to the delivery of the Object, without assigning any reason whatsoever or incurring any liability to the Buyer.</li>
<li>The Client / VSB Studio / Varun Bhargava shall assume no responsibility or liability for any errors or omissions that may occur in the Description, pricing, images, or other content related to the Object. In the event of such an error, VSB Studio reserves the right to cancel the order placed by the Buyer by informing the Buyer in writing.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>2.3 Payment Timelines, Default, Storage, and Execution</b></span></p>
<ul>
<li>Once an order is placed on either the website and/or the mobile application of VSB Studio, the Buyer is required to make full payment within seven (7) working days.</li>
<li>In the event that VSB Studio does not receive full payment within seven (7) working days, VSB Studio reserves the right to cancel the order without prior notice.</li>
<li>Alternately, VSB Studio may, at its absolute discretion: (a) hold the Object for the Buyer and charge any and all storage and insurance costs; and/or (b) seek to commence legal proceedings (acting as the agent of the Seller) to ensure execution and specific performance of the contract of sale, and the Buyer shall be liable for all associated legal and storage costs. The Client also reserves its rights to initiate such legal proceedings against the Buyer directly to ensure execution of the contract of sale. </li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>2.4 Delivery, Collection, Risk, and Title Transfer</b></span></p>
<ul>
<li>The Object will be delivered/shipped to the Buyer once all necessary documentation requested by VSB Studio is completed and payment has been realized in full, including but not limited to all additional applicable charges. Transit insurance costs will be included in such additional charges, unless specifically advised otherwise in writing by the Buyer.</li>
<li>In the event that the Buyer chooses to himself/herself collect the Object from VSB Studio, the Buyer must do so within two (2) weeks of VSB Studio receiving payment in full. In the event that the Object is not so collected within two (2) weeks, storage and insurance costs will be applicable on the purchase and will be determined at the complete discretion of VSB Studio.</li>
<li>Title and risk in the Object shall pass entirely to the Buyer upon delivery to the carrier/courier.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>2.5 Buyer Warranties, Discretion, Authenticity &amp; Condition Reports</b></span></p>
<ul>
<li>The Buyer warrants and agrees that all information submitted during registration or purchase is true, accurate, and complete, and agrees to pay all costs, charges, plus all applicable taxes. The Buyer warrants to abide by all provisions prescribed in these terms and conditions.</li>
<li>VSB Studio is authorized by sellers to exercise complete discretion in: (a) the illustration and descriptions of Objects for viewing and sale; and (b) acceptance or rejection of orders received.</li>
<li>All Objects (other than jewellery, watches, and precious stones) displayed on the Platform are supported by an authenticity guarantee from the Seller. VSB Studio makes no independent representations or warranties regarding such authenticity.</li>
<li>VSB Studio is not obligated to provide any physical preview of the Object either before or after the sale. VSB Studio is in no way liable for the physical condition of the Object. Condition reports are provided strictly upon request and are based solely on information provided by the seller. They are statements of opinion and not guarantees.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>2.6 Cancellations, Returns, Refunds, and Exchange Rates</b></span></p>
<ul>
<li><u><b>Exclusive Remedy Clause</b></u>: The Buyer may cancel a sale strictly within two (2) hours of the sale being completed, and only if the sale has not been processed by VSB Studio, by way of written communication. VSB Studio will accept returns of an Object and issue a refund to the Buyer ONLY IF the Object is delivered to the Buyer damaged AND VSB Studio is accordingly informed by the Buyer within twelve (12) hours of delivery with photographic evidence, AND VSB Studio is not able to arrange a replacement with the seller within a period of seven (7) days. THIS IS YOUR SOLE AND EXCLUSIVE REMEDY FOR ANY CLAIM RELATED TO A PURCHASED OBJECT.</li>
<li>All foreign currency exchange rates for the purchase of any Object shall be determined by the Reserve Bank of India (RBI) reference rate applicable on the date of the Order, which may vary from time to time. Prices for individual Objects have been &#x27;rounded off&#x27; and do not necessarily reflect the exact exchange rate used for calculating the invoiced price.</li>
<li><u><b>Registration Information</b></u>: The Buyer warrants that all information furnished at registration is true and correct and any change will be updated and intimated to VSB Studio immediately. VSB Studio is entitled to act on such information and seek verifications. Registration may be suspended or cancelled if information is deemed inaccurate, and restored upon satisfactory proof. However, such registration will be restored immediately on the buyer furnishing information to the satisfaction of VSB Studio.</li>
</ul>
<h2 id="p3" style="font-size:17px;line-height:1.35;margin:22px 0 8px 0;padding:0 0 5px 0;border-bottom:1px solid #002060;color:#000;"><b>PART III: DISCLAIMER &amp; TERMS AND CONDITIONS OF USE (FOR ALL PLATFORM USERS)</b></h2>
<p style="">These terms and conditions of use govern your access to and use of <a href="http://www.vsbstudio.com">www.vsbstudio.com</a>, the Mobile Applications of VSB Studio, and all associated digital URLs. owned and managed by VSB Studio (Saket, New Delhi), these terms form the entirety of any express or implied contract between VSB Studio and Platform Users. These terms and conditions of use form the entirety of any express or implied contract that may or may be deemed to exist between us and you, the users of the Site.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.1 Modification of Terms</b></span></p>
<p style="">VSB Studio reserves the right to change, modify, or update the terms, conditions, and notices under which the Platform is offered, including but not limited to charges associated with use. You are responsible for regularly reviewing these terms. Continued use of the Platform after changes constitutes binding acceptance of the modified terms.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.2 Personal and Non-Commercial Use Limitation</b></span></p>
<p style="">You shall use the Platform in good faith and for essential intended purposes. Unless otherwise specified, the Platform is strictly for your personal and non-commercial use. You may not modify, copy, distribute, transmit, display, perform, reproduce, publish, license, create derivative works from, transfer, or sell any information, software, products, or services obtained from the Platform.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.3 Links to Third-Party Sites</b></span></p>
<p style="">The Platform may contain links to other websites (&#x27;<b>Linked Sites</b>&#x27;). Linked Sites are not under the control of VSB Studio, and VSB Studio is not responsible for the contents of any Linked Site, including without limitation any updates or links therein, or any changes to a Linked Site. Links are provided solely as a convenience, and inclusion does not imply endorsement by VSB Studio.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.4 No Unlawful or Prohibited Use</b></span></p>
<p style="">As a condition of use, you warrant to VSB Studio that you will not use the Platform for any unlawful or prohibited purpose. You may not use the Platform in any manner that could damage, disable, overburden, or impair the Platform or interfere with any other party&#x27;s use and enjoyment. Unauthorized access attempts to any part of the Platform or servers are strictly prohibited.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.5 Submissions &amp; Compiled User Data</b></span></p>
<p style="">VSB Studio does not claim ownership of materials you provide to VSB Studio (including registration data, feedback, suggestions, posts) or post, upload, input or submit to any of the Platform or its associated services<span style="font-size:15px"> </span>(collectively referred to as <b>&#x27;Submissions&#x27;</b>). However, by providing Submissions, you grant VSB Studio and its affiliated companies a worldwide, royalty-free, perpetual, irrevocable, non-exclusive license to use Submissions in connection with operating their business. You categorically agree that VSB Studio has the sole and exclusive right to use, transfer, or deal with compiled aggregated user data in any manner it deems fit.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.6 Software Available on the Platform</b></span></p>
<p style="">Software downloadable from the Platform (<b>&#x27;Software&#x27;</b>) is the copyrighted work of VSB Studio and/or its suppliers. VSB Studio grants a personal, non-transferable, non-exclusive, revocable license to use the Software for viewing and using the Platform in accordance with these Terms, and for no other purpose. Without limiting the foregoing, Copying or reproducing Software to another server for further reproduction is expressly prohibited.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.7 Platform General</b></span><span style="font-size:15px"><b> Limited</b></span><span style="font-size:15px"><b> Liability Disclaimer</b></span></p>
<p style="">The information, software, products, and services on the Sites may include inaccuracies or typographical errors. Periodic changes are added. VSB Studio and/or its suppliers may make improvements/changes at any time. Advice received via the Sites should not be relied upon for personal, legal, medical, or financial decisions and you should consult an appropriate professional for specific advice tailored to your situation.</p>
<p style="">VSB Studio and/or its suppliers make no representations about the suitability, reliability, availability, timeliness, and accuracy of the information, software, products, services, and graphics contained on the Sites for any purpose. All such items are provided <b>&#x27;AS IS</b>&#x27; without warranty of any kind. VSB Studio and/or suppliers disclaim all warranties and conditions, including implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement.</p>
<p style="">In no event shall VSB Studio and/or its suppliers be liable for any direct, indirect, punitive, incidental, special, consequential damages or any damages whatsoever including, without limitation, damages for loss of use, data or profits, arising out of or in any way connected with the use or performance of the sites, with the delay or inability to use the sites or related services, the provision of or failure to provide services, or for any information, software, products, services and related graphics obtained through the Sites, or otherwise arising out of the use of the Sites, whether based on contract, tort, negligence, strict liability or otherwise, even if saffron or any of its suppliers has been advised of the possibility of damages. If you are dissatisfied with any portion of the Sites, or with any of these terms of use, your sole and exclusive remedy is to discontinue using the Sites. </p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>3.8 Payments, Termination, Access Restriction &amp; General Provisions</b></span></p>
<ul>
<li><u><b>Payments: </b></u>You agree to abide by all provisions prescribed in the order forms submitted by you for the purchase of any artworks and antiquities from the Platform. In particular, you warrant that all information that you submit will be true and accurate (including without limitation your credit card number and expiration date), and you agree to pay all charges plus all applicable taxes for the purchases made by you. You authorize VSB Studio to charge your chosen payment method for such amounts.</li>
<li><u><b>Termination</b></u>: VSB Studio reserves the right, in its sole discretion, to terminate your access to the Platform or any portion thereof at any time, without notice. In such an event, any of VSB Studio collected any point during enquiry or prior to termination shall be deleted or handed over back by you to VSB Studio and vice versa. </li>
<li><u><b>Governing Law &amp; Jurisdiction</b></u>: The terms and conditions of Use are governed by the laws of India. You consent to the exclusive jurisdiction and venue of courts in New Delhi, India in all disputes arising out of or relating to Platform use.</li>
<li><u><b>Severability &amp; Entire Agreement</b></u>: If any part is invalid or unenforceable, it will be superseded by a valid provision matching original intent, and the remainder shall continue in effect. This forms the entire agreement between User and VSB Studio.</li>
<li><u><b>Copyright &amp; Trademarks:</b></u> All contents are copyright protected in favour of VSB Studio and/or suppliers. All trademarks and brand names are property of VSB Studio/suppliers. Rights not expressly granted are reserved.</li>
</ul>
<h2 id="p4" style="font-size:17px;line-height:1.35;margin:22px 0 8px 0;padding:0 0 5px 0;border-bottom:1px solid #002060;color:#000;"><b>PART IV: STATUTORY PRIVACY POLICY &amp; DIGITAL PERSONAL DATA PROTECTION ACT (DPDP ACT 2023 &amp; DPDP RULES 2025) NOTICE</b></h2>
<p style="">This Privacy Notice is issued by M/s VSB Studio in full compliance with the Digital Personal Data Protection Act, 2023 (&#x27;<b>DPDP Act&#x27;</b>) and the Digital Personal Data Protection Rules, 2025 (&#x27;<b>DPDP Rules&#x27;</b>).</p>
<p style="margin-top:17px;margin-bottom:17px;">Your privacy is important to us. That is why, as a VSB Studio customer, we are committed to the protection of your privacy. To ensure that you feel confident about providing us with your personal information when communicating with us and using our services, we outline below our practices in relation to the collection and use of personal data. It is made clear that we do not knowingly collect or solicit personal information from anyone under the age of 18 or knowingly allow such persons to register for the Websites. </p>
<p style="margin-top:17px;margin-bottom:17px;">By visiting or using the Platform or any other VSB Studio owned linked page, features, contents mobile applications or any other services offered by VSB Studio, you agree to the practices and policies set out in this Privacy Policy, and you hereby acknowledge and consent to our collection, use, and sharing of your information as described herein. </p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>4.1 Lawful Basis for Processing Personal Data</b></span></p>
<ul>
<li><u><b>Consent (Section 6 DPDP Act)</b></u>: Processing based on free, specific, informed, unconditional, and unambiguous consent given by clear affirmative action.</li>
<li><u><b>Legitimate Uses (Section 7 DPDP Act):</b></u> Processing without consent for specified legitimate uses including: voluntary submission for specified purposes; compliance with law/judgments/court orders; responding to medical emergencies or public health threats/epidemics; disaster management/safety; employment purposes; or performance of State/statutory functions.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>4.2 Standalone Statutory Consent Notice (Section 5 DPDP Act &amp; Rule 3 DPDP Rules)</b></span></p>
<p style="">This standalone Consent Notice is provided in clear, simple language in English (and available in Eighth Schedule languages). The categories of Personal Data collected include:</p>
<ul>
<li><u><b>Identity &amp; Contact Data</b></u>: Name, username, date of birth, gender, photographs, email, mobile number, postal/billing/shipping address.</li>
<li><u><b>Financial &amp; Transactional Data</b></u>: Bank account details, payment card details (SSL encrypted), purchase history, bids placed, auction records.</li>
<li><u><b>Technical &amp; Usage Data</b></u>: IP address, browser type, device identifiers, operating system, clickstream, cookies, session behavior.</li>
<li><u><b>Profile, Verification &amp; Communication Data</b></u>: Preferences, interests, KYC/government IDs, chat/email logs, call recordings.</li>
</ul>
<p style=""><u><b>Specified Purposes</b></u>: Account management, auction participation, transaction processing, billing/shipping fulfillment, legal/tax compliance, identity verification, security/fraud prevention, grievance redressal, and personalized service delivery. Optional marketing is strictly separated and requires distinct affirmative consent.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>4.3 Data Principal Rights (Sections 11–14 DPDP Act)</b></span></p>
<ul>
<li><u><b>Right to Access (Section 11)</b></u>: Obtain a summary of personal data being processed and identities of Data Fiduciaries/Processors shared with.</li>
<li><u><b>Right to Correction, Completion, Updating &amp; Erasure (Section 12)</b></u>: Right to correct inaccurate data or request deletion when purpose is served or consent withdrawn (unless retention is required by law).</li>
<li><u><b>Right to Grievance Redressal (Section 13)</b></u>: Readily available internal grievance mechanism with response within 30 days (must be exhausted before approaching the Board).</li>
<li><u><b>Right to Nominate (Section 14)</b></u>: Right to nominate an individual to exercise rights in event of death or incapacity.</li>
<li><u><b>Consent Withdrawal &amp; Consent Manager Framework</b></u>: Users may withdraw consent easily via Platform settings or DPO contact. Consent Managers registered under Rule 4 become operational November 13, 2026.</li>
<li>The Data Fiduciary may process personal data of the Data Principal for a specified Data Data Principles for any of the purposes as mentioned in subsection 7(a) to 7(I) DPDP Act.    </li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>4.4 Data Principal Duties, Children&#x27;s Data &amp; Security Safeguards</b></span></p>
<ul>
<li><u><b>Data Principal Duties</b></u>: Comply with laws, refrain from impersonation, suppression of material facts, or registering frivolous grievances.</li>
<li><u><b>Children&#x27;s Data (Section 9)</b></u>: Verifiable parental/guardian consent required for children (&lt;18 years). Zero tracking, behavioral monitoring, or targeted ads directed at children.</li>
<li><u><b>Security Safeguards (Section 8(5))</b></u>: Technical measures including SSL encryption, data masking, access controls, activity logging, firewalls, and minimum 1-year log retention.</li>
<li><u><b>72-Hour Breach Notification (Section 8(6))</b></u>: Immediate intimation to Board and affected Data Principals upon data breach, with comprehensive statutory report to Board within a ressonable time.</li>
<li><u><b>Data Retention &amp; 48-Hour Notice (Section 8(7))</b></u>: Data erased upon purpose completion or consent withdrawal, with prior notice to Data Principal where applicable.</li>
<li><u><b>Data Processors, Cross-Border Transfers &amp; Asset Sales</b></u>: Third-party sharing governed by valid contracts. Cross-border transfers permitted unless restricted by Central Government (Section 16). Asset transfers during corporate restructuring include privacy protections.</li>
</ul>
<p style="margin-top:7px;margin-bottom:7px;"><u><b>Information We Collect &amp; Use:</b></u></p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Websites</b></p>
<p style="margin-top:7px;margin-bottom:7px;">You can visit our website anonymously, as we only track domain Internet addresses for trends and statistics without identifying individuals.</p>
<p style="margin-top:7px;margin-bottom:7px;">To access features like newsletters or registration, you must provide contact details, identity information, town/city, email, personal preferences, interests, and third-party account info (e.g., Facebook / Instagram login). If using Facebook / Instagram Connect, authorized Third Party Account Information from your profile may transfer to our site and is governed by this Policy.</p>
<p style="margin-top:7px;margin-bottom:7px;">We collect this to deliver efficient, customized services matching your needs. For auctions or purchases, we also gather billing/shipping addresses, credit/debit card numbers, and expiration dates. We secure transmissions with SSL encryption, display only the last four card digits for confirmations, and share full details only with payment processors. We continuously improve security.</p>
<p style="margin-top:7px;margin-bottom:7px;">We automatically track site behavior data (e.g., referral/exit URLs, browser info, IP address, visited areas, used features) for internal research on demographics, interests, and behavior.</p>
<p style="margin-top:7px;margin-bottom:7px;">We use cookies for page flow analysis, promotional measurement, trust/safety, browser/device identification, reduced password entry, and interest-based info. Session cookies expire at session end; you can decline them but may lose features or need frequent re-entry. We may use web beacons from ad networks for anonymized auditing/reporting and targeted ads across sites (e.g., logging product views to show related ads elsewhere). Ad networks can set their own cookies via your browser.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Email</b></p>
<p style="margin-top:7px;margin-bottom:7px;">We send notices on auctions, events, and products based on your interests and bidding history. Emails may confirm opens/clicks. Unsubscribe anytime via email footer links or by emailing ______________. Some emails are required for service use.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Tell a Friend</b></p>
<p style="">VSB Studio provides users of this site the opportunity to inform others (each, a &quot;recipient&quot;) about a particular product, which will require the sender to provide the recipient&#x27;s email address(es). At the sender&#x27;s request, VSB Studio will automatically send the recipient email on behalf of the sender a link to VSB Studio’s site containing the information about the sale or lot. VSB Studio will not initiate any further contact with the recipient, beyond the email sent on behalf of the sender, unless the recipient specifically &quot;subscribes&quot; for extra services by filling out a registration form.</p>
<p style="margin-top:7px;margin-bottom:7px;">If you, as a recipient, do not wish to receive further e-mail from the sender, please reply to the sender requesting they stop sending you the email in the future. VSB Studio does not accept responsibility for any third party&#x27;s use (or misuse) of this service.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Other Correspondence</b></p>
<p style="">We may store emails, letters, or third-party correspondence about you in your file. We use info only as needed for products, services, business administration, and do not sell/lease it to others. We would like to reiterate that we limit the use of your information to the extent that we reasonably require to deliver our products, services and other opportunities, and to administer our business. VSB Studio does not sell, lease or give your personal information to any other company.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Security</b></p>
<p style="margin-top:7px;margin-bottom:7px;">Any personal data provided by you is stored securely in internal IT systems, accessible only by authorized employees on a need-to-know basis. Employees sign confidentiality agreements. Servers feature firewalls, virus scanning, patches, vulnerability testing, backups, training, audits, and more. We verify identity via VSB Studio ID/password before access or changes to your info.</p>
<p style="margin-top:7px;margin-bottom:7px;">To protect your privacy and security, we will verify your identity before granting access or making changes to your personally-identifying information. If you have registered your profile on VSB Studio, your VSB Studio ID and password are required in order to access your profile information.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Sharing of Information</b></p>
<p style="">We neither rent nor sell your personal information in personally identifiable form to anyone. We share your personal information in personally identifiable form with third parties only as described below:</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Affiliated Businesses:</b> In certain situations, businesses or third party websites we’re affiliated which may sell items or provide services to you through the Websites (either alone or jointly with us). You can recognize when an affiliated business is associated with such a transaction or service, and we will share your personal information with that affiliated business only to the extent that we deem it related to such transaction or service. </p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Agents:</b> We employ other companies and people to perform tasks on our behalf and need to share your information with them to provide products or services to you. Unless we inform you otherwise, our agents do not have any right to use the personal information we share with them beyond what we deem necessary to assist us in performing such tasks. Examples of such services include mail courier services, email delivery services and live chat support</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>User Profiles and Content:</b> Certain user profile information, including without limitation a user’s username and the image content that such user has uploaded to the website may be displayed to other users to facilitate user interaction within the Platform or address your request for our services. Any content you upload to your public user profile, along with any personal information or content that you voluntarily disclose online in a manner other users can view (on discussion boards, in messages and chat areas, etc.) becomes publicly available, and can be collected and used by others. Usernames, uploaded images, public profiles, voluntary disclosures (e.g., boards, chats), and Facebook / Instagram friends lists (if imported) may be visible to others. We don&#x27;t control third-party sites/services.</p>
<p style=""><b>Sale of Assets:</b> We may choose to buy or sell assets. In these types of transactions, customer information (which may include your personal information) is typically one of the business assets that is transferred. Also, if we (or substantially all of our assets) are acquired, or if we go out of business or enter bankruptcy, your personal information would be one of the assets transferred to or acquired by a third party.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Legal and Protection:</b> We may release your personal information when we believe in good faith that release is necessary to comply with laws; enforce or apply our conditions of use and/or other agreements; or protect the rights, property, or safety of VSB Studio, our employees, our users, or others. We may exchange information with other companies and organizations (including governmental authorities) for fraud protection and credit risk reduction.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>With Your Consent:</b> Except as set forth in this Privacy Policy, your personal information may be shared with third parties only with your consent. By using the website, you consent to the collection and use of the information you disclose on the site by VSB Studio.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>How to Delete or Deactivate Your Account</b></p>
<p style="margin-top:7px;margin-bottom:7px;">Should you wish to delete your account, you may send an email to ___________, with the subject line “Please delete my account”. Deleted accounts will be permanently removed from our system and cannot be reactivated in the future, hence you are advised caution before opting for deletion.</p>
<p style="">Please note that your account cannot be deleted in the event you have any transactions, past or present, linked to your account due to regulatory requirements. Your account can however be deactivated and will no longer be accessible. For deactivating your account, you may send an email to ___________ with the subject line “Please deactivate my account”. Deactivated account can be reactivated at a later date at your request.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Amendments</b></p>
<p style="">We may amend this Privacy Policy from time to time. Use of information we collect now is subject to the Privacy Policy in effect at the time such information is used. If we make changes in the way we use Personal Information, we will modify this page. You are bound by any changes to the Privacy Policy when you use the Websites.</p>
<p style="margin-top:7px;margin-bottom:7px;"><b>Contact</b></p>
<p style="">We are committed to protecting and safeguarding your privacy. Please contact us at _____________ if you have any questions Thank you for visiting VSB Studio!</p>

<h2 id="p5" style="font-size:17px;line-height:1.35;margin:22px 0 8px 0;padding:0 0 5px 0;border-bottom:1px solid #002060;color:#000;"><b>PART V: SPECIFIC DISCLAIMER, REAL-TIME AUCTION RISKS, AND DEVELOPER (COREWAVE TECH) LIABILITY ALLOCATION</b></h2>
<p style="">THIS PART FORMS AN INTEGRAL MANDATORY COMPONENT OF PLATFORM GOVERNANCE AND THE SERVICE AGREEMENT BETWEEN VSB STUDIO (<b>&#x27;CLIENT&#x27;</b>) AND COREWAVE TECH PRIVATE LIMITED (<b>&#x27;DEVELOPER&#x27;</b>) AND GOVERNS ALL THIRD PARTIES AND END-USERS THAT ACCESS THE APPLICATION, AS DESCRIBED IN THE STATEMENT OF WORK IN THE AGREEMENTS EXECUTED BETWEEN THE PARTIES:</p>

<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>5.1 Real-Time Online Auction Assumption of Risk</b></span></p>
<p style="">The Client and Platform Users expressly acknowledge, understand, and assume all technical risks associated with operating or participating in real-time online auctions:</p>
<ul>
<li>Network Latency: Bids may be delayed, lost, corrupted, or mis-ordered due to internet congestion, mobile signal, wireless network conditions, or user device limits.</li>
<li>Bid Sniping &amp; Buffers: Bids placed in final seconds/milliseconds may fail to process before auction closure due to system processing buffers. Success is not guaranteed.</li>
<li>Timer Synchronization: Discrepancies may occur between server, database, and user device clocks. Countdown timers on devices are approximate; official server time governs.</li>
<li>Concurrent Bids &amp; System Load: Simultaneous bids may result in rejection of lower/equivalent bids. Peak traffic may cause temporary performance degradation.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>5.2 Strict Developer (Corewave Tech Private Limited) Liability Allocation</b></span></p>
<ul>
<li><b>5.2.1</b>Exclusion of Client Liability: To the maximum extent permitted by Indian law, the Client (VSB Studio) shall NOT under any circumstances be liable to the Developer, end-users, or third parties for indirect, incidental, consequential, special, exemplary, or punitive damages (including loss of profits, revenue, data, goodwill, or auction value).</li>
<li><b>5.2.2</b>No Liability for Third-Party Claims: The Client has ZERO liability for claims brought by end-users, bidders, or sellers regarding auction failures, missed bids, technical malfunctions, or user disputes. Such claims are the sole responsibility of the Developer.</li>
<li><b>5.2.3</b><b> </b>One-Month Time Bar on Developer Claims: Any action or proceeding by the Developer against the Client must be brought within ONE (1) MONTH after the cause of action accrues, failing which it is PERMANENTLY BARRED.</li>
<li><b>5.2.4</b><b> </b>Developer Warranties: Corewave Tech warrants that deliverables meet Statement of Work specs, are free from material defects for 3 months post-delivery, and are developed professionally.</li>
<li><b>5.2.5</b><b> </b>Developer Sole Responsibilities: Corewave Tech is solely responsible for technical performance, application security, third-party API integration, production server deployment, and correcting code errors at its own cost.</li>
<li><b>5.2.6</b><b> </b>Third-Party APIs &amp; Server Infrastructure: Corewave Tech assumes full responsibility for selecting, integrating, and maintaining third-party APIs and server environments. Client has zero liability for third-party downtime, server crashes, security breaches, or API deprecations.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>5.3 Full Indemnification by Developer (Protecting Client)</b></span></p>
<p style="">FULL INDEMNITY MANDATE: Corewave Tech Private Limited agrees to defend, indemnify, and hold harmless the Client (Varun Bhargava / VSB Studio) from and against any and all claims, liabilities, losses, damages, costs, and expenses (INCLUDING FULL LEGAL FEES ON AN INDEMNITY BASIS) arising out of or connected with:</p>
<ul>
<li>End-User Claims: Technical malfunctions, missed/delayed bids, auction closure errors, data loss, security breaches, or privacy violations.</li>
<li>Third-Party Service &amp; IP Claims: API failures, component downtime, or intellectual property infringement claims.</li>
<li>Regulatory Claims &amp; Breach of Warranty: Government fines/penalties or Developer warranty breaches.</li>
<li>Survival &amp; Right to Counsel: Indemnity obligations survive agreement termination indefinitely. Client has right to counsel of choice at Developer&#x27;s expense.</li>
</ul>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>5.4 Developer Errors &amp; Omissions and End-User Disclaimers</b></span></p>
<ul>
<li>Developer assumes sole responsibility for identifying/correcting software bugs and bearing all re-development costs.</li>
<li>Client maintains no direct contractual or fiduciary relationship with public end-users regarding technical application performance.</li>
<li>Platform application is provided strictly on an &#x27;AS IS&#x27; and &#x27;AS AVAILABLE&#x27; basis.</li>
</ul>
<h2 id="p6" style="font-size:17px;line-height:1.35;margin:22px 0 8px 0;padding:0 0 5px 0;border-bottom:1px solid #002060;color:#000;"><b>PART VI: MISCELLANEOUS, GOVERNING LAW, AND DISPUTE RESOLUTION</b></h2>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>6.1 Governing Law, Jurisdiction, and Arbitration</b></span></p>
<p style="">This Comprehensive Master Agreement shall be interpreted, construed, and governed by and in accordance with the laws of India.</p>
<p style="">The courts of New Delhi, India shall have sole and exclusive jurisdiction over any legal disputes arising hereunder.</p>
<p style=""><u><b>Dispute Resolution Procedure</b></u>: Any dispute shall first be submitted to good-faith mediation. If unresolved, the dispute shall be adjudicated in terms of section 26 and 28 of the DPDP Act by the Data Protection Board Of India or under section 29 to the Appellate Authority, as the case may be. The Jursidcition of governing any dispute or controversies shall be at New Delhi, and the language shall be English.</p>
<p style="margin-top:14px;margin-bottom:4px;"><span style="font-size:15px"><b>6.2 Acknowledgment, Binding Effect, Severability &amp; Contact Info</b></span></p>
<ul>
<li>Binding Effect: Accessing or using the Platform constitutes irrevocable acceptance of this Master Agreement, surviving agreement termination indefinitely.</li>
<li>Severability &amp; Entire Agreement: Invalid provisions shall be superseded by enforceable provisions matching original intent, leaving remaining terms in full effect. This document constitutes the entire agreement between parties.</li>
<li>Statutory Contact &amp; Grievance Information:</li>
<li><b>Data Fiduciary / Client:</b>Varun Bhargava / VSB Studio</li>
<li><b>Address:</b>104-107, 1st Floor, Square One District Centre, Saket, New Delhi – 110017, India</li>
<li><b>Statutory Officer:</b><b> </b>Data Protection Officer / Grievance Officer</li>
<li><b>Email &amp; Phone:</b> </li>
<li><b>Data Protection Board Portal:</b>https://dpbi.gov.in (Digital Complaint Portal)</li>
</ul>

</body></html>
`

            return aknowledgement
        } catch (error) {
            throw error
        }
    }


}

export default new cmsRepository();