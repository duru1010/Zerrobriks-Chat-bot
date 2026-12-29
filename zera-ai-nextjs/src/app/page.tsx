
// // // // "use client";

// // // // import { FormEvent, useEffect, useRef, useState } from "react";

// // // // type Message = {
// // // //   id: string;
// // // //   role: "user" | "assistant";
// // // //   content: string;
// // // // };

// // // // type Language = "English" | "Hindi" | "Marathi";
// // // // type Step = "chat" | "name" | "email" | "mobile";

// // // // type Intent = {
// // // //   id: string;
// // // //   label: Record<Language, string>;
// // // //   prompt: string;
// // // //   icon: string;
// // // // };

// // // // const welcomeMessages: Record<Language, string> = {
// // // //   English:
// // // //     "Hello! 👋 Welcome to ZeroBriks. I'm ZERA AI, your digital property assistant. How can I help you with your property journey today?",
// // // //   Hindi:
// // // //     "नमस्ते! 👋 ZeroBriks में आपका स्वागत है। मैं ZERA AI हूँ, आपका डिजिटल प्रॉपर्टी असिस्टेंट। आज मैं आपकी प्रॉपर्टी की यात्रा में कैसे मदद कर सकता हूँ?",
// // // //   Marathi:
// // // //     "नमस्कार! 👋 ZeroBriks मध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा डिजिटल प्रॉपर्टी असिस्टंट. आज मी तुमच्या प्रॉपर्टीच्या प्रवासात कशी मदत करू शकतो?",
// // // // };

// // // // const translations = {
// // // //   English: {
// // // //     askCity: "Great! 😊 Which city are you interested in?",
// // // //     cityPlaceholder: "Enter your city...",
// // // //     afterCity: (city: string) =>
// // // //       `Thank you! I can help you explore relevant properties and services in ${city}. What kind of property are you looking for?`,
// // // //     askName:
// // // //       "I'd be happy to help you with that! Before proceeding, may I have your full name?",
// // // //     askEmail: "Thank you! 😊 Please share your email address.",
// // // //     askMobile: "Great! 😊 Please share your 10-digit mobile number.",
// // // //     invalidName: "Please enter a valid full name.",
// // // //     invalidEmail: "Please enter a valid email address.",
// // // //     invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
// // // //     saved: (name: string) =>
// // // //       `Thank you, ${name}! 😊 Your details have been saved. You can continue chatting with me.`,
// // // //     saveError: "Unable to save your details. Please try again.",
// // // //     status: "Your digital property assistant",
// // // //     placeholder: "Type your requirement...",
// // // //     namePlaceholder: "Enter your full name...",
// // // //     emailPlaceholder: "Enter your email address...",
// // // //     mobilePlaceholder: "Enter your 10-digit mobile number...",
// // // //     footer: "AI can make mistakes. Verify important information.",
// // // //     launcher: "Chat with ZeroBriks",
// // // //     assistant: "ZeroBriks Property Assistant",
// // // //     typing: "Customer is typing",
// // // //     powered: "POWERED BY ZEROBRIKS",
// // // //     start: "START OF CONVERSATION",
// // // //     choose: "How can I help you today?",
// // // //     suggestions: [
// // // //       "2 BHK for rent",
// // // //       "I want to buy a property",
// // // //       "I want to sell my property",
// // // //     ],
// // // //     error: "Something went wrong. Please try again.",
// // // //   },
// // // //   Hindi: {
// // // //     askCity: "बहुत अच्छा! 😊 आप किस शहर में प्रॉपर्टी ढूँढ रहे हैं?",
// // // //     cityPlaceholder: "अपने शहर का नाम लिखें...",
// // // //     afterCity: (city: string) =>
// // // //       `धन्यवाद! मैं ${city} में आपके लिए उपयुक्त प्रॉपर्टी और सेवाएँ खोजने में मदद कर सकता हूँ। आप किस प्रकार की प्रॉपर्टी चाहते हैं?`,
// // // //     askName: "आगे बढ़ने से पहले कृपया अपना पूरा नाम बताएं।",
// // // //     askEmail: "धन्यवाद! 😊 कृपया अपना ईमेल एड्रेस बताएं।",
// // // //     askMobile: "बहुत अच्छा! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर बताएं।",
// // // //     invalidName: "कृपया अपना सही पूरा नाम दर्ज करें।",
// // // //     invalidEmail: "कृपया सही ईमेल एड्रेस दर्ज करें।",
// // // //     invalidMobile: "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
// // // //     saved: (name: string) =>
// // // //       `धन्यवाद ${name}! 😊 आपकी जानकारी सेव हो गई है। आप मुझसे बातचीत जारी रख सकते हैं।`,
// // // //     saveError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
// // // //     status: "आपका डिजिटल प्रॉपर्टी असिस्टेंट",
// // // //     placeholder: "अपनी आवश्यकता लिखें...",
// // // //     namePlaceholder: "अपना पूरा नाम लिखें...",
// // // //     emailPlaceholder: "अपना ईमेल एड्रेस लिखें...",
// // // //     mobilePlaceholder: "10 अंकों का मोबाइल नंबर लिखें...",
// // // //     footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
// // // //     launcher: "ZERA AI से चैट करें",
// // // //     assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
// // // //     typing: "ग्राहक टाइप कर रहा है",
// // // //     powered: "POWERED BY ZEROBRIKS",
// // // //     start: "बातचीत की शुरुआत",
// // // //     choose: "आज मैं आपकी क्या मदद कर सकता हूँ?",
// // // //     suggestions: [
// // // //       "2 BHK किराए पर चाहिए",
// // // //       "मुझे प्रॉपर्टी खरीदनी है",
// // // //       "मुझे प्रॉपर्टी बेचनी है",
// // // //     ],
// // // //     error: "कुछ गलत हुआ। कृपया दोबारा प्रयास करें।",
// // // //   },
// // // //   Marathi: {
// // // //     askCity: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
// // // //     cityPlaceholder: "तुमच्या शहराचे नाव टाका...",
// // // //     afterCity: (city: string) =>
// // // //       `धन्यवाद! मी ${city} मधील योग्य प्रॉपर्टी आणि सेवांबद्दल मदत करू शकतो. तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे?`,
// // // //     askName: "पुढे जाण्यापूर्वी कृपया तुमचे पूर्ण नाव सांगा.",
// // // //     askEmail: "धन्यवाद! 😊 कृपया तुमचा ईमेल अ‍ॅड्रेस सांगा.",
// // // //     askMobile: "छान! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर सांगा.",
// // // //     invalidName: "कृपया तुमचे योग्य पूर्ण नाव टाका.",
// // // //     invalidEmail: "कृपया योग्य ईमेल अ‍ॅड्रेस टाका.",
// // // //     invalidMobile: "कृपया योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
// // // //     saved: (name: string) =>
// // // //       `धन्यवाद ${name}! 😊 तुमची माहिती सेव्ह झाली आहे. तुम्ही माझ्याशी संवाद सुरू ठेवू शकता.`,
// // // //     saveError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
// // // //     status: "तुमचा डिजिटल प्रॉपर्टी असिस्टंट",
// // // //     placeholder: "तुमची गरज लिहा...",
// // // //     namePlaceholder: "तुमचे पूर्ण नाव टाका...",
// // // //     emailPlaceholder: "तुमचा ईमेल अ‍ॅड्रेस टाका...",
// // // //     mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
// // // //     footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
// // // //     launcher: "ZERA AI शी चॅट करा",
// // // //     assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
// // // //     typing: "ग्राहक टाइप करत आहे",
// // // //     powered: "POWERED BY ZEROBRIKS",
// // // //     start: "संवादाची सुरुवात",
// // // //     choose: "आज मी तुम्हाला कशी मदत करू शकतो?",
// // // //     suggestions: [
// // // //       "2 BHK भाड्याने हवे आहे",
// // // //       "मला प्रॉपर्टी खरेदी करायची आहे",
// // // //       "मला प्रॉपर्टी विकायची आहे",
// // // //     ],
// // // //     error: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
// // // //   },
// // // // };

// // // // const intents: Intent[] = [
// // // //   {
// // // //     id: "buy",
// // // //     label: {
// // // //       English: "Buy Property",
// // // //       Hindi: "प्रॉपर्टी खरीदें",
// // // //       Marathi: "प्रॉपर्टी खरेदी करा",
// // // //     },
// // // //     prompt: "Buy Property",
// // // //     icon: "⌂",
// // // //   },
// // // //   {
// // // //     id: "rent",
// // // //     label: {
// // // //       English: "Rent Property",
// // // //       Hindi: "प्रॉपर्टी किराए पर लें",
// // // //       Marathi: "प्रॉपर्टी भाड्याने घ्या",
// // // //     },
// // // //     prompt: "Rent Property",
// // // //     icon: "⌕",
// // // //   },
// // // //   {
// // // //     id: "sell",
// // // //     label: {
// // // //       English: "Sell Property",
// // // //       Hindi: "प्रॉपर्टी बेचें",
// // // //       Marathi: "प्रॉपर्टी विक्री करा",
// // // //     },
// // // //     prompt: "Sell Property",
// // // //     icon: "↗",
// // // //   },
// // // //   {
// // // //     id: "rent-out",
// // // //     label: {
// // // //       English: "Rent Out Property",
// // // //       Hindi: "प्रॉपर्टी किराए पर दें",
// // // //       Marathi: "प्रॉपर्टी भाड्याने द्या",
// // // //     },
// // // //     prompt: "Rent Out Property",
// // // //     icon: "⌂",
// // // //   },
// // // //   {
// // // //     id: "find-pg",
// // // //     label: {
// // // //       English: "Find PG or Hostel",
// // // //       Hindi: "PG या हॉस्टल खोजें",
// // // //       Marathi: "PG किंवा हॉस्टेल शोधा",
// // // //     },
// // // //     prompt: "Find PG or Hostel",
// // // //     icon: "⌂",
// // // //   },
// // // //   {
// // // //     id: "list-pg",
// // // //     label: {
// // // //       English: "List PG or Hostel",
// // // //       Hindi: "PG या हॉस्टल लिस्ट करें",
// // // //       Marathi: "PG किंवा हॉस्टेल लिस्ट करा",
// // // //     },
// // // //     prompt: "List PG or Hostel",
// // // //     icon: "＋",
// // // //   },
// // // //   {
// // // //     id: "new-project",
// // // //     label: {
// // // //       English: "List New Project",
// // // //       Hindi: "नया प्रोजेक्ट लिस्ट करें",
// // // //       Marathi: "नवीन प्रोजेक्ट लिस्ट करा",
// // // //     },
// // // //     prompt: "List New Project",
// // // //     icon: "▦",
// // // //   },
// // // //   {
// // // //     id: "explore",
// // // //     label: {
// // // //       English: "Just Exploring",
// // // //       Hindi: "बस जानकारी देख रहा हूँ",
// // // //       Marathi: "फक्त माहिती घेत आहे",
// // // //     },
// // // //     prompt: "Just Exploring",
// // // //     icon: "✦",
// // // //   },
// // // // ];

// // // // function makeMessage(
// // // //   role: Message["role"],
// // // //   content: string
// // // // ): Message {
// // // //   return {
// // // //     id: crypto.randomUUID(),
// // // //     role,
// // // //     content,
// // // //   };
// // // // }

// // // // export default function Home() {
// // // //   const [open, setOpen] = useState(false);
// // // //   const [language, setLanguage] = useState<Language>("English");

// // // //   const [messages, setMessages] = useState<Message[]>([
// // // //     {
// // // //       id: "welcome",
// // // //       role: "assistant",
// // // //       content: welcomeMessages.English,
// // // //     },
// // // //   ]);

// // // //   const [input, setInput] = useState("");
// // // //   const [loading, setLoading] = useState(false);
// // // //   const [mode, setMode] = useState<"demo" | "ai">("demo");

// // // //   const [step, setStep] = useState<Step>("chat");
// // // //   const [showIntents, setShowIntents] = useState(true);
// // // //   const [awaitingCity, setAwaitingCity] = useState(false);

// // // //   const [selectedIntent, setSelectedIntent] = useState("");
// // // //   const [selectedCity, setSelectedCity] = useState("");

// // // //   const [sessionId, setSessionId] = useState("");
// // // //   const [customerId, setCustomerId] = useState("");

// // // //   const [customerName, setCustomerName] = useState("");
// // // //   const [customerEmail, setCustomerEmail] = useState("");
// // // //   const [customerMobile, setCustomerMobile] = useState("");

// // // //   const [isCustomerTyping, setIsCustomerTyping] = useState(false);

// // // //   const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
// // // //     null
// // // //   );
// // // //   const bottomRef = useRef<HTMLDivElement>(null);

// // // //   const t = translations[language];

// // // //   useEffect(() => {
// // // //     setSessionId(crypto.randomUUID());
// // // //   }, []);

// // // //   useEffect(() => {
// // // //     return () => {
// // // //       if (typingTimeoutRef.current) {
// // // //         clearTimeout(typingTimeoutRef.current);
// // // //       }
// // // //     };
// // // //   }, []);

// // // //   useEffect(() => {
// // // //     if (open) {
// // // //       bottomRef.current?.scrollIntoView({
// // // //         behavior: "smooth",
// // // //       });
// // // //     }
// // // //   }, [messages, loading, open, step, showIntents]);

// // // //   function clearTyping() {
// // // //     if (typingTimeoutRef.current) {
// // // //       clearTimeout(typingTimeoutRef.current);
// // // //       typingTimeoutRef.current = null;
// // // //     }

// // // //     setIsCustomerTyping(false);
// // // //   }

// // // //   function handleInputChange(value: string) {
// // // //     setInput(value);

// // // //     if (typingTimeoutRef.current) {
// // // //       clearTimeout(typingTimeoutRef.current);
// // // //     }

// // // //     if (value.trim() && !loading) {
// // // //       setIsCustomerTyping(true);

// // // //       typingTimeoutRef.current = setTimeout(() => {
// // // //         setIsCustomerTyping(false);
// // // //       }, 1500);
// // // //     } else {
// // // //       setIsCustomerTyping(false);
// // // //     }
// // // //   }

// // // //   function changeLanguage(nextLanguage: Language) {
// // // //     setLanguage(nextLanguage);

// // // //     setMessages((current) => {
// // // //       if (
// // // //         current.length === 1 &&
// // // //         current[0].id === "welcome"
// // // //       ) {
// // // //         return [
// // // //           {
// // // //             ...current[0],
// // // //             content: welcomeMessages[nextLanguage],
// // // //           },
// // // //         ];
// // // //       }

// // // //       return current;
// // // //     });
// // // //   }

// // // //   function chooseIntent(intent: Intent) {
// // // //     if (loading || step !== "chat") return;

// // // //     clearTyping();

// // // //     setSelectedIntent(intent.prompt);
// // // //     setAwaitingCity(true);
// // // //     setShowIntents(false);

// // // //     setMessages((current) => [
// // // //       ...current,
// // // //       makeMessage("user", intent.label[language]),
// // // //       makeMessage("assistant", t.askCity),
// // // //     ]);
// // // //   }

// // // //   async function saveCustomer(
// // // //     finalName: string,
// // // //     finalEmail: string,
// // // //     finalMobile: string,
// // // //     conversationMessages: Message[]
// // // //   ) {
// // // //     if (!sessionId) {
// // // //       throw new Error("Please wait a moment and try again.");
// // // //     }

// // // //     setLoading(true);

// // // //     const safeMessages = conversationMessages
// // // //       .filter((message) => {
// // // //         if (message.role !== "user") return true;

// // // //         const content = message.content.trim();

// // // //         return (
// // // //           content !== finalName &&
// // // //           content.toLowerCase() !== finalEmail.toLowerCase() &&
// // // //           content.replace(/\D/g, "") !== finalMobile
// // // //         );
// // // //       })
// // // //       .map(({ role, content }) => ({
// // // //         role,
// // // //         content,
// // // //       }));

// // // //     try {
// // // //       const response = await fetch("/api/customer", {
// // // //         method: "POST",
// // // //         headers: {
// // // //           "Content-Type": "application/json",
// // // //         },
// // // //         body: JSON.stringify({
// // // //           sessionId,
// // // //           name: finalName,
// // // //           email: finalEmail,
// // // //           mobile: finalMobile,
// // // //           language,
// // // //           messages: safeMessages,
// // // //         }),
// // // //       });

// // // //       const data = await response.json();

// // // //       if (!response.ok || !data.success || !data.customerId) {
// // // //         throw new Error(data.error || t.saveError);
// // // //       }

// // // //       setCustomerId(data.customerId);
// // // //       setMessages((current) => [
// // // //         ...current,
// // // //         makeMessage("assistant", t.saved(finalName)),
// // // //       ]);

// // // //       setStep("chat");
// // // //     } catch (error) {
// // // //       console.error("Customer registration error:", error);

// // // //       setMessages((current) => [
// // // //         ...current,
// // // //         makeMessage(
// // // //           "assistant",
// // // //           error instanceof Error ? error.message : t.saveError
// // // //         ),
// // // //       ]);

// // // //       // Keep the user on the mobile step so they can retry.
// // // //       setStep("mobile");
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //   }

// // // //   async function send(rawText: string) {
// // // //     const value = rawText.trim();

// // // //     if (!value || loading) return;

// // // //     clearTyping();
// // // //     setInput("");

// // // //     const userMessage = makeMessage("user", value);
// // // //     const nextMessages = [...messages, userMessage];

// // // //     setMessages(nextMessages);

// // // //     // Collect name only when the backend requests contact details.
// // // //     if (step === "name") {
// // // //       if (value.length < 2 || /^\d+$/.test(value)) {
// // // //         setMessages([
// // // //           ...nextMessages,
// // // //           makeMessage("assistant", t.invalidName),
// // // //         ]);
// // // //         return;
// // // //       }

// // // //       setCustomerName(value);

// // // //       setMessages([
// // // //         ...nextMessages,
// // // //         makeMessage("assistant", t.askEmail),
// // // //       ]);

// // // //       setStep("email");
// // // //       return;
// // // //     }

// // // //     if (step === "email") {
// // // //       const cleanEmail = value.toLowerCase();

// // // //       if (
// // // //         !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
// // // //         cleanEmail.length > 254
// // // //       ) {
// // // //         setMessages([
// // // //           ...nextMessages,
// // // //           makeMessage("assistant", t.invalidEmail),
// // // //         ]);
// // // //         return;
// // // //       }

// // // //       setCustomerEmail(cleanEmail);

// // // //       setMessages([
// // // //         ...nextMessages,
// // // //         makeMessage("assistant", t.askMobile),
// // // //       ]);

// // // //       setStep("mobile");
// // // //       return;
// // // //     }

// // // //     if (step === "mobile") {
// // // //       const cleanMobile = value.replace(/\D/g, "");

// // // //       if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
// // // //         setMessages([
// // // //           ...nextMessages,
// // // //           makeMessage("assistant", t.invalidMobile),
// // // //         ]);
// // // //         return;
// // // //       }

// // // //       setCustomerMobile(cleanMobile);

// // // //       await saveCustomer(
// // // //         customerName,
// // // //         customerEmail,
// // // //         cleanMobile,
// // // //         nextMessages
// // // //       );

// // // //       return;
// // // //     }

// // // //     // The customer chooses an intent first, then provides a city.
// // // //     // Send both pieces of information to the backend.
// // // //     let apiMessage = value;

// // // //     if (awaitingCity) {
// // // //       setSelectedCity(value);
// // // //       setAwaitingCity(false);

// // // //       apiMessage =
// // // //         `Customer intent: ${selectedIntent}. ` +
// // // //         `Interested city: ${value}. ` +
// // // //         `Continue the property assistance conversation by asking ` +
// // // //         `the next relevant requirement question.`;

// // // //       setMessages([
// // // //         ...nextMessages,
// // // //         makeMessage("assistant", t.afterCity(value)),
// // // //       ]);
// // // //     }

// // // //     setShowIntents(false);
// // // //     setLoading(true);

// // // //     try {
// // // //       if (!sessionId) {
// // // //         throw new Error("Please wait a moment and try again.");
// // // //       }

// // // //       const history = messages
// // // //         .slice(-20)
// // // //         .map(({ role, content }) => ({
// // // //           role,
// // // //           content,
// // // //         }));

// // // //       const response = await fetch("/api/chat", {
// // // //         method: "POST",
// // // //         headers: {
// // // //           "Content-Type": "application/json",
// // // //         },
// // // //         body: JSON.stringify({
// // // //           message: apiMessage,
// // // //           history,
// // // //           language,
// // // //           sessionId,
// // // //           ...(customerId ? { customerId } : {}),
// // // //           intent: selectedIntent || undefined,
// // // //           city: awaitingCity ? value : selectedCity || undefined,
// // // //         }),
// // // //       });

// // // //       const data = await response.json();

// // // //       if (!response.ok || !data.success) {
// // // //         throw new Error(data.error || t.error);
// // // //       }

// // // //       setMode(data.mode || "demo");

// // // //       if (data.reply) {
// // // //         setMessages((current) => [
// // // //           ...current,
// // // //           makeMessage("assistant", data.reply),
// // // //         ]);
// // // //       }

// // // //       // The backend decides when contact information is required.
// // // //       if (data.collectContact && !customerId) {
// // // //         setMessages((current) => [
// // // //           ...current,
// // // //           makeMessage("assistant", t.askName),
// // // //         ]);

// // // //         setStep("name");
// // // //       }
// // // //     } catch (error) {
// // // //       console.error("Chat API error:", error);

// // // //       setMessages((current) => [
// // // //         ...current,
// // // //         makeMessage(
// // // //           "assistant",
// // // //           error instanceof Error ? error.message : t.error
// // // //         ),
// // // //       ]);
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //   }

// // // //   function submit(event: FormEvent<HTMLFormElement>) {
// // // //     event.preventDefault();
// // // //     void send(input);
// // // //   }

// // // //   function restart() {
// // // //     clearTyping();

// // // //     setSessionId(crypto.randomUUID());
// // // //     setCustomerId("");

// // // //     setCustomerName("");
// // // //     setCustomerEmail("");
// // // //     setCustomerMobile("");

// // // //     setSelectedIntent("");
// // // //     setSelectedCity("");

// // // //     setAwaitingCity(false);
// // // //     setShowIntents(true);
// // // //     setStep("chat");

// // // //     setMode("demo");
// // // //     setInput("");

// // // //     setMessages([
// // // //       {
// // // //         id: "welcome",
// // // //         role: "assistant",
// // // //         content: welcomeMessages[language],
// // // //       },
// // // //     ]);
// // // //   }

// // // //   const placeholder =
// // // //     step === "name"
// // // //       ? t.namePlaceholder
// // // //       : step === "email"
// // // //         ? t.emailPlaceholder
// // // //         : step === "mobile"
// // // //           ? t.mobilePlaceholder
// // // //           : awaitingCity
// // // //             ? t.cityPlaceholder
// // // //             : t.placeholder;

// // // //   return (
// // // //     <main className="widget-demo-page">
// // // //       <div className="widget-note">
// // // //         <span className="note-mark">Z</span>
// // // //       </div>

// // // //       {open && (
// // // //         <section className="zera-widget" aria-label="ZERA AI chat window">
// // // //           <header className="widget-header">
// // // //             <div className="widget-avatar">
// // // //               ✦<i />
// // // //             </div>

// // // //             <div className="widget-title">
// // // //               <strong>ZeroBriks AI</strong>
// // // //               <span>
// // // //                 <i /> {t.assistant}
// // // //               </span>
// // // //             </div>

// // // //             <div className="widget-controls">
// // // //               <label className="sr-only" htmlFor="zera-language">
// // // //                 Chat language
// // // //               </label>

// // // //               <select
// // // //                 id="zera-language"
// // // //                 value={language}
// // // //                 onChange={(event) =>
// // // //                   changeLanguage(event.target.value as Language)
// // // //                 }
// // // //                 aria-label="Select language"
// // // //               >
// // // //                 <option value="English">English</option>
// // // //                 <option value="Hindi">हिन्दी</option>
// // // //                 <option value="Marathi">मराठी</option>
// // // //               </select>

// // // //               <button
// // // //                 type="button"
// // // //                 onClick={restart}
// // // //                 title="Restart chat"
// // // //                 aria-label="Restart chat"
// // // //               >
// // // //                 ↻
// // // //               </button>

// // // //               <button
// // // //                 type="button"
// // // //                 onClick={() => setOpen(false)}
// // // //                 title="Close chat"
// // // //                 aria-label="Close chat"
// // // //               >
// // // //                 ×
// // // //               </button>
// // // //             </div>
// // // //           </header>

// // // //           <div className="widget-status">
// // // //             <span>◇</span>
// // // //             {t.status}
// // // //             <b>{mode === "ai" ? "AI" : "DEMO"}</b>
// // // //           </div>

// // // //           <div className="widget-messages" aria-live="polite">
// // // //             <div className="widget-date">{t.start}</div>

// // // //             {messages.map((message, index) => (
// // // //               <div
// // // //                 key={message.id}
// // // //                 className={`widget-message ${message.role}`}
// // // //               >
// // // //                 {message.role === "assistant" && (
// // // //                   <div className="widget-mini-avatar">✦</div>
// // // //                 )}

// // // //                 <div className="widget-message-body">
// // // //                   <div className="widget-bubble">{message.content}</div>

// // // //                   <small>
// // // //                     {message.role === "assistant" ? "ZERA AI" : "YOU"}
// // // //                     {index === 0 ? " · JUST NOW" : ""}
// // // //                   </small>
// // // //                 </div>
// // // //               </div>
// // // //             ))}

// // // //             {showIntents && step === "chat" && (
// // // //               <div className="widget-quick-actions">
// // // //                 <p>{t.choose}</p>

// // // //                 {intents.map((intent) => (
// // // //                   <button
// // // //                     type="button"
// // // //                     key={intent.id}
// // // //                     onClick={() => chooseIntent(intent)}
// // // //                     disabled={loading}
// // // //                   >
// // // //                     <span>{intent.icon}</span>
// // // //                     <b>{intent.label[language]}</b>
// // // //                     <i>›</i>
// // // //                   </button>
// // // //                 ))}
// // // //               </div>
// // // //             )}

// // // //             {loading && (
// // // //               <div className="widget-message assistant">
// // // //                 <div className="widget-mini-avatar">✦</div>
// // // //                 <div className="widget-typing">
// // // //                   <i />
// // // //                   <i />
// // // //                   <i />
// // // //                 </div>
// // // //               </div>
// // // //             )}

// // // //             <div ref={bottomRef} />
// // // //           </div>

// // // //           {step === "chat" && !showIntents && !awaitingCity && (
// // // //             <div className="widget-suggestions">
// // // //               {t.suggestions.map((suggestion) => (
// // // //                 <button
// // // //                   type="button"
// // // //                   key={suggestion}
// // // //                   onClick={() => void send(suggestion)}
// // // //                   disabled={loading}
// // // //                 >
// // // //                   {suggestion}
// // // //                 </button>
// // // //               ))}
// // // //             </div>
// // // //           )}

// // // //           {isCustomerTyping && !loading && (
// // // //             <div className="customer-typing" aria-live="polite">
// // // //               <span>{t.typing}</span>

// // // //               <div className="customer-typing-dots">
// // // //                 <span />
// // // //                 <span />
// // // //                 <span />
// // // //               </div>
// // // //             </div>
// // // //           )}

// // // //           <form className="widget-composer" onSubmit={submit}>
// // // //             <input
// // // //               value={input}
// // // //               onChange={(event) => handleInputChange(event.target.value)}
// // // //               placeholder={placeholder}
// // // //               aria-label="Type your message"
// // // //               maxLength={
// // // //                 step === "mobile"
// // // //                   ? 10
// // // //                   : step === "email"
// // // //                     ? 254
// // // //                     : 4000
// // // //               }
// // // //               type={
// // // //                 step === "mobile"
// // // //                   ? "tel"
// // // //                   : step === "email"
// // // //                     ? "email"
// // // //                     : "text"
// // // //               }
// // // //               disabled={loading}
// // // //             />

// // // //             <button
// // // //               type="submit"
// // // //               disabled={!input.trim() || loading}
// // // //               aria-label="Send message"
// // // //             >
// // // //               ➤
// // // //             </button>
// // // //           </form>

// // // //           <footer className="widget-footer">
// // // //             <span>{t.footer}</span>
// // // //             <b>{t.powered}</b>
// // // //           </footer>
// // // //         </section>
// // // //       )}

// // // //       <button
// // // //         type="button"
// // // //         className={`zera-launcher ${open ? "launcher-open" : ""}`}
// // // //         onClick={() => setOpen((value) => !value)}
// // // //         aria-label={
// // // //           open ? "Close ZeroBriks AI chat" : "Open ZeroBriks AI chat"
// // // //         }
// // // //       >
// // // //         {open ? (
// // // //           <span className="launcher-close">×</span>
// // // //         ) : (
// // // //           <>
// // // //             <span className="launcher-spark">✦</span>
// // // //             <span className="launcher-label">{t.launcher}</span>
// // // //             <span className="launcher-pulse" />
// // // //           </>
// // // //         )}
// // // //       </button>
// // // //     </main>
// // // //   );
// // // // }



// // // "use client";

// // // import { FormEvent, useEffect, useRef, useState } from "react";

// // // type Message = {
// // //   id: string;
// // //   role: "user" | "assistant";
// // //   content: string;
// // // };

// // // type Language = "English" | "Hindi" | "Marathi";

// // // type SpeechRecognitionResultEvent = {
// // //   results: ArrayLike<ArrayLike<{ transcript: string }>>;
// // // };

// // // type SpeechRecognitionInstance = {
// // //   lang: string;
// // //   continuous: boolean;
// // //   interimResults: boolean;
// // //   onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
// // //   onerror: (() => void) | null;
// // //   onend: (() => void) | null;
// // //   start: () => void;
// // //   stop: () => void;
// // // };

// // // type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
// // // type Step = "chat" | "name" | "email" | "mobile";

// // // type Intent = {
// // //   id: string;
// // //   label: Record<Language, string>;
// // //   prompt: string;
// // //   icon: string;
// // // };

// // // const welcomeMessages: Record<Language, string> = {
// // //   English:
// // //     "Hello! 👋 Welcome to ZeroBriks. I'm ZERA AI, your digital property assistant. How can I help you with your property journey today?",
// // //   Hindi:
// // //     "नमस्ते! 👋 ZeroBriks में आपका स्वागत है। मैं ZERA AI हूँ, आपका डिजिटल प्रॉपर्टी असिस्टेंट। आज मैं आपकी प्रॉपर्टी की यात्रा में कैसे मदद कर सकता हूँ?",
// // //   Marathi:
// // //     "नमस्कार! 👋 ZeroBriks मध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा डिजिटल प्रॉपर्टी असिस्टंट. आज मी तुमच्या प्रॉपर्टीच्या प्रवासात कशी मदत करू शकतो?",
// // // };

// // // const translations = {
// // //   English: {
// // //     askCity: "Great! 😊 Which city are you interested in?",
// // //     cityPlaceholder: "Enter your city...",
// // //     afterCity: (city: string) =>
// // //       `Thank you! I can help you explore relevant properties and services in ${city}. What kind of property are you looking for?`,
// // //     askName:
// // //       "I'd be happy to help you with that! Before proceeding, may I have your full name?",
// // //     askEmail: "Thank you! 😊 Please share your email address.",
// // //     askMobile: "Great! 😊 Please share your 10-digit mobile number.",
// // //     invalidName: "Please enter a valid full name.",
// // //     invalidEmail: "Please enter a valid email address.",
// // //     invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
// // //     saved: (name: string) =>
// // //       `Thank you, ${name}! 😊 Your details have been saved. You can continue chatting with me.`,
// // //     saveError: "Unable to save your details. Please try again.",
// // //     status: "Your digital property assistant",
// // //     placeholder: "Type your requirement...",
// // //     namePlaceholder: "Enter your full name...",
// // //     emailPlaceholder: "Enter your email address...",
// // //     mobilePlaceholder: "Enter your 10-digit mobile number...",
// // //     footer: "AI can make mistakes. Verify important information.",
// // //     launcher: "Chat with ZeroBriks",
// // //     assistant: "ZeroBriks Property Assistant",
// // //     typing: "Customer is typing",
// // //     powered: "POWERED BY ZEROBRIKS",
// // //     start: "START OF CONVERSATION",
// // //     choose: "How can I help you today?",
// // //     suggestions: [
// // //       "2 BHK for rent",
// // //       "I want to buy a property",
// // //     ],
// // //     error: "Something went wrong. Please try again.",
// // //   },
// // //   Hindi: {
// // //     askCity: "बहुत अच्छा! 😊 आप किस शहर में प्रॉपर्टी ढूँढ रहे हैं?",
// // //     cityPlaceholder: "अपने शहर का नाम लिखें...",
// // //     afterCity: (city: string) =>
// // //       `धन्यवाद! मैं ${city} में आपके लिए उपयुक्त प्रॉपर्टी और सेवाएँ खोजने में मदद कर सकता हूँ। आप किस प्रकार की प्रॉपर्टी चाहते हैं?`,
// // //     askName: "आगे बढ़ने से पहले कृपया अपना पूरा नाम बताएं।",
// // //     askEmail: "धन्यवाद! 😊 कृपया अपना ईमेल एड्रेस बताएं।",
// // //     askMobile: "बहुत अच्छा! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर बताएं।",
// // //     invalidName: "कृपया अपना सही पूरा नाम दर्ज करें।",
// // //     invalidEmail: "कृपया सही ईमेल एड्रेस दर्ज करें।",
// // //     invalidMobile: "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
// // //     saved: (name: string) =>
// // //       `धन्यवाद ${name}! 😊 आपकी जानकारी सेव हो गई है। आप मुझसे बातचीत जारी रख सकते हैं।`,
// // //     saveError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
// // //     status: "आपका डिजिटल प्रॉपर्टी असिस्टेंट",
// // //     placeholder: "अपनी आवश्यकता लिखें...",
// // //     namePlaceholder: "अपना पूरा नाम लिखें...",
// // //     emailPlaceholder: "अपना ईमेल एड्रेस लिखें...",
// // //     mobilePlaceholder: "10 अंकों का मोबाइल नंबर लिखें...",
// // //     footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
// // //     launcher: "ZERA AI से चैट करें",
// // //     assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
// // //     typing: "ग्राहक टाइप कर रहा है",
// // //     powered: "POWERED BY ZEROBRIKS",
// // //     start: "बातचीत की शुरुआत",
// // //     choose: "आज मैं आपकी क्या मदद कर सकता हूँ?",
// // //     suggestions: [
// // //       "2 BHK किराए पर चाहिए",
// // //       "मुझे प्रॉपर्टी खरीदनी है",
// // //     ],
// // //     error: "कुछ गलत हुआ। कृपया दोबारा प्रयास करें।",
// // //   },
// // //   Marathi: {
// // //     askCity: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
// // //     cityPlaceholder: "तुमच्या शहराचे नाव टाका...",
// // //     afterCity: (city: string) =>
// // //       `धन्यवाद! मी ${city} मधील योग्य प्रॉपर्टी आणि सेवांबद्दल मदत करू शकतो. तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे?`,
// // //     askName: "पुढे जाण्यापूर्वी कृपया तुमचे पूर्ण नाव सांगा.",
// // //     askEmail: "धन्यवाद! 😊 कृपया तुमचा ईमेल अ‍ॅड्रेस सांगा.",
// // //     askMobile: "छान! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर सांगा.",
// // //     invalidName: "कृपया तुमचे योग्य पूर्ण नाव टाका.",
// // //     invalidEmail: "कृपया योग्य ईमेल अ‍ॅड्रेस टाका.",
// // //     invalidMobile: "कृपया योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
// // //     saved: (name: string) =>
// // //       `धन्यवाद ${name}! 😊 तुमची माहिती सेव्ह झाली आहे. तुम्ही माझ्याशी संवाद सुरू ठेवू शकता.`,
// // //     saveError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
// // //     status: "तुमचा डिजिटल प्रॉपर्टी असिस्टंट",
// // //     placeholder: "तुमची गरज लिहा...",
// // //     namePlaceholder: "तुमचे पूर्ण नाव टाका...",
// // //     emailPlaceholder: "तुमचा ईमेल अ‍ॅड्रेस टाका...",
// // //     mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
// // //     footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
// // //     launcher: "ZERA AI शी चॅट करा",
// // //     assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
// // //     typing: "ग्राहक टाइप करत आहे",
// // //     powered: "POWERED BY ZEROBRIKS",
// // //     start: "संवादाची सुरुवात",
// // //     choose: "आज मी तुम्हाला कशी मदत करू शकतो?",
// // //     suggestions: [
// // //       "2 BHK भाड्याने हवे आहे",
// // //       "मला प्रॉपर्टी खरेदी करायची आहे",
// // //     ],
// // //     error: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
// // //   },
// // // };

// // // const intents: Intent[] = [
// // //   {
// // //     id: "buy",
// // //     label: {
// // //       English: "Buy Property",
// // //       Hindi: "प्रॉपर्टी खरीदें",
// // //       Marathi: "प्रॉपर्टी खरेदी करा",
// // //     },
// // //     prompt: "Buy Property",
// // //     icon: "⌂",
// // //   },
// // //   {
// // //     id: "rent",
// // //     label: {
// // //       English: "Rent Property",
// // //       Hindi: "प्रॉपर्टी किराए पर लें",
// // //       Marathi: "प्रॉपर्टी भाड्याने घ्या",
// // //     },
// // //     prompt: "Rent Property",
// // //     icon: "⌕",
// // //   },
// // //   {
// // //     id: "rent-out",
// // //     label: {
// // //       English: "Rent Out Property",
// // //       Hindi: "प्रॉपर्टी किराए पर दें",
// // //       Marathi: "प्रॉपर्टी भाड्याने द्या",
// // //     },
// // //     prompt: "Rent Out Property",
// // //     icon: "⌂",
// // //   },
// // //   {
// // //     id: "find-pg",
// // //     label: {
// // //       English: "Find PG or Hostel",
// // //       Hindi: "PG या हॉस्टल खोजें",
// // //       Marathi: "PG किंवा हॉस्टेल शोधा",
// // //     },
// // //     prompt: "Find PG or Hostel",
// // //     icon: "⌂",
// // //   },
// // //   {
// // //     id: "list-pg",
// // //     label: {
// // //       English: "List PG or Hostel",
// // //       Hindi: "PG या हॉस्टल लिस्ट करें",
// // //       Marathi: "PG किंवा हॉस्टेल लिस्ट करा",
// // //     },
// // //     prompt: "List PG or Hostel",
// // //     icon: "＋",
// // //   },
// // //   {
// // //     id: "new-project",
// // //     label: {
// // //       English: "List New Project",
// // //       Hindi: "नया प्रोजेक्ट लिस्ट करें",
// // //       Marathi: "नवीन प्रोजेक्ट लिस्ट करा",
// // //     },
// // //     prompt: "List New Project",
// // //     icon: "▦",
// // //   },
// // //   {
// // //     id: "explore",
// // //     label: {
// // //       English: "Just Exploring",
// // //       Hindi: "बस जानकारी देख रहा हूँ",
// // //       Marathi: "फक्त माहिती घेत आहे",
// // //     },
// // //     prompt: "Just Exploring",
// // //     icon: "✦",
// // //   },
// // // ];

// // // function makeMessage(
// // //   role: Message["role"],
// // //   content: string
// // // ): Message {
// // //   return {
// // //     id: crypto.randomUUID(),
// // //     role,
// // //     content,
// // //   };
// // // }

// // // export default function Home() {
// // //   const [open, setOpen] = useState(false);
// // //   const [language, setLanguage] = useState<Language>("English");

// // //   const [messages, setMessages] = useState<Message[]>([
// // //     {
// // //       id: "welcome",
// // //       role: "assistant",
// // //       content: welcomeMessages.English,
// // //     },
// // //   ]);

// // //   const [input, setInput] = useState("");
// // //   const [loading, setLoading] = useState(false);
// // //   const [mode, setMode] = useState<"demo" | "ai">("demo");

// // //   const [step, setStep] = useState<Step>("chat");
// // //   const [showIntents, setShowIntents] = useState(true);
// // //   const [awaitingCity, setAwaitingCity] = useState(false);

// // //   const [selectedIntent, setSelectedIntent] = useState("");
// // //   const [selectedCity, setSelectedCity] = useState("");

// // //   const [sessionId, setSessionId] = useState("");
// // //   const [customerId, setCustomerId] = useState("");

// // //   const [customerName, setCustomerName] = useState("");
// // //   const [customerEmail, setCustomerEmail] = useState("");
// // //   const [customerMobile, setCustomerMobile] = useState("");

// // //   const [isCustomerTyping, setIsCustomerTyping] = useState(false);
// // //   const [isListening, setIsListening] = useState(false);
// // //   const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

// // //   const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
// // //     null
// // //   );
// // //   const bottomRef = useRef<HTMLDivElement>(null);

// // //   const t = translations[language];

// // //   useEffect(() => {
// // //     setSessionId(crypto.randomUUID());
// // //   }, []);

// // //   useEffect(() => {
// // //     return () => {
// // //       if (typingTimeoutRef.current) {
// // //         clearTimeout(typingTimeoutRef.current);
// // //       }

// // //       recognitionRef.current?.stop();

// // //       if (typeof window !== "undefined") {
// // //         window.speechSynthesis.cancel();
// // //       }
// // //     };
// // //   }, []);

// // //   useEffect(() => {
// // //     if (open) {
// // //       bottomRef.current?.scrollIntoView({
// // //         behavior: "smooth",
// // //       });
// // //     }
// // //   }, [messages, loading, open, step, showIntents]);

// // //   function clearTyping() {
// // //     if (typingTimeoutRef.current) {
// // //       clearTimeout(typingTimeoutRef.current);
// // //       typingTimeoutRef.current = null;
// // //     }

// // //     setIsCustomerTyping(false);
// // //   }

// // //   function handleInputChange(value: string) {
// // //     setInput(value);

// // //     if (typingTimeoutRef.current) {
// // //       clearTimeout(typingTimeoutRef.current);
// // //     }

// // //     if (value.trim() && !loading) {
// // //       setIsCustomerTyping(true);

// // //       typingTimeoutRef.current = setTimeout(() => {
// // //         setIsCustomerTyping(false);
// // //       }, 1500);
// // //     } else {
// // //       setIsCustomerTyping(false);
// // //     }
// // //   }

// // //   function changeLanguage(nextLanguage: Language) {
// // //     setLanguage(nextLanguage);

// // //     setMessages((current) => {
// // //       if (
// // //         current.length === 1 &&
// // //         current[0].id === "welcome"
// // //       ) {
// // //         return [
// // //           {
// // //             ...current[0],
// // //             content: welcomeMessages[nextLanguage],
// // //           },
// // //         ];
// // //       }

// // //       return current;
// // //     });
// // //   }

// // //   function chooseIntent(intent: Intent) {
// // //     if (loading || step !== "chat") return;

// // //     clearTyping();

// // //     setSelectedIntent(intent.prompt);
// // //     setAwaitingCity(true);
// // //     setShowIntents(false);

// // //     setMessages((current) => [
// // //       ...current,
// // //       makeMessage("user", intent.label[language]),
// // //       makeMessage("assistant", t.askCity),
// // //     ]);
// // //   }

// // //   async function saveCustomer(
// // //     finalName: string,
// // //     finalEmail: string,
// // //     finalMobile: string,
// // //     conversationMessages: Message[]
// // //   ) {
// // //     if (!sessionId) {
// // //       throw new Error("Please wait a moment and try again.");
// // //     }

// // //     setLoading(true);

// // //     const safeMessages = conversationMessages
// // //       .filter((message) => {
// // //         if (message.role !== "user") return true;

// // //         const content = message.content.trim();

// // //         return (
// // //           content !== finalName &&
// // //           content.toLowerCase() !== finalEmail.toLowerCase() &&
// // //           content.replace(/\D/g, "") !== finalMobile
// // //         );
// // //       })
// // //       .map(({ role, content }) => ({
// // //         role,
// // //         content,
// // //       }));

// // //     try {
// // //       const response = await fetch("/api/customer", {
// // //         method: "POST",
// // //         headers: {
// // //           "Content-Type": "application/json",
// // //         },
// // //         body: JSON.stringify({
// // //           sessionId,
// // //           name: finalName,
// // //           email: finalEmail,
// // //           mobile: finalMobile,
// // //           language,
// // //           messages: safeMessages,
// // //         }),
// // //       });

// // //       const data = await response.json();

// // //       if (!response.ok || !data.success || !data.customerId) {
// // //         throw new Error(data.error || t.saveError);
// // //       }

// // //       setCustomerId(data.customerId);

// // //       setMessages((current) => [
// // //         ...current,
// // //         makeMessage("assistant", t.saved(finalName)),
// // //       ]);

// // //       setStep("chat");
// // //     } catch (error) {
// // //       console.error("Customer registration error:", error);

// // //       setMessages((current) => [
// // //         ...current,
// // //         makeMessage(
// // //           "assistant",
// // //           error instanceof Error ? error.message : t.saveError
// // //         ),
// // //       ]);

// // //       // Keep the user on the mobile step so they can retry.
// // //       setStep("mobile");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   }

// // //   async function send(rawText: string) {
// // //     const value = rawText.trim();

// // //     if (!value || loading) return;

// // //     clearTyping();
// // //     setInput("");

// // //     const userMessage = makeMessage("user", value);
// // //     const nextMessages = [...messages, userMessage];

// // //     setMessages(nextMessages);

// // //     // Collect name only when the backend requests contact details.
// // //     if (step === "name") {
// // //       if (value.length < 2 || /^\d+$/.test(value)) {
// // //         setMessages([
// // //           ...nextMessages,
// // //           makeMessage("assistant", t.invalidName),
// // //         ]);
// // //         return;
// // //       }

// // //       setCustomerName(value);

// // //       setMessages([
// // //         ...nextMessages,
// // //         makeMessage("assistant", t.askEmail),
// // //       ]);

// // //       setStep("email");
// // //       return;
// // //     }

// // //     if (step === "email") {
// // //       const cleanEmail = value.toLowerCase();

// // //       if (
// // //         !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
// // //         cleanEmail.length > 254
// // //       ) {
// // //         setMessages([
// // //           ...nextMessages,
// // //           makeMessage("assistant", t.invalidEmail),
// // //         ]);
// // //         return;
// // //       }

// // //       setCustomerEmail(cleanEmail);

// // //       setMessages([
// // //         ...nextMessages,
// // //         makeMessage("assistant", t.askMobile),
// // //       ]);

// // //       setStep("mobile");
// // //       return;
// // //     }

// // //     if (step === "mobile") {
// // //       const cleanMobile = value.replace(/\D/g, "");

// // //       if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
// // //         setMessages([
// // //           ...nextMessages,
// // //           makeMessage("assistant", t.invalidMobile),
// // //         ]);
// // //         return;
// // //       }

// // //       setCustomerMobile(cleanMobile);

// // //       await saveCustomer(
// // //         customerName,
// // //         customerEmail,
// // //         cleanMobile,
// // //         nextMessages
// // //       );

// // //       return;
// // //     }

// // //     // The customer chooses an intent first, then provides a city.
// // //     // Send both pieces of information to the backend.
// // //     let apiMessage = value;

// // //     if (awaitingCity) {
// // //       setSelectedCity(value);
// // //       setAwaitingCity(false);

// // //       apiMessage =
// // //         `Customer intent: ${selectedIntent}. ` +
// // //         `Interested city: ${value}. ` +
// // //         `Continue the property assistance conversation by asking ` +
// // //         `the next relevant requirement question.`;

// // //       setMessages([
// // //         ...nextMessages,
// // //         makeMessage("assistant", t.afterCity(value)),
// // //       ]);
// // //     }

// // //     setShowIntents(false);
// // //     setLoading(true);

// // //     try {
// // //       if (!sessionId) {
// // //         throw new Error("Please wait a moment and try again.");
// // //       }

// // //       const history = messages
// // //         .slice(-20)
// // //         .map(({ role, content }) => ({
// // //           role,
// // //           content,
// // //         }));

// // //       const response = await fetch("/api/chat", {
// // //         method: "POST",
// // //         headers: {
// // //           "Content-Type": "application/json",
// // //         },
// // //         body: JSON.stringify({
// // //           message: apiMessage,
// // //           history,
// // //           language,
// // //           sessionId,
// // //           ...(customerId ? { customerId } : {}),
// // //           intent: selectedIntent || undefined,
// // //           city: awaitingCity ? value : selectedCity || undefined,
// // //         }),
// // //       });

// // //       const data = await response.json();

// // //       if (!response.ok || !data.success) {
// // //         throw new Error(data.error || t.error);
// // //       }

// // //       setMode(data.mode || "demo");

// // //       if (data.reply) {
// // //         setMessages((current) => [
// // //           ...current,
// // //           makeMessage("assistant", data.reply),
// // //         ]);
// // //       }

// // //       // The backend decides when contact information is required.
// // //       if (data.collectContact && !customerId) {
// // //         setMessages((current) => [
// // //           ...current,
// // //           makeMessage("assistant", t.askName),
// // //         ]);

// // //         setStep("name");
// // //       }
// // //     } catch (error) {
// // //       console.error("Chat API error:", error);

// // //       setMessages((current) => [
// // //         ...current,
// // //         makeMessage(
// // //           "assistant",
// // //           error instanceof Error ? error.message : t.error
// // //         ),
// // //       ]);
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   }

// // //   function getSpeechLanguage() {
// // //     if (language === "Hindi") return "hi-IN";
// // //     if (language === "Marathi") return "mr-IN";
// // //     return "en-IN";
// // //   }

// // //   function startVoiceInput() {
// // //     const speechWindow = window as Window & {
// // //       SpeechRecognition?: SpeechRecognitionConstructor;
// // //       webkitSpeechRecognition?: SpeechRecognitionConstructor;
// // //     };

// // //     const Recognition =
// // //       speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

// // //     if (!Recognition) {
// // //       window.alert(
// // //         "Voice input is not supported in this browser. Please use Chrome or Edge."
// // //       );
// // //       return;
// // //     }

// // //     recognitionRef.current?.stop();

// // //     const recognition = new Recognition();
// // //     recognition.lang = getSpeechLanguage();
// // //     recognition.continuous = false;
// // //     recognition.interimResults = false;

// // //     recognition.onresult = (event) => {
// // //       const transcript = Array.from(event.results)
// // //         .map((result) => result[0]?.transcript || "")
// // //         .join(" ")
// // //         .trim();

// // //       if (transcript) handleInputChange(transcript);
// // //     };

// // //     recognition.onerror = () => setIsListening(false);
// // //     recognition.onend = () => setIsListening(false);

// // //     recognitionRef.current = recognition;
// // //     setIsListening(true);

// // //     try {
// // //       recognition.start();
// // //     } catch {
// // //       setIsListening(false);
// // //       window.alert(
// // //         "Unable to start the microphone. Please check microphone permission."
// // //       );
// // //     }
// // //   }

// // //   function stopVoiceInput() {
// // //     recognitionRef.current?.stop();
// // //     setIsListening(false);
// // //   }

// // //   // FIXED: Avoid the TypeScript "Property alert does not exist on never" error.
// // //   function speakMessage(content: string) {
// // //     if (typeof window === "undefined") {
// // //       return;
// // //     }

// // //     const speechSynthesis = window.speechSynthesis;

// // //     if (!speechSynthesis) {
// // //       console.warn("Voice playback is not supported in this browser.");
// // //       return;
// // //     }

// // //     speechSynthesis.cancel();

// // //     const utterance = new SpeechSynthesisUtterance(content);
// // //     utterance.lang = getSpeechLanguage();
// // //     utterance.rate = 1;
// // //     utterance.pitch = 1;

// // //     speechSynthesis.speak(utterance);
// // //   }

// // //   function submit(event: FormEvent<HTMLFormElement>) {
// // //     event.preventDefault();
// // //     void send(input);
// // //   }

// // //   function restart() {
// // //     clearTyping();

// // //     setSessionId(crypto.randomUUID());
// // //     setCustomerId("");

// // //     setCustomerName("");
// // //     setCustomerEmail("");
// // //     setCustomerMobile("");

// // //     setSelectedIntent("");
// // //     setSelectedCity("");

// // //     setAwaitingCity(false);
// // //     setShowIntents(true);
// // //     setStep("chat");

// // //     setMode("demo");
// // //     setInput("");

// // //     setMessages([
// // //       {
// // //         id: "welcome",
// // //         role: "assistant",
// // //         content: welcomeMessages[language],
// // //       },
// // //     ]);
// // //   }

// // //   const placeholder =
// // //     step === "name"
// // //       ? t.namePlaceholder
// // //       : step === "email"
// // //         ? t.emailPlaceholder
// // //         : step === "mobile"
// // //           ? t.mobilePlaceholder
// // //           : awaitingCity
// // //             ? t.cityPlaceholder
// // //             : t.placeholder;

// // //   return (
// // //     <main className="widget-demo-page">
// // //       <div className="widget-note">
// // //         <span className="note-mark">Z</span>
// // //       </div>

// // //       {open && (
// // //         <section className="zera-widget" aria-label="ZERA AI chat window">
// // //           <header className="widget-header">
// // //             <div className="widget-avatar">
// // //               ✦<i />
// // //             </div>

// // //             <div className="widget-title">
// // //               <strong>ZeroBriks AI</strong>
// // //               <span>
// // //                 <i /> {t.assistant}
// // //               </span>
// // //             </div>

// // //             <div className="widget-controls">
// // //               <label className="sr-only" htmlFor="zera-language">
// // //                 Chat language
// // //               </label>

// // //               <select
// // //                 id="zera-language"
// // //                 value={language}
// // //                 onChange={(event) =>
// // //                   changeLanguage(event.target.value as Language)
// // //                 }
// // //                 aria-label="Select language"
// // //               >
// // //                 <option value="English">English</option>
// // //                 <option value="Hindi">हिन्दी</option>
// // //                 <option value="Marathi">मराठी</option>
// // //               </select>

// // //               <button
// // //                 type="button"
// // //                 onClick={restart}
// // //                 title="Restart chat"
// // //                 aria-label="Restart chat"
// // //               >
// // //                 ↻
// // //               </button>

// // //               <button
// // //                 type="button"
// // //                 onClick={() => setOpen(false)}
// // //                 title="Close chat"
// // //                 aria-label="Close chat"
// // //               >
// // //                 ×
// // //               </button>
// // //             </div>
// // //           </header>

// // //           <div className="widget-status">
// // //             <span>◇</span>
// // //             {t.status}
// // //             <b>{mode === "ai" ? "AI" : "DEMO"}</b>
// // //           </div>

// // //           <div className="widget-messages" aria-live="polite">
// // //             <div className="widget-date">{t.start}</div>

// // //             {messages.map((message, index) => (
// // //               <div
// // //                 key={message.id}
// // //                 className={`widget-message ${message.role}`}
// // //               >
// // //                 {message.role === "assistant" && (
// // //                   <div className="widget-mini-avatar">✦</div>
// // //                 )}

// // //                 <div className="widget-message-body">
// // //                   <div className="widget-bubble">{message.content}</div>

// // //                   {message.role === "assistant" && (
// // //                     <button
// // //                       type="button"
// // //                       onClick={() => speakMessage(message.content)}
// // //                       aria-label="Listen to ZERA AI response"
// // //                       title="Listen to response"
// // //                       style={{
// // //                         border: "none",
// // //                         background: "transparent",
// // //                         cursor: "pointer",
// // //                         padding: "4px 6px",
// // //                         fontSize: "14px",
// // //                         lineHeight: 1,
// // //                       }}
// // //                     >
// // //                       🔊
// // //                     </button>
// // //                   )}

// // //                   <small>
// // //                     {message.role === "assistant" ? "ZERA AI" : "YOU"}
// // //                     {index === 0 ? " · JUST NOW" : ""}
// // //                   </small>
// // //                 </div>
// // //               </div>
// // //             ))}

// // //             {showIntents && step === "chat" && (
// // //               <div className="widget-quick-actions">
// // //                 <p>{t.choose}</p>

// // //                 {intents.map((intent) => (
// // //                   <button
// // //                     type="button"
// // //                     key={intent.id}
// // //                     onClick={() => chooseIntent(intent)}
// // //                     disabled={loading}
// // //                   >
// // //                     <span>{intent.icon}</span>
// // //                     <b>{intent.label[language]}</b>
// // //                     <i>›</i>
// // //                   </button>
// // //                 ))}
// // //               </div>
// // //             )}

// // //             {loading && (
// // //               <div className="widget-message assistant">
// // //                 <div className="widget-mini-avatar">✦</div>
// // //                 <div className="widget-typing">
// // //                   <i />
// // //                   <i />
// // //                   <i />
// // //                 </div>
// // //               </div>
// // //             )}

// // //             <div ref={bottomRef} />
// // //           </div>

// // //           {step === "chat" && !showIntents && !awaitingCity && (
// // //             <div className="widget-suggestions">
// // //               {t.suggestions.map((suggestion) => (
// // //                 <button
// // //                   type="button"
// // //                   key={suggestion}
// // //                   onClick={() => void send(suggestion)}
// // //                   disabled={loading}
// // //                 >
// // //                   {suggestion}
// // //                 </button>
// // //               ))}
// // //             </div>
// // //           )}

// // //           {isCustomerTyping && !loading && (
// // //             <div className="customer-typing" aria-live="polite">
// // //               <span>{t.typing}</span>

// // //               <div className="customer-typing-dots">
// // //                 <span />
// // //                 <span />
// // //                 <span />
// // //               </div>
// // //             </div>
// // //           )}

// // //           <form className="widget-composer" onSubmit={submit}>
// // //             <button
// // //               type="button"
// // //               onClick={isListening ? stopVoiceInput : startVoiceInput}
// // //               disabled={loading}
// // //               aria-label={isListening ? "Stop voice input" : "Start voice input"}
// // //               title={isListening ? "Stop listening" : "Speak"}
// // //               style={{
// // //                 border: "none",
// // //                 background: "transparent",
// // //                 cursor: loading ? "not-allowed" : "pointer",
// // //                 padding: "0 8px",
// // //                 fontSize: "17px",
// // //                 lineHeight: 1,
// // //                 opacity: loading ? 0.5 : 1,
// // //               }}
// // //             >
// // //               {isListening ? "⏹" : "🎙️"}
// // //             </button>

// // //             <input
// // //               value={input}
// // //               onChange={(event) => handleInputChange(event.target.value)}
// // //               placeholder={placeholder}
// // //               aria-label="Type your message"
// // //               maxLength={
// // //                 step === "mobile"
// // //                   ? 10
// // //                   : step === "email"
// // //                     ? 254
// // //                     : 4000
// // //               }
// // //               type={
// // //                 step === "mobile"
// // //                   ? "tel"
// // //                   : step === "email"
// // //                     ? "email"
// // //                     : "text"
// // //               }
// // //               disabled={loading}
// // //             />

// // //             <button
// // //               type="submit"
// // //               disabled={!input.trim() || loading}
// // //               aria-label="Send message"
// // //             >
// // //               ➤
// // //             </button>
// // //           </form>

// // //           <footer className="widget-footer">
// // //             <span>{t.footer}</span>
// // //             <b>{t.powered}</b>
// // //           </footer>
// // //         </section>
// // //       )}

// // //       <button
// // //         type="button"
// // //         className={`zera-launcher ${open ? "launcher-open" : ""}`}
// // //         onClick={() => setOpen((value) => !value)}
// // //         aria-label={
// // //           open ? "Close ZeroBriks AI chat" : "Open ZeroBriks AI chat"
// // //         }
// // //       >
// // //         {open ? (
// // //           <span className="launcher-close">×</span>
// // //         ) : (
// // //           <>
// // //             <span className="launcher-spark">✦</span>
// // //             <span className="launcher-label">{t.launcher}</span>
// // //             <span className="launcher-pulse" />
// // //           </>
// // //         )}
// // //       </button>
// // //     </main>
// // //   );
// // // }



// // "use client";

// // import { FormEvent, useEffect, useRef, useState } from "react";

// // type Message = {
// //   id: string;
// //   role: "user" | "assistant";
// //   content: string;
// // };

// // type Language = "English" | "Hindi" | "Marathi";

// // type SpeechRecognitionResultEvent = {
// //   results: ArrayLike<ArrayLike<{ transcript: string }>>;
// // };

// // type SpeechRecognitionInstance = {
// //   lang: string;
// //   continuous: boolean;
// //   interimResults: boolean;
// //   onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
// //   onerror: (() => void) | null;
// //   onend: (() => void) | null;
// //   start: () => void;
// //   stop: () => void;
// // };

// // type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
// // type Step = "chat" | "name" | "email" | "mobile";

// // type Intent = {
// //   id: string;
// //   label: Record<Language, string>;
// //   prompt: string;
// //   icon: string;
// // };

// // const welcomeMessages: Record<Language, string> = {
// //   English:
// //     "Hello! 👋 Welcome to ZeroBriks. I'm ZERA AI, your digital property assistant. How can I help you with your property journey today?",
// //   Hindi:
// //     "नमस्ते! 👋 ZeroBriks में आपका स्वागत है। मैं ZERA AI हूँ, आपका डिजिटल प्रॉपर्टी असिस्टेंट। आज मैं आपकी प्रॉपर्टी की यात्रा में कैसे मदद कर सकता हूँ?",
// //   Marathi:
// //     "नमस्कार! 👋 ZeroBriks मध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा डिजिटल प्रॉपर्टी असिस्टंट. आज मी तुमच्या प्रॉपर्टीच्या प्रवासात कशी मदत करू शकतो?",
// // };

// // const translations = {
// //   English: {
// //     askCity: "Great! 😊 Which city are you interested in?",
// //     cityPlaceholder: "Enter your city...",
// //     afterCity: (city: string) =>
// //       `Thank you! I can help you explore relevant properties and services in ${city}. What kind of property are you looking for?`,
// //     askName:
// //       "I'd be happy to help you with that! Before proceeding, may I have your full name?",
// //     askEmail: "Thank you! 😊 Please share your email address.",
// //     askMobile: "Great! 😊 Please share your 10-digit mobile number.",
// //     invalidName: "Please enter a valid full name.",
// //     invalidEmail: "Please enter a valid email address.",
// //     invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
// //     saved: (name: string) =>
// //       `Thank you, ${name}! 😊 Your details have been saved. You can continue chatting with me.`,
// //     saveError: "Unable to save your details. Please try again.",
// //     status: "Your digital property assistant",
// //     placeholder: "Type your requirement...",
// //     namePlaceholder: "Enter your full name...",
// //     emailPlaceholder: "Enter your email address...",
// //     mobilePlaceholder: "Enter your 10-digit mobile number...",
// //     footer: "AI can make mistakes. Verify important information.",
// //     launcher: "Chat with ZeroBriks",
// //     assistant: "ZeroBriks Property Assistant",
// //     typing: "Customer is typing",
// //     powered: "POWERED BY ZEROBRIKS",
// //     start: "START OF CONVERSATION",
// //     choose: "How can I help you today?",
// //     error: "Something went wrong. Please try again.",
// //   },
// //   Hindi: {
// //     askCity: "बहुत अच्छा! 😊 आप किस शहर में प्रॉपर्टी ढूँढ रहे हैं?",
// //     cityPlaceholder: "अपने शहर का नाम लिखें...",
// //     afterCity: (city: string) =>
// //       `धन्यवाद! मैं ${city} में आपके लिए उपयुक्त प्रॉपर्टी और सेवाएँ खोजने में मदद कर सकता हूँ। आप किस प्रकार की प्रॉपर्टी चाहते हैं?`,
// //     askName: "आगे बढ़ने से पहले कृपया अपना पूरा नाम बताएं।",
// //     askEmail: "धन्यवाद! 😊 कृपया अपना ईमेल एड्रेस बताएं।",
// //     askMobile: "बहुत अच्छा! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर बताएं।",
// //     invalidName: "कृपया अपना सही पूरा नाम दर्ज करें।",
// //     invalidEmail: "कृपया सही ईमेल एड्रेस दर्ज करें।",
// //     invalidMobile: "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
// //     saved: (name: string) =>
// //       `धन्यवाद ${name}! 😊 आपकी जानकारी सेव हो गई है। आप मुझसे बातचीत जारी रख सकते हैं।`,
// //     saveError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
// //     status: "आपका डिजिटल प्रॉपर्टी असिस्टेंट",
// //     placeholder: "अपनी आवश्यकता लिखें...",
// //     namePlaceholder: "अपना पूरा नाम लिखें...",
// //     emailPlaceholder: "अपना ईमेल एड्रेस लिखें...",
// //     mobilePlaceholder: "10 अंकों का मोबाइल नंबर लिखें...",
// //     footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
// //     launcher: "ZERA AI से चैट करें",
// //     assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
// //     typing: "ग्राहक टाइप कर रहा है",
// //     powered: "POWERED BY ZEROBRIKS",
// //     start: "बातचीत की शुरुआत",
// //     choose: "आज मैं आपकी क्या मदद कर सकता हूँ?",
// //     error: "कुछ गलत हुआ। कृपया दोबारा प्रयास करें।",
// //   },
// //   Marathi: {
// //     askCity: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
// //     cityPlaceholder: "तुमच्या शहराचे नाव टाका...",
// //     afterCity: (city: string) =>
// //       `धन्यवाद! मी ${city} मधील योग्य प्रॉपर्टी आणि सेवांबद्दल मदत करू शकतो. तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे?`,
// //     askName: "पुढे जाण्यापूर्वी कृपया तुमचे पूर्ण नाव सांगा.",
// //     askEmail: "धन्यवाद! 😊 कृपया तुमचा ईमेल अ‍ॅड्रेस सांगा.",
// //     askMobile: "छान! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर सांगा.",
// //     invalidName: "कृपया तुमचे योग्य पूर्ण नाव टाका.",
// //     invalidEmail: "कृपया योग्य ईमेल अ‍ॅड्रेस टाका.",
// //     invalidMobile: "कृपया योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
// //     saved: (name: string) =>
// //       `धन्यवाद ${name}! 😊 तुमची माहिती सेव्ह झाली आहे. तुम्ही माझ्याशी संवाद सुरू ठेवू शकता.`,
// //     saveError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
// //     status: "तुमचा डिजिटल प्रॉपर्टी असिस्टंट",
// //     placeholder: "तुमची गरज लिहा...",
// //     namePlaceholder: "तुमचे पूर्ण नाव टाका...",
// //     emailPlaceholder: "तुमचा ईमेल अ‍ॅड्रेस टाका...",
// //     mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
// //     footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
// //     launcher: "ZERA AI शी चॅट करा",
// //     assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
// //     typing: "ग्राहक टाइप करत आहे",
// //     powered: "POWERED BY ZEROBRIKS",
// //     start: "संवादाची सुरुवात",
// //     choose: "आज मी तुम्हाला कशी मदत करू शकतो?",
// //     error: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
// //   },
// // };

// // const intents: Intent[] = [
// //   {
// //     id: "buy",
// //     label: {
// //       English: "Buy Property",
// //       Hindi: "प्रॉपर्टी खरीदें",
// //       Marathi: "प्रॉपर्टी खरेदी करा",
// //     },
// //     prompt: "Buy Property",
// //     icon: "⌂",
// //   },
// //   {
// //     id: "rent",
// //     label: {
// //       English: "Rent Property",
// //       Hindi: "प्रॉपर्टी किराए पर लें",
// //       Marathi: "प्रॉपर्टी भाड्याने घ्या",
// //     },
// //     prompt: "Rent Property",
// //     icon: "⌕",
// //   },
// //   {
// //     id: "rent-out",
// //     label: {
// //       English: "Rent Out Property",
// //       Hindi: "प्रॉपर्टी किराए पर दें",
// //       Marathi: "प्रॉपर्टी भाड्याने द्या",
// //     },
// //     prompt: "Rent Out Property",
// //     icon: "⌂",
// //   },
// //   {
// //     id: "find-pg",
// //     label: {
// //       English: "Find PG or Hostel",
// //       Hindi: "PG या हॉस्टल खोजें",
// //       Marathi: "PG किंवा हॉस्टेल शोधा",
// //     },
// //     prompt: "Find PG or Hostel",
// //     icon: "⌂",
// //   },
// //   {
// //     id: "list-pg",
// //     label: {
// //       English: "List PG or Hostel",
// //       Hindi: "PG या हॉस्टल लिस्ट करें",
// //       Marathi: "PG किंवा हॉस्टेल लिस्ट करा",
// //     },
// //     prompt: "List PG or Hostel",
// //     icon: "＋",
// //   },
// //   {
// //     id: "new-project",
// //     label: {
// //       English: "List New Project",
// //       Hindi: "नया प्रोजेक्ट लिस्ट करें",
// //       Marathi: "नवीन प्रोजेक्ट लिस्ट करा",
// //     },
// //     prompt: "List New Project",
// //     icon: "▦",
// //   },
// //   {
// //     id: "explore",
// //     label: {
// //       English: "Just Exploring",
// //       Hindi: "बस जानकारी देख रहा हूँ",
// //       Marathi: "फक्त माहिती घेत आहे",
// //     },
// //     prompt: "Just Exploring",
// //     icon: "✦",
// //   },
// // ];

// // function makeMessage(
// //   role: Message["role"],
// //   content: string
// // ): Message {
// //   return {
// //     id: crypto.randomUUID(),
// //     role,
// //     content,
// //   };
// // }

// // export default function Home() {
// //   const [open, setOpen] = useState(false);
// //   const [language, setLanguage] = useState<Language>("English");

// //   const [messages, setMessages] = useState<Message[]>([
// //     {
// //       id: "welcome",
// //       role: "assistant",
// //       content: welcomeMessages.English,
// //     },
// //   ]);

// //   const [input, setInput] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [mode, setMode] = useState<"demo" | "ai">("demo");

// //   const [step, setStep] = useState<Step>("chat");
// //   const [showIntents, setShowIntents] = useState(true);
// //   const [awaitingCity, setAwaitingCity] = useState(false);

// //   const [selectedIntent, setSelectedIntent] = useState("");
// //   const [selectedCity, setSelectedCity] = useState("");

// //   const [sessionId, setSessionId] = useState("");
// //   const [customerId, setCustomerId] = useState("");

// //   const [customerName, setCustomerName] = useState("");
// //   const [customerEmail, setCustomerEmail] = useState("");
// //   const [customerMobile, setCustomerMobile] = useState("");

// //   const [isCustomerTyping, setIsCustomerTyping] = useState(false);
// //   const [isListening, setIsListening] = useState(false);
// //   const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

// //   const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
// //     null
// //   );
// //   const bottomRef = useRef<HTMLDivElement>(null);

// //   const t = translations[language];

// //   useEffect(() => {
// //     setSessionId(crypto.randomUUID());
// //   }, []);

// //   useEffect(() => {
// //     return () => {
// //       if (typingTimeoutRef.current) {
// //         clearTimeout(typingTimeoutRef.current);
// //       }

// //       recognitionRef.current?.stop();

// //       if (typeof window !== "undefined") {
// //         window.speechSynthesis.cancel();
// //       }
// //     };
// //   }, []);

// //   useEffect(() => {
// //     if (open) {
// //       bottomRef.current?.scrollIntoView({
// //         behavior: "smooth",
// //       });
// //     }
// //   }, [messages, loading, open, step, showIntents]);

// //   function clearTyping() {
// //     if (typingTimeoutRef.current) {
// //       clearTimeout(typingTimeoutRef.current);
// //       typingTimeoutRef.current = null;
// //     }

// //     setIsCustomerTyping(false);
// //   }

// //   function handleInputChange(value: string) {
// //     setInput(value);

// //     if (typingTimeoutRef.current) {
// //       clearTimeout(typingTimeoutRef.current);
// //     }

// //     if (value.trim() && !loading) {
// //       setIsCustomerTyping(true);

// //       typingTimeoutRef.current = setTimeout(() => {
// //         setIsCustomerTyping(false);
// //       }, 1500);
// //     } else {
// //       setIsCustomerTyping(false);
// //     }
// //   }

// //   function changeLanguage(nextLanguage: Language) {
// //     setLanguage(nextLanguage);

// //     setMessages((current) => {
// //       if (
// //         current.length === 1 &&
// //         current[0].id === "welcome"
// //       ) {
// //         return [
// //           {
// //             ...current[0],
// //             content: welcomeMessages[nextLanguage],
// //           },
// //         ];
// //       }

// //       return current;
// //     });
// //   }

// //   function chooseIntent(intent: Intent) {
// //     if (loading || step !== "chat") return;

// //     clearTyping();

// //     setSelectedIntent(intent.prompt);
// //     setAwaitingCity(true);
// //     setShowIntents(false);

// //     setMessages((current) => [
// //       ...current,
// //       makeMessage("user", intent.label[language]),
// //       makeMessage("assistant", t.askCity),
// //     ]);
// //   }

// //   async function saveCustomer(
// //     finalName: string,
// //     finalEmail: string,
// //     finalMobile: string,
// //     conversationMessages: Message[]
// //   ) {
// //     if (!sessionId) {
// //       throw new Error("Please wait a moment and try again.");
// //     }

// //     setLoading(true);

// //     const safeMessages = conversationMessages
// //       .filter((message) => {
// //         if (message.role !== "user") return true;

// //         const content = message.content.trim();

// //         return (
// //           content !== finalName &&
// //           content.toLowerCase() !== finalEmail.toLowerCase() &&
// //           content.replace(/\D/g, "") !== finalMobile
// //         );
// //       })
// //       .map(({ role, content }) => ({
// //         role,
// //         content,
// //       }));

// //     try {
// //       const response = await fetch("/api/customer", {
// //         method: "POST",
// //         headers: {
// //           "Content-Type": "application/json",
// //         },
// //         body: JSON.stringify({
// //           sessionId,
// //           name: finalName,
// //           email: finalEmail,
// //           mobile: finalMobile,
// //           language,
// //           messages: safeMessages,
// //         }),
// //       });

// //       const data = await response.json();

// //       if (!response.ok || !data.success || !data.customerId) {
// //         throw new Error(data.error || t.saveError);
// //       }

// //       setCustomerId(data.customerId);

// //       setMessages((current) => [
// //         ...current,
// //         makeMessage("assistant", t.saved(finalName)),
// //       ]);

// //       setStep("chat");
// //     } catch (error) {
// //       console.error("Customer registration error:", error);

// //       setMessages((current) => [
// //         ...current,
// //         makeMessage(
// //           "assistant",
// //           error instanceof Error ? error.message : t.saveError
// //         ),
// //       ]);

// //       // Keep the user on the mobile step so they can retry.
// //       setStep("mobile");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   async function send(rawText: string) {
// //     const value = rawText.trim();

// //     if (!value || loading) return;

// //     clearTyping();
// //     setInput("");

// //     const userMessage = makeMessage("user", value);
// //     const nextMessages = [...messages, userMessage];

// //     setMessages(nextMessages);

// //     // Collect name only when the backend requests contact details.
// //     if (step === "name") {
// //       if (value.length < 2 || /^\d+$/.test(value)) {
// //         setMessages([
// //           ...nextMessages,
// //           makeMessage("assistant", t.invalidName),
// //         ]);
// //         return;
// //       }

// //       setCustomerName(value);

// //       setMessages([
// //         ...nextMessages,
// //         makeMessage("assistant", t.askEmail),
// //       ]);

// //       setStep("email");
// //       return;
// //     }

// //     if (step === "email") {
// //       const cleanEmail = value.toLowerCase();

// //       if (
// //         !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
// //         cleanEmail.length > 254
// //       ) {
// //         setMessages([
// //           ...nextMessages,
// //           makeMessage("assistant", t.invalidEmail),
// //         ]);
// //         return;
// //       }

// //       setCustomerEmail(cleanEmail);

// //       setMessages([
// //         ...nextMessages,
// //         makeMessage("assistant", t.askMobile),
// //       ]);

// //       setStep("mobile");
// //       return;
// //     }

// //     if (step === "mobile") {
// //       const cleanMobile = value.replace(/\D/g, "");

// //       if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
// //         setMessages([
// //           ...nextMessages,
// //           makeMessage("assistant", t.invalidMobile),
// //         ]);
// //         return;
// //       }

// //       setCustomerMobile(cleanMobile);

// //       await saveCustomer(
// //         customerName,
// //         customerEmail,
// //         cleanMobile,
// //         nextMessages
// //       );

// //       return;
// //     }

// //     // The customer chooses an intent first, then provides a city.
// //     // Send both pieces of information to the backend.
// //     let apiMessage = value;

// //     if (awaitingCity) {
// //       setSelectedCity(value);
// //       setAwaitingCity(false);

// //       apiMessage =
// //         `Customer intent: ${selectedIntent}. ` +
// //         `Interested city: ${value}. ` +
// //         `Continue the property assistance conversation by asking ` +
// //         `the next relevant requirement question.`;

// //       setMessages([
// //         ...nextMessages,
// //         makeMessage("assistant", t.afterCity(value)),
// //       ]);
// //     }

// //     setShowIntents(false);
// //     setLoading(true);

// //     try {
// //       if (!sessionId) {
// //         throw new Error("Please wait a moment and try again.");
// //       }

// //       const history = messages
// //         .slice(-20)
// //         .map(({ role, content }) => ({
// //           role,
// //           content,
// //         }));

// //       const response = await fetch("/api/chat", {
// //         method: "POST",
// //         headers: {
// //           "Content-Type": "application/json",
// //         },
// //         body: JSON.stringify({
// //           message: apiMessage,
// //           history,
// //           language,
// //           sessionId,
// //           ...(customerId ? { customerId } : {}),
// //           intent: selectedIntent || undefined,
// //           city: awaitingCity ? value : selectedCity || undefined,
// //         }),
// //       });

// //       const data = await response.json();

// //       if (!response.ok || !data.success) {
// //         throw new Error(data.error || t.error);
// //       }

// //       setMode(data.mode || "demo");

// //       if (data.reply) {
// //         setMessages((current) => [
// //           ...current,
// //           makeMessage("assistant", data.reply),
// //         ]);
// //       }

// //       // The backend decides when contact information is required.
// //       if (data.collectContact && !customerId) {
// //         setMessages((current) => [
// //           ...current,
// //           makeMessage("assistant", t.askName),
// //         ]);

// //         setStep("name");
// //       }
// //     } catch (error) {
// //       console.error("Chat API error:", error);

// //       setMessages((current) => [
// //         ...current,
// //         makeMessage(
// //           "assistant",
// //           error instanceof Error ? error.message : t.error
// //         ),
// //       ]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   function getSpeechLanguage() {
// //     if (language === "Hindi") return "hi-IN";
// //     if (language === "Marathi") return "mr-IN";
// //     return "en-IN";
// //   }

// //   function startVoiceInput() {
// //     const speechWindow = window as Window & {
// //       SpeechRecognition?: SpeechRecognitionConstructor;
// //       webkitSpeechRecognition?: SpeechRecognitionConstructor;
// //     };

// //     const Recognition =
// //       speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

// //     if (!Recognition) {
// //       window.alert(
// //         "Voice input is not supported in this browser. Please use Chrome or Edge."
// //       );
// //       return;
// //     }

// //     recognitionRef.current?.stop();

// //     const recognition = new Recognition();
// //     recognition.lang = getSpeechLanguage();
// //     recognition.continuous = false;
// //     recognition.interimResults = false;

// //     recognition.onresult = (event) => {
// //       const transcript = Array.from(event.results)
// //         .map((result) => result[0]?.transcript || "")
// //         .join(" ")
// //         .trim();

// //       if (transcript) handleInputChange(transcript);
// //     };

// //     recognition.onerror = () => setIsListening(false);
// //     recognition.onend = () => setIsListening(false);

// //     recognitionRef.current = recognition;
// //     setIsListening(true);

// //     try {
// //       recognition.start();
// //     } catch {
// //       setIsListening(false);
// //       window.alert(
// //         "Unable to start the microphone. Please check microphone permission."
// //       );
// //     }
// //   }

// //   function stopVoiceInput() {
// //     recognitionRef.current?.stop();
// //     setIsListening(false);
// //   }

// //   // FIXED: Avoid the TypeScript "Property alert does not exist on never" error.
// //   function speakMessage(content: string) {
// //     if (typeof window === "undefined") {
// //       return;
// //     }

// //     const speechSynthesis = window.speechSynthesis;

// //     if (!speechSynthesis) {
// //       console.warn("Voice playback is not supported in this browser.");
// //       return;
// //     }

// //     speechSynthesis.cancel();

// //     const utterance = new SpeechSynthesisUtterance(content);
// //     utterance.lang = getSpeechLanguage();
// //     utterance.rate = 1;
// //     utterance.pitch = 1;

// //     speechSynthesis.speak(utterance);
// //   }

// //   function submit(event: FormEvent<HTMLFormElement>) {
// //     event.preventDefault();
// //     void send(input);
// //   }

// //   function restart() {
// //     clearTyping();

// //     setSessionId(crypto.randomUUID());
// //     setCustomerId("");

// //     setCustomerName("");
// //     setCustomerEmail("");
// //     setCustomerMobile("");

// //     setSelectedIntent("");
// //     setSelectedCity("");

// //     setAwaitingCity(false);
// //     setShowIntents(true);
// //     setStep("chat");

// //     setMode("demo");
// //     setInput("");

// //     setMessages([
// //       {
// //         id: "welcome",
// //         role: "assistant",
// //         content: welcomeMessages[language],
// //       },
// //     ]);
// //   }

// //   const placeholder =
// //     step === "name"
// //       ? t.namePlaceholder
// //       : step === "email"
// //         ? t.emailPlaceholder
// //         : step === "mobile"
// //           ? t.mobilePlaceholder
// //           : awaitingCity
// //             ? t.cityPlaceholder
// //             : t.placeholder;

// //   return (
// //     <main className="widget-demo-page">
// //       <div className="widget-note">
// //         <span className="note-mark">Z</span>
// //       </div>

// //       {open && (
// //         <section className="zera-widget" aria-label="ZERA AI chat window">
// //           <header className="widget-header">
// //             <div className="widget-avatar">
// //               ✦<i />
// //             </div>

// //             <div className="widget-title">
// //               <strong>ZeroBriks AI</strong>
// //               <span>
// //                 <i /> {t.assistant}
// //               </span>
// //             </div>

// //             <div className="widget-controls">
// //               <label className="sr-only" htmlFor="zera-language">
// //                 Chat language
// //               </label>

// //               <select
// //                 id="zera-language"
// //                 value={language}
// //                 onChange={(event) =>
// //                   changeLanguage(event.target.value as Language)
// //                 }
// //                 aria-label="Select language"
// //               >
// //                 <option value="English">English</option>
// //                 <option value="Hindi">हिन्दी</option>
// //                 <option value="Marathi">मराठी</option>
// //               </select>

// //               <button
// //                 type="button"
// //                 onClick={restart}
// //                 title="Restart chat"
// //                 aria-label="Restart chat"
// //               >
// //                 ↻
// //               </button>

// //               <button
// //                 type="button"
// //                 onClick={() => setOpen(false)}
// //                 title="Close chat"
// //                 aria-label="Close chat"
// //               >
// //                 ×
// //               </button>
// //             </div>
// //           </header>

// //           <div className="widget-status">
// //             <span>◇</span>
// //             {t.status}
// //             <b>{mode === "ai" ? "AI" : "DEMO"}</b>
// //           </div>

// //           <div className="widget-messages" aria-live="polite">
// //             <div className="widget-date">{t.start}</div>

// //             {messages.map((message, index) => (
// //               <div
// //                 key={message.id}
// //                 className={`widget-message ${message.role}`}
// //               >
// //                 {message.role === "assistant" && (
// //                   <div className="widget-mini-avatar">✦</div>
// //                 )}

// //                 <div className="widget-message-body">
// //                   <div className="widget-bubble">{message.content}</div>

// //                   {message.role === "assistant" && (
// //                     <button
// //                       type="button"
// //                       onClick={() => speakMessage(message.content)}
// //                       aria-label="Listen to ZERA AI response"
// //                       title="Listen to response"
// //                       style={{
// //                         border: "none",
// //                         background: "transparent",
// //                         cursor: "pointer",
// //                         padding: "4px 6px",
// //                         fontSize: "14px",
// //                         lineHeight: 1,
// //                       }}
// //                     >
// //                       🔊
// //                     </button>
// //                   )}

// //                   <small>
// //                     {message.role === "assistant" ? "ZERA AI" : "YOU"}
// //                     {index === 0 ? " · JUST NOW" : ""}
// //                   </small>
// //                 </div>
// //               </div>
// //             ))}

// //             {showIntents && step === "chat" && (
// //               <div className="widget-quick-actions">
// //                 <p>{t.choose}</p>

// //                 {intents.map((intent) => (
// //                   <button
// //                     type="button"
// //                     key={intent.id}
// //                     onClick={() => chooseIntent(intent)}
// //                     disabled={loading}
// //                   >
// //                     <span>{intent.icon}</span>
// //                     <b>{intent.label[language]}</b>
// //                     <i>›</i>
// //                   </button>
// //                 ))}
// //               </div>
// //             )}

// //             {loading && (
// //               <div className="widget-message assistant">
// //                 <div className="widget-mini-avatar">✦</div>
// //                 <div className="widget-typing">
// //                   <i />
// //                   <i />
// //                   <i />
// //                 </div>
// //               </div>
// //             )}

// //             <div ref={bottomRef} />
// //           </div>

// //           {isCustomerTyping && !loading && (
// //             <div className="customer-typing" aria-live="polite">
// //               <span>{t.typing}</span>

// //               <div className="customer-typing-dots">
// //                 <span />
// //                 <span />
// //                 <span />
// //               </div>
// //             </div>
// //           )}

// //           <form className="widget-composer" onSubmit={submit}>
// //             <button
// //               type="button"
// //               onClick={isListening ? stopVoiceInput : startVoiceInput}
// //               disabled={loading}
// //               aria-label={isListening ? "Stop voice input" : "Start voice input"}
// //               title={isListening ? "Stop listening" : "Speak"}
// //               style={{
// //                 border: "none",
// //                 background: "transparent",
// //                 cursor: loading ? "not-allowed" : "pointer",
// //                 padding: "0 8px",
// //                 fontSize: "17px",
// //                 lineHeight: 1,
// //                 opacity: loading ? 0.5 : 1,
// //               }}
// //             >
// //               {isListening ? "⏹" : "🎙️"}
// //             </button>

// //             <input
// //               value={input}
// //               onChange={(event) => handleInputChange(event.target.value)}
// //               placeholder={placeholder}
// //               aria-label="Type your message"
// //               maxLength={
// //                 step === "mobile"
// //                   ? 10
// //                   : step === "email"
// //                     ? 254
// //                     : 4000
// //               }
// //               type={
// //                 step === "mobile"
// //                   ? "tel"
// //                   : step === "email"
// //                     ? "email"
// //                     : "text"
// //               }
// //               disabled={loading}
// //             />

// //             <button
// //               type="submit"
// //               disabled={!input.trim() || loading}
// //               aria-label="Send message"
// //             >
// //               ➤
// //             </button>
// //           </form>

// //           <footer className="widget-footer">
// //             <span>{t.footer}</span>
// //             <b>{t.powered}</b>
// //           </footer>
// //         </section>
// //       )}

// //       <button
// //         type="button"
// //         className={`zera-launcher ${open ? "launcher-open" : ""}`}
// //         onClick={() => setOpen((value) => !value)}
// //         aria-label={
// //           open ? "Close ZeroBriks AI chat" : "Open ZeroBriks AI chat"
// //         }
// //       >
// //         {open ? (
// //           <span className="launcher-close">×</span>
// //         ) : (
// //           <>
// //             <span className="launcher-spark">✦</span>
// //             <span className="launcher-label">{t.launcher}</span>
// //             <span className="launcher-pulse" />
// //           </>
// //         )}
// //       </button>
// //     </main>
// //   );
// // }






// // "use client";

// // import { FormEvent, useEffect, useRef, useState } from "react";

// // type Message = {
// //   id: string;
// //   role: "user" | "assistant";
// //   content: string;
// // };

// // type Language = "English" | "Hindi" | "Marathi";

// // type SpeechRecognitionResultEvent = {
// //   results: ArrayLike<ArrayLike<{ transcript: string }>>;
// // };

// // type SpeechRecognitionInstance = {
// //   lang: string;
// //   continuous: boolean;
// //   interimResults: boolean;
// //   onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
// //   onerror: (() => void) | null;
// //   onend: (() => void) | null;
// //   start: () => void;
// //   stop: () => void;
// // };

// // type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
// // type Step = "chat" | "name" | "email" | "mobile";

// // type Intent = {
// //   id: string;
// //   label: Record<Language, string>;
// //   prompt: string;
// //   icon: string;
// // };

// // const welcomeMessages: Record<Language, string> = {
// //   English:
// //     "Hello! 👋 Welcome to ZeroBriks. I'm ZERA AI, your digital property assistant. How can I help you with your property journey today?",
// //   Hindi:
// //     "नमस्ते! 👋 ZeroBriks में आपका स्वागत है। मैं ZERA AI हूँ, आपका डिजिटल प्रॉपर्टी असिस्टेंट। आज मैं आपकी प्रॉपर्टी की यात्रा में कैसे मदद कर सकता हूँ?",
// //   Marathi:
// //     "नमस्कार! 👋 ZeroBriks मध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा डिजिटल प्रॉपर्टी असिस्टंट. आज मी तुमच्या प्रॉपर्टीच्या प्रवासात कशी मदत करू शकतो?",
// // };

// // const translations = {
// //   English: {
// //     askCity: "Great! 😊 Which city are you interested in?",
// //     cityPlaceholder: "Enter your city...",
// //     afterCity: (city: string) =>
// //       `Thank you! I can help you explore relevant properties and services in ${city}. What kind of property are you looking for?`,
// //     askName:
// //       "I'd be happy to help you with that! Before proceeding, may I have your full name?",
// //     askEmail: "Thank you! 😊 Please share your email address.",
// //     askMobile: "Great! 😊 Please share your 10-digit mobile number.",
// //     invalidName: "Please enter a valid full name.",
// //     invalidEmail: "Please enter a valid email address.",
// //     invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
// //     saved: (name: string) =>
// //       `Thank you, ${name}! 😊 Your details have been saved. You can continue chatting with me.`,
// //     saveError: "Unable to save your details. Please try again.",
// //     status: "Your digital property assistant",
// //     placeholder: "Type your requirement...",
// //     namePlaceholder: "Enter your full name...",
// //     emailPlaceholder: "Enter your email address...",
// //     mobilePlaceholder: "Enter your 10-digit mobile number...",
// //     footer: "AI can make mistakes. Verify important information.",
// //     launcher: "Chat with ZeroBriks",
// //     assistant: "ZeroBriks Property Assistant",
// //     typing: "Customer is typing",
// //     powered: "POWERED BY ZEROBRIKS",
// //     start: "START OF CONVERSATION",
// //     choose: "How can I help you today?",
// //     error: "Something went wrong. Please try again.",
// //   },
// //   Hindi: {
// //     askCity: "बहुत अच्छा! 😊 आप किस शहर में प्रॉपर्टी ढूँढ रहे हैं?",
// //     cityPlaceholder: "अपने शहर का नाम लिखें...",
// //     afterCity: (city: string) =>
// //       `धन्यवाद! मैं ${city} में आपके लिए उपयुक्त प्रॉपर्टी और सेवाएँ खोजने में मदद कर सकता हूँ। आप किस प्रकार की प्रॉपर्टी चाहते हैं?`,
// //     askName: "आगे बढ़ने से पहले कृपया अपना पूरा नाम बताएं।",
// //     askEmail: "धन्यवाद! 😊 कृपया अपना ईमेल एड्रेस बताएं।",
// //     askMobile: "बहुत अच्छा! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर बताएं।",
// //     invalidName: "कृपया अपना सही पूरा नाम दर्ज करें।",
// //     invalidEmail: "कृपया सही ईमेल एड्रेस दर्ज करें।",
// //     invalidMobile: "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
// //     saved: (name: string) =>
// //       `धन्यवाद ${name}! 😊 आपकी जानकारी सेव हो गई है। आप मुझसे बातचीत जारी रख सकते हैं।`,
// //     saveError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
// //     status: "आपका डिजिटल प्रॉपर्टी असिस्टेंट",
// //     placeholder: "अपनी आवश्यकता लिखें...",
// //     namePlaceholder: "अपना पूरा नाम लिखें...",
// //     emailPlaceholder: "अपना ईमेल एड्रेस लिखें...",
// //     mobilePlaceholder: "10 अंकों का मोबाइल नंबर लिखें...",
// //     footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
// //     launcher: "ZERA AI से चैट करें",
// //     assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
// //     typing: "ग्राहक टाइप कर रहा है",
// //     powered: "POWERED BY ZEROBRIKS",
// //     start: "बातचीत की शुरुआत",
// //     choose: "आज मैं आपकी क्या मदद कर सकता हूँ?",
// //     error: "कुछ गलत हुआ। कृपया दोबारा प्रयास करें।",
// //   },
// //   Marathi: {
// //     askCity: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
// //     cityPlaceholder: "तुमच्या शहराचे नाव टाका...",
// //     afterCity: (city: string) =>
// //       `धन्यवाद! मी ${city} मधील योग्य प्रॉपर्टी आणि सेवांबद्दल मदत करू शकतो. तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे?`,
// //     askName: "पुढे जाण्यापूर्वी कृपया तुमचे पूर्ण नाव सांगा.",
// //     askEmail: "धन्यवाद! 😊 कृपया तुमचा ईमेल अ‍ॅड्रेस सांगा.",
// //     askMobile: "छान! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर सांगा.",
// //     invalidName: "कृपया तुमचे योग्य पूर्ण नाव टाका.",
// //     invalidEmail: "कृपया योग्य ईमेल अ‍ॅड्रेस टाका.",
// //     invalidMobile: "कृपया योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
// //     saved: (name: string) =>
// //       `धन्यवाद ${name}! 😊 तुमची माहिती सेव्ह झाली आहे. तुम्ही माझ्याशी संवाद सुरू ठेवू शकता.`,
// //     saveError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
// //     status: "तुमचा डिजिटल प्रॉपर्टी असिस्टंट",
// //     placeholder: "तुमची गरज लिहा...",
// //     namePlaceholder: "तुमचे पूर्ण नाव टाका...",
// //     emailPlaceholder: "तुमचा ईमेल अ‍ॅड्रेस टाका...",
// //     mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
// //     footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
// //     launcher: "ZERA AI शी चॅट करा",
// //     assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
// //     typing: "ग्राहक टाइप करत आहे",
// //     powered: "POWERED BY ZEROBRIKS",
// //     start: "संवादाची सुरुवात",
// //     choose: "आज मी तुम्हाला कशी मदत करू शकतो?",
// //     error: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
// //   },
// // };

// // const intents: Intent[] = [
// //   {
// //     id: "buy",
// //     label: {
// //       English: "Buy Property",
// //       Hindi: "प्रॉपर्टी खरीदें",
// //       Marathi: "प्रॉपर्टी खरेदी करा",
// //     },
// //     prompt: "Buy Property",
// //     icon: "⌂",
// //   },
// //   {
// //     id: "rent",
// //     label: {
// //       English: "Rent Property",
// //       Hindi: "प्रॉपर्टी किराए पर लें",
// //       Marathi: "प्रॉपर्टी भाड्याने घ्या",
// //     },
// //     prompt: "Rent Property",
// //     icon: "⌕",
// //   },
// //   {
// //     id: "rent-out",
// //     label: {
// //       English: "Rent Out Property",
// //       Hindi: "प्रॉपर्टी किराए पर दें",
// //       Marathi: "प्रॉपर्टी भाड्याने द्या",
// //     },
// //     prompt: "Rent Out Property",
// //     icon: "⌂",
// //   },
// //   {
// //     id: "find-pg",
// //     label: {
// //       English: "Find PG or Hostel",
// //       Hindi: "PG या हॉस्टल खोजें",
// //       Marathi: "PG किंवा हॉस्टेल शोधा",
// //     },
// //     prompt: "Find PG or Hostel",
// //     icon: "⌂",
// //   },
// //   {
// //     id: "list-pg",
// //     label: {
// //       English: "List PG or Hostel",
// //       Hindi: "PG या हॉस्टल लिस्ट करें",
// //       Marathi: "PG किंवा हॉस्टेल लिस्ट करा",
// //     },
// //     prompt: "List PG or Hostel",
// //     icon: "＋",
// //   },
// //   {
// //     id: "new-project",
// //     label: {
// //       English: "List New Project",
// //       Hindi: "नया प्रोजेक्ट लिस्ट करें",
// //       Marathi: "नवीन प्रोजेक्ट लिस्ट करा",
// //     },
// //     prompt: "List New Project",
// //     icon: "▦",
// //   },
// //   {
// //     id: "explore",
// //     label: {
// //       English: "Just Exploring",
// //       Hindi: "बस जानकारी देख रहा हूँ",
// //       Marathi: "फक्त माहिती घेत आहे",
// //     },
// //     prompt: "Just Exploring",
// //     icon: "✦",
// //   },
// // ];

// // function makeMessage(
// //   role: Message["role"],
// //   content: string
// // ): Message {
// //   return {
// //     id: crypto.randomUUID(),
// //     role,
// //     content,
// //   };
// // }

// // export default function Home() {
// //   const [open, setOpen] = useState(false);
// //   const [language, setLanguage] = useState<Language>("English");

// //   const [messages, setMessages] = useState<Message[]>([
// //     {
// //       id: "welcome",
// //       role: "assistant",
// //       content: welcomeMessages.English,
// //     },
// //   ]);

// //   const [input, setInput] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [mode, setMode] = useState<"demo" | "ai">("demo");

// //   const [step, setStep] = useState<Step>("chat");
// //   const [showIntents, setShowIntents] = useState(true);
// //   const [awaitingCity, setAwaitingCity] = useState(false);

// //   const [selectedIntent, setSelectedIntent] = useState("");
// //   const [selectedCity, setSelectedCity] = useState("");

// //   const [sessionId, setSessionId] = useState("");
// //   const [customerId, setCustomerId] = useState("");

// //   const [customerName, setCustomerName] = useState("");
// //   const [customerEmail, setCustomerEmail] = useState("");
// //   const [customerMobile, setCustomerMobile] = useState("");

// //   const [isCustomerTyping, setIsCustomerTyping] = useState(false);
// //   const [isListening, setIsListening] = useState(false);
// //   const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
// //   const languageManuallySelectedRef = useRef(false);
// //   const lastSpokenMessageIdRef = useRef<string | null>(null);

// //   const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
// //     null
// //   );
// //   const bottomRef = useRef<HTMLDivElement>(null);

// //   const t = translations[language];

// //   useEffect(() => {
// //     setSessionId(crypto.randomUUID());

// //     // Respect an explicit Hindi/Marathi browser preference immediately.
// //     const browserLocale = (navigator.languages?.[0] || navigator.language || "en").toLowerCase();
// //     const browserLanguage: Language | null = browserLocale.startsWith("mr")
// //       ? "Marathi"
// //       : browserLocale.startsWith("hi")
// //         ? "Hindi"
// //         : null;

// //     if (browserLanguage) {
// //       setLanguage(browserLanguage);
// //       setMessages([{ id: "welcome", role: "assistant", content: welcomeMessages[browserLanguage] }]);
// //       return;
// //     }

// //     // Otherwise, use the customer's permitted location as a regional fallback.
// //     if ("geolocation" in navigator) {
// //       navigator.geolocation.getCurrentPosition(
// //         async ({ coords }) => {
// //           try {
// //             const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(coords.latitude)}&lon=${encodeURIComponent(coords.longitude)}&zoom=5&addressdetails=1`;
// //             const response = await fetch(url, { headers: { Accept: "application/json" } });
// //             if (!response.ok) return;
// //             const place = await response.json();
// //             const address = place.address || {};
// //             const region = String(address.state || address.region || "").toLowerCase();

// //             // Regional mapping is a fallback, not a claim about a person's identity.
// //             const hindiRegions = ["uttar pradesh", "madhya pradesh", "bihar", "jharkhand", "rajasthan", "haryana", "uttarakhand", "chhattisgarh", "delhi"];
// //             const detected: Language = region.includes("maharashtra")
// //               ? "Marathi"
// //               : hindiRegions.some((name) => region.includes(name))
// //                 ? "Hindi"
// //                 : "English";

// //             if (!languageManuallySelectedRef.current) {
// //               setLanguage(detected);
// //               setMessages((current) => current.length === 1 && current[0].id === "welcome"
// //                 ? [{ ...current[0], content: welcomeMessages[detected] }]
// //                 : current);
// //             }
// //           } catch (error) {
// //             console.warn("Could not determine regional language from location:", error);
// //           }
// //         },
// //         (error) => console.info("Location permission unavailable; using browser language.", error),
// //         { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
// //       );
// //     }
// //   }, []);

// //   useEffect(() => {
// //     return () => {
// //       if (typingTimeoutRef.current) {
// //         clearTimeout(typingTimeoutRef.current);
// //       }

// //       recognitionRef.current?.stop();

// //       if (typeof window !== "undefined") {
// //         window.speechSynthesis.cancel();
// //       }
// //     };
// //   }, []);

// //   useEffect(() => {
// //     if (open) {
// //       bottomRef.current?.scrollIntoView({
// //         behavior: "smooth",
// //       });
// //     }
// //   }, [messages, loading, open, step, showIntents]);

// //   useEffect(() => {
// //     if (!open || typeof window === "undefined" || !messages.length) return;
// //     const latest = messages[messages.length - 1];
// //     if (latest.role !== "assistant" || latest.id === lastSpokenMessageIdRef.current) return;
// //     lastSpokenMessageIdRef.current = latest.id;
// //     speakMessage(latest.content);
// //   }, [messages, open, language]);

// //   function clearTyping() {
// //     if (typingTimeoutRef.current) {
// //       clearTimeout(typingTimeoutRef.current);
// //       typingTimeoutRef.current = null;
// //     }

// //     setIsCustomerTyping(false);
// //   }

// //   function handleInputChange(value: string) {
// //     setInput(value);

// //     if (typingTimeoutRef.current) {
// //       clearTimeout(typingTimeoutRef.current);
// //     }

// //     if (value.trim() && !loading) {
// //       setIsCustomerTyping(true);

// //       typingTimeoutRef.current = setTimeout(() => {
// //         setIsCustomerTyping(false);
// //       }, 1500);
// //     } else {
// //       setIsCustomerTyping(false);
// //     }
// //   }

// //   function changeLanguage(nextLanguage: Language) {
// //     languageManuallySelectedRef.current = true;
// //     setLanguage(nextLanguage);

// //     setMessages((current) => {
// //       if (
// //         current.length === 1 &&
// //         current[0].id === "welcome"
// //       ) {
// //         return [
// //           {
// //             ...current[0],
// //             content: welcomeMessages[nextLanguage],
// //           },
// //         ];
// //       }

// //       return current;
// //     });
// //   }

// //   function chooseIntent(intent: Intent) {
// //     if (loading || step !== "chat") return;

// //     clearTyping();

// //     setSelectedIntent(intent.prompt);
// //     setAwaitingCity(true);
// //     setShowIntents(false);

// //     setMessages((current) => [
// //       ...current,
// //       makeMessage("user", intent.label[language]),
// //       makeMessage("assistant", t.askCity),
// //     ]);
// //   }

// //   async function saveCustomer(
// //     finalName: string,
// //     finalEmail: string,
// //     finalMobile: string,
// //     conversationMessages: Message[]
// //   ) {
// //     if (!sessionId) {
// //       throw new Error("Please wait a moment and try again.");
// //     }

// //     setLoading(true);

// //     const safeMessages = conversationMessages
// //       .filter((message) => {
// //         if (message.role !== "user") return true;

// //         const content = message.content.trim();

// //         return (
// //           content !== finalName &&
// //           content.toLowerCase() !== finalEmail.toLowerCase() &&
// //           content.replace(/\D/g, "") !== finalMobile
// //         );
// //       })
// //       .map(({ role, content }) => ({
// //         role,
// //         content,
// //       }));

// //     try {
// //       const response = await fetch("/api/customer", {
// //         method: "POST",
// //         headers: {
// //           "Content-Type": "application/json",
// //         },
// //         body: JSON.stringify({
// //           sessionId,
// //           name: finalName,
// //           email: finalEmail,
// //           mobile: finalMobile,
// //           language,
// //           messages: safeMessages,
// //         }),
// //       });

// //       const data = await response.json();

// //       if (!response.ok || !data.success || !data.customerId) {
// //         throw new Error(data.error || t.saveError);
// //       }

// //       setCustomerId(data.customerId);

// //       setMessages((current) => [
// //         ...current,
// //         makeMessage("assistant", t.saved(finalName)),
// //       ]);

// //       setStep("chat");
// //     } catch (error) {
// //       console.error("Customer registration error:", error);

// //       setMessages((current) => [
// //         ...current,
// //         makeMessage(
// //           "assistant",
// //           error instanceof Error ? error.message : t.saveError
// //         ),
// //       ]);

// //       // Keep the user on the mobile step so they can retry.
// //       setStep("mobile");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   async function send(rawText: string) {
// //     const value = rawText.trim();

// //     if (!value || loading) return;

// //     clearTyping();
// //     setInput("");

// //     const userMessage = makeMessage("user", value);
// //     const nextMessages = [...messages, userMessage];

// //     setMessages(nextMessages);

// //     // Collect name only when the backend requests contact details.
// //     if (step === "name") {
// //       if (value.length < 2 || /^\d+$/.test(value)) {
// //         setMessages([
// //           ...nextMessages,
// //           makeMessage("assistant", t.invalidName),
// //         ]);
// //         return;
// //       }

// //       setCustomerName(value);

// //       setMessages([
// //         ...nextMessages,
// //         makeMessage("assistant", t.askEmail),
// //       ]);

// //       setStep("email");
// //       return;
// //     }

// //     if (step === "email") {
// //       const cleanEmail = value.toLowerCase();

// //       if (
// //         !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
// //         cleanEmail.length > 254
// //       ) {
// //         setMessages([
// //           ...nextMessages,
// //           makeMessage("assistant", t.invalidEmail),
// //         ]);
// //         return;
// //       }

// //       setCustomerEmail(cleanEmail);

// //       setMessages([
// //         ...nextMessages,
// //         makeMessage("assistant", t.askMobile),
// //       ]);

// //       setStep("mobile");
// //       return;
// //     }

// //     if (step === "mobile") {
// //       const cleanMobile = value.replace(/\D/g, "");

// //       if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
// //         setMessages([
// //           ...nextMessages,
// //           makeMessage("assistant", t.invalidMobile),
// //         ]);
// //         return;
// //       }

// //       setCustomerMobile(cleanMobile);

// //       await saveCustomer(
// //         customerName,
// //         customerEmail,
// //         cleanMobile,
// //         nextMessages
// //       );

// //       return;
// //     }

// //     // The customer chooses an intent first, then provides a city.
// //     // Send both pieces of information to the backend.
// //     let apiMessage = value;

// //     if (awaitingCity) {
// //       setSelectedCity(value);
// //       setAwaitingCity(false);

// //       apiMessage =
// //         `Customer intent: ${selectedIntent}. ` +
// //         `Interested city: ${value}. ` +
// //         `Continue the property assistance conversation by asking ` +
// //         `the next relevant requirement question.`;

// //       setMessages([
// //         ...nextMessages,
// //         makeMessage("assistant", t.afterCity(value)),
// //       ]);
// //     }

// //     setShowIntents(false);
// //     setLoading(true);

// //     try {
// //       if (!sessionId) {
// //         throw new Error("Please wait a moment and try again.");
// //       }

// //       const history = messages
// //         .slice(-20)
// //         .map(({ role, content }) => ({
// //           role,
// //           content,
// //         }));

// //       const response = await fetch("/api/chat", {
// //         method: "POST",
// //         headers: {
// //           "Content-Type": "application/json",
// //         },
// //         body: JSON.stringify({
// //           message: apiMessage,
// //           history,
// //           language,
// //           sessionId,
// //           ...(customerId ? { customerId } : {}),
// //           intent: selectedIntent || undefined,
// //           city: awaitingCity ? value : selectedCity || undefined,
// //         }),
// //       });

// //       const data = await response.json();

// //       if (!response.ok || !data.success) {
// //         throw new Error(data.error || t.error);
// //       }

// //       setMode(data.mode || "demo");

// //       if (data.reply) {
// //         setMessages((current) => [
// //           ...current,
// //           makeMessage("assistant", data.reply),
// //         ]);
// //       }

// //       // The backend decides when contact information is required.
// //       if (data.collectContact && !customerId) {
// //         setMessages((current) => [
// //           ...current,
// //           makeMessage("assistant", t.askName),
// //         ]);

// //         setStep("name");
// //       }
// //     } catch (error) {
// //       console.error("Chat API error:", error);

// //       setMessages((current) => [
// //         ...current,
// //         makeMessage(
// //           "assistant",
// //           error instanceof Error ? error.message : t.error
// //         ),
// //       ]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   function getSpeechLanguage() {
// //     if (language === "Hindi") return "hi-IN";
// //     if (language === "Marathi") return "mr-IN";
// //     return "en-IN";
// //   }

// //   function startVoiceInput() {
// //     const speechWindow = window as Window & {
// //       SpeechRecognition?: SpeechRecognitionConstructor;
// //       webkitSpeechRecognition?: SpeechRecognitionConstructor;
// //     };

// //     const Recognition =
// //       speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

// //     if (!Recognition) {
// //       window.alert(
// //         "Voice input is not supported in this browser. Please use Chrome or Edge."
// //       );
// //       return;
// //     }

// //     recognitionRef.current?.stop();

// //     const recognition = new Recognition();
// //     recognition.lang = getSpeechLanguage();
// //     recognition.continuous = false;
// //     recognition.interimResults = false;

// //     recognition.onresult = (event) => {
// //       const transcript = Array.from(event.results)
// //         .map((result) => result[0]?.transcript || "")
// //         .join(" ")
// //         .trim();

// //       if (transcript) handleInputChange(transcript);
// //     };

// //     recognition.onerror = () => setIsListening(false);
// //     recognition.onend = () => setIsListening(false);

// //     recognitionRef.current = recognition;
// //     setIsListening(true);

// //     try {
// //       recognition.start();
// //     } catch {
// //       setIsListening(false);
// //       window.alert(
// //         "Unable to start the microphone. Please check microphone permission."
// //       );
// //     }
// //   }

// //   function stopVoiceInput() {
// //     recognitionRef.current?.stop();
// //     setIsListening(false);
// //   }

// //   // FIXED: Avoid the TypeScript "Property alert does not exist on never" error.
// //   function speakMessage(content: string) {
// //     if (typeof window === "undefined") {
// //       return;
// //     }

// //     const speechSynthesis = window.speechSynthesis;

// //     if (!speechSynthesis) {
// //       console.warn("Voice playback is not supported in this browser.");
// //       return;
// //     }

// //     speechSynthesis.cancel();

// //     const utterance = new SpeechSynthesisUtterance(content);
// //     utterance.lang = getSpeechLanguage();
// //     utterance.rate = 1;
// //     utterance.pitch = 1;

// //     speechSynthesis.speak(utterance);
// //   }

// //   function submit(event: FormEvent<HTMLFormElement>) {
// //     event.preventDefault();
// //     void send(input);
// //   }

// //   function restart() {
// //     clearTyping();

// //     setSessionId(crypto.randomUUID());
// //     setCustomerId("");

// //     setCustomerName("");
// //     setCustomerEmail("");
// //     setCustomerMobile("");

// //     setSelectedIntent("");
// //     setSelectedCity("");

// //     setAwaitingCity(false);
// //     setShowIntents(true);
// //     setStep("chat");

// //     setMode("demo");
// //     setInput("");

// //     setMessages([
// //       {
// //         id: "welcome",
// //         role: "assistant",
// //         content: welcomeMessages[language],
// //       },
// //     ]);
// //   }

// //   const placeholder =
// //     step === "name"
// //       ? t.namePlaceholder
// //       : step === "email"
// //         ? t.emailPlaceholder
// //         : step === "mobile"
// //           ? t.mobilePlaceholder
// //           : awaitingCity
// //             ? t.cityPlaceholder
// //             : t.placeholder;

// //   return (
// //     <main className="widget-demo-page">
// //       <div className="widget-note">
// //         <span className="note-mark">Z</span>
// //       </div>

// //       {open && (
// //         <section className="zera-widget" aria-label="ZERA AI chat window">
// //           <header className="widget-header">
// //             <div className="widget-avatar">
// //               ✦<i />
// //             </div>

// //             <div className="widget-title">
// //               <strong>ZeroBriks AI</strong>
// //               <span>
// //                 <i /> {t.assistant}
// //               </span>
// //             </div>

// //             <div className="widget-controls">
// //               <label className="sr-only" htmlFor="zera-language">
// //                 Chat language
// //               </label>

// //               <select
// //                 id="zera-language"
// //                 value={language}
// //                 onChange={(event) =>
// //                   changeLanguage(event.target.value as Language)
// //                 }
// //                 aria-label="Select language"
// //               >
// //                 <option value="English">English</option>
// //                 <option value="Hindi">हिन्दी</option>
// //                 <option value="Marathi">मराठी</option>
// //               </select>

// //               <button
// //                 type="button"
// //                 onClick={restart}
// //                 title="Restart chat"
// //                 aria-label="Restart chat"
// //               >
// //                 ↻
// //               </button>

// //               <button
// //                 type="button"
// //                 onClick={() => setOpen(false)}
// //                 title="Close chat"
// //                 aria-label="Close chat"
// //               >
// //                 ×
// //               </button>
// //             </div>
// //           </header>

// //           <div className="widget-status">
// //             <span>◇</span>
// //             {t.status}
// //             <b>{mode === "ai" ? "AI" : "DEMO"}</b>
// //           </div>

// //           <div className="widget-messages" aria-live="polite">
// //             <div className="widget-date">{t.start}</div>

// //             {messages.map((message, index) => (
// //               <div
// //                 key={message.id}
// //                 className={`widget-message ${message.role}`}
// //               >
// //                 {message.role === "assistant" && (
// //                   <div className="widget-mini-avatar">✦</div>
// //                 )}

// //                 <div className="widget-message-body">
// //                   <div className="widget-bubble">{message.content}</div>

// //                   {message.role === "assistant" && (
// //                     <button
// //                       type="button"
// //                       onClick={() => speakMessage(message.content)}
// //                       aria-label="Listen to ZERA AI response"
// //                       title="Listen to response"
// //                       style={{
// //                         border: "none",
// //                         background: "transparent",
// //                         cursor: "pointer",
// //                         padding: "4px 6px",
// //                         fontSize: "14px",
// //                         lineHeight: 1,
// //                       }}
// //                     >
// //                       🔊
// //                     </button>
// //                   )}

// //                   <small>
// //                     {message.role === "assistant" ? "ZERA AI" : "YOU"}
// //                     {index === 0 ? " · JUST NOW" : ""}
// //                   </small>
// //                 </div>
// //               </div>
// //             ))}

// //             {showIntents && step === "chat" && (
// //               <div className="widget-quick-actions">
// //                 <p>{t.choose}</p>

// //                 {intents.map((intent) => (
// //                   <button
// //                     type="button"
// //                     key={intent.id}
// //                     onClick={() => chooseIntent(intent)}
// //                     disabled={loading}
// //                   >
// //                     <span>{intent.icon}</span>
// //                     <b>{intent.label[language]}</b>
// //                     <i>›</i>
// //                   </button>
// //                 ))}
// //               </div>
// //             )}

// //             {loading && (
// //               <div className="widget-message assistant">
// //                 <div className="widget-mini-avatar">✦</div>
// //                 <div className="widget-typing">
// //                   <i />
// //                   <i />
// //                   <i />
// //                 </div>
// //               </div>
// //             )}

// //             <div ref={bottomRef} />
// //           </div>

// //           {isCustomerTyping && !loading && (
// //             <div className="customer-typing" aria-live="polite">
// //               <span>{t.typing}</span>

// //               <div className="customer-typing-dots">
// //                 <span />
// //                 <span />
// //                 <span />
// //               </div>
// //             </div>
// //           )}

// //           <form className="widget-composer" onSubmit={submit}>
// //             <button
// //               type="button"
// //               onClick={isListening ? stopVoiceInput : startVoiceInput}
// //               disabled={loading}
// //               aria-label={isListening ? "Stop voice input" : "Start voice input"}
// //               title={isListening ? "Stop listening" : "Speak"}
// //               style={{
// //                 border: "none",
// //                 background: "transparent",
// //                 cursor: loading ? "not-allowed" : "pointer",
// //                 padding: "0 8px",
// //                 fontSize: "17px",
// //                 lineHeight: 1,
// //                 opacity: loading ? 0.5 : 1,
// //               }}
// //             >
// //               {isListening ? "⏹" : "🎙️"}
// //             </button>

// //             <input
// //               value={input}
// //               onChange={(event) => handleInputChange(event.target.value)}
// //               placeholder={placeholder}
// //               aria-label="Type your message"
// //               maxLength={
// //                 step === "mobile"
// //                   ? 10
// //                   : step === "email"
// //                     ? 254
// //                     : 4000
// //               }
// //               type={
// //                 step === "mobile"
// //                   ? "tel"
// //                   : step === "email"
// //                     ? "email"
// //                     : "text"
// //               }
// //               disabled={loading}
// //             />

// //             <button
// //               type="submit"
// //               disabled={!input.trim() || loading}
// //               aria-label="Send message"
// //             >
// //               ➤
// //             </button>
// //           </form>

// //           <footer className="widget-footer">
// //             <span>{t.footer}</span>
// //             <b>{t.powered}</b>
// //           </footer>
// //         </section>
// //       )}

// //       <button
// //         type="button"
// //         className={`zera-launcher ${open ? "launcher-open" : ""}`}
// //         onClick={() => setOpen((value) => !value)}
// //         aria-label={
// //           open ? "Close ZeroBriks AI chat" : "Open ZeroBriks AI chat"
// //         }
// //       >
// //         {open ? (
// //           <span className="launcher-close">×</span>
// //         ) : (
// //           <>
// //             <span className="launcher-spark">✦</span>
// //             <span className="launcher-label">{t.launcher}</span>
// //             <span className="launcher-pulse" />
// //           </>
// //         )}
// //       </button>
// //     </main>
// //   );
// // }




// "use client";

// import { FormEvent, useEffect, useRef, useState } from "react";

// type Message = {
//   id: string;
//   role: "user" | "assistant";
//   content: string;
// };

// type Language = "English" | "Hindi" | "Marathi";

// type SpeechRecognitionResultEvent = {
//   results: ArrayLike<ArrayLike<{ transcript: string }>>;
// };

// type SpeechRecognitionInstance = {
//   lang: string;
//   continuous: boolean;
//   interimResults: boolean;
//   onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
//   onerror: (() => void) | null;
//   onend: (() => void) | null;
//   start: () => void;
//   stop: () => void;
// };

// type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
// type Step = "chat" | "name" | "email" | "mobile";

// type Intent = {
//   id: string;
//   label: Record<Language, string>;
//   prompt: string;
//   icon: string;
// };

// const welcomeMessages: Record<Language, string> = {
//   English:
//     "Hello! 👋 Welcome to ZeroBriks. I'm ZERA AI, your digital property assistant. How can I help you with your property journey today?",
//   Hindi:
//     "नमस्ते! 👋 ZeroBriks में आपका स्वागत है। मैं ZERA AI हूँ, आपका डिजिटल प्रॉपर्टी असिस्टेंट। आज मैं आपकी प्रॉपर्टी की यात्रा में कैसे मदद कर सकता हूँ?",
//   Marathi:
//     "नमस्कार! 👋 ZeroBriks मध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा डिजिटल प्रॉपर्टी असिस्टंट. आज मी तुमच्या प्रॉपर्टीच्या प्रवासात कशी मदत करू शकतो?",
// };

// const translations = {
//   English: {
//     askCity: "Great! 😊 Which city are you interested in?",
//     cityPlaceholder: "Enter your city...",
//     afterCity: (city: string) =>
//       `Thank you! I can help you explore relevant properties and services in ${city}. What kind of property are you looking for?`,
//     askName:
//       "I'd be happy to help you with that! Before proceeding, may I have your full name?",
//     askEmail: "Thank you! 😊 Please share your email address.",
//     askMobile: "Great! 😊 Please share your 10-digit mobile number.",
//     invalidName: "Please enter a valid full name.",
//     invalidEmail: "Please enter a valid email address.",
//     invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
//     saved: (name: string) =>
//       `Thank you, ${name}! 😊 Your details have been saved. You can continue chatting with me.`,
//     saveError: "Unable to save your details. Please try again.",
//     status: "Your digital property assistant",
//     placeholder: "Type your requirement...",
//     namePlaceholder: "Enter your full name...",
//     emailPlaceholder: "Enter your email address...",
//     mobilePlaceholder: "Enter your 10-digit mobile number...",
//     footer: "AI can make mistakes. Verify important information.",
//     launcher: "Chat with ZeroBriks",
//     assistant: "ZeroBriks Property Assistant",
//     typing: "Customer is typing",
//     powered: "POWERED BY ZEROBRIKS",
//     start: "START OF CONVERSATION",
//     choose: "How can I help you today?",
//     error: "Something went wrong. Please try again.",
//   },
//   Hindi: {
//     askCity: "बहुत अच्छा! 😊 आप किस शहर में प्रॉपर्टी ढूँढ रहे हैं?",
//     cityPlaceholder: "अपने शहर का नाम लिखें...",
//     afterCity: (city: string) =>
//       `धन्यवाद! मैं ${city} में आपके लिए उपयुक्त प्रॉपर्टी और सेवाएँ खोजने में मदद कर सकता हूँ। आप किस प्रकार की प्रॉपर्टी चाहते हैं?`,
//     askName: "आगे बढ़ने से पहले कृपया अपना पूरा नाम बताएं।",
//     askEmail: "धन्यवाद! 😊 कृपया अपना ईमेल एड्रेस बताएं।",
//     askMobile: "बहुत अच्छा! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर बताएं।",
//     invalidName: "कृपया अपना सही पूरा नाम दर्ज करें।",
//     invalidEmail: "कृपया सही ईमेल एड्रेस दर्ज करें।",
//     invalidMobile: "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
//     saved: (name: string) =>
//       `धन्यवाद ${name}! 😊 आपकी जानकारी सेव हो गई है। आप मुझसे बातचीत जारी रख सकते हैं।`,
//     saveError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
//     status: "आपका डिजिटल प्रॉपर्टी असिस्टेंट",
//     placeholder: "अपनी आवश्यकता लिखें...",
//     namePlaceholder: "अपना पूरा नाम लिखें...",
//     emailPlaceholder: "अपना ईमेल एड्रेस लिखें...",
//     mobilePlaceholder: "10 अंकों का मोबाइल नंबर लिखें...",
//     footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
//     launcher: "ZERA AI से चैट करें",
//     assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
//     typing: "ग्राहक टाइप कर रहा है",
//     powered: "POWERED BY ZEROBRIKS",
//     start: "बातचीत की शुरुआत",
//     choose: "आज मैं आपकी क्या मदद कर सकता हूँ?",
//     error: "कुछ गलत हुआ। कृपया दोबारा प्रयास करें।",
//   },
//   Marathi: {
//     askCity: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
//     cityPlaceholder: "तुमच्या शहराचे नाव टाका...",
//     afterCity: (city: string) =>
//       `धन्यवाद! मी ${city} मधील योग्य प्रॉपर्टी आणि सेवांबद्दल मदत करू शकतो. तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे?`,
//     askName: "पुढे जाण्यापूर्वी कृपया तुमचे पूर्ण नाव सांगा.",
//     askEmail: "धन्यवाद! 😊 कृपया तुमचा ईमेल अ‍ॅड्रेस सांगा.",
//     askMobile: "छान! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर सांगा.",
//     invalidName: "कृपया तुमचे योग्य पूर्ण नाव टाका.",
//     invalidEmail: "कृपया योग्य ईमेल अ‍ॅड्रेस टाका.",
//     invalidMobile: "कृपया योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
//     saved: (name: string) =>
//       `धन्यवाद ${name}! 😊 तुमची माहिती सेव्ह झाली आहे. तुम्ही माझ्याशी संवाद सुरू ठेवू शकता.`,
//     saveError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
//     status: "तुमचा डिजिटल प्रॉपर्टी असिस्टंट",
//     placeholder: "तुमची गरज लिहा...",
//     namePlaceholder: "तुमचे पूर्ण नाव टाका...",
//     emailPlaceholder: "तुमचा ईमेल अ‍ॅड्रेस टाका...",
//     mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
//     footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
//     launcher: "ZERA AI शी चॅट करा",
//     assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
//     typing: "ग्राहक टाइप करत आहे",
//     powered: "POWERED BY ZEROBRIKS",
//     start: "संवादाची सुरुवात",
//     choose: "आज मी तुम्हाला कशी मदत करू शकतो?",
//     error: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
//   },
// };

// const intents: Intent[] = [
//   {
//     id: "buy",
//     label: {
//       English: "Buy Property",
//       Hindi: "प्रॉपर्टी खरीदें",
//       Marathi: "प्रॉपर्टी खरेदी करा",
//     },
//     prompt: "Buy Property",
//     icon: "⌂",
//   },
//   {
//     id: "rent",
//     label: {
//       English: "Rent Property",
//       Hindi: "प्रॉपर्टी किराए पर लें",
//       Marathi: "प्रॉपर्टी भाड्याने घ्या",
//     },
//     prompt: "Rent Property",
//     icon: "⌕",
//   },
//   {
//     id: "rent-out",
//     label: {
//       English: "Rent Out Property",
//       Hindi: "प्रॉपर्टी किराए पर दें",
//       Marathi: "प्रॉपर्टी भाड्याने द्या",
//     },
//     prompt: "Rent Out Property",
//     icon: "⌂",
//   },
//   {
//     id: "find-pg",
//     label: {
//       English: "Find PG or Hostel",
//       Hindi: "PG या हॉस्टल खोजें",
//       Marathi: "PG किंवा हॉस्टेल शोधा",
//     },
//     prompt: "Find PG or Hostel",
//     icon: "⌂",
//   },
//   {
//     id: "list-pg",
//     label: {
//       English: "List PG or Hostel",
//       Hindi: "PG या हॉस्टल लिस्ट करें",
//       Marathi: "PG किंवा हॉस्टेल लिस्ट करा",
//     },
//     prompt: "List PG or Hostel",
//     icon: "＋",
//   },
//   {
//     id: "new-project",
//     label: {
//       English: "List New Project",
//       Hindi: "नया प्रोजेक्ट लिस्ट करें",
//       Marathi: "नवीन प्रोजेक्ट लिस्ट करा",
//     },
//     prompt: "List New Project",
//     icon: "▦",
//   },
//   {
//     id: "explore",
//     label: {
//       English: "Just Exploring",
//       Hindi: "बस जानकारी देख रहा हूँ",
//       Marathi: "फक्त माहिती घेत आहे",
//     },
//     prompt: "Just Exploring",
//     icon: "✦",
//   },
// ];

// function makeMessage(
//   role: Message["role"],
//   content: string
// ): Message {
//   return {
//     id: crypto.randomUUID(),
//     role,
//     content,
//   };
// }

// export default function Home() {
//   const [open, setOpen] = useState(false);
//   const [language, setLanguage] = useState<Language>("English");

//   const [messages, setMessages] = useState<Message[]>([
//     {
//       id: "welcome",
//       role: "assistant",
//       content: welcomeMessages.English,
//     },
//   ]);

//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [mode, setMode] = useState<"demo" | "ai">("demo");

//   const [step, setStep] = useState<Step>("chat");
//   const [showIntents, setShowIntents] = useState(true);
//   const [awaitingCity, setAwaitingCity] = useState(false);

//   const [selectedIntent, setSelectedIntent] = useState("");
//   const [selectedCity, setSelectedCity] = useState("");

//   const [sessionId, setSessionId] = useState("");
//   const [customerId, setCustomerId] = useState("");

//   const [customerName, setCustomerName] = useState("");
//   const [customerEmail, setCustomerEmail] = useState("");
//   const [customerMobile, setCustomerMobile] = useState("");

//   const [isCustomerTyping, setIsCustomerTyping] = useState(false);
//   const [isListening, setIsListening] = useState(false);
//   const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
//   const languageManuallySelectedRef = useRef(false);
//   const lastSpokenMessageIdRef = useRef<string | null>(null);

//   const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
//     null
//   );
//   const bottomRef = useRef<HTMLDivElement>(null);

//   const t = translations[language];

//   useEffect(() => {
//     setSessionId(crypto.randomUUID());

//     // Respect an explicit Hindi/Marathi browser preference immediately.
//     const browserLocale = (navigator.languages?.[0] || navigator.language || "en").toLowerCase();
//     const browserLanguage: Language | null = browserLocale.startsWith("mr")
//       ? "Marathi"
//       : browserLocale.startsWith("hi")
//         ? "Hindi"
//         : null;

//     if (browserLanguage) {
//       setLanguage(browserLanguage);
//       setMessages([{ id: "welcome", role: "assistant", content: welcomeMessages[browserLanguage] }]);
//       return;
//     }

//     // Otherwise, use the customer's permitted location as a regional fallback.
//     if ("geolocation" in navigator) {
//       navigator.geolocation.getCurrentPosition(
//         async ({ coords }) => {
//           try {
//             const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(coords.latitude)}&lon=${encodeURIComponent(coords.longitude)}&zoom=5&addressdetails=1`;
//             const response = await fetch(url, { headers: { Accept: "application/json" } });
//             if (!response.ok) return;
//             const place = await response.json();
//             const address = place.address || {};
//             const region = String(address.state || address.region || "").toLowerCase();

//             // Regional mapping is a fallback, not a claim about a person's identity.
//             const hindiRegions = ["uttar pradesh", "madhya pradesh", "bihar", "jharkhand", "rajasthan", "haryana", "uttarakhand", "chhattisgarh", "delhi"];
//             const detected: Language = region.includes("maharashtra")
//               ? "Marathi"
//               : hindiRegions.some((name) => region.includes(name))
//                 ? "Hindi"
//                 : "English";

//             if (!languageManuallySelectedRef.current) {
//               setLanguage(detected);
//               setMessages((current) => current.length === 1 && current[0].id === "welcome"
//                 ? [{ ...current[0], content: welcomeMessages[detected] }]
//                 : current);
//             }
//           } catch (error) {
//             console.warn("Could not determine regional language from location:", error);
//           }
//         },
//         (error) => console.info("Location permission unavailable; using browser language.", error),
//         { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
//       );
//     }
//   }, []);

//   useEffect(() => {
//     return () => {
//       if (typingTimeoutRef.current) {
//         clearTimeout(typingTimeoutRef.current);
//       }

//       recognitionRef.current?.stop();

//       if (typeof window !== "undefined") {
//         window.speechSynthesis.cancel();
//       }
//     };
//   }, []);

//   useEffect(() => {
//     if (open) {
//       bottomRef.current?.scrollIntoView({
//         behavior: "smooth",
//       });
//     }
//   }, [messages, loading, open, step, showIntents]);

//   useEffect(() => {
//     if (!open || typeof window === "undefined" || !messages.length) return;
//     const latest = messages[messages.length - 1];
//     if (latest.role !== "assistant" || latest.id === lastSpokenMessageIdRef.current) return;
//     lastSpokenMessageIdRef.current = latest.id;
//     speakMessage(latest.content);
//   }, [messages, open, language]);

//   function clearTyping() {
//     if (typingTimeoutRef.current) {
//       clearTimeout(typingTimeoutRef.current);
//       typingTimeoutRef.current = null;
//     }

//     setIsCustomerTyping(false);
//   }

//   function handleInputChange(value: string) {
//     setInput(value);

//     if (typingTimeoutRef.current) {
//       clearTimeout(typingTimeoutRef.current);
//     }

//     if (value.trim() && !loading) {
//       setIsCustomerTyping(true);

//       typingTimeoutRef.current = setTimeout(() => {
//         setIsCustomerTyping(false);
//       }, 1500);
//     } else {
//       setIsCustomerTyping(false);
//     }
//   }

//   function changeLanguage(nextLanguage: Language) {
//     languageManuallySelectedRef.current = true;
//     setLanguage(nextLanguage);

//     setMessages((current) => {
//       if (
//         current.length === 1 &&
//         current[0].id === "welcome"
//       ) {
//         return [
//           {
//             ...current[0],
//             content: welcomeMessages[nextLanguage],
//           },
//         ];
//       }

//       return current;
//     });
//   }

//   function chooseIntent(intent: Intent) {
//     if (loading || step !== "chat") return;

//     clearTyping();

//     setSelectedIntent(intent.prompt);
//     setAwaitingCity(true);
//     setShowIntents(false);

//     setMessages((current) => [
//       ...current,
//       makeMessage("user", intent.label[language]),
//       makeMessage("assistant", t.askCity),
//     ]);
//   }

//   async function saveCustomer(
//     finalName: string,
//     finalEmail: string,
//     finalMobile: string,
//     conversationMessages: Message[]
//   ) {
//     if (!sessionId) {
//       throw new Error("Please wait a moment and try again.");
//     }

//     setLoading(true);

//     const safeMessages = conversationMessages
//       .filter((message) => {
//         if (message.role !== "user") return true;

//         const content = message.content.trim();

//         return (
//           content !== finalName &&
//           content.toLowerCase() !== finalEmail.toLowerCase() &&
//           content.replace(/\D/g, "") !== finalMobile
//         );
//       })
//       .map(({ role, content }) => ({
//         role,
//         content,
//       }));

//     try {
//       const response = await fetch("/api/customer", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           sessionId,
//           name: finalName,
//           email: finalEmail,
//           mobile: finalMobile,
//           language,
//           messages: safeMessages,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok || !data.success || !data.customerId) {
//         throw new Error(data.error || t.saveError);
//       }

//       setCustomerId(data.customerId);

//       setMessages((current) => [
//         ...current,
//         makeMessage("assistant", t.saved(finalName)),
//       ]);

//       setStep("chat");
//     } catch (error) {
//       console.error("Customer registration error:", error);

//       setMessages((current) => [
//         ...current,
//         makeMessage(
//           "assistant",
//           error instanceof Error ? error.message : t.saveError
//         ),
//       ]);

//       // Keep the user on the mobile step so they can retry.
//       setStep("mobile");
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function send(rawText: string) {
//     const value = rawText.trim();

//     if (!value || loading) return;

//     clearTyping();
//     setInput("");

//     const userMessage = makeMessage("user", value);
//     const nextMessages = [...messages, userMessage];

//     setMessages(nextMessages);

//     // Collect name only when the backend requests contact details.
//     if (step === "name") {
//       if (value.length < 2 || /^\d+$/.test(value)) {
//         setMessages([
//           ...nextMessages,
//           makeMessage("assistant", t.invalidName),
//         ]);
//         return;
//       }

//       setCustomerName(value);

//       setMessages([
//         ...nextMessages,
//         makeMessage("assistant", t.askEmail),
//       ]);

//       setStep("email");
//       return;
//     }

//     if (step === "email") {
//       const cleanEmail = value.toLowerCase();

//       if (
//         !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
//         cleanEmail.length > 254
//       ) {
//         setMessages([
//           ...nextMessages,
//           makeMessage("assistant", t.invalidEmail),
//         ]);
//         return;
//       }

//       setCustomerEmail(cleanEmail);

//       setMessages([
//         ...nextMessages,
//         makeMessage("assistant", t.askMobile),
//       ]);

//       setStep("mobile");
//       return;
//     }

//     if (step === "mobile") {
//       const cleanMobile = value.replace(/\D/g, "");

//       if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
//         setMessages([
//           ...nextMessages,
//           makeMessage("assistant", t.invalidMobile),
//         ]);
//         return;
//       }

//       setCustomerMobile(cleanMobile);

//       await saveCustomer(
//         customerName,
//         customerEmail,
//         cleanMobile,
//         nextMessages
//       );

//       return;
//     }

//     // The customer chooses an intent first, then provides a city.
//     // Send both pieces of information to the backend.
//     let apiMessage = value;

//     if (awaitingCity) {
//       setSelectedCity(value);
//       setAwaitingCity(false);

//       apiMessage =
//         `Customer intent: ${selectedIntent}. ` +
//         `Interested city: ${value}. ` +
//         `Continue the property assistance conversation by asking ` +
//         `the next relevant requirement question.`;

//       setMessages([
//         ...nextMessages,
//         makeMessage("assistant", t.afterCity(value)),
//       ]);
//     }

//     setShowIntents(false);
//     setLoading(true);

//     try {
//       if (!sessionId) {
//         throw new Error("Please wait a moment and try again.");
//       }

//       const history = messages
//         .slice(-20)
//         .map(({ role, content }) => ({
//           role,
//           content,
//         }));

//       const response = await fetch("/api/chat", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           message: apiMessage,
//           history,
//           language,
//           sessionId,
//           ...(customerId ? { customerId } : {}),
//           intent: selectedIntent || undefined,
//           city: awaitingCity ? value : selectedCity || undefined,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok || !data.success) {
//         throw new Error(data.error || t.error);
//       }

//       setMode(data.mode || "demo");

//       if (data.reply) {
//         setMessages((current) => [
//           ...current,
//           makeMessage("assistant", data.reply),
//         ]);
//       }

//       // The backend decides when contact information is required.
//       if (data.collectContact && !customerId) {
//         setMessages((current) => [
//           ...current,
//           makeMessage("assistant", t.askName),
//         ]);

//         setStep("name");
//       }
//     } catch (error) {
//       console.error("Chat API error:", error);

//       setMessages((current) => [
//         ...current,
//         makeMessage(
//           "assistant",
//           error instanceof Error ? error.message : t.error
//         ),
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   function getSpeechLanguage() {
//     if (language === "Hindi") return "hi-IN";
//     if (language === "Marathi") return "mr-IN";
//     return "en-IN";
//   }

//   function startVoiceInput() {
//     const speechWindow = window as Window & {
//       SpeechRecognition?: SpeechRecognitionConstructor;
//       webkitSpeechRecognition?: SpeechRecognitionConstructor;
//     };

//     const Recognition =
//       speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

//     if (!Recognition) {
//       window.alert(
//         "Voice input is not supported in this browser. Please use Chrome or Edge."
//       );
//       return;
//     }

//     recognitionRef.current?.stop();

//     const recognition = new Recognition();
//     recognition.lang = getSpeechLanguage();
//     recognition.continuous = false;
//     recognition.interimResults = false;

//     recognition.onresult = (event) => {
//       const transcript = Array.from(event.results)
//         .map((result) => result[0]?.transcript || "")
//         .join(" ")
//         .trim();

//       if (transcript) handleInputChange(transcript);
//     };

//     recognition.onerror = () => setIsListening(false);
//     recognition.onend = () => setIsListening(false);

//     recognitionRef.current = recognition;
//     setIsListening(true);

//     try {
//       recognition.start();
//     } catch {
//       setIsListening(false);
//       window.alert(
//         "Unable to start the microphone. Please check microphone permission."
//       );
//     }
//   }

//   function stopVoiceInput() {
//     recognitionRef.current?.stop();
//     setIsListening(false);
//   }

//   // FIXED: Avoid the TypeScript "Property alert does not exist on never" error.
//   function speakMessage(content: string) {
//     if (typeof window === "undefined") {
//       return;
//     }

//     const speechSynthesis = window.speechSynthesis;

//     if (!speechSynthesis) {
//       console.warn("Voice playback is not supported in this browser.");
//       return;
//     }

//     speechSynthesis.cancel();

//     const utterance = new SpeechSynthesisUtterance(content);
//     utterance.lang = getSpeechLanguage();
//     utterance.rate = 1;
//     utterance.pitch = 1;

//     speechSynthesis.speak(utterance);
//   }

//   function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     void send(input);
//   }

//   function restart() {
//     clearTyping();

//     setSessionId(crypto.randomUUID());
//     setCustomerId("");

//     setCustomerName("");
//     setCustomerEmail("");
//     setCustomerMobile("");

//     setSelectedIntent("");
//     setSelectedCity("");

//     setAwaitingCity(false);
//     setShowIntents(true);
//     setStep("chat");

//     setMode("demo");
//     setInput("");

//     setMessages([
//       {
//         id: "welcome",
//         role: "assistant",
//         content: welcomeMessages[language],
//       },
//     ]);
//   }

//   const placeholder =
//     step === "name"
//       ? t.namePlaceholder
//       : step === "email"
//         ? t.emailPlaceholder
//         : step === "mobile"
//           ? t.mobilePlaceholder
//           : awaitingCity
//             ? t.cityPlaceholder
//             : t.placeholder;

//   return (
//     <main className="widget-demo-page">
//       <div className="widget-note">
//         <span className="note-mark">Z</span>
//       </div>

//       {open && (
//         <section className="zera-widget" aria-label="ZERA AI chat window">
//           <header className="widget-header">
//             <div className="widget-avatar">
//               ✦<i />
//             </div>

//             <div className="widget-title">
//               <strong>ZeroBriks AI</strong>
//               <span>
//                 <i /> {t.assistant}
//               </span>
//             </div>

//             <div className="widget-controls">
//               <label className="sr-only" htmlFor="zera-language">
//                 Chat language
//               </label>

//               <select
//                 id="zera-language"
//                 value={language}
//                 onChange={(event) =>
//                   changeLanguage(event.target.value as Language)
//                 }
//                 aria-label="Select language"
//               >
//                 <option value="English">English</option>
//                 <option value="Hindi">हिन्दी</option>
//                 <option value="Marathi">मराठी</option>
//               </select>

//               <button
//                 type="button"
//                 onClick={restart}
//                 title="Restart chat"
//                 aria-label="Restart chat"
//               >
//                 ↻
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setOpen(false)}
//                 title="Close chat"
//                 aria-label="Close chat"
//               >
//                 ×
//               </button>
//             </div>
//           </header>

//           <div className="widget-status">
//             <span>◇</span>
//             {t.status}
//             <b>{mode === "ai" ? "AI" : "DEMO"}</b>
//           </div>

//           <div className="widget-messages" aria-live="polite">
//             <div className="widget-date">{t.start}</div>

//             {messages.map((message, index) => (
//               <div
//                 key={message.id}
//                 className={`widget-message ${message.role}`}
//               >
//                 {message.role === "assistant" && (
//                   <div className="widget-mini-avatar">✦</div>
//                 )}

//                 <div className="widget-message-body">
//                   <div className="widget-bubble">{message.content}</div>

//                   {message.role === "assistant" && (
//                     <button
//                       type="button"
//                       onClick={() => speakMessage(message.content)}
//                       aria-label="Listen to ZERA AI response"
//                       title="Listen to response"
//                       style={{
//                         border: "none",
//                         background: "transparent",
//                         cursor: "pointer",
//                         padding: "4px 6px",
//                         fontSize: "14px",
//                         lineHeight: 1,
//                       }}
//                     >
//                       🔊
//                     </button>
//                   )}

//                   <small>
//                     {message.role === "assistant" ? "ZERA AI" : "YOU"}
//                     {index === 0 ? " · JUST NOW" : ""}
//                   </small>
//                 </div>
//               </div>
//             ))}

//             {showIntents && step === "chat" && (
//               <div className="widget-quick-actions">
//                 <p>{t.choose}</p>

//                 {intents.map((intent) => (
//                   <button
//                     type="button"
//                     key={intent.id}
//                     onClick={() => chooseIntent(intent)}
//                     disabled={loading}
//                   >
//                     <span>{intent.icon}</span>
//                     <b>{intent.label[language]}</b>
//                     <i>›</i>
//                   </button>
//                 ))}
//               </div>
//             )}

//             {loading && (
//               <div className="widget-message assistant">
//                 <div className="widget-mini-avatar">✦</div>
//                 <div className="widget-typing">
//                   <i />
//                   <i />
//                   <i />
//                 </div>
//               </div>
//             )}

//             <div ref={bottomRef} />
//           </div>

//           {isCustomerTyping && !loading && (
//             <div className="customer-typing" aria-live="polite">
//               <span>{t.typing}</span>

//               <div className="customer-typing-dots">
//                 <span />
//                 <span />
//                 <span />
//               </div>
//             </div>
//           )}

//           <form className="widget-composer" onSubmit={submit}>
//             <button
//               type="button"
//               onClick={isListening ? stopVoiceInput : startVoiceInput}
//               disabled={loading}
//               aria-label={isListening ? "Stop voice input" : "Start voice input"}
//               title={isListening ? "Stop listening" : "Speak"}
//               style={{
//                 border: "none",
//                 background: "transparent",
//                 cursor: loading ? "not-allowed" : "pointer",
//                 padding: "0 8px",
//                 fontSize: "17px",
//                 lineHeight: 1,
//                 opacity: loading ? 0.5 : 1,
//               }}
//             >
//               {isListening ? "⏹" : "🎙️"}
//             </button>

//             <input
//               value={input}
//               onChange={(event) => handleInputChange(event.target.value)}
//               placeholder={placeholder}
//               aria-label="Type your message"
//               maxLength={
//                 step === "mobile"
//                   ? 10
//                   : step === "email"
//                     ? 254
//                     : 4000
//               }
//               type={
//                 step === "mobile"
//                   ? "tel"
//                   : step === "email"
//                     ? "email"
//                     : "text"
//               }
//               disabled={loading}
//             />

//             <button
//               type="submit"
//               disabled={!input.trim() || loading}
//               aria-label="Send message"
//             >
//               ➤
//             </button>
//           </form>

//           <footer className="widget-footer">
//             <span>{t.footer}</span>
//             <b>{t.powered}</b>
//           </footer>
//         </section>
//       )}

//       <button
//         type="button"
//         className={`zera-launcher ${open ? "launcher-open" : ""}`}
//         onClick={() => setOpen((value) => !value)}
//         aria-label={
//           open ? "Close ZeroBriks AI chat" : "Open ZeroBriks AI chat"
//         }
//       >
//         {open ? (
//           <span className="launcher-close">×</span>
//         ) : (
//           <>
//             <span className="launcher-spark">✦</span>
//             <span className="launcher-label">{t.launcher}</span>
//             <span className="launcher-pulse" />
//           </>
//         )}
//       </button>
//     </main>
//   );
// }





"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Language = "English" | "Hindi" | "Marathi";

type SpeechRecognitionResultEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
type Step = "chat" | "name" |  "mobile";

type Intent = {
  id: string;
  label: Record<Language, string>;
  prompt: string;
  icon: string;
};

const welcomeMessages: Record<Language, string> = {
  English:
    "Hello! 👋 Welcome to ZeroBriks. I'm ZERA AI, your digital property assistant. How can I help you with your property journey today?",
  Hindi:
    "नमस्ते! 👋 ZeroBriks में आपका स्वागत है। मैं ZERA AI हूँ, आपका डिजिटल प्रॉपर्टी असिस्टेंट। आज मैं आपकी प्रॉपर्टी की यात्रा में कैसे मदद कर सकता हूँ?",
  Marathi:
    "नमस्कार! 👋 ZeroBriks मध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा डिजिटल प्रॉपर्टी असिस्टंट. आज मी तुमच्या प्रॉपर्टीच्या प्रवासात कशी मदत करू शकतो?",
};

const translations = {
  English: {
    askCity: "Great! 😊 Which city are you interested in?",
    cityPlaceholder: "Enter your city...",
    afterCity: (city: string) =>
      `Thank you! I can help you explore relevant properties and services in ${city}. What kind of property are you looking for?`,
    askName:
      "I'd be happy to help you with that! Before proceeding, may I have your full name?",
    askMobile: "Great! 😊 Please share your 10-digit mobile number.",
    invalidName: "Please enter a valid full name.",
    invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
    saved: (name: string) =>
      `Thank you, ${name}! 😊 Your details have been saved. You can continue chatting with me.`,
    saveError: "Unable to save your details. Please try again.",
    status: "Your digital property assistant",
    placeholder: "Type your requirement...",
    namePlaceholder: "Enter your full name...",
    mobilePlaceholder: "Enter your 10-digit mobile number...",
    footer: "AI can make mistakes. Verify important information.",
    launcher: "Chat with ZeroBriks",
    assistant: "ZeroBriks Property Assistant",
    typing: "Customer is typing",
    powered: "POWERED BY ZEROBRIKS",
    start: "START OF CONVERSATION",
    choose: "How can I help you today?",
    error: "Something went wrong. Please try again.",
  },
  Hindi: {
    askCity: "बहुत अच्छा! 😊 आप किस शहर में प्रॉपर्टी ढूँढ रहे हैं?",
    cityPlaceholder: "अपने शहर का नाम लिखें...",
    afterCity: (city: string) =>
      `धन्यवाद! मैं ${city} में आपके लिए उपयुक्त प्रॉपर्टी और सेवाएँ खोजने में मदद कर सकता हूँ। आप किस प्रकार की प्रॉपर्टी चाहते हैं?`,
    askName: "आगे बढ़ने से पहले कृपया अपना पूरा नाम बताएं।",
    askMobile: "बहुत अच्छा! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर बताएं।",
    invalidName: "कृपया अपना सही पूरा नाम दर्ज करें।",
    invalidMobile: "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
    saved: (name: string) =>
      `धन्यवाद ${name}! 😊 आपकी जानकारी सेव हो गई है। आप मुझसे बातचीत जारी रख सकते हैं।`,
    saveError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
    status: "आपका डिजिटल प्रॉपर्टी असिस्टेंट",
    placeholder: "अपनी आवश्यकता लिखें...",
    namePlaceholder: "अपना पूरा नाम लिखें...",
    mobilePlaceholder: "10 अंकों का मोबाइल नंबर लिखें...",
    footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
    launcher: "ZERA AI से चैट करें",
    assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
    typing: "ग्राहक टाइप कर रहा है",
    powered: "POWERED BY ZEROBRIKS",
    start: "बातचीत की शुरुआत",
    choose: "आज मैं आपकी क्या मदद कर सकता हूँ?",
    error: "कुछ गलत हुआ। कृपया दोबारा प्रयास करें।",
  },
  Marathi: {
    askCity: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
    cityPlaceholder: "तुमच्या शहराचे नाव टाका...",
    afterCity: (city: string) =>
      `धन्यवाद! मी ${city} मधील योग्य प्रॉपर्टी आणि सेवांबद्दल मदत करू शकतो. तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे?`,
    askName: "पुढे जाण्यापूर्वी कृपया तुमचे पूर्ण नाव सांगा.",
    askMobile: "छान! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर सांगा.",
    invalidName: "कृपया तुमचे योग्य पूर्ण नाव टाका.",
    invalidMobile: "कृपया योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
    saved: (name: string) =>
      `धन्यवाद ${name}! 😊 तुमची माहिती सेव्ह झाली आहे. तुम्ही माझ्याशी संवाद सुरू ठेवू शकता.`,
    saveError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
    status: "तुमचा डिजिटल प्रॉपर्टी असिस्टंट",
    placeholder: "तुमची गरज लिहा...",
    namePlaceholder: "तुमचे पूर्ण नाव टाका...",
    mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
    footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
    launcher: "ZERA AI शी चॅट करा",
    assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
    typing: "ग्राहक टाइप करत आहे",
    powered: "POWERED BY ZEROBRIKS",
    start: "संवादाची सुरुवात",
    choose: "आज मी तुम्हाला कशी मदत करू शकतो?",
    error: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा.",
  },
};

const intents: Intent[] = [
  {
    id: "buy",
    label: {
      English: "Buy Property",
      Hindi: "प्रॉपर्टी खरीदें",
      Marathi: "प्रॉपर्टी खरेदी करा",
    },
    prompt: "Buy Property",
    icon: "⌂",
  },
  {
    id: "rent",
    label: {
      English: "Rent Property",
      Hindi: "प्रॉपर्टी किराए पर लें",
      Marathi: "प्रॉपर्टी भाड्याने घ्या",
    },
    prompt: "Rent Property",
    icon: "⌕",
  },
  {
    id: "rent-out",
    label: {
      English: "Rent Out Property",
      Hindi: "प्रॉपर्टी किराए पर दें",
      Marathi: "प्रॉपर्टी भाड्याने द्या",
    },
    prompt: "Rent Out Property",
    icon: "⌂",
  },
  {
    id: "find-pg",
    label: {
      English: "Find PG or Hostel",
      Hindi: "PG या हॉस्टल खोजें",
      Marathi: "PG किंवा हॉस्टेल शोधा",
    },
    prompt: "Find PG or Hostel",
    icon: "⌂",
  },
  {
    id: "list-pg",
    label: {
      English: "List PG or Hostel",
      Hindi: "PG या हॉस्टल लिस्ट करें",
      Marathi: "PG किंवा हॉस्टेल लिस्ट करा",
    },
    prompt: "List PG or Hostel",
    icon: "＋",
  },
  {
    id: "new-project",
    label: {
      English: "List New Project",
      Hindi: "नया प्रोजेक्ट लिस्ट करें",
      Marathi: "नवीन प्रोजेक्ट लिस्ट करा",
    },
    prompt: "List New Project",
    icon: "▦",
  },
  {
    id: "explore",
    label: {
      English: "Just Exploring",
      Hindi: "बस जानकारी देख रहा हूँ",
      Marathi: "फक्त माहिती घेत आहे",
    },
    prompt: "Just Exploring",
    icon: "✦",
  },
];

function makeMessage(
  role: Message["role"],
  content: string
): Message {
  return {
    id: crypto.randomUUID(),
    role,
    content,
  };
}

export default function Home() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("English");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: welcomeMessages.English,
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"demo" | "ai">("demo");

  const [step, setStep] = useState<Step>("chat");
  const [showIntents, setShowIntents] = useState(true);
  const [awaitingCity, setAwaitingCity] = useState(false);

  const [selectedIntent, setSelectedIntent] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const [sessionId, setSessionId] = useState("");
  const [customerId, setCustomerId] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");

  const [isCustomerTyping, setIsCustomerTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const languageManuallySelectedRef = useRef(false);
  const lastSpokenMessageIdRef = useRef<string | null>(null);

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const bottomRef = useRef<HTMLDivElement>(null);

  const t = translations[language];

  useEffect(() => {
    setSessionId(crypto.randomUUID());

    // Respect an explicit Hindi/Marathi browser preference immediately.
    const browserLocale = (navigator.languages?.[0] || navigator.language || "en").toLowerCase();
    const browserLanguage: Language | null = browserLocale.startsWith("mr")
      ? "Marathi"
      : browserLocale.startsWith("hi")
        ? "Hindi"
        : null;

    if (browserLanguage) {
      setLanguage(browserLanguage);
      setMessages([{ id: "welcome", role: "assistant", content: welcomeMessages[browserLanguage] }]);
      return;
    }

    // Otherwise, use the customer's permitted location as a regional fallback.
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(coords.latitude)}&lon=${encodeURIComponent(coords.longitude)}&zoom=5&addressdetails=1`;
            const response = await fetch(url, { headers: { Accept: "application/json" } });
            if (!response.ok) return;
            const place = await response.json();
            const address = place.address || {};
            const region = String(address.state || address.region || "").toLowerCase();

            // Regional mapping is a fallback, not a claim about a person's identity.
            const hindiRegions = ["uttar pradesh", "madhya pradesh", "bihar", "jharkhand", "rajasthan", "haryana", "uttarakhand", "chhattisgarh", "delhi"];
            const detected: Language = region.includes("maharashtra")
              ? "Marathi"
              : hindiRegions.some((name) => region.includes(name))
                ? "Hindi"
                : "English";

            if (!languageManuallySelectedRef.current) {
              setLanguage(detected);
              setMessages((current) => current.length === 1 && current[0].id === "welcome"
                ? [{ ...current[0], content: welcomeMessages[detected] }]
                : current);
            }
          } catch (error) {
            console.warn("Could not determine regional language from location:", error);
          }
        },
        (error) => console.info("Location permission unavailable; using browser language.", error),
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      recognitionRef.current?.stop();

      if (typeof window !== "undefined") {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, loading, open, step, showIntents]);

  useEffect(() => {
    if (!open || typeof window === "undefined" || !messages.length) return;
    const latest = messages[messages.length - 1];
    if (latest.role !== "assistant" || latest.id === lastSpokenMessageIdRef.current) return;
    lastSpokenMessageIdRef.current = latest.id;
    speakMessage(latest.content);
  }, [messages, open, language]);

  function clearTyping() {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    setIsCustomerTyping(false);
  }

  function handleInputChange(value: string) {
    setInput(value);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (value.trim() && !loading) {
      setIsCustomerTyping(true);

      typingTimeoutRef.current = setTimeout(() => {
        setIsCustomerTyping(false);
      }, 1500);
    } else {
      setIsCustomerTyping(false);
    }
  }

  function changeLanguage(nextLanguage: Language) {
    languageManuallySelectedRef.current = true;
    setLanguage(nextLanguage);

    setMessages((current) => {
      if (
        current.length === 1 &&
        current[0].id === "welcome"
      ) {
        return [
          {
            ...current[0],
            content: welcomeMessages[nextLanguage],
          },
        ];
      }

      return current;
    });
  }

  function chooseIntent(intent: Intent) {
    if (loading || step !== "chat") return;

    clearTyping();

    setSelectedIntent(intent.prompt);
    setAwaitingCity(true);
    setShowIntents(false);

    setMessages((current) => [
      ...current,
      makeMessage("user", intent.label[language]),
      makeMessage("assistant", t.askCity),
    ]);
  }

  async function saveCustomer(
    finalName: string,
    finalMobile: string,
    conversationMessages: Message[]
  ) {
    if (!sessionId) {
      throw new Error("Please wait a moment and try again.");
    }

    setLoading(true);

    const safeMessages = conversationMessages
      .filter((message) => {
        if (message.role !== "user") return true;

        const content = message.content.trim();

        return (
          content !== finalName &&
          content.replace(/\D/g, "") !== finalMobile
        );
      })
      .map(({ role, content }) => ({
        role,
        content,
      }));

    try {
      const response = await fetch("/api/customer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          name: finalName,
          email: "",
          mobile: finalMobile,
          language,
          messages: safeMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.customerId) {
        throw new Error(data.error || t.saveError);
      }

      setCustomerId(data.customerId);

      setMessages((current) => [
        ...current,
        makeMessage("assistant", t.saved(finalName)),
      ]);

      setStep("chat");
    } catch (error) {
      console.error("Customer registration error:", error);

      setMessages((current) => [
        ...current,
        makeMessage(
          "assistant",
          error instanceof Error ? error.message : t.saveError
        ),
      ]);

      // Keep the user on the mobile step so they can retry.
      setStep("mobile");
    } finally {
      setLoading(false);
    }
  }

  async function send(rawText: string) {
    const value = rawText.trim();

    if (!value || loading) return;

    clearTyping();
    setInput("");

    const userMessage = makeMessage("user", value);
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);

    // Collect name only when the backend requests contact details.
    if (step === "name") {
      if (value.length < 2 || /^\d+$/.test(value)) {
        setMessages([
          ...nextMessages,
          makeMessage("assistant", t.invalidName),
        ]);
        return;
      }

      setCustomerName(value);

      setMessages([
        ...nextMessages,
        makeMessage("assistant", t.askMobile),
      ]);

      setStep("mobile");
      return;
    }

    if (step === "mobile") {
      const cleanMobile = value.replace(/\D/g, "");

      if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
        setMessages([
          ...nextMessages,
          makeMessage("assistant", t.invalidMobile),
        ]);
        return;
      }

      setCustomerMobile(cleanMobile);

      await saveCustomer(
        customerName,
        cleanMobile,
        nextMessages
      );

      return;
    }

    // The customer chooses an intent first, then provides a city.
    // Send both pieces of information to the backend.
    let apiMessage = value;

    if (awaitingCity) {
      setSelectedCity(value);
      setAwaitingCity(false);

      apiMessage =
        `Customer intent: ${selectedIntent}. ` +
        `Interested city: ${value}. ` +
        `Continue the property assistance conversation by asking ` +
        `the next relevant requirement question.`;

      setMessages([
        ...nextMessages,
        makeMessage("assistant", t.afterCity(value)),
      ]);
    }

    setShowIntents(false);
    setLoading(true);

    try {
      if (!sessionId) {
        throw new Error("Please wait a moment and try again.");
      }

      const history = messages
        .slice(-20)
        .map(({ role, content }) => ({
          role,
          content,
        }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: apiMessage,
          history,
          language,
          sessionId,
          ...(customerId ? { customerId } : {}),
          intent: selectedIntent || undefined,
          city: awaitingCity ? value : selectedCity || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || t.error);
      }

      setMode(data.mode || "demo");

      if (data.reply) {
        setMessages((current) => [
          ...current,
          makeMessage("assistant", data.reply),
        ]);
      }

      // The backend decides when contact information is required.
      if (data.collectContact && !customerId) {
        setMessages((current) => [
          ...current,
          makeMessage("assistant", t.askName),
        ]);

        setStep("name");
      }
    } catch (error) {
      console.error("Chat API error:", error);

      setMessages((current) => [
        ...current,
        makeMessage(
          "assistant",
          error instanceof Error ? error.message : t.error
        ),
      ]);
    } finally {
      setLoading(false);
    }
  }

  function getSpeechLanguage() {
    if (language === "Hindi") return "hi-IN";
    if (language === "Marathi") return "mr-IN";
    return "en-IN";
  }

  function startVoiceInput() {
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };

    const Recognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      window.alert(
        "Voice input is not supported in this browser. Please use Chrome or Edge."
      );
      return;
    }

    recognitionRef.current?.stop();

    const recognition = new Recognition();
    recognition.lang = getSpeechLanguage();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      if (transcript) handleInputChange(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      window.alert(
        "Unable to start the microphone. Please check microphone permission."
      );
    }
  }

  function stopVoiceInput() {
    recognitionRef.current?.stop();
    setIsListening(false);
  }

  // FIXED: Avoid the TypeScript "Property alert does not exist on never" error.
  function speakMessage(content: string) {
    if (typeof window === "undefined") {
      return;
    }

    const speechSynthesis = window.speechSynthesis;

    if (!speechSynthesis) {
      console.warn("Voice playback is not supported in this browser.");
      return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(content);
    utterance.lang = getSpeechLanguage();
    utterance.rate = 1;
    utterance.pitch = 1;

    speechSynthesis.speak(utterance);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  function restart() {
    clearTyping();

    setSessionId(crypto.randomUUID());
    setCustomerId("");

    setCustomerName("");
    setCustomerMobile("");

    setSelectedIntent("");
    setSelectedCity("");

    setAwaitingCity(false);
    setShowIntents(true);
    setStep("chat");

    setMode("demo");
    setInput("");

    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: welcomeMessages[language],
      },
    ]);
  }

  const placeholder =
    step === "name"
      ? t.namePlaceholder
      : step === "mobile"
        ? t.mobilePlaceholder
        : awaitingCity
          ? t.cityPlaceholder
          : t.placeholder;

  return (
    <main className="widget-demo-page">
      <div className="widget-note">
        <span className="note-mark">Z</span>
      </div>

      {open && (
        <section className="zera-widget" aria-label="ZERA AI chat window">
          <header className="widget-header">
            <div className="widget-avatar">
              ✦<i />
            </div>

            <div className="widget-title">
              <strong>ZeroBriks AI</strong>
              <span>
                <i /> {t.assistant}
              </span>
            </div>

            <div className="widget-controls">
              <label className="sr-only" htmlFor="zera-language">
                Chat language
              </label>

              <select
                id="zera-language"
                value={language}
                onChange={(event) =>
                  changeLanguage(event.target.value as Language)
                }
                aria-label="Select language"
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Marathi">मराठी</option>
              </select>

              <button
                type="button"
                onClick={restart}
                title="Restart chat"
                aria-label="Restart chat"
              >
                ↻
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close chat"
                aria-label="Close chat"
              >
                ×
              </button>
            </div>
          </header>

          <div className="widget-status">
            <span>◇</span>
            {t.status}
            <b>{mode === "ai" ? "AI" : "DEMO"}</b>
          </div>

          <div className="widget-messages" aria-live="polite">
            <div className="widget-date">{t.start}</div>

            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`widget-message ${message.role}`}
              >
                {message.role === "assistant" && (
                  <div className="widget-mini-avatar">✦</div>
                )}

                <div className="widget-message-body">
                  <div className="widget-bubble">{message.content}</div>

                  {message.role === "assistant" && (
                    <button
                      type="button"
                      onClick={() => speakMessage(message.content)}
                      aria-label="Listen to ZERA AI response"
                      title="Listen to response"
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        padding: "4px 6px",
                        fontSize: "14px",
                        lineHeight: 1,
                      }}
                    >
                      🔊
                    </button>
                  )}

                  <small>
                    {message.role === "assistant" ? "ZERA AI" : "YOU"}
                    {index === 0 ? " · JUST NOW" : ""}
                  </small>
                </div>
              </div>
            ))}

            {showIntents && step === "chat" && (
              <div className="widget-quick-actions">
                <p>{t.choose}</p>

                {intents.map((intent) => (
                  <button
                    type="button"
                    key={intent.id}
                    onClick={() => chooseIntent(intent)}
                    disabled={loading}
                  >
                    <span>{intent.icon}</span>
                    <b>{intent.label[language]}</b>
                    <i>›</i>
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="widget-message assistant">
                <div className="widget-mini-avatar">✦</div>
                <div className="widget-typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {isCustomerTyping && !loading && (
            <div className="customer-typing" aria-live="polite">
              <span>{t.typing}</span>

              <div className="customer-typing-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <form className="widget-composer" onSubmit={submit}>
            <button
              type="button"
              onClick={isListening ? stopVoiceInput : startVoiceInput}
              disabled={loading}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              title={isListening ? "Stop listening" : "Speak"}
              style={{
                border: "none",
                background: "transparent",
                cursor: loading ? "not-allowed" : "pointer",
                padding: "0 8px",
                fontSize: "17px",
                lineHeight: 1,
                opacity: loading ? 0.5 : 1,
              }}
            >
              {isListening ? "⏹" : "🎙️"}
            </button>

            <input
              value={input}
              onChange={(event) => handleInputChange(event.target.value)}
              placeholder={placeholder}
              aria-label="Type your message"
              maxLength={step === "mobile" ? 10 : 4000}
              type={step === "mobile" ? "tel" : "text"}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          <footer className="widget-footer">
            <span>{t.footer}</span>
            <b>{t.powered}</b>
          </footer>
        </section>
      )}

      <button
        type="button"
        className={`zera-launcher ${open ? "launcher-open" : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={
          open ? "Close ZeroBriks AI chat" : "Open ZeroBriks AI chat"
        }
      >
        {open ? (
          <span className="launcher-close">×</span>
        ) : (
          <>
            <span className="launcher-spark">✦</span>
            <span className="launcher-label">{t.launcher}</span>
            <span className="launcher-pulse" />
          </>
        )}
      </button>
    </main>
  );
}
