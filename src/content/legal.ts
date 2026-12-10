/**
 * DRAFT legal texts (BRD section 11). Not legal advice: to be confirmed by the clinic's legal advisor
 * against India's DPDP Act, telemedicine guidelines and AYUSH advertising rules before launch.
 */
import type { Lang } from "../i18n";
type Doc = { updated: string; sections: { h: string; p: string[] }[] };
type Docs = Record<"privacy" | "terms" | "disclaimer", Doc>;

const en: Docs = {
  privacy: { updated: "December 2026", sections: [
    { h: "Who we are", p: ["Dr. Ayushi HomeoCare (\"the clinic\") offers online homeopathic consultations by Dr. Ayushi Kanojia. Contact: drayushihomoeocare@gmail.com, +91 63901 89753."] },
    { h: "What we collect", p: ["When you book: your name, WhatsApp number, age, gender, city and a short description of your concern, plus the time of your consent.", "When you post a review: your name, optional city, rating and comment.", "We do not collect payment card details."] },
    { h: "Why we use it", p: ["Only to arrange and provide your consultation, contact you about it, and keep a record of bookings. Reviews are published only after approval and with your consent."] },
    { h: "Analytics and cookies", p: ["With your permission (the cookie banner), we use Google Analytics and Microsoft Clarity to understand anonymous visit patterns. Booking and review forms are masked, and no names, phone numbers or health details are sent to these tools. You can change your choice any time via \"Cookie settings\" in the footer.", "Essential cookies keep the booking form and admin login working."] },
    { h: "Who can see it", p: ["Only the doctor and authorised clinic staff. Data is stored with our hosting provider (Cloudflare) under security controls. We do not sell or share your data for advertising."] },
    { h: "How long we keep it", p: ["Booking records are kept for 24 months (to be confirmed by the clinic) and then deleted."] },
    { h: "Your rights", p: ["You can ask to see, correct or delete your data, or withdraw consent, by writing to drayushihomoeocare@gmail.com."] },
  ]},
  terms: { updated: "December 2026", sections: [
    { h: "Use of this website", p: ["This website gives general information about the clinic and lets you book online consultations. By using it, you agree to these terms."] },
    { h: "Consultations", p: ["Consultations are online (video or audio) and are not a substitute for emergency or in-person care. The doctor may advise an in-person visit or tests when needed.", "Please give accurate information. Bookings are confirmed by the clinic on WhatsApp."] },
    { h: "Rescheduling and cancellation", p: ["Message the clinic on WhatsApp with your booking ID to reschedule or cancel."] },
    { h: "Content and reviews", p: ["Website content is for general information. Reviews reflect individual experiences and are moderated; they are not a promise of any result."] },
    { h: "Changes", p: ["We may update these terms. The latest version is always on this page."] },
  ]},
  disclaimer: { updated: "December 2026", sections: [
    { h: "General information only", p: ["Content on this website is for general information and is not medical advice, diagnosis or treatment. Always consult a qualified doctor about your health."] },
    { h: "Not for emergencies", p: ["Do not use this website or online consultation for emergencies. In an emergency, call 112 or go to the nearest hospital."] },
    { h: "Your current treatment", p: ["Do not stop or change any medicine prescribed by your doctor without speaking to them."] },
    { h: "No guarantees", p: ["Every person is different. The clinic does not promise or guarantee any particular result."] },
  ]},
};

const hi: Docs = {
  privacy: { updated: "दिसंबर 2026", sections: [
    { h: "हम कौन हैं", p: ["डॉ. आयुषी होम्योकेयर (\"क्लिनिक\") डॉ. आयुषी कनौजिया द्वारा ऑनलाइन होम्योपैथिक परामर्श देता है। संपर्क: drayushihomoeocare@gmail.com, +91 63901 89753।"] },
    { h: "हम क्या जानकारी लेते हैं", p: ["बुकिंग के समय: आपका नाम, व्हाट्सऐप नंबर, उम्र, लिंग, शहर और समस्या का संक्षिप्त विवरण, तथा आपकी सहमति का समय।", "समीक्षा देते समय: आपका नाम, वैकल्पिक शहर, रेटिंग और टिप्पणी।", "हम कार्ड भुगतान की जानकारी नहीं लेते।"] },
    { h: "हम इसका उपयोग क्यों करते हैं", p: ["केवल आपका परामर्श तय करने और देने, उसके बारे में आपसे संपर्क करने, और बुकिंग का रिकॉर्ड रखने के लिए। समीक्षाएँ केवल स्वीकृति और आपकी सहमति के बाद प्रकाशित होती हैं।"] },
    { h: "एनालिटिक्स और कुकीज़", p: ["आपकी अनुमति से (कुकी बैनर), हम गुमनाम विज़िट पैटर्न समझने के लिए Google Analytics और Microsoft Clarity का उपयोग करते हैं। बुकिंग और समीक्षा फ़ॉर्म छिपाए रहते हैं, और नाम, फ़ोन नंबर या स्वास्थ्य जानकारी इन टूल्स को नहीं भेजी जाती। आप फ़ुटर में \"कुकी सेटिंग्स\" से कभी भी अपनी पसंद बदल सकते हैं।", "ज़रूरी कुकीज़ बुकिंग फ़ॉर्म और एडमिन लॉगिन चलाने के लिए हैं।"] },
    { h: "इसे कौन देख सकता है", p: ["केवल डॉक्टर और अधिकृत क्लिनिक स्टाफ़। डेटा सुरक्षा नियंत्रणों के साथ हमारे होस्टिंग प्रदाता (Cloudflare) पर रखा जाता है। हम आपका डेटा विज्ञापन के लिए न बेचते हैं, न साझा करते हैं।"] },
    { h: "हम इसे कितने समय रखते हैं", p: ["बुकिंग रिकॉर्ड 24 महीने तक रखे जाते हैं (क्लिनिक द्वारा पुष्टि होनी है), फिर हटा दिए जाते हैं।"] },
    { h: "आपके अधिकार", p: ["आप drayushihomoeocare@gmail.com पर लिखकर अपना डेटा देखने, सुधारने, हटाने या सहमति वापस लेने का अनुरोध कर सकते हैं।"] },
  ]},
  terms: { updated: "दिसंबर 2026", sections: [
    { h: "वेबसाइट का उपयोग", p: ["यह वेबसाइट क्लिनिक की सामान्य जानकारी देती है और ऑनलाइन परामर्श बुक करने की सुविधा देती है। इसका उपयोग करके आप इन शर्तों से सहमत होते हैं।"] },
    { h: "परामर्श", p: ["परामर्श ऑनलाइन (वीडियो या ऑडियो) होते हैं और आपातकालीन या प्रत्यक्ष चिकित्सा का विकल्प नहीं हैं। ज़रूरत होने पर डॉक्टर प्रत्यक्ष जाँच या टेस्ट की सलाह दे सकती हैं।", "कृपया सही जानकारी दें। बुकिंग की पुष्टि क्लिनिक व्हाट्सऐप पर करता है।"] },
    { h: "समय बदलना और रद्द करना", p: ["समय बदलने या रद्द करने के लिए अपनी बुकिंग ID के साथ व्हाट्सऐप पर क्लिनिक को संदेश भेजें।"] },
    { h: "सामग्री और समीक्षाएँ", p: ["वेबसाइट की सामग्री सामान्य जानकारी के लिए है। समीक्षाएँ व्यक्तिगत अनुभव हैं और जाँच के बाद प्रकाशित होती हैं; ये किसी परिणाम का वादा नहीं हैं।"] },
    { h: "बदलाव", p: ["हम इन शर्तों को अपडेट कर सकते हैं। नवीनतम संस्करण हमेशा इसी पेज पर होगा।"] },
  ]},
  disclaimer: { updated: "दिसंबर 2026", sections: [
    { h: "केवल सामान्य जानकारी", p: ["इस वेबसाइट की सामग्री सामान्य जानकारी के लिए है, यह चिकित्सकीय सलाह, निदान या उपचार नहीं है। अपने स्वास्थ्य के बारे में हमेशा योग्य डॉक्टर से परामर्श लें।"] },
    { h: "आपातकाल के लिए नहीं", p: ["आपात स्थिति में इस वेबसाइट या ऑनलाइन परामर्श का उपयोग न करें। आपात स्थिति में 112 पर कॉल करें या नज़दीकी अस्पताल जाएँ।"] },
    { h: "आपका वर्तमान उपचार", p: ["अपने डॉक्टर द्वारा दी गई कोई भी दवा उनसे बात किए बिना बंद न करें और न बदलें।"] },
    { h: "कोई गारंटी नहीं", p: ["हर व्यक्ति अलग होता है। क्लिनिक किसी विशेष परिणाम का वादा या गारंटी नहीं देता।"] },
  ]},
};

export const legal = (lang: Lang) => (lang === "hi" ? hi : en);
