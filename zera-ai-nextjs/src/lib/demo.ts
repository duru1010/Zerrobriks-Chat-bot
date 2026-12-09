export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ZeraLanguage = "English" | "Hindi" | "Marathi";

type Intent =
  | "learn"
  | "property_search"
  | "list_property"
  | "membership"
  | "verification"
  | "support"
  | "greeting"
  | "unknown";

type Journey = "search" | "owner" | null;

type Requirement = {
  transaction: "rent" | "buy" | null;
  locality: string | null;
  city: string | null;
  propertyType: string | null;
  bhk: string | null;
  budget: string | null;
};

type OwnerRequirement = {
  action: "sell" | "rent_out" | null;
  city: string | null;
  locality: string | null;
  propertyType: string | null;
  bhk: string | null;
  area: string | null;
  price: string | null;
  availability: string | null;
};

const reply = (
  language: ZeraLanguage,
  english: string,
  hindi: string,
  marathi: string
): string => {
  if (language === "Hindi") return hindi;
  if (language === "Marathi") return marathi;
  return english;
};

const clean = (value: string) =>
  value.replace(/\s+/g, " ").trim();

function getMessages(
  message: string,
  history: ChatMessage[]
): ChatMessage[] {
  const messages = [...history];
  const last = messages[messages.length - 1];

  if (
    !last ||
    last.role !== "user" ||
    last.content.trim() !== message.trim()
  ) {
    messages.push({ role: "user", content: message });
  }

  return messages;
}

function getLastAssistantMessage(
  messages: ChatMessage[]
): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "assistant") {
      return messages[i].content.toLowerCase();
    }
  }

  return "";
}

function getUserMessages(
  messages: ChatMessage[]
): string[] {
  return messages
    .filter(item => item.role === "user")
    .map(item => item.content.trim());
}

function titleCase(value: string): string {
  return clean(value).replace(
    /\b\w/g,
    letter => letter.toUpperCase()
  );
}

// --------------------------------------------------
// INTENT DETECTION
// --------------------------------------------------

function isOwnerSellMessage(text: string): boolean {
  // Require clear owner/listing intent. "2 BHK for sale" is a buyer search,
  // not proof that the person owns the property.
  return (
    /\b(i want to sell|i would like to sell|i wish to sell|want to sell|wants to sell|sell my (?:property|flat|house|apartment)|selling my (?:property|flat|house|apartment)|list my (?:property|flat|house|apartment)|my (?:property|flat|house|apartment) is for sale)\b/i.test(text) ||
    /मला विकायचे आहे|मला विकायची आहे|मला प्रॉपर्टी विकायची आहे|माझी प्रॉपर्टी विकायची आहे|माझे घर विकायचे आहे|माझा फ्लॅट विकायचा आहे|मालमत्ता विकायची आहे|विक्री करायची आहे/.test(text)
  );
}

function isOwnerRentOutMessage(text: string): boolean {
  return (
    /\b(rent out|renting out|give on rent|give my property on rent|let out|lease out|i want to rent out)\b/i.test(text) ||
    /मला भाड्याने द्यायचे आहे|मला भाड्याने द्यायची आहे|माझी प्रॉपर्टी भाड्याने द्यायची आहे|घर भाड्याने द्यायचे आहे|भाड्याने द्यायची आहे/.test(text)
  );
}

function isOwnerStartMessage(text: string): boolean {
  return (
    isOwnerSellMessage(text) ||
    isOwnerRentOutMessage(text) ||
    /\b(list my property|list property|post my property|post property|manage my listing)\b/i.test(text)
  );
}

function isSearchStartMessage(text: string): boolean {
  return (
    /\b(find property|find a property|search property|search for property|looking for a property|looking for a house|looking for a flat|looking for an apartment|i want to find|help me find|looking to rent|looking to buy|need a property|need a flat|want a flat|want an apartment)\b/i.test(text) ||
    /\b(?:[1-6]|5\+)\s*(?:bhk|bedrooms?|bed\s*rooms?)\b/i.test(text) ||
    /\b(for rent|to rent|for buying|to buy)\b/i.test(text)
  );
}

function getActiveJourney(messages: ChatMessage[]): Journey {
  let journey: Journey = null;

  for (const item of messages) {
    if (item.role !== "user") continue;

    const text = item.content.trim();

    if (isOwnerStartMessage(text)) {
      journey = "owner";
    } else if (isSearchStartMessage(text)) {
      journey = "search";
    }
  }

  return journey;
}

function hasOwnerContext(messages: ChatMessage[]): boolean {
  // Only an explicit owner action written by the user starts an owner journey.
  // Assistant welcome text must never establish owner context.
  return getActiveJourney(messages) === "owner";
}

function hasPreviousPropertyContext(
  messages: ChatMessage[]
): boolean {
  const journey = getActiveJourney(messages);

  if (journey === "search") return true;
  if (journey === "owner") return false;

  const lastAssistant = getLastAssistantMessage(messages);

  return /\b(rent or buy|looking to rent|looking to buy|locality|area are you looking|which area|what area|which city|what city|monthly rental budget|rental budget|purchase budget|property type|configuration|bhk|requirement summary|search now or save your requirement)\b/i.test(lastAssistant);
}

function detectIntent(
  message: string,
  history: ChatMessage[]
): Intent {
  const current = message.toLowerCase().trim();
  const messages = getMessages(message, history);

  if (isOwnerStartMessage(current)) {
    return "list_property";
  }

  if (isSearchStartMessage(current)) {
    return "property_search";
  }

  if (
    /\b(how does (?:zerobriks|this|it) work|how do (?:zerobriks|these) work|how does it work|how it works|what is zerobriks|explain zerobriks|tell me about zerobriks|about zerobriks|zero brokerage|owner-direct model)\b/i.test(current) ||
    /^(how does it work|how does this work|how it works)[?.! ]*$/i.test(current)
  ) {
    return "learn";
  }

  if (
    /\b(membership|subscription|plans|pricing|membership price|plan price|membership charges|validity)\b/i.test(current)
  ) {
    return "membership";
  }

  if (
    /\b(verification|verified|verify|property verification|owner verification|kyc)\b/i.test(current)
  ) {
    return "verification";
  }

  if (
    /\b(otp|login|log in|account|payment|refund|fraud|scam|complaint|report listing|support|customer care|help desk)\b/i.test(current)
  ) {
    return "support";
  }

  if (/^(hi|hello|hey|namaste|नमस्ते|नमस्कार)[!. ]*$/i.test(current)) {
    return "greeting";
  }

  if (
    isPropertySummaryPending(messages) &&
    (
      isPositiveConfirmation(current) ||
      isSearchOrSaveChoice(current)
    )
  ) {
    return "property_search";
  }

  if (hasOwnerContext(messages)) {
    return "list_property";
  }

  if (hasPreviousPropertyContext(messages)) {
    return "property_search";
  }

  if (
    /^(rent|for rent|rental|i want to rent|want to rent|buy|for buying|purchase|i want to buy|want to buy)$/i.test(current)
  ) {
    return "property_search";
  }

  return "unknown";
}

// --------------------------------------------------
// COMMON EXTRACTION HELPERS
// --------------------------------------------------

function extractTransaction(
  text: string
): "rent" | "buy" | null {
  if (
    /\b(for rent|on rent|to rent|rent|rental|lease|renting)\b/i.test(text)
  ) {
    return "rent";
  }

  if (
    /\b(for sale|to buy|buy|buying|purchase|purchasing)\b/i.test(text)
  ) {
    return "buy";
  }

  return null;
}

function extractBHK(text: string): string | null {
  const match = text.match(
    /\b(5\+|[1-6])\s*(?:bhk|bedrooms?|bed\s*rooms?)\b/i
  );

  return match ? `${match[1]} BHK` : null;
}

function extractPropertyType(text: string): string | null {
  if (/\b(villa|bungalow)\b/i.test(text)) return "Villa";
  if (/\b(row house|rowhouse)\b/i.test(text)) return "Row House";
  if (/\b(penthouse)\b/i.test(text)) return "Penthouse";
  if (/\b(office|commercial space)\b/i.test(text)) return "Office";
  if (/\b(shop|showroom)\b/i.test(text)) return "Shop";
  if (/\b(plot|land)\b/i.test(text)) return "Plot";
  // Preserve the exact property category selected by the user.
  if (/\bflat\b/i.test(text)) return "Flat";
  if (/\bapartment\b/i.test(text)) return "Apartment";
  if (/\b(independent house|house)\b/i.test(text)) return "House";

  // A BHK configuration without another category normally means an
  // apartment/flat search.
  if (extractBHK(text)) return "Apartment";

  return null;
}

function formatAmount(amount: string): string {
  const numeric = Number(amount.replace(/,/g, ""));

  if (!Number.isFinite(numeric)) return amount;

  return `₹${numeric.toLocaleString("en-IN")}`;
}

function convertAmount(
  amount: string,
  unit: string | undefined
): string {
  let numeric = Number(amount.replace(/,/g, ""));
  const normalizedUnit = (unit || "").toLowerCase();

  if (normalizedUnit === "k" || normalizedUnit === "thousand") {
    numeric *= 1000;
  }

  if (normalizedUnit === "lakh" || normalizedUnit === "lac") {
    numeric *= 100000;
  }

  if (normalizedUnit === "crore") {
    numeric *= 10000000;
  }

  return formatAmount(String(numeric));
}

function extractBudget(text: string): string | null {
  const currencyMatch = text.match(
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:rupees|rs\.?)\b/i
  );

  if (currencyMatch) {
    return formatAmount(currencyMatch[1] || currencyMatch[2]);
  }

  const unitMatch = text.match(
    /\b(?:up to|upto|under|below|maximum|max|around|budget of)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh|lac|crore)?\b/i
  );

  if (unitMatch) {
    return convertAmount(unitMatch[1], unitMatch[2]);
  }

  return null;
}

function extractLocality(text: string): string | null {
  const match = text.match(
    /\b(?:in|at|near|around)\s+([a-zA-Z][a-zA-Z\s-]{1,35}?)(?=\s+(?:for rent|on rent|to rent|for sale|to buy|under|below|up to|upto|with|having|budget)\b|[,?.!]|$)/i
  );

  if (!match) return null;

  const value = clean(match[1]);

  if (
    /\b(property|house|flat|apartment|rent|rental|buy|sale|purchase)\b/i.test(value)
  ) {
    return null;
  }

  return titleCase(value);
}

function isSimpleLocationAnswer(text: string): boolean {
  const value = text.trim();

  return (
    value.length >= 2 &&
    value.length <= 40 &&
    /^[a-zA-Z][a-zA-Z\s-]*$/.test(value) &&
    !/\b(rent|rental|buy|purchase|property|house|flat|apartment|bhk|budget|hello|hi|yes|no|okay|search|save|sell)\b/i.test(value)
  );
}

function extractPlainNumber(text: string): string | null {
  const match = text.match(
    /^\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh|lac|crore)?\s*$/i
  );

  if (!match) return null;

  return convertAmount(match[1], match[2]);
}

// --------------------------------------------------
// PROPERTY SUMMARY / CONFIRMATION HELPERS
// --------------------------------------------------

function isPropertySummaryPending(messages: ChatMessage[]): boolean {
  const lastAssistant = getLastAssistantMessage(messages);

  return (
    /would you like to search now or save your requirement/i.test(lastAssistant) ||
    /क्या आप अभी खोज करना चाहते हैं या अपनी आवश्यकता सेव करना चाहते हैं/i.test(lastAssistant) ||
    /तुम्हाला आत्ताच शोधायचे आहे की तुमची आवश्यकता सेव्ह करायची आहे/i.test(lastAssistant)
  );
}

function isPositiveConfirmation(message: string): boolean {
  return /^(yes|yeah|yep|yup|ok|okay|sure|correct|confirmed|confirm|go ahead|please do|हो|हाँ|हां|ठीक है|बरोबर|होय|ठीक आहे)[!. ]*$/i.test(
    message.trim()
  );
}

function isSearchOrSaveChoice(message: string): boolean {
  return /^(search|search now|find|find properties|save|save it|save my requirement|save requirement)[!. ]*$/i.test(
    message.trim()
  );
}

// --------------------------------------------------
// BUYER / RENTER REQUIREMENT EXTRACTION
// --------------------------------------------------

function getRequirement(
  message: string,
  history: ChatMessage[]
): Requirement {
  const messages = getMessages(message, history);

  const requirement: Requirement = {
    transaction: null,
    locality: null,
    city: null,
    propertyType: null,
    bhk: null,
    budget: null,
  };

  // Extract details from user messages.
  for (let i = 0; i < messages.length; i++) {
    const item = messages[i];

    if (item.role !== "user") continue;

    const text = item.content;
    const previous = messages[i - 1];

    requirement.transaction =
      extractTransaction(text) || requirement.transaction;

    requirement.bhk =
      extractBHK(text) || requirement.bhk;

    requirement.propertyType =
      extractPropertyType(text) || requirement.propertyType;

    requirement.budget =
      extractBudget(text) || requirement.budget;

    if (
      previous?.role === "assistant" &&
      isSimpleLocationAnswer(text)
    ) {
      const question = previous.content.toLowerCase();

      if (/\b(which city|what city|your city)\b/i.test(question)) {
        requirement.city = titleCase(text);
      } else if (
        /\b(locality|area are you looking|which area|what area)\b/i.test(question)
      ) {
        requirement.locality = titleCase(text);
      }
    }

    const wasCityAnswer =
      previous?.role === "assistant" &&
      /\b(which city|what city|your city)\b/i.test(previous.content);

    if (!wasCityAnswer) {
      requirement.locality =
        extractLocality(text) || requirement.locality;
    }

    if (
      previous?.role === "assistant" &&
      /\b(which city|what city|your city)\b/i.test(previous.content) &&
      isSimpleLocationAnswer(text)
    ) {
      requirement.city = titleCase(text);
    }
  }

  // Restore previously collected information from the summary.
  for (let i = messages.length - 1; i >= 0; i--) {
    const item = messages[i];

    if (item.role !== "assistant") continue;

    const summary = item.content;

    if (!/requirement summary|your requirements|summary/i.test(summary)) {
      continue;
    }

    const getSummaryValue = (labels: string[]): string | null => {
      for (const label of labels) {
        const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const match = summary.match(
          new RegExp(`(?:^|\\n)\\s*${escaped}\\s*:\\s*(.+)`, "i")
        );

        if (match?.[1]?.trim()) {
          return match[1].trim();
        }
      }

      return null;
    };

    const summaryTransaction = getSummaryValue([
      "Transaction",
      "लेन-देन",
      "व्यवहार",
    ]);

    const summaryProperty = getSummaryValue([
      "Property Type",
      "Property",
      "प्रॉपर्टी",
    ]);

    const summaryBhk = getSummaryValue(["BHK"]);

    const summaryLocality = getSummaryValue([
      "Locality",
      "इलाका",
      "परिसर",
    ]);

    const summaryCity = getSummaryValue([
      "City",
      "शहर",
    ]);

    const summaryBudget = getSummaryValue([
      "Budget",
      "बजट",
    ]);

    if (!requirement.transaction && summaryTransaction) {
      requirement.transaction =
        /rent|किराया|भाडे/i.test(summaryTransaction)
          ? "rent"
          : /buy|खरीद|खरेदी/i.test(summaryTransaction)
            ? "buy"
            : null;
    }

    if (!requirement.propertyType && summaryProperty) {
      requirement.propertyType =
        extractPropertyType(summaryProperty) || summaryProperty;
    }

    if (!requirement.bhk && summaryBhk) {
      requirement.bhk = extractBHK(summaryBhk) || summaryBhk;
    }

    if (!requirement.locality && summaryLocality) {
      requirement.locality = summaryLocality;
    }

    if (!requirement.city && summaryCity) {
      requirement.city = summaryCity;
    }

    if (!requirement.budget && summaryBudget) {
      requirement.budget =
        extractBudget(summaryBudget) ||
        extractPlainNumber(summaryBudget) ||
        summaryBudget;
    }

    break;
  }

  // Recover a plain numerical budget answer.
  const lastAssistant = getLastAssistantMessage(messages);

  if (
    !requirement.budget &&
    /\b(budget|monthly rental|rental budget|purchase budget)\b/i.test(lastAssistant)
  ) {
    requirement.budget = extractPlainNumber(message);
  }

  return requirement;
}

// --------------------------------------------------
// BUYER / RENTER CHAT FLOW
// --------------------------------------------------

const getPropertyReply = (
  message: string,
  history: ChatMessage[],
  language: ZeraLanguage
): string => {
  const messages = getMessages(message, history);
  const lastAssistant = getLastAssistantMessage(messages);
  const requirement = getRequirement(message, history);

  // Confirmation after the requirement summary.
  if (
    isPropertySummaryPending(messages) &&
    isPositiveConfirmation(message)
  ) {
    return reply(
      language,
      `Thank you for confirming your requirement! 😊

Your property search preference is:

Transaction: ${requirement.transaction === "rent" ? "Rent" : "Buy"}
Property Type: ${requirement.propertyType}
BHK: ${requirement.bhk || "Not specified"}
Locality: ${requirement.locality}
City: ${requirement.city}
Budget: ${requirement.budget}

Your requirement has been captured successfully. Live property search is not connected yet, so I cannot display verified available properties at this time. Our team can assist you with the next steps.`,
      `अपनी आवश्यकता की पुष्टि करने के लिए धन्यवाद! 😊

आपकी प्रॉपर्टी की आवश्यकता:

लेन-देन: ${requirement.transaction === "rent" ? "किराया" : "खरीदना"}
प्रॉपर्टी का प्रकार: ${requirement.propertyType}
BHK: ${requirement.bhk || "निर्दिष्ट नहीं"}
इलाका: ${requirement.locality}
शहर: ${requirement.city}
बजट: ${requirement.budget}

आपकी आवश्यकता दर्ज कर ली गई है। लाइव प्रॉपर्टी सर्च अभी कनेक्ट नहीं है, इसलिए मैं फिलहाल उपलब्ध सत्यापित प्रॉपर्टी नहीं दिखा सकता। हमारी टीम आगे की प्रक्रिया में आपकी सहायता कर सकती है।`,
      `तुमच्या आवश्यकतेची पुष्टी केल्याबद्दल धन्यवाद! 😊

तुमची प्रॉपर्टीची आवश्यकता:

व्यवहार: ${requirement.transaction === "rent" ? "भाडे" : "खरेदी"}
प्रॉपर्टीचा प्रकार: ${requirement.propertyType}
BHK: ${requirement.bhk || "नमूद केलेले नाही"}
परिसर: ${requirement.locality}
शहर: ${requirement.city}
बजेट: ${requirement.budget}

तुमची आवश्यकता नोंदवली आहे. लाईव्ह प्रॉपर्टी सर्च अद्याप जोडलेले नाही, त्यामुळे सध्या उपलब्ध सत्यापित प्रॉपर्टी दाखवता येणार नाहीत. आमची टीम पुढील प्रक्रियेत मदत करू शकते.`
    );
  }

  // Save requirement choice.
  if (
    /\b(search now|save your requirement)\b/i.test(lastAssistant) &&
    /\b(save|save it|save my requirement|save requirement)\b/i.test(message)
  ) {
    return reply(
      language,
      "Thank you for sharing your requirements! 😊 Your requirement details have been captured in this conversation. Live property search and lead-management actions are not fully connected yet. Our team can guide you through the next steps.",
      "अपनी आवश्यकताएँ साझा करने के लिए धन्यवाद! 😊 आपकी जानकारी इस बातचीत में दर्ज कर ली गई है। लाइव प्रॉपर्टी सर्च और लीड मैनेजमेंट अभी पूरी तरह कनेक्ट नहीं हैं। हमारी टीम आगे की प्रक्रिया में आपकी सहायता कर सकती है।",
      "तुमच्या आवश्यकता शेअर केल्याबद्दल धन्यवाद! 😊 तुमची माहिती या संभाषणात नोंदवली आहे. लाईव्ह प्रॉपर्टी सर्च आणि लीड मॅनेजमेंट अद्याप पूर्णपणे जोडलेले नाही. आमची टीम पुढील प्रक्रियेत मदत करू शकते."
    );
  }

  if (!requirement.transaction) {
    return reply(
      language,
      "Are you looking to rent or buy a property?",
      "क्या आप प्रॉपर्टी किराए पर लेना चाहते हैं या खरीदना चाहते हैं?",
      "तुम्हाला प्रॉपर्टी भाड्याने घ्यायची आहे की खरेदी करायची आहे?"
    );
  }

  if (!requirement.propertyType) {
    return reply(
      language,
      "What type of property are you looking for, such as a flat, apartment, villa, independent house or plot?",
      "आप किस प्रकार की प्रॉपर्टी चाहते हैं, जैसे फ्लैट, अपार्टमेंट, विला, स्वतंत्र घर या प्लॉट?",
      "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे, जसे फ्लॅट, अपार्टमेंट, व्हिला, स्वतंत्र घर किंवा प्लॉट?"
    );
  }

  // Ask BHK separately for residential properties. Plots and commercial
  // properties do not need a BHK configuration.
  const bhkApplicableTypes = [
    "Flat",
    "Apartment",
    "House",
    "Villa",
    "Row House",
    "Penthouse",
  ];

  if (
    requirement.propertyType &&
    bhkApplicableTypes.includes(requirement.propertyType) &&
    !requirement.bhk
  ) {
    return reply(
      language,
      "What BHK configuration are you looking for? For example, 1 BHK, 2 BHK, 3 BHK, 4 BHK or 5+ BHK.",
      "आपको कितने BHK का घर चाहिए? उदाहरण के लिए, 1 BHK, 2 BHK, 3 BHK, 4 BHK या 5+ BHK।",
      "तुम्हाला किती BHK ची प्रॉपर्टी हवी आहे? उदाहरणार्थ, 1 BHK, 2 BHK, 3 BHK, 4 BHK किंवा 5+ BHK."
    );
  }

  if (!requirement.budget) {
    return requirement.transaction === "rent"
      ? reply(
          language,
          "What is your preferred monthly rental budget?",
          "आपका पसंदीदा मासिक किराया बजट कितना है?",
          "तुमचे पसंतीचे मासिक भाडे बजेट किती आहे?"
        )
      : reply(
          language,
          "What is your preferred property purchase budget?",
          "आपका प्रॉपर्टी खरीदने का बजट कितना है?",
          "तुमचे प्रॉपर्टी खरेदीचे बजेट किती आहे?"
        );
  }

  if (!requirement.city) {
    return reply(
      language,
      "Which city are you looking in?",
      "आप किस शहर में प्रॉपर्टी ढूंढ रहे हैं?",
      "तुम्ही कोणत्या शहरात प्रॉपर्टी शोधत आहात?"
    );
  }

  if (!requirement.locality) {
    return reply(
      language,
      `Which locality or area in ${requirement.city} do you prefer?`,
      `${requirement.city} में आपको कौन-सा इलाका या लोकेशन पसंद है?`,
      `${requirement.city} मध्ये तुम्हाला कोणता परिसर किंवा लोकेशन पसंत आहे?`
    );
  }

  const property = requirement.propertyType;

  return reply(
    language,
    `Your requirement summary:

Transaction: ${requirement.transaction === "rent" ? "Rent" : "Buy"}
Property Type: ${property}
BHK: ${requirement.bhk || "Not specified"}
Locality: ${requirement.locality}
City: ${requirement.city}
Budget: ${requirement.budget}

Would you like to search now or save your requirement?`,
    `आपकी आवश्यकता का सारांश:

लेन-देन: ${requirement.transaction === "rent" ? "किराया" : "खरीदना"}
प्रॉपर्टी का प्रकार: ${property}
BHK: ${requirement.bhk || "निर्दिष्ट नहीं"}
इलाका: ${requirement.locality}
शहर: ${requirement.city}
बजट: ${requirement.budget}

क्या आप अभी खोज करना चाहते हैं या अपनी आवश्यकता सेव करना चाहते हैं?`,
    `तुमच्या आवश्यकतांचा सारांश:

व्यवहार: ${requirement.transaction === "rent" ? "भाडे" : "खरेदी"}
प्रॉपर्टीचा प्रकार: ${property}
BHK: ${requirement.bhk || "नमूद केलेले नाही"}
परिसर: ${requirement.locality}
शहर: ${requirement.city}
बजेट: ${requirement.budget}

तुम्हाला आत्ताच शोधायचे आहे की तुमची आवश्यकता सेव्ह करायची आहे?`
  );
};

// --------------------------------------------------
// OWNER SELL / RENT-OUT EXTRACTION
// --------------------------------------------------

function extractOwnerAction(
  text: string
): "sell" | "rent_out" | null {
  if (isOwnerSellMessage(text)) return "sell";
  if (isOwnerRentOutMessage(text)) return "rent_out";

  return null;
}

function extractArea(text: string): string | null {
  const match = text.match(
    /\b(\d[\d,]*(?:\.\d+)?)\s*(sq\.?\s*ft|sqft|square feet|sq\.?\s*m|sqm|square metres?|square meters?)\b/i
  );

  if (!match) return null;

  return `${match[1]} ${match[2]}`;
}

function extractAvailability(text: string): string | null {
  if (/\b(immediately|ready now|available now|immediate)\b/i.test(text)) {
    return "Immediately";
  }

  if (/\b(next month|from next month)\b/i.test(text)) {
    return "Next month";
  }

  if (/\b(occupied|currently rented|tenant occupied)\b/i.test(text)) {
    return "Currently occupied";
  }

  if (/\b(vacant|empty|unoccupied)\b/i.test(text)) {
    return "Vacant";
  }

  return null;
}

function extractOwnerPrice(text: string): string | null {
  const currencyMatch = text.match(
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:rupees|rs\.?)\b/i
  );

  if (currencyMatch) {
    return formatAmount(currencyMatch[1] || currencyMatch[2]);
  }

  const unitMatch = text.match(
    /\b(?:expected price|selling price|sale price|price|rent|monthly rent|expected rent|around|approximately|approx)\s*(?:of|is|at)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh|lac|crore)?\b/i
  );

  if (unitMatch) {
    return convertAmount(unitMatch[1], unitMatch[2]);
  }

  return extractPlainNumber(text);
}

function getOwnerRequirement(
  message: string,
  history: ChatMessage[]
): OwnerRequirement {
  const messages = getMessages(message, history);

  const requirement: OwnerRequirement = {
    action: null,
    city: null,
    locality: null,
    propertyType: null,
    bhk: null,
    area: null,
    price: null,
    availability: null,
  };

  for (let i = 0; i < messages.length; i++) {
    const item = messages[i];

    if (item.role !== "user") continue;

    const text = item.content;
    const previous = messages[i - 1];

    const previousQuestion =
      previous?.role === "assistant"
        ? previous.content.toLowerCase()
        : "";

    requirement.action =
      extractOwnerAction(text) || requirement.action;

    requirement.propertyType =
      extractPropertyType(text) || requirement.propertyType;

    requirement.bhk =
      extractBHK(text) || requirement.bhk;

    requirement.area =
      extractArea(text) || requirement.area;

    requirement.availability =
      extractAvailability(text) || requirement.availability;

    if (
      isSimpleLocationAnswer(text) &&
      /\b(which city|what city|property city)\b/i.test(previousQuestion)
    ) {
      requirement.city = titleCase(text);
    } else if (
      isSimpleLocationAnswer(text) &&
      /\b(which locality|what locality|which area|what area|property locality)\b/i.test(previousQuestion)
    ) {
      requirement.locality = titleCase(text);
    }

    if (
      /\b(expected selling price|expected monthly rent|selling price|sale price)\b/i.test(previousQuestion)
    ) {
      requirement.price =
        extractOwnerPrice(text) || requirement.price;
    } else {
      requirement.price =
        extractOwnerPrice(text) && /₹|rs\.?|inr|rupees|lakh|lac|crore|thousand|\bk\b/i.test(text)
          ? extractOwnerPrice(text)
          : requirement.price;
    }

    if (
      /\b(city and locality|city and area|city\/locality)\b/i.test(previousQuestion)
    ) {
      const parts = text.split(",").map(clean).filter(Boolean);

      if (parts.length >= 2) {
        requirement.city = titleCase(parts[0]);
        requirement.locality = titleCase(parts.slice(1).join(", "));
      } else if (parts.length === 1) {
        requirement.city = titleCase(parts[0]);
      }
    }
  }

  return requirement;
}

// --------------------------------------------------
// OWNER SELL / RENT-OUT CHAT FLOW
// --------------------------------------------------

const getOwnerReply = (
  message: string,
  history: ChatMessage[],
  language: ZeraLanguage
): string => {
  const requirement = getOwnerRequirement(message, history);
  const messages = getMessages(message, history);
  const lastAssistant = getLastAssistantMessage(messages);

  if (!requirement.action) {
    return reply(
      language,
      "Sure! I can help you list your property on Zerobriks. Would you like to sell your property or rent it out?",
      "बिल्कुल! मैं Zerobriks पर आपकी प्रॉपर्टी लिस्ट करने में मदद कर सकता हूँ। क्या आप अपनी प्रॉपर्टी बेचना चाहते हैं या किराए पर देना चाहते हैं?",
      "नक्कीच! मी तुम्हाला Zerobriks वर तुमची प्रॉपर्टी लिस्ट करण्यात मदत करू शकतो. तुम्हाला तुमची प्रॉपर्टी विकायची आहे की भाड्याने द्यायची आहे?"
    );
  }

  if (!requirement.city) {
    return reply(
      language,
      "In which city is your property located?",
      "आपकी प्रॉपर्टी किस शहर में स्थित है?",
      "तुमची प्रॉपर्टी कोणत्या शहरात आहे?"
    );
  }

  if (!requirement.locality) {
    return reply(
      language,
      "Which locality or area is your property located in?",
      "आपकी प्रॉपर्टी किस इलाके में स्थित है?",
      "तुमची प्रॉपर्टी कोणत्या परिसरात आहे?"
    );
  }

  if (!requirement.propertyType) {
    return reply(
      language,
      "What type of property do you want to list? For example, Apartment, Flat, Villa, Independent House, Shop or Plot.",
      "आप किस प्रकार की प्रॉपर्टी लिस्ट करना चाहते हैं?",
      "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी लिस्ट करायची आहे?"
    );
  }

  if (
    ["Flat", "Apartment", "House", "Villa", "Row House", "Penthouse"].includes(
      requirement.propertyType
    ) &&
    !requirement.bhk
  ) {
    return reply(
      language,
      "How many BHK is your property? For example, 1 BHK, 2 BHK or 3 BHK.",
      "आपकी प्रॉपर्टी कितने BHK की है?",
      "तुमची प्रॉपर्टी किती BHK ची आहे?"
    );
  }

  if (!requirement.area) {
    return reply(
      language,
      "What is the approximate area of your property in square feet?",
      "आपकी प्रॉपर्टी का लगभग क्षेत्रफल कितने वर्ग फुट है?",
      "तुमच्या प्रॉपर्टीचे अंदाजे क्षेत्रफळ किती स्क्वेअर फूट आहे?"
    );
  }

  if (!requirement.price) {
    return requirement.action === "sell"
      ? reply(
          language,
          "What is your expected selling price? You can enter an amount like 75 lakh or 7500000.",
          "आपकी प्रॉपर्टी की अपेक्षित बिक्री कीमत कितनी है?",
          "तुमच्या प्रॉपर्टीची अपेक्षित विक्री किंमत किती आहे?"
        )
      : reply(
          language,
          "What is your expected monthly rent? You can enter an amount like 25000.",
          "आपकी प्रॉपर्टी का अपेक्षित मासिक किराया कितना है?",
          "तुमच्या प्रॉपर्टीचे अपेक्षित मासिक भाडे किती आहे?"
        );
  }

  if (!requirement.availability) {
    return reply(
      language,
      "When will your property be available? For example, Immediately, Next month or Currently occupied.",
      "आपकी प्रॉपर्टी कब उपलब्ध होगी?",
      "तुमची प्रॉपर्टी कधी उपलब्ध होईल?"
    );
  }

  const property = requirement.propertyType
    ? `${requirement.propertyType}${requirement.bhk ? ` (${requirement.bhk})` : ""}`
    : requirement.propertyType;

  const actionLabel =
    requirement.action === "sell" ? "For Sale" : "For Rent";

  const priceLabel =
    requirement.action === "sell"
      ? "Expected Selling Price"
      : "Expected Monthly Rent";

  if (
    /\b(confirm|yes|correct|submit|continue)\b/i.test(message) ||
    /होय|बरोबर|कन्फर्म|पुष्टी/.test(message)
  ) {
    if (
      !/\bare these details correct\b/i.test(lastAssistant) &&
      !/क्या ये जानकारी सही है|ही माहिती बरोबर आहे/i.test(lastAssistant)
    ) {
      // Do not treat an unrelated yes as final confirmation.
    } else {
      return reply(
        language,
        "Thank you! Your property details are ready for submission. This demo is not connected to the live property-listing service, so your property has not been published. Please use the official Zerobriks listing form to submit these details.",
        "धन्यवाद! आपकी प्रॉपर्टी की जानकारी सबमिट करने के लिए तैयार है। यह डेमो लाइव प्रॉपर्टी लिस्टिंग सेवा से जुड़ा नहीं है, इसलिए आपकी प्रॉपर्टी प्रकाशित नहीं हुई है। कृपया आधिकारिक Zerobriks लिस्टिंग फॉर्म का उपयोग करें।",
        "धन्यवाद! तुमच्या प्रॉपर्टीची माहिती सबमिट करण्यासाठी तयार आहे. हा डेमो लाईव्ह प्रॉपर्टी लिस्टिंग सेवेशी जोडलेला नाही, त्यामुळे तुमची प्रॉपर्टी प्रकाशित झालेली नाही. कृपया अधिकृत Zerobriks लिस्टिंग फॉर्म वापरा."
      );
    }
  }

  return reply(
    language,
    `Please review your property details:

Listing Type: ${actionLabel}
City: ${requirement.city}
Locality: ${requirement.locality}
Property Type: ${property}
Area: ${requirement.area}
${priceLabel}: ${requirement.price}
Availability: ${requirement.availability}

Are these details correct?`,
    `कृपया अपनी प्रॉपर्टी की जानकारी जांचें:

लिस्टिंग प्रकार: ${actionLabel}
शहर: ${requirement.city}
इलाका: ${requirement.locality}
प्रॉपर्टी प्रकार: ${property}
क्षेत्रफल: ${requirement.area}
${priceLabel}: ${requirement.price}
उपलब्धता: ${requirement.availability}

क्या ये जानकारी सही है?`,
    `कृपया तुमच्या प्रॉपर्टीची माहिती तपासा:

लिस्टिंग प्रकार: ${actionLabel}
शहर: ${requirement.city}
परिसर: ${requirement.locality}
प्रॉपर्टी प्रकार: ${property}
क्षेत्रफळ: ${requirement.area}
${priceLabel}: ${requirement.price}
उपलब्धता: ${requirement.availability}

ही माहिती बरोबर आहे का?`
  );
};

// --------------------------------------------------
// LEARN / MEMBERSHIP / VERIFICATION / SUPPORT
// --------------------------------------------------

const getLearnReply = (language: ZeraLanguage) =>
  reply(
    language,
    `Zerobriks is a property platform designed to simplify the property journey for property seekers and owners.

1. Find a Property
Explore properties for rent or purchase based on your preferred location, property type, configuration and budget.

2. Connect with Property Owners
Zerobriks supports an owner-direct property journey, helping property seekers connect with property owners through the platform.

3. List Your Property
Property owners can provide location, category, configuration, area, expected price or rent and availability.

4. Get Assistance
You can ask about membership, verification, payments, refunds and listing-related issues.

Current live listing searches and account actions depend on connected Zerobriks services.

Would you like to find a property, list your property or learn about membership?`,
    `Zerobriks एक प्रॉपर्टी प्लेटफ़ॉर्म है, जिसका उद्देश्य प्रॉपर्टी खोजने वालों और मालिकों के लिए प्रक्रिया को आसान बनाना है।

1. प्रॉपर्टी खोजें
अपनी पसंद की लोकेशन, प्रॉपर्टी के प्रकार और बजट के अनुसार किराए या खरीदने के लिए प्रॉपर्टी खोजें।

2. मालिकों से जुड़ें
Zerobriks प्रॉपर्टी चाहने वालों को मालिकों से सीधे जुड़ने में मदद करता है।

3. अपनी प्रॉपर्टी लिस्ट करें
मालिक लोकेशन, प्रकार, क्षेत्रफल, कीमत या किराया और उपलब्धता जैसी जानकारी दे सकते हैं।

4. सहायता प्राप्त करें
मेंबरशिप, वेरिफिकेशन, पेमेंट, रिफंड और लिस्टिंग से संबंधित सवाल पूछ सकते हैं।

लाइव लिस्टिंग और अकाउंट से जुड़ी सुविधाएँ संबंधित Zerobriks सेवाओं पर निर्भर करती हैं।

क्या आप प्रॉपर्टी खोजना चाहते हैं, लिस्ट करना चाहते हैं या मेंबरशिप के बारे में जानना चाहते हैं?`,
    `Zerobriks हे प्रॉपर्टी शोधणारे आणि मालक यांच्यासाठी प्रक्रिया सोपी करणारे प्लॅटफॉर्म आहे.

1. प्रॉपर्टी शोधा
तुमच्या पसंतीच्या लोकेशन, प्रकार आणि बजेटनुसार भाड्याने किंवा खरेदीसाठी प्रॉपर्टी शोधा.

2. मालकांशी संपर्क साधा
Zerobriks प्रॉपर्टी शोधणाऱ्यांना मालकांशी थेट जोडण्यास मदत करते.

3. तुमची प्रॉपर्टी लिस्ट करा
मालक लोकेशन, प्रकार, क्षेत्रफळ, किंमत किंवा भाडे आणि उपलब्धता सांगू शकतात.

4. मदत मिळवा
सदस्यत्व, पडताळणी, पेमेंट, रिफंड आणि लिस्टिंगबद्दल प्रश्न विचारू शकता.

लाईव्ह लिस्टिंग आणि अकाउंट सुविधा संबंधित Zerobriks सेवांवर अवलंबून आहेत.

तुम्हाला प्रॉपर्टी शोधायची आहे, लिस्ट करायची आहे की सदस्यत्वाबद्दल जाणून घ्यायचे आहे?`
  );

const getMembershipReply = (language: ZeraLanguage) =>
  reply(
    language,
    "Zerobriks membership information may include plans, charges, validity, limits and benefits. Brokerage and platform membership charges are different concepts. Current prices and terms must be confirmed from approved Zerobriks records. Those records are not connected in this demo, so I won't guess.",
    "Zerobriks मेंबरशिप में प्लान, शुल्क, वैधता, सीमाएँ और लाभ शामिल हो सकते हैं। ब्रोकरेज और प्लेटफ़ॉर्म मेंबरशिप शुल्क अलग-अलग हैं। मौजूदा कीमत और शर्तों की पुष्टि अधिकृत रिकॉर्ड से होनी चाहिए। इस डेमो में वे रिकॉर्ड उपलब्ध नहीं हैं, इसलिए मैं अनुमान नहीं लगाऊँगा।",
    "Zerobriks सदस्यत्वामध्ये प्लॅन, शुल्क, वैधता, मर्यादा आणि फायदे असू शकतात. ब्रोकरेज आणि प्लॅटफॉर्म सदस्यत्व शुल्क वेगवेगळे आहेत. सध्याची किंमत आणि अटी अधिकृत नोंदींमधून तपासणे आवश्यक आहे. या डेमोमध्ये त्या नोंदी उपलब्ध नाहीत, त्यामुळे मी अंदाज देणार नाही."
  );

const getVerificationReply = (language: ZeraLanguage) =>
  reply(
    language,
    "Property and owner verification details should be checked through the official Zerobriks process. I cannot confirm a specific property's or owner's verification status without authorized records. Are you asking about owner verification or property verification?",
    "प्रॉपर्टी और मालिक की वेरिफिकेशन जानकारी आधिकारिक Zerobriks प्रक्रिया से जांची जानी चाहिए। अधिकृत रिकॉर्ड के बिना मैं किसी प्रॉपर्टी या मालिक का वेरिफिकेशन स्टेटस कन्फर्म नहीं कर सकता। आप मालिक के वेरिफिकेशन के बारे में पूछ रहे हैं या प्रॉपर्टी के?",
    "प्रॉपर्टी आणि मालकाची पडताळणी अधिकृत Zerobriks प्रक्रियेद्वारे तपासली पाहिजे. अधिकृत नोंदींशिवाय मी विशिष्ट प्रॉपर्टी किंवा मालकाची पडताळणी स्थिती निश्चित करू शकत नाही. तुम्ही मालकाच्या पडताळणीबद्दल विचारत आहात की प्रॉपर्टीच्या?"
  );

const getSupportReply = (language: ZeraLanguage) =>
  reply(
    language,
    "I can guide you with Zerobriks account, payment, refund and listing-related issues. Never share your password, OTP or card details in this chat. Live account lookup and support-ticket creation are not connected in this demo. Could you describe the issue you are facing?",
    "मैं Zerobriks अकाउंट, पेमेंट, रिफंड और लिस्टिंग से जुड़ी समस्याओं में मदद कर सकता हूँ। इस चैट में अपना पासवर्ड, OTP या कार्ड की जानकारी साझा न करें। इस डेमो में लाइव अकाउंट जांच और सपोर्ट टिकट बनाने की सुविधा कनेक्ट नहीं है। कृपया अपनी समस्या बताएं।",
    "मी Zerobriks अकाउंट, पेमेंट, रिफंड आणि लिस्टिंगशी संबंधित समस्यांमध्ये मार्गदर्शन करू शकतो. या चॅटमध्ये पासवर्ड, OTP किंवा कार्डची माहिती शेअर करू नका. या डेमोमध्ये लाईव्ह अकाउंट तपासणी आणि सपोर्ट तिकीट तयार करण्याची सुविधा जोडलेली नाही. कृपया तुमची समस्या सांगा."
  );

// --------------------------------------------------
// ASSISTANCE RESPONSE
// --------------------------------------------------

function getAssistanceReply(language: ZeraLanguage) {
  return reply(
    language,
    "Thank you for your time! 😊 I appreciate your interest in Zerobriks. I will get back to you with the required assistance and guide you through the next steps. Have a great day!",
    "आपके समय के लिए धन्यवाद! 😊 Zerobriks में आपकी रुचि के लिए धन्यवाद। मैं आवश्यक सहायता के साथ आपसे दोबारा संपर्क करूंगा और आगे की प्रक्रिया में आपका मार्गदर्शन करूंगा। आपका दिन शुभ हो!",
    "तुमच्या वेळेबद्दल धन्यवाद! 😊 Zerobriks मधील तुमच्या आवडीबद्दल आभारी आहे. आवश्यक मदतीसह मी तुमच्याशी पुन्हा संपर्क साधेन आणि पुढील प्रक्रियेत मार्गदर्शन करेन. तुमचा दिवस छान जावो!"
  );
}

const getGreeting = (language: ZeraLanguage) =>
  reply(
    language,
    "Hello! 👋 I'm ZERA AI, your Zerobriks property assistant. I can help you find a property, list your property, learn about Zerobriks or get assistance. What would you like to do?",
    "नमस्ते! 👋 मैं ZERA AI हूँ, आपका Zerobriks प्रॉपर्टी असिस्टेंट। मैं प्रॉपर्टी खोजने, लिस्ट करने, Zerobriks के बारे में जानकारी देने और सहायता करने में मदद कर सकता हूँ। आप क्या करना चाहेंगे?",
    "नमस्कार! 👋 मी ZERA AI आहे, तुमचा Zerobriks प्रॉपर्टी असिस्टंट. प्रॉपर्टी शोधणे, लिस्ट करणे, Zerobriks बद्दल माहिती आणि मदत मिळवण्यासाठी मी सहाय्य करू शकतो. तुम्हाला काय करायचे आहे?"
  );

const getDefaultReply = (language: ZeraLanguage) =>
  reply(
    language,
    `I'm ZERA AI, the Zerobriks property assistant. I can help you with:

1. Find Property – rent or buy a property.
2. List Property – sell or rent out your property.
3. Learn Zerobriks – understand how it works, the owner-direct model, verification and membership.
4. Get Assistance – account, payment, refund or listing-related help.

What would you like help with?`,
    `मैं ZERA AI हूँ, Zerobriks का प्रॉपर्टी असिस्टेंट। मैं आपकी मदद इन विषयों में कर सकता हूँ:

1. प्रॉपर्टी खोजें – किराए पर लें या खरीदें।
2. प्रॉपर्टी लिस्ट करें – बेचें या किराए पर दें।
3. Zerobriks जानें – यह कैसे काम करता है, ओनर-डायरेक्ट मॉडल, वेरिफिकेशन और मेंबरशिप।
4. सहायता प्राप्त करें – अकाउंट, पेमेंट, रिफंड या लिस्टिंग से जुड़ी मदद।

आप किस विषय में सहायता चाहते हैं?`,
    `मी ZERA AI आहे, Zerobriks चा प्रॉपर्टी असिस्टंट. मी तुम्हाला या विषयांमध्ये मदत करू शकतो:

1. प्रॉपर्टी शोधा – भाड्याने घ्या किंवा खरेदी करा.
2. प्रॉपर्टी लिस्ट करा – विक्री करा किंवा भाड्याने द्या.
3. Zerobriks जाणून घ्या – ते कसे कार्य करते, ओनर-डायरेक्ट मॉडेल, पडताळणी आणि सदस्यत्व.
4. मदत मिळवा – अकाउंट, पेमेंट, रिफंड किंवा लिस्टिंगशी संबंधित मदत.

तुम्हाला कोणत्या विषयात मदत हवी आहे?`
  );

// --------------------------------------------------
// PUBLIC FUNCTIONS USED BY YOUR API ROUTE
// --------------------------------------------------

export function isPropertySearchConversation(
  message: string,
  history: ChatMessage[] = []
): boolean {
  return detectIntent(message, history) === "property_search";
}

export function isOwnerListingConversation(
  message: string,
  history: ChatMessage[] = []
): boolean {
  return detectIntent(message, history) === "list_property";
}

export function getDemoReply(
  message: string,
  history: ChatMessage[] = [],
  language: ZeraLanguage = "English"
): string {
  if (
    /\b(i need assistance|need assistance|i need help|need help|customer support|talk to support|contact support)\b/i.test(
      message
    ) ||
    /मदत हवी आहे|मला मदत पाहिजे|सहायता चाहिए|मुझे मदद चाहिए/.test(message)
  ) {
    return getAssistanceReply(language);
  }

  const intent = detectIntent(message, history);

  switch (intent) {
    case "property_search":
      return getPropertyReply(message, history, language);

    case "list_property":
      return getOwnerReply(message, history, language);

    case "learn":
      return getLearnReply(language);

    case "membership":
      return getMembershipReply(language);

    case "verification":
      return getVerificationReply(language);

    case "support":
      return getSupportReply(language);

    case "greeting":
      return getGreeting(language);

    default:
      return getDefaultReply(language);
  }
}





// export type ChatMessage = {
//   role: "user" | "assistant";
//   content: string;
// };

// export type ZeraLanguage = "English" | "Hindi" | "Marathi";

// type Intent =
//   | "learn"
//   | "property_search"
//   | "list_property"
//   | "membership"
//   | "verification"
//   | "support"
//   | "greeting"
//   | "unknown";

// type Journey = "search" | "owner" | null;

// type Requirement = {
//   transaction: "rent" | "buy" | null;
//   locality: string | null;
//   city: string | null;
//   propertyType: string | null;
//   bhk: string | null;
//   budget: string | null;
// };

// type OwnerRequirement = {
//   action: "sell" | "rent_out" | null;
//   city: string | null;
//   locality: string | null;
//   propertyType: string | null;
//   bhk: string | null;
//   area: string | null;
//   price: string | null;
//   availability: string | null;
// };

// const reply = (
//   language: ZeraLanguage,
//   english: string,
//   hindi: string,
//   marathi: string
// ): string => {
//   if (language === "Hindi") return hindi;
//   if (language === "Marathi") return marathi;
//   return english;
// };

// const clean = (value: string) =>
//   value.replace(/\s+/g, " ").trim();

// function getMessages(
//   message: string,
//   history: ChatMessage[]
// ): ChatMessage[] {
//   const messages = [...history];
//   const last = messages[messages.length - 1];

//   if (
//     !last ||
//     last.role !== "user" ||
//     last.content.trim() !== message.trim()
//   ) {
//     messages.push({ role: "user", content: message });
//   }

//   return messages;
// }

// function getLastAssistantMessage(
//   messages: ChatMessage[]
// ): string {
//   for (let i = messages.length - 1; i >= 0; i--) {
//     if (messages[i].role === "assistant") {
//       return messages[i].content.toLowerCase();
//     }
//   }

//   return "";
// }

// function getUserMessages(
//   messages: ChatMessage[]
// ): string[] {
//   return messages
//     .filter(item => item.role === "user")
//     .map(item => item.content.trim());
// }

// function titleCase(value: string): string {
//   return clean(value).replace(
//     /\b\w/g,
//     letter => letter.toUpperCase()
//   );
// }

// // --------------------------------------------------
// // INTENT DETECTION
// // --------------------------------------------------

// function isOwnerSellMessage(text: string): boolean {
//   return (
//     /\b(sell|selling|for sale|want to sell|i want to sell|sell my property|sell property)\b/i.test(text) ||
//     /मला विकायचे आहे|मला विकायची आहे|मला प्रॉपर्टी विकायची आहे|माझी प्रॉपर्टी विकायची आहे|घर विकायचे आहे|मालमत्ता विकायची आहे|विक्री करायची आहे/.test(text)
//   );
// }

// function isOwnerRentOutMessage(text: string): boolean {
//   return (
//     /\b(rent out|renting out|give on rent|give my property on rent|let out|lease out|i want to rent out)\b/i.test(text) ||
//     /मला भाड्याने द्यायचे आहे|मला भाड्याने द्यायची आहे|माझी प्रॉपर्टी भाड्याने द्यायची आहे|घर भाड्याने द्यायचे आहे|भाड्याने द्यायची आहे/.test(text)
//   );
// }

// function isOwnerStartMessage(text: string): boolean {
//   return (
//     isOwnerSellMessage(text) ||
//     isOwnerRentOutMessage(text) ||
//     /\b(list my property|list property|post my property|post property|manage my listing)\b/i.test(text)
//   );
// }

// function isSearchStartMessage(text: string): boolean {
//   return /\b(find property|find a property|search property|search for property|looking for a property|looking for a house|looking for a flat|looking for an apartment|i want to find|help me find)\b/i.test(text);
// }

// function getActiveJourney(messages: ChatMessage[]): Journey {
//   let journey: Journey = null;

//   for (const item of messages) {
//     if (item.role !== "user") continue;

//     const text = item.content.trim();

//     if (isOwnerStartMessage(text)) {
//       journey = "owner";
//     } else if (isSearchStartMessage(text)) {
//       journey = "search";
//     }
//   }

//   return journey;
// }

// function hasOwnerContext(messages: ChatMessage[]): boolean {
//   const journey = getActiveJourney(messages);

//   if (journey === "owner") return true;
//   if (journey === "search") return false;

//   const lastAssistant = getLastAssistantMessage(messages);

//   return /\b(list your property|sell your property|rent it out|property located|property do you want to list|which locality or area is your property|expected selling price|expected monthly rent|property area|how many bhk|property be available|owner listing|are these details correct)\b/i.test(lastAssistant);
// }

// function hasPreviousPropertyContext(
//   messages: ChatMessage[]
// ): boolean {
//   const journey = getActiveJourney(messages);

//   if (journey === "search") return true;
//   if (journey === "owner") return false;

//   const lastAssistant = getLastAssistantMessage(messages);

//   return /\b(rent or buy|looking to rent|looking to buy|locality|area are you looking|which area|what area|which city|what city|monthly rental budget|rental budget|purchase budget|property type|configuration|bhk|requirement summary|search now or save your requirement)\b/i.test(lastAssistant);
// }

// function detectIntent(
//   message: string,
//   history: ChatMessage[]
// ): Intent {
//   const current = message.toLowerCase().trim();
//   const messages = getMessages(message, history);

//   if (isOwnerStartMessage(current)) {
//     return "list_property";
//   }

//   if (isSearchStartMessage(current)) {
//     return "property_search";
//   }

//   if (
//     /\b(how does zerobriks work|how do zerobriks work|what is zerobriks|explain zerobriks|tell me about zerobriks|about zerobriks|zero brokerage|owner-direct model)\b/i.test(current)
//   ) {
//     return "learn";
//   }

//   if (
//     /\b(membership|subscription|plans|pricing|membership price|plan price|membership charges|validity)\b/i.test(current)
//   ) {
//     return "membership";
//   }

//   if (
//     /\b(verification|verified|verify|property verification|owner verification|kyc)\b/i.test(current)
//   ) {
//     return "verification";
//   }

//   if (
//     /\b(otp|login|log in|account|payment|refund|fraud|scam|complaint|report listing|support|customer care|help desk)\b/i.test(current)
//   ) {
//     return "support";
//   }

//   if (/^(hi|hello|hey|namaste|नमस्ते|नमस्कार)[!. ]*$/i.test(current)) {
//     return "greeting";
//   }

//   if (
//     isPropertySummaryPending(messages) &&
//     (
//       isPositiveConfirmation(current) ||
//       isSearchOrSaveChoice(current)
//     )
//   ) {
//     return "property_search";
//   }

//   if (hasOwnerContext(messages)) {
//     return "list_property";
//   }

//   if (hasPreviousPropertyContext(messages)) {
//     return "property_search";
//   }

//   if (
//     /^(rent|for rent|rental|i want to rent|want to rent|buy|for buying|purchase|i want to buy|want to buy)$/i.test(current)
//   ) {
//     return "property_search";
//   }

//   return "unknown";
// }

// // --------------------------------------------------
// // COMMON EXTRACTION HELPERS
// // --------------------------------------------------

// function extractTransaction(
//   text: string
// ): "rent" | "buy" | null {
//   if (
//     /\b(for rent|on rent|to rent|rent|rental|lease|renting)\b/i.test(text)
//   ) {
//     return "rent";
//   }

//   if (
//     /\b(for sale|to buy|buy|buying|purchase|purchasing)\b/i.test(text)
//   ) {
//     return "buy";
//   }

//   return null;
// }

// function extractBHK(text: string): string | null {
//   const match = text.match(
//     /\b(5\+|[1-6])\s*(?:bhk|bedrooms?|bed\s*rooms?)\b/i
//   );

//   return match ? `${match[1]} BHK` : null;
// }

// function extractPropertyType(text: string): string | null {
//   if (/\b(villa|bungalow)\b/i.test(text)) return "Villa";
//   if (/\b(row house|rowhouse)\b/i.test(text)) return "Row House";
//   if (/\b(penthouse)\b/i.test(text)) return "Penthouse";
//   if (/\b(office|commercial space)\b/i.test(text)) return "Office";
//   if (/\b(shop|showroom)\b/i.test(text)) return "Shop";
//   if (/\b(plot|land)\b/i.test(text)) return "Plot";
//   // Preserve the exact property category selected by the user.
//   if (/\bflat\b/i.test(text)) return "Flat";
//   if (/\bapartment\b/i.test(text)) return "Apartment";
//   if (/\b(independent house|house)\b/i.test(text)) return "House";

//   return null;
// }

// function formatAmount(amount: string): string {
//   const numeric = Number(amount.replace(/,/g, ""));

//   if (!Number.isFinite(numeric)) return amount;

//   return `₹${numeric.toLocaleString("en-IN")}`;
// }

// function convertAmount(
//   amount: string,
//   unit: string | undefined
// ): string {
//   let numeric = Number(amount.replace(/,/g, ""));
//   const normalizedUnit = (unit || "").toLowerCase();

//   if (normalizedUnit === "k" || normalizedUnit === "thousand") {
//     numeric *= 1000;
//   }

//   if (normalizedUnit === "lakh" || normalizedUnit === "lac") {
//     numeric *= 100000;
//   }

//   if (normalizedUnit === "crore") {
//     numeric *= 10000000;
//   }

//   return formatAmount(String(numeric));
// }

// function extractBudget(text: string): string | null {
//   const currencyMatch = text.match(
//     /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:rupees|rs\.?)\b/i
//   );

//   if (currencyMatch) {
//     return formatAmount(currencyMatch[1] || currencyMatch[2]);
//   }

//   const unitMatch = text.match(
//     /\b(?:up to|upto|under|below|maximum|max|around|budget of)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh|lac|crore)?\b/i
//   );

//   if (unitMatch) {
//     return convertAmount(unitMatch[1], unitMatch[2]);
//   }

//   return null;
// }

// function extractLocality(text: string): string | null {
//   const match = text.match(
//     /\b(?:in|at|near|around)\s+([a-zA-Z][a-zA-Z\s-]{1,35}?)(?=\s+(?:for rent|on rent|to rent|for sale|to buy|under|below|up to|upto|with|having|budget)\b|[,?.!]|$)/i
//   );

//   if (!match) return null;

//   const value = clean(match[1]);

//   if (
//     /\b(property|house|flat|apartment|rent|rental|buy|sale|purchase)\b/i.test(value)
//   ) {
//     return null;
//   }

//   return titleCase(value);
// }

// function isSimpleLocationAnswer(text: string): boolean {
//   const value = text.trim();

//   return (
//     value.length >= 2 &&
//     value.length <= 40 &&
//     /^[a-zA-Z][a-zA-Z\s-]*$/.test(value) &&
//     !/\b(rent|rental|buy|purchase|property|house|flat|apartment|bhk|budget|hello|hi|yes|no|okay|search|save|sell)\b/i.test(value)
//   );
// }

// function extractPlainNumber(text: string): string | null {
//   const match = text.match(
//     /^\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh|lac|crore)?\s*$/i
//   );

//   if (!match) return null;

//   return convertAmount(match[1], match[2]);
// }

// // --------------------------------------------------
// // PROPERTY SUMMARY / CONFIRMATION HELPERS
// // --------------------------------------------------

// function isPropertySummaryPending(messages: ChatMessage[]): boolean {
//   const lastAssistant = getLastAssistantMessage(messages);

//   return (
//     /would you like to search now or save your requirement/i.test(lastAssistant) ||
//     /क्या आप अभी खोज करना चाहते हैं या अपनी आवश्यकता सेव करना चाहते हैं/i.test(lastAssistant) ||
//     /तुम्हाला आत्ताच शोधायचे आहे की तुमची आवश्यकता सेव्ह करायची आहे/i.test(lastAssistant)
//   );
// }

// function isPositiveConfirmation(message: string): boolean {
//   return /^(yes|yeah|yep|yup|ok|okay|sure|correct|confirmed|confirm|go ahead|please do|हो|हाँ|हां|ठीक है|बरोबर|होय|ठीक आहे)[!. ]*$/i.test(
//     message.trim()
//   );
// }

// function isSearchOrSaveChoice(message: string): boolean {
//   return /^(search|search now|find|find properties|save|save it|save my requirement|save requirement)[!. ]*$/i.test(
//     message.trim()
//   );
// }

// // --------------------------------------------------
// // BUYER / RENTER REQUIREMENT EXTRACTION
// // --------------------------------------------------

// function getRequirement(
//   message: string,
//   history: ChatMessage[]
// ): Requirement {
//   const messages = getMessages(message, history);

//   const requirement: Requirement = {
//     transaction: null,
//     locality: null,
//     city: null,
//     propertyType: null,
//     bhk: null,
//     budget: null,
//   };

//   // Extract details from user messages.
//   for (let i = 0; i < messages.length; i++) {
//     const item = messages[i];

//     if (item.role !== "user") continue;

//     const text = item.content;
//     const previous = messages[i - 1];

//     requirement.transaction =
//       extractTransaction(text) || requirement.transaction;

//     requirement.bhk =
//       extractBHK(text) || requirement.bhk;

//     requirement.propertyType =
//       extractPropertyType(text) || requirement.propertyType;

//     requirement.budget =
//       extractBudget(text) || requirement.budget;

//     if (
//       previous?.role === "assistant" &&
//       isSimpleLocationAnswer(text)
//     ) {
//       const question = previous.content.toLowerCase();

//       if (/\b(which city|what city|your city)\b/i.test(question)) {
//         requirement.city = titleCase(text);
//       } else if (
//         /\b(locality|area are you looking|which area|what area)\b/i.test(question)
//       ) {
//         requirement.locality = titleCase(text);
//       }
//     }

//     const wasCityAnswer =
//       previous?.role === "assistant" &&
//       /\b(which city|what city|your city)\b/i.test(previous.content);

//     if (!wasCityAnswer) {
//       requirement.locality =
//         extractLocality(text) || requirement.locality;
//     }

//     if (
//       previous?.role === "assistant" &&
//       /\b(which city|what city|your city)\b/i.test(previous.content) &&
//       isSimpleLocationAnswer(text)
//     ) {
//       requirement.city = titleCase(text);
//     }
//   }

//   // Restore previously collected information from the summary.
//   for (let i = messages.length - 1; i >= 0; i--) {
//     const item = messages[i];

//     if (item.role !== "assistant") continue;

//     const summary = item.content;

//     if (!/requirement summary|your requirements|summary/i.test(summary)) {
//       continue;
//     }

//     const getSummaryValue = (labels: string[]): string | null => {
//       for (const label of labels) {
//         const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

//         const match = summary.match(
//           new RegExp(`(?:^|\\n)\\s*${escaped}\\s*:\\s*(.+)`, "i")
//         );

//         if (match?.[1]?.trim()) {
//           return match[1].trim();
//         }
//       }

//       return null;
//     };

//     const summaryTransaction = getSummaryValue([
//       "Transaction",
//       "लेन-देन",
//       "व्यवहार",
//     ]);

//     const summaryProperty = getSummaryValue([
//       "Property Type",
//       "Property",
//       "प्रॉपर्टी",
//     ]);

//     const summaryBhk = getSummaryValue(["BHK"]);

//     const summaryLocality = getSummaryValue([
//       "Locality",
//       "इलाका",
//       "परिसर",
//     ]);

//     const summaryCity = getSummaryValue([
//       "City",
//       "शहर",
//     ]);

//     const summaryBudget = getSummaryValue([
//       "Budget",
//       "बजट",
//     ]);

//     if (!requirement.transaction && summaryTransaction) {
//       requirement.transaction =
//         /rent|किराया|भाडे/i.test(summaryTransaction)
//           ? "rent"
//           : /buy|खरीद|खरेदी/i.test(summaryTransaction)
//             ? "buy"
//             : null;
//     }

//     if (!requirement.propertyType && summaryProperty) {
//       requirement.propertyType =
//         extractPropertyType(summaryProperty) || summaryProperty;
//     }

//     if (!requirement.bhk && summaryBhk) {
//       requirement.bhk = extractBHK(summaryBhk) || summaryBhk;
//     }

//     if (!requirement.locality && summaryLocality) {
//       requirement.locality = summaryLocality;
//     }

//     if (!requirement.city && summaryCity) {
//       requirement.city = summaryCity;
//     }

//     if (!requirement.budget && summaryBudget) {
//       requirement.budget =
//         extractBudget(summaryBudget) ||
//         extractPlainNumber(summaryBudget) ||
//         summaryBudget;
//     }

//     break;
//   }

//   // Recover a plain numerical budget answer.
//   const lastAssistant = getLastAssistantMessage(messages);

//   if (
//     !requirement.budget &&
//     /\b(budget|monthly rental|rental budget|purchase budget)\b/i.test(lastAssistant)
//   ) {
//     requirement.budget = extractPlainNumber(message);
//   }

//   return requirement;
// }

// // --------------------------------------------------
// // BUYER / RENTER CHAT FLOW
// // --------------------------------------------------

// const getPropertyReply = (
//   message: string,
//   history: ChatMessage[],
//   language: ZeraLanguage
// ): string => {
//   const messages = getMessages(message, history);
//   const lastAssistant = getLastAssistantMessage(messages);
//   const requirement = getRequirement(message, history);

//   // Confirmation after the requirement summary.
//   if (
//     isPropertySummaryPending(messages) &&
//     isPositiveConfirmation(message)
//   ) {
//     return reply(
//       language,
//       `Thank you for confirming your requirement! 😊

// Your property search preference is:

// Transaction: ${requirement.transaction === "rent" ? "Rent" : "Buy"}
// Property Type: ${requirement.propertyType}
// BHK: ${requirement.bhk || "Not specified"}
// Locality: ${requirement.locality}
// City: ${requirement.city}
// Budget: ${requirement.budget}

// Your requirement has been captured successfully. Live property search is not connected yet, so I cannot display verified available properties at this time. Our team can assist you with the next steps.`,
//       `अपनी आवश्यकता की पुष्टि करने के लिए धन्यवाद! 😊

// आपकी प्रॉपर्टी की आवश्यकता:

// लेन-देन: ${requirement.transaction === "rent" ? "किराया" : "खरीदना"}
// प्रॉपर्टी का प्रकार: ${requirement.propertyType}
// BHK: ${requirement.bhk || "निर्दिष्ट नहीं"}
// इलाका: ${requirement.locality}
// शहर: ${requirement.city}
// बजट: ${requirement.budget}

// आपकी आवश्यकता दर्ज कर ली गई है। लाइव प्रॉपर्टी सर्च अभी कनेक्ट नहीं है, इसलिए मैं फिलहाल उपलब्ध सत्यापित प्रॉपर्टी नहीं दिखा सकता। हमारी टीम आगे की प्रक्रिया में आपकी सहायता कर सकती है।`,
//       `तुमच्या आवश्यकतेची पुष्टी केल्याबद्दल धन्यवाद! 😊

// तुमची प्रॉपर्टीची आवश्यकता:

// व्यवहार: ${requirement.transaction === "rent" ? "भाडे" : "खरेदी"}
// प्रॉपर्टीचा प्रकार: ${requirement.propertyType}
// BHK: ${requirement.bhk || "नमूद केलेले नाही"}
// परिसर: ${requirement.locality}
// शहर: ${requirement.city}
// बजेट: ${requirement.budget}

// तुमची आवश्यकता नोंदवली आहे. लाईव्ह प्रॉपर्टी सर्च अद्याप जोडलेले नाही, त्यामुळे सध्या उपलब्ध सत्यापित प्रॉपर्टी दाखवता येणार नाहीत. आमची टीम पुढील प्रक्रियेत मदत करू शकते.`
//     );
//   }

//   // Save requirement choice.
//   if (
//     /\b(search now|save your requirement)\b/i.test(lastAssistant) &&
//     /\b(save|save it|save my requirement|save requirement)\b/i.test(message)
//   ) {
//     return reply(
//       language,
//       "Thank you for sharing your requirements! 😊 Your requirement details have been captured in this conversation. Live property search and lead-management actions are not fully connected yet. Our team can guide you through the next steps.",
//       "अपनी आवश्यकताएँ साझा करने के लिए धन्यवाद! 😊 आपकी जानकारी इस बातचीत में दर्ज कर ली गई है। लाइव प्रॉपर्टी सर्च और लीड मैनेजमेंट अभी पूरी तरह कनेक्ट नहीं हैं। हमारी टीम आगे की प्रक्रिया में आपकी सहायता कर सकती है।",
//       "तुमच्या आवश्यकता शेअर केल्याबद्दल धन्यवाद! 😊 तुमची माहिती या संभाषणात नोंदवली आहे. लाईव्ह प्रॉपर्टी सर्च आणि लीड मॅनेजमेंट अद्याप पूर्णपणे जोडलेले नाही. आमची टीम पुढील प्रक्रियेत मदत करू शकते."
//     );
//   }

//   if (!requirement.transaction) {
//     return reply(
//       language,
//       "Are you looking to rent or buy a property?",
//       "क्या आप प्रॉपर्टी किराए पर लेना चाहते हैं या खरीदना चाहते हैं?",
//       "तुम्हाला प्रॉपर्टी भाड्याने घ्यायची आहे की खरेदी करायची आहे?"
//     );
//   }

//   if (!requirement.propertyType) {
//     return reply(
//       language,
//       "What type of property are you looking for, such as a flat, apartment, villa, independent house or plot?",
//       "आप किस प्रकार की प्रॉपर्टी चाहते हैं, जैसे फ्लैट, अपार्टमेंट, विला, स्वतंत्र घर या प्लॉट?",
//       "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे, जसे फ्लॅट, अपार्टमेंट, व्हिला, स्वतंत्र घर किंवा प्लॉट?"
//     );
//   }

//   // Ask BHK separately for residential properties. Plots and commercial
//   // properties do not need a BHK configuration.
//   const bhkApplicableTypes = [
//     "Flat",
//     "Apartment",
//     "House",
//     "Villa",
//     "Row House",
//     "Penthouse",
//   ];

//   if (
//     requirement.propertyType &&
//     bhkApplicableTypes.includes(requirement.propertyType) &&
//     !requirement.bhk
//   ) {
//     return reply(
//       language,
//       "What BHK configuration are you looking for? For example, 1 BHK, 2 BHK, 3 BHK, 4 BHK or 5+ BHK.",
//       "आपको कितने BHK का घर चाहिए? उदाहरण के लिए, 1 BHK, 2 BHK, 3 BHK, 4 BHK या 5+ BHK।",
//       "तुम्हाला किती BHK ची प्रॉपर्टी हवी आहे? उदाहरणार्थ, 1 BHK, 2 BHK, 3 BHK, 4 BHK किंवा 5+ BHK."
//     );
//   }

//   if (!requirement.budget) {
//     return requirement.transaction === "rent"
//       ? reply(
//           language,
//           "What is your preferred monthly rental budget?",
//           "आपका पसंदीदा मासिक किराया बजट कितना है?",
//           "तुमचे पसंतीचे मासिक भाडे बजेट किती आहे?"
//         )
//       : reply(
//           language,
//           "What is your preferred property purchase budget?",
//           "आपका प्रॉपर्टी खरीदने का बजट कितना है?",
//           "तुमचे प्रॉपर्टी खरेदीचे बजेट किती आहे?"
//         );
//   }

//   if (!requirement.city) {
//     return reply(
//       language,
//       "Which city are you looking in?",
//       "आप किस शहर में प्रॉपर्टी ढूंढ रहे हैं?",
//       "तुम्ही कोणत्या शहरात प्रॉपर्टी शोधत आहात?"
//     );
//   }

//   if (!requirement.locality) {
//     return reply(
//       language,
//       `Which locality or area in ${requirement.city} do you prefer?`,
//       `${requirement.city} में आपको कौन-सा इलाका या लोकेशन पसंद है?`,
//       `${requirement.city} मध्ये तुम्हाला कोणता परिसर किंवा लोकेशन पसंत आहे?`
//     );
//   }

//   const property = requirement.propertyType;

//   return reply(
//     language,
//     `Your requirement summary:

// Transaction: ${requirement.transaction === "rent" ? "Rent" : "Buy"}
// Property Type: ${property}
// BHK: ${requirement.bhk || "Not specified"}
// Locality: ${requirement.locality}
// City: ${requirement.city}
// Budget: ${requirement.budget}

// Would you like to search now or save your requirement?`,
//     `आपकी आवश्यकता का सारांश:

// लेन-देन: ${requirement.transaction === "rent" ? "किराया" : "खरीदना"}
// प्रॉपर्टी का प्रकार: ${property}
// BHK: ${requirement.bhk || "निर्दिष्ट नहीं"}
// इलाका: ${requirement.locality}
// शहर: ${requirement.city}
// बजट: ${requirement.budget}

// क्या आप अभी खोज करना चाहते हैं या अपनी आवश्यकता सेव करना चाहते हैं?`,
//     `तुमच्या आवश्यकतांचा सारांश:

// व्यवहार: ${requirement.transaction === "rent" ? "भाडे" : "खरेदी"}
// प्रॉपर्टीचा प्रकार: ${property}
// BHK: ${requirement.bhk || "नमूद केलेले नाही"}
// परिसर: ${requirement.locality}
// शहर: ${requirement.city}
// बजेट: ${requirement.budget}

// तुम्हाला आत्ताच शोधायचे आहे की तुमची आवश्यकता सेव्ह करायची आहे?`
//   );
// };

// // --------------------------------------------------
// // OWNER SELL / RENT-OUT EXTRACTION
// // --------------------------------------------------

// function extractOwnerAction(
//   text: string
// ): "sell" | "rent_out" | null {
//   if (isOwnerSellMessage(text)) return "sell";
//   if (isOwnerRentOutMessage(text)) return "rent_out";

//   return null;
// }

// function extractArea(text: string): string | null {
//   const match = text.match(
//     /\b(\d[\d,]*(?:\.\d+)?)\s*(sq\.?\s*ft|sqft|square feet|sq\.?\s*m|sqm|square metres?|square meters?)\b/i
//   );

//   if (!match) return null;

//   return `${match[1]} ${match[2]}`;
// }

// function extractAvailability(text: string): string | null {
//   if (/\b(immediately|ready now|available now|immediate)\b/i.test(text)) {
//     return "Immediately";
//   }

//   if (/\b(next month|from next month)\b/i.test(text)) {
//     return "Next month";
//   }

//   if (/\b(occupied|currently rented|tenant occupied)\b/i.test(text)) {
//     return "Currently occupied";
//   }

//   if (/\b(vacant|empty|unoccupied)\b/i.test(text)) {
//     return "Vacant";
//   }

//   return null;
// }

// function extractOwnerPrice(text: string): string | null {
//   const currencyMatch = text.match(
//     /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:rupees|rs\.?)\b/i
//   );

//   if (currencyMatch) {
//     return formatAmount(currencyMatch[1] || currencyMatch[2]);
//   }

//   const unitMatch = text.match(
//     /\b(?:expected price|selling price|sale price|price|rent|monthly rent|expected rent|around|approximately|approx)\s*(?:of|is|at)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh|lac|crore)?\b/i
//   );

//   if (unitMatch) {
//     return convertAmount(unitMatch[1], unitMatch[2]);
//   }

//   return extractPlainNumber(text);
// }

// function getOwnerRequirement(
//   message: string,
//   history: ChatMessage[]
// ): OwnerRequirement {
//   const messages = getMessages(message, history);

//   const requirement: OwnerRequirement = {
//     action: null,
//     city: null,
//     locality: null,
//     propertyType: null,
//     bhk: null,
//     area: null,
//     price: null,
//     availability: null,
//   };

//   for (let i = 0; i < messages.length; i++) {
//     const item = messages[i];

//     if (item.role !== "user") continue;

//     const text = item.content;
//     const previous = messages[i - 1];

//     const previousQuestion =
//       previous?.role === "assistant"
//         ? previous.content.toLowerCase()
//         : "";

//     requirement.action =
//       extractOwnerAction(text) || requirement.action;

//     requirement.propertyType =
//       extractPropertyType(text) || requirement.propertyType;

//     requirement.bhk =
//       extractBHK(text) || requirement.bhk;

//     requirement.area =
//       extractArea(text) || requirement.area;

//     requirement.availability =
//       extractAvailability(text) || requirement.availability;

//     if (
//       isSimpleLocationAnswer(text) &&
//       /\b(which city|what city|property city)\b/i.test(previousQuestion)
//     ) {
//       requirement.city = titleCase(text);
//     } else if (
//       isSimpleLocationAnswer(text) &&
//       /\b(which locality|what locality|which area|what area|property locality)\b/i.test(previousQuestion)
//     ) {
//       requirement.locality = titleCase(text);
//     }

//     if (
//       /\b(expected selling price|expected monthly rent|selling price|sale price)\b/i.test(previousQuestion)
//     ) {
//       requirement.price =
//         extractOwnerPrice(text) || requirement.price;
//     } else {
//       requirement.price =
//         extractOwnerPrice(text) && /₹|rs\.?|inr|rupees|lakh|lac|crore|thousand|\bk\b/i.test(text)
//           ? extractOwnerPrice(text)
//           : requirement.price;
//     }

//     if (
//       /\b(city and locality|city and area|city\/locality)\b/i.test(previousQuestion)
//     ) {
//       const parts = text.split(",").map(clean).filter(Boolean);

//       if (parts.length >= 2) {
//         requirement.city = titleCase(parts[0]);
//         requirement.locality = titleCase(parts.slice(1).join(", "));
//       } else if (parts.length === 1) {
//         requirement.city = titleCase(parts[0]);
//       }
//     }
//   }

//   return requirement;
// }

// // --------------------------------------------------
// // OWNER SELL / RENT-OUT CHAT FLOW
// // --------------------------------------------------

// const getOwnerReply = (
//   message: string,
//   history: ChatMessage[],
//   language: ZeraLanguage
// ): string => {
//   const requirement = getOwnerRequirement(message, history);
//   const messages = getMessages(message, history);
//   const lastAssistant = getLastAssistantMessage(messages);

//   if (!requirement.action) {
//     return reply(
//       language,
//       "Sure! I can help you list your property on Zerobriks. Would you like to sell your property or rent it out?",
//       "बिल्कुल! मैं Zerobriks पर आपकी प्रॉपर्टी लिस्ट करने में मदद कर सकता हूँ। क्या आप अपनी प्रॉपर्टी बेचना चाहते हैं या किराए पर देना चाहते हैं?",
//       "नक्कीच! मी तुम्हाला Zerobriks वर तुमची प्रॉपर्टी लिस्ट करण्यात मदत करू शकतो. तुम्हाला तुमची प्रॉपर्टी विकायची आहे की भाड्याने द्यायची आहे?"
//     );
//   }

//   if (!requirement.city) {
//     return reply(
//       language,
//       "In which city is your property located?",
//       "आपकी प्रॉपर्टी किस शहर में स्थित है?",
//       "तुमची प्रॉपर्टी कोणत्या शहरात आहे?"
//     );
//   }

//   if (!requirement.locality) {
//     return reply(
//       language,
//       "Which locality or area is your property located in?",
//       "आपकी प्रॉपर्टी किस इलाके में स्थित है?",
//       "तुमची प्रॉपर्टी कोणत्या परिसरात आहे?"
//     );
//   }

//   if (!requirement.propertyType) {
//     return reply(
//       language,
//       "What type of property do you want to list? For example, Apartment, Flat, Villa, Independent House, Shop or Plot.",
//       "आप किस प्रकार की प्रॉपर्टी लिस्ट करना चाहते हैं?",
//       "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी लिस्ट करायची आहे?"
//     );
//   }

//   if (
//     ["Flat", "Apartment", "House", "Villa", "Row House", "Penthouse"].includes(
//       requirement.propertyType
//     ) &&
//     !requirement.bhk
//   ) {
//     return reply(
//       language,
//       "How many BHK is your property? For example, 1 BHK, 2 BHK or 3 BHK.",
//       "आपकी प्रॉपर्टी कितने BHK की है?",
//       "तुमची प्रॉपर्टी किती BHK ची आहे?"
//     );
//   }

//   if (!requirement.area) {
//     return reply(
//       language,
//       "What is the approximate area of your property in square feet?",
//       "आपकी प्रॉपर्टी का लगभग क्षेत्रफल कितने वर्ग फुट है?",
//       "तुमच्या प्रॉपर्टीचे अंदाजे क्षेत्रफळ किती स्क्वेअर फूट आहे?"
//     );
//   }

//   if (!requirement.price) {
//     return requirement.action === "sell"
//       ? reply(
//           language,
//           "What is your expected selling price? You can enter an amount like 75 lakh or 7500000.",
//           "आपकी प्रॉपर्टी की अपेक्षित बिक्री कीमत कितनी है?",
//           "तुमच्या प्रॉपर्टीची अपेक्षित विक्री किंमत किती आहे?"
//         )
//       : reply(
//           language,
//           "What is your expected monthly rent? You can enter an amount like 25000.",
//           "आपकी प्रॉपर्टी का अपेक्षित मासिक किराया कितना है?",
//           "तुमच्या प्रॉपर्टीचे अपेक्षित मासिक भाडे किती आहे?"
//         );
//   }

//   if (!requirement.availability) {
//     return reply(
//       language,
//       "When will your property be available? For example, Immediately, Next month or Currently occupied.",
//       "आपकी प्रॉपर्टी कब उपलब्ध होगी?",
//       "तुमची प्रॉपर्टी कधी उपलब्ध होईल?"
//     );
//   }

//   const property = requirement.propertyType
//     ? `${requirement.propertyType}${requirement.bhk ? ` (${requirement.bhk})` : ""}`
//     : requirement.propertyType;

//   const actionLabel =
//     requirement.action === "sell" ? "For Sale" : "For Rent";

//   const priceLabel =
//     requirement.action === "sell"
//       ? "Expected Selling Price"
//       : "Expected Monthly Rent";

//   if (
//     /\b(confirm|yes|correct|submit|continue)\b/i.test(message) ||
//     /होय|बरोबर|कन्फर्म|पुष्टी/.test(message)
//   ) {
//     if (
//       !/\bare these details correct\b/i.test(lastAssistant) &&
//       !/क्या ये जानकारी सही है|ही माहिती बरोबर आहे/i.test(lastAssistant)
//     ) {
//       // Do not treat an unrelated yes as final confirmation.
//     } else {
//       return reply(
//         language,
//         "Thank you! Your property details are ready for submission. This demo is not connected to the live property-listing service, so your property has not been published. Please use the official Zerobriks listing form to submit these details.",
//         "धन्यवाद! आपकी प्रॉपर्टी की जानकारी सबमिट करने के लिए तैयार है। यह डेमो लाइव प्रॉपर्टी लिस्टिंग सेवा से जुड़ा नहीं है, इसलिए आपकी प्रॉपर्टी प्रकाशित नहीं हुई है। कृपया आधिकारिक Zerobriks लिस्टिंग फॉर्म का उपयोग करें।",
//         "धन्यवाद! तुमच्या प्रॉपर्टीची माहिती सबमिट करण्यासाठी तयार आहे. हा डेमो लाईव्ह प्रॉपर्टी लिस्टिंग सेवेशी जोडलेला नाही, त्यामुळे तुमची प्रॉपर्टी प्रकाशित झालेली नाही. कृपया अधिकृत Zerobriks लिस्टिंग फॉर्म वापरा."
//       );
//     }
//   }

//   return reply(
//     language,
//     `Please review your property details:

// Listing Type: ${actionLabel}
// City: ${requirement.city}
// Locality: ${requirement.locality}
// Property Type: ${property}
// Area: ${requirement.area}
// ${priceLabel}: ${requirement.price}
// Availability: ${requirement.availability}

// Are these details correct?`,
//     `कृपया अपनी प्रॉपर्टी की जानकारी जांचें:

// लिस्टिंग प्रकार: ${actionLabel}
// शहर: ${requirement.city}
// इलाका: ${requirement.locality}
// प्रॉपर्टी प्रकार: ${property}
// क्षेत्रफल: ${requirement.area}
// ${priceLabel}: ${requirement.price}
// उपलब्धता: ${requirement.availability}

// क्या ये जानकारी सही है?`,
//     `कृपया तुमच्या प्रॉपर्टीची माहिती तपासा:

// लिस्टिंग प्रकार: ${actionLabel}
// शहर: ${requirement.city}
// परिसर: ${requirement.locality}
// प्रॉपर्टी प्रकार: ${property}
// क्षेत्रफळ: ${requirement.area}
// ${priceLabel}: ${requirement.price}
// उपलब्धता: ${requirement.availability}

// ही माहिती बरोबर आहे का?`
//   );
// };

// // --------------------------------------------------
// // LEARN / MEMBERSHIP / VERIFICATION / SUPPORT
// // --------------------------------------------------

// const getLearnReply = (language: ZeraLanguage) =>
//   reply(
//     language,
//     `Zerobriks is a property platform designed to simplify the property journey for property seekers and owners.

// 1. Find a Property
// Explore properties for rent or purchase based on your preferred location, property type, configuration and budget.

// 2. Connect with Property Owners
// Zerobriks supports an owner-direct property journey, helping property seekers connect with property owners through the platform.

// 3. List Your Property
// Property owners can provide location, category, configuration, area, expected price or rent and availability.

// 4. Get Assistance
// You can ask about membership, verification, payments, refunds and listing-related issues.

// Current live listing searches and account actions depend on connected Zerobriks services.

// Would you like to find a property, list your property or learn about membership?`,
//     `Zerobriks एक प्रॉपर्टी प्लेटफ़ॉर्म है, जिसका उद्देश्य प्रॉपर्टी खोजने वालों और मालिकों के लिए प्रक्रिया को आसान बनाना है।

// 1. प्रॉपर्टी खोजें
// अपनी पसंद की लोकेशन, प्रॉपर्टी के प्रकार और बजट के अनुसार किराए या खरीदने के लिए प्रॉपर्टी खोजें।

// 2. मालिकों से जुड़ें
// Zerobriks प्रॉपर्टी चाहने वालों को मालिकों से सीधे जुड़ने में मदद करता है।

// 3. अपनी प्रॉपर्टी लिस्ट करें
// मालिक लोकेशन, प्रकार, क्षेत्रफल, कीमत या किराया और उपलब्धता जैसी जानकारी दे सकते हैं।

// 4. सहायता प्राप्त करें
// मेंबरशिप, वेरिफिकेशन, पेमेंट, रिफंड और लिस्टिंग से संबंधित सवाल पूछ सकते हैं।

// लाइव लिस्टिंग और अकाउंट से जुड़ी सुविधाएँ संबंधित Zerobriks सेवाओं पर निर्भर करती हैं।

// क्या आप प्रॉपर्टी खोजना चाहते हैं, लिस्ट करना चाहते हैं या मेंबरशिप के बारे में जानना चाहते हैं?`,
//     `Zerobriks हे प्रॉपर्टी शोधणारे आणि मालक यांच्यासाठी प्रक्रिया सोपी करणारे प्लॅटफॉर्म आहे.

// 1. प्रॉपर्टी शोधा
// तुमच्या पसंतीच्या लोकेशन, प्रकार आणि बजेटनुसार भाड्याने किंवा खरेदीसाठी प्रॉपर्टी शोधा.

// 2. मालकांशी संपर्क साधा
// Zerobriks प्रॉपर्टी शोधणाऱ्यांना मालकांशी थेट जोडण्यास मदत करते.

// 3. तुमची प्रॉपर्टी लिस्ट करा
// मालक लोकेशन, प्रकार, क्षेत्रफळ, किंमत किंवा भाडे आणि उपलब्धता सांगू शकतात.

// 4. मदत मिळवा
// सदस्यत्व, पडताळणी, पेमेंट, रिफंड आणि लिस्टिंगबद्दल प्रश्न विचारू शकता.

// लाईव्ह लिस्टिंग आणि अकाउंट सुविधा संबंधित Zerobriks सेवांवर अवलंबून आहेत.

// तुम्हाला प्रॉपर्टी शोधायची आहे, लिस्ट करायची आहे की सदस्यत्वाबद्दल जाणून घ्यायचे आहे?`
//   );

// const getMembershipReply = (language: ZeraLanguage) =>
//   reply(
//     language,
//     "Zerobriks membership information may include plans, charges, validity, limits and benefits. Brokerage and platform membership charges are different concepts. Current prices and terms must be confirmed from approved Zerobriks records. Those records are not connected in this demo, so I won't guess.",
//     "Zerobriks मेंबरशिप में प्लान, शुल्क, वैधता, सीमाएँ और लाभ शामिल हो सकते हैं। ब्रोकरेज और प्लेटफ़ॉर्म मेंबरशिप शुल्क अलग-अलग हैं। मौजूदा कीमत और शर्तों की पुष्टि अधिकृत रिकॉर्ड से होनी चाहिए। इस डेमो में वे रिकॉर्ड उपलब्ध नहीं हैं, इसलिए मैं अनुमान नहीं लगाऊँगा।",
//     "Zerobriks सदस्यत्वामध्ये प्लॅन, शुल्क, वैधता, मर्यादा आणि फायदे असू शकतात. ब्रोकरेज आणि प्लॅटफॉर्म सदस्यत्व शुल्क वेगवेगळे आहेत. सध्याची किंमत आणि अटी अधिकृत नोंदींमधून तपासणे आवश्यक आहे. या डेमोमध्ये त्या नोंदी उपलब्ध नाहीत, त्यामुळे मी अंदाज देणार नाही."
//   );

// const getVerificationReply = (language: ZeraLanguage) =>
//   reply(
//     language,
//     "Property and owner verification details should be checked through the official Zerobriks process. I cannot confirm a specific property's or owner's verification status without authorized records. Are you asking about owner verification or property verification?",
//     "प्रॉपर्टी और मालिक की वेरिफिकेशन जानकारी आधिकारिक Zerobriks प्रक्रिया से जांची जानी चाहिए। अधिकृत रिकॉर्ड के बिना मैं किसी प्रॉपर्टी या मालिक का वेरिफिकेशन स्टेटस कन्फर्म नहीं कर सकता। आप मालिक के वेरिफिकेशन के बारे में पूछ रहे हैं या प्रॉपर्टी के?",
//     "प्रॉपर्टी आणि मालकाची पडताळणी अधिकृत Zerobriks प्रक्रियेद्वारे तपासली पाहिजे. अधिकृत नोंदींशिवाय मी विशिष्ट प्रॉपर्टी किंवा मालकाची पडताळणी स्थिती निश्चित करू शकत नाही. तुम्ही मालकाच्या पडताळणीबद्दल विचारत आहात की प्रॉपर्टीच्या?"
//   );

// const getSupportReply = (language: ZeraLanguage) =>
//   reply(
//     language,
//     "I can guide you with Zerobriks account, payment, refund and listing-related issues. Never share your password, OTP or card details in this chat. Live account lookup and support-ticket creation are not connected in this demo. Could you describe the issue you are facing?",
//     "मैं Zerobriks अकाउंट, पेमेंट, रिफंड और लिस्टिंग से जुड़ी समस्याओं में मदद कर सकता हूँ। इस चैट में अपना पासवर्ड, OTP या कार्ड की जानकारी साझा न करें। इस डेमो में लाइव अकाउंट जांच और सपोर्ट टिकट बनाने की सुविधा कनेक्ट नहीं है। कृपया अपनी समस्या बताएं।",
//     "मी Zerobriks अकाउंट, पेमेंट, रिफंड आणि लिस्टिंगशी संबंधित समस्यांमध्ये मार्गदर्शन करू शकतो. या चॅटमध्ये पासवर्ड, OTP किंवा कार्डची माहिती शेअर करू नका. या डेमोमध्ये लाईव्ह अकाउंट तपासणी आणि सपोर्ट तिकीट तयार करण्याची सुविधा जोडलेली नाही. कृपया तुमची समस्या सांगा."
//   );

// // --------------------------------------------------
// // ASSISTANCE RESPONSE
// // --------------------------------------------------

// function getAssistanceReply(language: ZeraLanguage) {
//   return reply(
//     language,
//     "Thank you for your time! 😊 I appreciate your interest in Zerobriks. I will get back to you with the required assistance and guide you through the next steps. Have a great day!",
//     "आपके समय के लिए धन्यवाद! 😊 Zerobriks में आपकी रुचि के लिए धन्यवाद। मैं आवश्यक सहायता के साथ आपसे दोबारा संपर्क करूंगा और आगे की प्रक्रिया में आपका मार्गदर्शन करूंगा। आपका दिन शुभ हो!",
//     "तुमच्या वेळेबद्दल धन्यवाद! 😊 Zerobriks मधील तुमच्या आवडीबद्दल आभारी आहे. आवश्यक मदतीसह मी तुमच्याशी पुन्हा संपर्क साधेन आणि पुढील प्रक्रियेत मार्गदर्शन करेन. तुमचा दिवस छान जावो!"
//   );
// }

// const getGreeting = (language: ZeraLanguage) =>
//   reply(
//     language,
//     "Hello! 👋 I'm ZERA AI, your Zerobriks property assistant. I can help you find a property, list your property, learn about Zerobriks or get assistance. What would you like to do?",
//     "नमस्ते! 👋 मैं ZERA AI हूँ, आपका Zerobriks प्रॉपर्टी असिस्टेंट। मैं प्रॉपर्टी खोजने, लिस्ट करने, Zerobriks के बारे में जानकारी देने और सहायता करने में मदद कर सकता हूँ। आप क्या करना चाहेंगे?",
//     "नमस्कार! 👋 मी ZERA AI आहे, तुमचा Zerobriks प्रॉपर्टी असिस्टंट. प्रॉपर्टी शोधणे, लिस्ट करणे, Zerobriks बद्दल माहिती आणि मदत मिळवण्यासाठी मी सहाय्य करू शकतो. तुम्हाला काय करायचे आहे?"
//   );

// const getDefaultReply = (language: ZeraLanguage) =>
//   reply(
//     language,
//     `I'm ZERA AI, the Zerobriks property assistant. I can help you with:

// 1. Find Property – rent or buy a property.
// 2. List Property – sell or rent out your property.
// 3. Learn Zerobriks – understand how it works, the owner-direct model, verification and membership.
// 4. Get Assistance – account, payment, refund or listing-related help.

// What would you like help with?`,
//     `मैं ZERA AI हूँ, Zerobriks का प्रॉपर्टी असिस्टेंट। मैं आपकी मदद इन विषयों में कर सकता हूँ:

// 1. प्रॉपर्टी खोजें – किराए पर लें या खरीदें।
// 2. प्रॉपर्टी लिस्ट करें – बेचें या किराए पर दें।
// 3. Zerobriks जानें – यह कैसे काम करता है, ओनर-डायरेक्ट मॉडल, वेरिफिकेशन और मेंबरशिप।
// 4. सहायता प्राप्त करें – अकाउंट, पेमेंट, रिफंड या लिस्टिंग से जुड़ी मदद।

// आप किस विषय में सहायता चाहते हैं?`,
//     `मी ZERA AI आहे, Zerobriks चा प्रॉपर्टी असिस्टंट. मी तुम्हाला या विषयांमध्ये मदत करू शकतो:

// 1. प्रॉपर्टी शोधा – भाड्याने घ्या किंवा खरेदी करा.
// 2. प्रॉपर्टी लिस्ट करा – विक्री करा किंवा भाड्याने द्या.
// 3. Zerobriks जाणून घ्या – ते कसे कार्य करते, ओनर-डायरेक्ट मॉडेल, पडताळणी आणि सदस्यत्व.
// 4. मदत मिळवा – अकाउंट, पेमेंट, रिफंड किंवा लिस्टिंगशी संबंधित मदत.

// तुम्हाला कोणत्या विषयात मदत हवी आहे?`
//   );

// // --------------------------------------------------
// // PUBLIC FUNCTIONS USED BY YOUR API ROUTE
// // --------------------------------------------------

// export function isPropertySearchConversation(
//   message: string,
//   history: ChatMessage[] = []
// ): boolean {
//   return detectIntent(message, history) === "property_search";
// }

// export function isOwnerListingConversation(
//   message: string,
//   history: ChatMessage[] = []
// ): boolean {
//   return detectIntent(message, history) === "list_property";
// }

// export function getDemoReply(
//   message: string,
//   history: ChatMessage[] = [],
//   language: ZeraLanguage = "English"
// ): string {
//   if (
//     /\b(i need assistance|need assistance|i need help|need help|customer support|talk to support|contact support)\b/i.test(
//       message
//     ) ||
//     /मदत हवी आहे|मला मदत पाहिजे|सहायता चाहिए|मुझे मदद चाहिए/.test(message)
//   ) {
//     return getAssistanceReply(language);
//   }

//   const intent = detectIntent(message, history);

//   switch (intent) {
//     case "property_search":
//       return getPropertyReply(message, history, language);

//     case "list_property":
//       return getOwnerReply(message, history, language);

//     case "learn":
//       return getLearnReply(language);

//     case "membership":
//       return getMembershipReply(language);

//     case "verification":
//       return getVerificationReply(language);

//     case "support":
//       return getSupportReply(language);

//     case "greeting":
//       return getGreeting(language);

//     default:
//       return getDefaultReply(language);
//   }
// }
