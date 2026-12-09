/**
 * Page copy for Hindi and English. Drafted for the doctor's review: experience-focused, no cure
 * claims, guarantees or before/after statements (BRD section 10). Edit freely; keep both languages in step.
 */
import type { Lang } from "../i18n";

type Card = { icon: string; title: string; text: string };
type QA = { q: string; a: string };

export type Copy = {
  home: {
    eyebrow: string;
    trust: string[];
    whyTitle: string;
    why: Card[];
    servicesTitle: string;
    servicesIntro: string;
    howTitle: string;
    how: Card[];
    reviewsTitle: string;
    faqTitle: string;
    ctaTitle: string;
    ctaText: string;
    allFaqs: string;
  };
  services: Card[];
  about: { lead: string; paras: string[]; credentialsTitle: string; credentials: string[]; approachTitle: string; approach: string[] };
  faq: QA[];
  contact: { lead: string; whatsappNote: string; hoursTitle: string; emailTitle: string; phoneTitle: string };
  conditions: { title: string; intro: string; prepareTitle: string; prepare: string[] };
};

const en: Copy = {
  home: {
    eyebrow: "Online consultation · Across India",
    trust: ["BHMS, MD (Homeopathy)", "NIH Kolkata trained", "Hindi and English", "Daily 3–6 PM IST"],
    whyTitle: "Why patients choose an online consultation",
    why: [
      { icon: "home", title: "From your home", text: "No travel or waiting room. Join by video or audio call from your phone." },
      { icon: "person", title: "Time to listen", text: "A detailed conversation about your health, routine and history, not a rushed visit." },
      { icon: "family", title: "For every age", text: "Consultations for children, adults and elders, with family members welcome on the call." },
      { icon: "chat", title: "Easy follow-ups", text: "Book your next consultation online or message the clinic on WhatsApp." },
    ],
    servicesTitle: "Consultations",
    servicesIntro: "Every consultation is online, by video or audio call, in Hindi or English.",
    howTitle: "How it works",
    how: [
      { icon: "1", title: "Book a slot", text: "Choose video or audio and pick a 20-minute slot between 3 and 6 PM." },
      { icon: "2", title: "Confirm on WhatsApp", text: "Send your booking ID on WhatsApp. The clinic confirms and shares call details." },
      { icon: "3", title: "Talk to the doctor", text: "Join the call at your time. Keep any reports and current medicines handy." },
    ],
    reviewsTitle: "What patients say",
    faqTitle: "Common questions",
    ctaTitle: "Ready to talk to the doctor?",
    ctaText: "Book a 20-minute online consultation today, or ask a question on WhatsApp first.",
    allFaqs: "See all questions",
  },
  services: [
    { icon: "video", title: "Online consultation", text: "A detailed first consultation by video or audio call to understand your health concerns, history and lifestyle." },
    { icon: "child", title: "Children's health", text: "Gentle, unhurried consultations for children, with a parent on the call to share the details." },
    { icon: "family", title: "Adult and elder care", text: "Consultations for adults and elders, in simple Hindi or English, with family members welcome to join." },
    { icon: "repeat", title: "Follow-up", text: "Regular follow-up consultations to review how you are doing and plan the next steps." },
  ],
  about: {
    lead: "Dr. Ayushi Kanojia is a homeopathic physician offering online consultations for patients across India.",
    paras: [
      "She completed her BHMS and an MD in Homeopathy at the National Institute of Homoeopathy (NIH), Kolkata, and serves as a Resident Medical Officer with the Government of Uttar Pradesh.",
      "Her consultations are calm and detailed: she listens to your concerns, asks about your routine and history, and explains the plan clearly in Hindi or English.",
    ],
    credentialsTitle: "Qualifications",
    credentials: ["BHMS", "MD (Homeopathy), National Institute of Homoeopathy, Kolkata", "Resident Medical Officer, Government of Uttar Pradesh", "Registration number: to be added"],
    approachTitle: "Approach",
    approach: [
      "Listens first and takes a complete history",
      "Explains things simply and answers your questions",
      "Works alongside your other doctors; never asks you to stop prescribed medicines",
      "Advises in-person or emergency care when it is needed",
    ],
  },
  faq: [
    { q: "How does an online consultation work?", a: "You book a slot on this website, send your booking ID on WhatsApp, and the clinic shares the call details. At your time, the doctor calls you by video or audio." },
    { q: "What are the consultation timings?", a: "Every day from 3 PM to 6 PM (IST), in 20-minute slots." },
    { q: "Can I consult in Hindi?", a: "Yes. Consultations are available in Hindi and English." },
    { q: "Can children and elderly family members consult?", a: "Yes. For children, a parent should be on the call. Elders are welcome to have a family member join." },
    { q: "What should I keep ready for the call?", a: "Any recent reports or prescriptions, a list of current medicines, and a quiet place with good network." },
    { q: "Should I stop my current medicines?", a: "No. Do not stop or change any prescribed medicine without speaking to the doctor who prescribed it." },
    { q: "Is this suitable for emergencies?", a: "No. For any emergency, call 112 or go to the nearest hospital immediately." },
    { q: "How do I reschedule or cancel?", a: "Message the clinic on WhatsApp with your booking ID and the clinic will help you." },
  ],
  contact: {
    lead: "Book online, or reach the clinic on WhatsApp, phone or email.",
    whatsappNote: "WhatsApp is the quickest way to reach the clinic.",
    hoursTitle: "Consultation hours",
    emailTitle: "Email",
    phoneTitle: "Phone and WhatsApp",
  },
  conditions: {
    title: "Health concerns we consult on",
    intro: "Consultation pages explain how an online consultation works for common concerns. They are general information, not a diagnosis.",
    prepareTitle: "What to prepare",
    prepare: ["Your main concern and how long you have had it", "Recent reports or prescriptions", "A list of current medicines", "A quiet place with good network"],
  },
};

const hi: Copy = {
  home: {
    eyebrow: "ऑनलाइन परामर्श · पूरे भारत में",
    trust: ["BHMS, MD (होम्योपैथी)", "NIH कोलकाता से प्रशिक्षित", "हिन्दी और अंग्रेज़ी", "प्रतिदिन दोपहर 3–6 बजे"],
    whyTitle: "मरीज़ ऑनलाइन परामर्श क्यों चुनते हैं",
    why: [
      { icon: "home", title: "घर बैठे", text: "न यात्रा, न इंतज़ार। अपने फ़ोन से वीडियो या ऑडियो कॉल पर जुड़ें।" },
      { icon: "person", title: "सुनने का समय", text: "आपके स्वास्थ्य, दिनचर्या और इतिहास पर विस्तार से बातचीत, जल्दबाज़ी नहीं।" },
      { icon: "family", title: "हर उम्र के लिए", text: "बच्चों, वयस्कों और बुज़ुर्गों के लिए परामर्श; परिवार के सदस्य भी कॉल में शामिल हो सकते हैं।" },
      { icon: "chat", title: "आसान फ़ॉलो-अप", text: "अगला परामर्श ऑनलाइन बुक करें या व्हाट्सऐप पर क्लिनिक को संदेश भेजें।" },
    ],
    servicesTitle: "परामर्श",
    servicesIntro: "हर परामर्श ऑनलाइन है, वीडियो या ऑडियो कॉल पर, हिन्दी या अंग्रेज़ी में।",
    howTitle: "यह कैसे काम करता है",
    how: [
      { icon: "1", title: "स्लॉट बुक करें", text: "वीडियो या ऑडियो चुनें और दोपहर 3 से 6 बजे के बीच 20 मिनट का स्लॉट चुनें।" },
      { icon: "2", title: "व्हाट्सऐप पर पुष्टि", text: "अपनी बुकिंग ID व्हाट्सऐप पर भेजें। क्लिनिक पुष्टि करके कॉल की जानकारी भेजेगा।" },
      { icon: "3", title: "डॉक्टर से बात करें", text: "अपने समय पर कॉल से जुड़ें। रिपोर्ट और चल रही दवाओं की जानकारी पास रखें।" },
    ],
    reviewsTitle: "मरीज़ क्या कहते हैं",
    faqTitle: "सामान्य प्रश्न",
    ctaTitle: "डॉक्टर से बात करने के लिए तैयार हैं?",
    ctaText: "आज ही 20 मिनट का ऑनलाइन परामर्श बुक करें, या पहले व्हाट्सऐप पर अपना प्रश्न पूछें।",
    allFaqs: "सभी प्रश्न देखें",
  },
  services: [
    { icon: "video", title: "ऑनलाइन परामर्श", text: "वीडियो या ऑडियो कॉल पर विस्तृत पहला परामर्श, ताकि आपकी समस्या, इतिहास और जीवनशैली समझी जा सके।" },
    { icon: "child", title: "बच्चों का स्वास्थ्य", text: "बच्चों के लिए सौम्य और धैर्यपूर्ण परामर्श, जिसमें माता-पिता कॉल पर जानकारी देते हैं।" },
    { icon: "family", title: "वयस्क और बुज़ुर्ग देखभाल", text: "वयस्कों और बुज़ुर्गों के लिए सरल हिन्दी या अंग्रेज़ी में परामर्श; परिवार के सदस्य भी जुड़ सकते हैं।" },
    { icon: "repeat", title: "फ़ॉलो-अप", text: "नियमित फ़ॉलो-अप परामर्श, ताकि आपकी स्थिति देखी जा सके और आगे की योजना बने।" },
  ],
  about: {
    lead: "डॉ. आयुषी कनौजिया एक होम्योपैथिक चिकित्सक हैं, जो पूरे भारत के मरीज़ों को ऑनलाइन परामर्श देती हैं।",
    paras: [
      "उन्होंने राष्ट्रीय होम्योपैथी संस्थान (NIH), कोलकाता से BHMS और होम्योपैथी में MD किया है, और वे उत्तर प्रदेश सरकार में रेज़िडेंट मेडिकल ऑफ़िसर के रूप में कार्यरत हैं।",
      "उनका परामर्श शांत और विस्तृत होता है: वे आपकी बात ध्यान से सुनती हैं, दिनचर्या और इतिहास के बारे में पूछती हैं, और योजना को हिन्दी या अंग्रेज़ी में स्पष्ट रूप से समझाती हैं।",
    ],
    credentialsTitle: "योग्यता",
    credentials: ["BHMS", "MD (होम्योपैथी), राष्ट्रीय होम्योपैथी संस्थान, कोलकाता", "रेज़िडेंट मेडिकल ऑफ़िसर, उत्तर प्रदेश सरकार", "पंजीकरण संख्या: जोड़ी जाएगी"],
    approachTitle: "परामर्श का तरीका",
    approach: [
      "पहले सुनती हैं और पूरा इतिहास लेती हैं",
      "बातें सरलता से समझाती हैं और आपके प्रश्नों के उत्तर देती हैं",
      "आपके अन्य डॉक्टरों के साथ तालमेल रखती हैं; कभी भी दी गई दवाएँ बंद करने को नहीं कहतीं",
      "ज़रूरत होने पर प्रत्यक्ष या आपातकालीन चिकित्सा की सलाह देती हैं",
    ],
  },
  faq: [
    { q: "ऑनलाइन परामर्श कैसे होता है?", a: "आप इस वेबसाइट पर स्लॉट बुक करते हैं, अपनी बुकिंग ID व्हाट्सऐप पर भेजते हैं, और क्लिनिक कॉल की जानकारी भेजता है। तय समय पर डॉक्टर वीडियो या ऑडियो कॉल करती हैं।" },
    { q: "परामर्श का समय क्या है?", a: "प्रतिदिन दोपहर 3 बजे से शाम 6 बजे (IST) तक, 20 मिनट के स्लॉट में।" },
    { q: "क्या मैं हिन्दी में परामर्श ले सकता/सकती हूँ?", a: "हाँ। परामर्श हिन्दी और अंग्रेज़ी दोनों में उपलब्ध है।" },
    { q: "क्या बच्चे और बुज़ुर्ग परामर्श ले सकते हैं?", a: "हाँ। बच्चों के लिए माता-पिता कॉल पर रहें। बुज़ुर्गों के साथ परिवार का कोई सदस्य जुड़ सकता है।" },
    { q: "कॉल के लिए क्या तैयार रखें?", a: "हाल की रिपोर्ट या पर्चे, चल रही दवाओं की सूची, और अच्छे नेटवर्क वाली शांत जगह।" },
    { q: "क्या मुझे अपनी मौजूदा दवाएँ बंद कर देनी चाहिए?", a: "नहीं। कोई भी दी गई दवा उसे लिखने वाले डॉक्टर से बात किए बिना बंद न करें और न बदलें।" },
    { q: "क्या यह आपातकाल के लिए है?", a: "नहीं। किसी भी आपात स्थिति में तुरंत 112 पर कॉल करें या नज़दीकी अस्पताल जाएँ।" },
    { q: "समय बदलना या रद्द करना हो तो?", a: "अपनी बुकिंग ID के साथ व्हाट्सऐप पर क्लिनिक को संदेश भेजें, क्लिनिक आपकी मदद करेगा।" },
  ],
  contact: {
    lead: "ऑनलाइन बुक करें, या व्हाट्सऐप, फ़ोन या ईमेल से क्लिनिक से संपर्क करें।",
    whatsappNote: "क्लिनिक से जुड़ने का सबसे तेज़ तरीका व्हाट्सऐप है।",
    hoursTitle: "परामर्श का समय",
    emailTitle: "ईमेल",
    phoneTitle: "फ़ोन और व्हाट्सऐप",
  },
  conditions: {
    title: "जिन समस्याओं पर परामर्श उपलब्ध है",
    intro: "ये पेज बताते हैं कि सामान्य समस्याओं के लिए ऑनलाइन परामर्श कैसे होता है। यह सामान्य जानकारी है, निदान नहीं।",
    prepareTitle: "क्या तैयारी करें",
    prepare: ["आपकी मुख्य समस्या और वह कब से है", "हाल की रिपोर्ट या पर्चे", "चल रही दवाओं की सूची", "अच्छे नेटवर्क वाली शांत जगह"],
  },
};

export const copy = (lang: Lang): Copy => (lang === "hi" ? hi : en);
