// "use client";

// import { FormEvent, useEffect, useRef, useState } from "react";

// type Message = {
//   id: string;
//   role: "user" | "assistant";
//   content: string;
// };

// type Language = "English" | "Hindi" | "Marathi";

// const translations = {
//   English: {
//     welcome:
//       "Hello! 👋 Welcome to Zerobriks. I'm ZERA AI, your property assistant. May I know your name?",
//     validName: "Please enter your valid name.",
//     askMobile: (name: string) =>
//       `Thank you, ${name}! 😊 Please share your 10-digit mobile number.`,
//     invalidMobile:
//       "Please enter a valid 10-digit Indian mobile number.",
//     received: (name: string) =>
//       `Thank you, ${name}! Your details have been received. 😊 How can I help you today? You can find a property, list your property, or learn more about Zerobriks.`,
//     choose: "Choose what you'd like to do",
//     find: "Find a property",
//     findDesc: "Rent or buy a home",
//     list: "List my property",
//     listDesc: "Sell or rent out",
//     learn: "Learn Zerobriks",
//     learnDesc: "How it works",
//     assistance: "Get assistance",
//     assistanceDesc: "Support and help",
//     status: "Ask anything about your property journey",
//     suggestions: [
//       "2 BHK for rent",
//       "How does it work?",
//       "I want to sell",
//     ],
//     namePlaceholder: "Enter your name...",
//     mobilePlaceholder: "Enter 10-digit mobile number...",
//     messagePlaceholder: "Type your message...",
//     footer: "AI can make mistakes. Verify important information.",
//     note: "Your website content stays behind the chat.",
//     launcher: "Chat with ZeroBriks",
//     assistant: "Zerobriks Property Assistant",
//   },

//   Hindi: {
//     welcome:
//       "नमस्ते! 👋 ज़ीरोब्रिक्स में आपका स्वागत है। मैं ZERA AI हूँ, आपका प्रॉपर्टी असिस्टेंट। क्या मैं आपका नाम जान सकता हूँ?",
//     validName: "कृपया अपना सही नाम दर्ज करें।",
//     askMobile: (name: string) =>
//       `धन्यवाद ${name}! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर दर्ज करें।`,
//     invalidMobile:
//       "कृपया अपना सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
//     received: (name: string) =>
//       `धन्यवाद ${name}! आपकी जानकारी प्राप्त हो गई है। 😊 आज मैं आपकी क्या मदद कर सकता हूँ? आप प्रॉपर्टी खोज सकते हैं, अपनी प्रॉपर्टी लिस्ट कर सकते हैं या ज़ीरोब्रिक्स के बारे में जान सकते हैं।`,
//     choose: "आप क्या करना चाहते हैं?",
//     find: "प्रॉपर्टी खोजें",
//     findDesc: "घर किराए पर लें या खरीदें",
//     list: "मेरी प्रॉपर्टी लिस्ट करें",
//     listDesc: "बेचें या किराए पर दें",
//     learn: "ज़ीरोब्रिक्स के बारे में जानें",
//     learnDesc: "यह कैसे काम करता है",
//     assistance: "सहायता प्राप्त करें",
//     assistanceDesc: "सपोर्ट और मदद",
//     status: "अपनी प्रॉपर्टी से जुड़ा कोई भी सवाल पूछें",
//     suggestions: [
//       "2 BHK किराए पर चाहिए",
//       "यह कैसे काम करता है?",
//       "मुझे बेचना है",
//     ],
//     namePlaceholder: "अपना नाम दर्ज करें...",
//     mobilePlaceholder: "10 अंकों का मोबाइल नंबर दर्ज करें...",
//     messagePlaceholder: "अपना संदेश लिखें...",
//     footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
//     note: "आपकी वेबसाइट की सामग्री चैट के पीछे सुरक्षित रहती है।",
//     launcher: "ZERA AI से चैट करें",
//     assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
//   },

//   Marathi: {
//     welcome:
//       "नमस्कार! 👋 झिरोब्रिक्समध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा प्रॉपर्टी असिस्टंट. कृपया तुमचे नाव सांगाल का?",
//     validName: "कृपया तुमचे योग्य नाव टाका.",
//     askMobile: (name: string) =>
//       `धन्यवाद ${name}! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर टाका.`,
//     invalidMobile:
//       "कृपया तुमचा योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
//     received: (name: string) =>
//       `धन्यवाद ${name}! तुमची माहिती मिळाली आहे. 😊 आज मी तुम्हाला कशी मदत करू शकतो? तुम्ही प्रॉपर्टी शोधू शकता, तुमची प्रॉपर्टी लिस्ट करू शकता किंवा झिरोब्रिक्सबद्दल अधिक जाणून घेऊ शकता.`,
//     choose: "तुम्हाला काय करायचे आहे?",
//     find: "प्रॉपर्टी शोधा",
//     findDesc: "घर भाड्याने घ्या किंवा खरेदी करा",
//     list: "माझी प्रॉपर्टी लिस्ट करा",
//     listDesc: "विक्री करा किंवा भाड्याने द्या",
//     learn: "झिरोब्रिक्सबद्दल जाणून घ्या",
//     learnDesc: "हे कसे कार्य करते",
//     assistance: "मदत मिळवा",
//     assistanceDesc: "सपोर्ट आणि मदत",
//     status: "तुमच्या प्रॉपर्टीबद्दल काहीही विचारा",
//     suggestions: [
//       "2 BHK भाड्याने हवे आहे",
//       "हे कसे कार्य करते?",
//       "मला विकायचे आहे",
//     ],
//     namePlaceholder: "तुमचे नाव टाका...",
//     mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
//     messagePlaceholder: "तुमचा संदेश लिहा...",
//     footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
//     note: "तुमच्या वेबसाइटची सामग्री चॅटच्या मागे सुरक्षित राहते.",
//     launcher: "ZERA AI शी चॅट करा",
//     assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
//   },
// };

// const initial: Message[] = [
//   {
//     id: "welcome",
//     role: "assistant",
//     content: translations.English.welcome,
//   },
// ];

// export default function Home() {
  
//   const [open, setOpen] = useState(false);
//   const [messages, setMessages] = useState<Message[]>(initial);
//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [mode, setMode] = useState<"demo" | "ai">("demo");
//   const [language, setLanguage] = useState<Language>("English");
//   const [showQuickActions, setShowQuickActions] = useState(false);

//   const [customerName, setCustomerName] = useState("");
//   const [customerMobile, setCustomerMobile] = useState("");
//   const [step, setStep] = useState<"name" | "mobile" | "chat">("name");

//   const bottomRef = useRef<HTMLDivElement>(null);

//   const t = translations[language];

//   const quickActions = [
//     {
//       icon: "⌕",
//       title: t.find,
//       desc: t.findDesc,
//       prompt: "I want to find a property.",
//     },
//     {
//       icon: "⌂",
//       title: t.list,
//       desc: t.listDesc,
//       prompt: "I want to list my property.",
//     },
//     {
//       icon: "✦",
//       title: t.learn,
//       desc: t.learnDesc,
//       prompt: "How does Zerobriks work?",
//     },
//     {
//       icon: "☏",
//       title: t.assistance,
//       desc: t.assistanceDesc,
//       prompt: "I need assistance.",
//     },
//   ];

//   useEffect(() => {
//     if (open) {
//       bottomRef.current?.scrollIntoView({
//         behavior: "smooth",
//       });
//     }
//   }, [messages, loading, open]);

//   function changeLanguage(nextLanguage: Language) {
//     setLanguage(nextLanguage);

//     if (step === "name") {
//       setMessages(current =>
//         current.map((message, index) =>
//           index === 0 && message.role === "assistant"
//             ? {
//                 ...message,
//                 content: translations[nextLanguage].welcome,
//               }
//             : message
//         )
//       );
//     }
//   }

//   async function send(text: string) {
//     const value = text.trim();

//     if (!value || loading) return;

//     const userMessage: Message = {
//       id: crypto.randomUUID(),
//       role: "user",
//       content: value,
//     };

//     const next = [...messages, userMessage];

//     setMessages(next);
//     setInput("");

//     // STEP 1: Collect customer name.
//     if (step === "name") {
//       if (
//         value.length < 2 ||
//         /^\d+$/.test(value)
//       ) {
//         setMessages(current => [
//           ...current,
//           {
//             id: crypto.randomUUID(),
//             role: "assistant",
//             content: t.validName,
//           },
//         ]);

//         return;
//       }

//       setCustomerName(value);
//       setStep("mobile");

//       setMessages(current => [
//         ...current,
//         {
//           id: crypto.randomUUID(),
//           role: "assistant",
//           content: t.askMobile(value),
//         },
//       ]);

//       return;
//     }

//     // STEP 2: Collect customer mobile number.
//     if (step === "mobile") {
//       const cleanMobile = value.replace(/\D/g, "");

//       if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
//         setMessages(current => [
//           ...current,
//           {
//             id: crypto.randomUUID(),
//             role: "assistant",
//             content: t.invalidMobile,
//           },
//         ]);

//         return;
//       }

//       setCustomerMobile(cleanMobile);
//       setStep("chat");
//       setShowQuickActions(true);

//       setMessages(current => [
//         ...current,
//         {
//           id: crypto.randomUUID(),
//           role: "assistant",
//           content: t.received(customerName),
//         },
//       ]);

//       return;
//     }

//     // STEP 3: Send messages to chatbot API.
//     setShowQuickActions(false);
//     setLoading(true);

//     try {
//       // Keep previous conversation messages, but do not send
//       // customer name or mobile number to the AI conversation.
//       const history = next
//         .slice(0, -1)
//         .filter(message => {
//           if (message.content === customerName) return false;

//           const digits = message.content.replace(/\D/g, "");

//           if (digits && digits === customerMobile) return false;

//           return true;
//         })
//         .slice(-20)
//         .map(({ role, content }) => ({
//           role,
//           content,
//         }));

//       const res = await fetch("/api/chat", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           message: value,
//           history,
//           language,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(
//           data.error || "Something went wrong."
//         );
//       }

//       setMode(data.mode || "demo");

//       setMessages(current => [
//         ...current,
//         {
//           id: crypto.randomUUID(),
//           role: "assistant",
//           content: data.reply,
//         },
//       ]);
//     } catch (error) {
//       setMessages(current => [
//         ...current,
//         {
//           id: crypto.randomUUID(),
//           role: "assistant",
//           content:
//             error instanceof Error
//               ? error.message
//               : "Please try again.",
//         },
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   function submit(event: FormEvent) {
//     event.preventDefault();
//     void send(input);
//   }

//   function restart() {
//     setMessages([
//       {
//         id: "welcome",
//         role: "assistant",
//         content: translations[language].welcome,
//       },
//     ]);

//     setInput("");
//     setShowQuickActions(false);
//     setCustomerName("");
//     setCustomerMobile("");
//     setStep("name");
//     setMode("demo");
//   }

//   return (
//     <main className="widget-demo-page">
//       <div className="widget-note">
//         <span className="note-mark">Z</span>

//         <div>
//           <strong>ZERA AI chat widget</strong>
//           <small>{t.note}</small>
//         </div>
//       </div>

//       {open && (
//         <section
//           className="zera-widget"
//           aria-label="ZERA AI chat window"
//         >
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
//               <label
//                 className="sr-only"
//                 htmlFor="zera-language"
//               >
//                 Chat language
//               </label>

//               <select
//                 id="zera-language"
//                 value={language}
//                 onChange={e =>
//                   changeLanguage(e.target.value as Language)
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

//           <div
//             className="widget-messages"
//             aria-live="polite"
//           >
//             <div className="widget-date">
//               START OF CONVERSATION
//             </div>

//             {messages.map((message, index) => (
//               <div
//                 key={message.id}
//                 className={`widget-message ${message.role}`}
//               >
//                 {message.role === "assistant" && (
//                   <div className="widget-mini-avatar">
//                     ✦
//                   </div>
//                 )}

//                 <div className="widget-message-body">
//                   <div className="widget-bubble">
//                     {message.content}
//                   </div>

//                   <small>
//                     {message.role === "assistant"
//                       ? "ZERA AI"
//                       : "YOU"}
//                     {index === 0 ? " · JUST NOW" : ""}
//                   </small>
//                 </div>
//               </div>
//             ))}

//             {showQuickActions && step === "chat" && (
//               <div className="widget-quick-actions">
//                 <p>{t.choose}</p>

//                 {quickActions.map(action => (
//                   <button
//                     type="button"
//                     key={action.title}
//                     onClick={() => void send(action.prompt)}
//                   >
//                     <span>{action.icon}</span>
//                     <b>{action.title}</b>
//                     <small>{action.desc}</small>
//                     <i>›</i>
//                   </button>
//                 ))}
//               </div>
//             )}

//             {loading && (
//               <div className="widget-message assistant">
//                 <div className="widget-mini-avatar">
//                   ✦
//                 </div>

//                 <div className="widget-typing">
//                   <i />
//                   <i />
//                   <i />
//                 </div>
//               </div>
//             )}

//             <div ref={bottomRef} />
//           </div>

//           {step === "chat" && (
//             <div className="widget-suggestions">
//               {t.suggestions.map(suggestion => (
//                 <button
//                   type="button"
//                   key={suggestion}
//                   onClick={() => void send(suggestion)}
//                   disabled={loading}
//                 >
//                   {suggestion}
//                 </button>
//               ))}
//             </div>
//           )}

//           <form
//             className="widget-composer"
//             onSubmit={submit}
//           >
//             <input
//               value={input}
//               onChange={e => setInput(e.target.value)}
//               placeholder={
//                 step === "name"
//                   ? t.namePlaceholder
//                   : step === "mobile"
//                     ? t.mobilePlaceholder
//                     : t.messagePlaceholder
//               }
//               aria-label="Type your message"
//               maxLength={step === "mobile" ? 10 : 4000}
//               type={step === "mobile" ? "tel" : "text"}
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
//             <b>POWERED BY ZEROBRIKS</b>
//           </footer>
//         </section>
//       )}

//       <button
//         type="button"
//         className={`zera-launcher ${
//           open ? "launcher-open" : ""
//         }`}
//         onClick={() => setOpen(value => !value)}
//         aria-label={
//           open ? "Close ZERA AI chat" : "Open ZERA AI chat"
//         }
//       >
//         {open ? (
//           <span className="launcher-close">×</span>
//         ) : (
//           <>
//             <span className="launcher-spark">✦</span>
//             <span className="launcher-label">
//               {t.launcher}
//             </span>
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

type RegistrationStep =
  | "name"
  | "mobile"
  | "email"
  | "language"
  | "chat";

const translations = {
  English: {
    welcome:
      "Hello! 👋 Welcome to Zerobriks. I'm ZERA AI, your property assistant. May I know your name?",
    validName: "Please enter your valid name.",
    askMobile: (name: string) =>
      `Thank you, ${name}! 😊 Please share your 10-digit mobile number.`,
    invalidMobile:
      "Please enter a valid 10-digit Indian mobile number.",
    askEmail:
      "Great! 😊 Please share your email address.",
    invalidEmail:
      "Please enter a valid email address.",
    askLanguage:
      "Thank you! 😊 Which language would you prefer for chatting with ZERA AI?",
    selectLanguage: "Choose your preferred language",
    received: (name: string) =>
      `Thank you, ${name}! Your details have been received. 😊 How can I help you today? You can find a property, list your property, or learn more about Zerobriks.`,
    choose: "Choose what you'd like to do",
    find: "Find a property",
    findDesc: "Rent or buy a home",
    list: "List my property",
    listDesc: "Sell or rent out",
    learn: "Learn Zerobriks",
    learnDesc: "How it works",
    assistance: "Get assistance",
    assistanceDesc: "Support and help",
    status: "Ask anything about your property journey",
    suggestions: [
      "2 BHK for rent",
      "How does it work?",
      "I want to sell",
    ],
    namePlaceholder: "Enter your name...",
    mobilePlaceholder: "Enter 10-digit mobile number...",
    emailPlaceholder: "Enter your email address...",
    messagePlaceholder: "Type your message...",
    footer: "AI can make mistakes. Verify important information.",
    note: "Your website content stays behind the chat.",
    launcher: "Chat with ZeroBriks",
    assistant: "Zerobriks Property Assistant",
    customerTyping: "Customer is typing",
    registrationError: "Unable to save your details. Please try again.",
  },

  Hindi: {
    welcome:
      "नमस्ते! 👋 ज़ीरोब्रिक्स में आपका स्वागत है। मैं ZERA AI हूँ, आपका प्रॉपर्टी असिस्टेंट। क्या मैं आपका नाम जान सकता हूँ?",
    validName: "कृपया अपना सही नाम दर्ज करें।",
    askMobile: (name: string) =>
      `धन्यवाद ${name}! 😊 कृपया अपना 10 अंकों का मोबाइल नंबर दर्ज करें।`,
    invalidMobile:
      "कृपया अपना सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
    askEmail:
      "बहुत अच्छा! 😊 कृपया अपना ईमेल एड्रेस दर्ज करें।",
    invalidEmail:
      "कृपया सही ईमेल एड्रेस दर्ज करें।",
    askLanguage:
      "धन्यवाद! 😊 आप ZERA AI से किस भाषा में बात करना पसंद करेंगे?",
    selectLanguage: "अपनी पसंदीदा भाषा चुनें",
    received: (name: string) =>
      `धन्यवाद ${name}! आपकी जानकारी प्राप्त हो गई है। 😊 आज मैं आपकी क्या मदद कर सकता हूँ? आप प्रॉपर्टी खोज सकते हैं, अपनी प्रॉपर्टी लिस्ट कर सकते हैं या ज़ीरोब्रिक्स के बारे में जान सकते हैं।`,
    choose: "आप क्या करना चाहते हैं?",
    find: "प्रॉपर्टी खोजें",
    findDesc: "घर किराए पर लें या खरीदें",
    list: "मेरी प्रॉपर्टी लिस्ट करें",
    listDesc: "बेचें या किराए पर दें",
    learn: "ज़ीरोब्रिक्स के बारे में जानें",
    learnDesc: "यह कैसे काम करता है",
    assistance: "सहायता प्राप्त करें",
    assistanceDesc: "सपोर्ट और मदद",
    status: "अपनी प्रॉपर्टी से जुड़ा कोई भी सवाल पूछें",
    suggestions: [
      "2 BHK किराए पर चाहिए",
      "यह कैसे काम करता है?",
      "मुझे बेचना है",
    ],
    namePlaceholder: "अपना नाम दर्ज करें...",
    mobilePlaceholder: "10 अंकों का मोबाइल नंबर दर्ज करें...",
    emailPlaceholder: "अपना ईमेल एड्रेस दर्ज करें...",
    messagePlaceholder: "अपना संदेश लिखें...",
    footer: "AI से गलती हो सकती है। महत्वपूर्ण जानकारी की पुष्टि करें।",
    note: "आपकी वेबसाइट की सामग्री चैट के पीछे सुरक्षित रहती है।",
    launcher: "ZERA AI से चैट करें",
    assistant: "ज़ीरोब्रिक्स प्रॉपर्टी असिस्टेंट",
    customerTyping: "ग्राहक टाइप कर रहा है",
    registrationError: "आपकी जानकारी सेव नहीं हो सकी। कृपया दोबारा प्रयास करें।",
  },

  Marathi: {
    welcome:
      "नमस्कार! 👋 झिरोब्रिक्समध्ये आपले स्वागत आहे. मी ZERA AI आहे, तुमचा प्रॉपर्टी असिस्टंट. कृपया तुमचे नाव सांगाल का?",
    validName: "कृपया तुमचे योग्य नाव टाका.",
    askMobile: (name: string) =>
      `धन्यवाद ${name}! 😊 कृपया तुमचा 10 अंकी मोबाइल नंबर टाका.`,
    invalidMobile:
      "कृपया तुमचा योग्य 10 अंकी भारतीय मोबाइल नंबर टाका.",
    askEmail:
      "छान! 😊 कृपया तुमचा ईमेल अ‍ॅड्रेस टाका.",
    invalidEmail:
      "कृपया योग्य ईमेल अ‍ॅड्रेस टाका.",
    askLanguage:
      "धन्यवाद! 😊 तुम्हाला ZERA AI सोबत कोणत्या भाषेत बोलायला आवडेल?",
    selectLanguage: "तुमची आवडती भाषा निवडा",
    received: (name: string) =>
      `धन्यवाद ${name}! तुमची माहिती मिळाली आहे. 😊 आज मी तुम्हाला कशी मदत करू शकतो? तुम्ही प्रॉपर्टी शोधू शकता, तुमची प्रॉपर्टी लिस्ट करू शकता किंवा झिरोब्रिक्सबद्दल अधिक जाणून घेऊ शकता.`,
    choose: "तुम्हाला काय करायचे आहे?",
    find: "प्रॉपर्टी शोधा",
    findDesc: "घर भाड्याने घ्या किंवा खरेदी करा",
    list: "माझी प्रॉपर्टी लिस्ट करा",
    listDesc: "विक्री करा किंवा भाड्याने द्या",
    learn: "झिरोब्रिक्सबद्दल जाणून घ्या",
    learnDesc: "हे कसे कार्य करते",
    assistance: "मदत मिळवा",
    assistanceDesc: "सपोर्ट आणि मदत",
    status: "तुमच्या प्रॉपर्टीबद्दल काहीही विचारा",
    suggestions: [
      "2 BHK भाड्याने हवे आहे",
      "हे कसे कार्य करते?",
      "मला विकायचे आहे",
    ],
    namePlaceholder: "तुमचे नाव टाका...",
    mobilePlaceholder: "10 अंकी मोबाइल नंबर टाका...",
    emailPlaceholder: "तुमचा ईमेल अ‍ॅड्रेस टाका...",
    messagePlaceholder: "तुमचा संदेश लिहा...",
    footer: "AI कडून चुका होऊ शकतात. महत्त्वाच्या माहितीची खात्री करा.",
    note: "तुमच्या वेबसाइटची सामग्री चॅटच्या मागे सुरक्षित राहते.",
    launcher: "ZERA AI शी चॅट करा",
    assistant: "झिरोब्रिक्स प्रॉपर्टी असिस्टंट",
    customerTyping: "ग्राहक टाइप करत आहे",
    registrationError: "तुमची माहिती सेव्ह होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
  },
};

const initial: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content: translations.English.welcome,
  },
];

export default function Home() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(initial);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"demo" | "ai">("demo");
  const [language, setLanguage] = useState<Language>("English");
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Customer registration information
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  // Registration steps
  const [step, setStep] = useState<RegistrationStep>("name");

  // MongoDB session information
  const [sessionId, setSessionId] = useState("");
  const [customerId, setCustomerId] = useState("");

  // Customer typing indicator
  const [isCustomerTyping, setIsCustomerTyping] = useState(false);

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const bottomRef = useRef<HTMLDivElement>(null);

  const t = translations[language];

  // Generate unique session ID
  useEffect(() => {
    setSessionId(crypto.randomUUID());
  }, []);

  // Clean up typing timer
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  // Customer typing animation
  function handleInputChange(value: string) {
    setInput(value);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (value.trim().length > 0 && !loading) {
      setIsCustomerTyping(true);

      typingTimeoutRef.current = setTimeout(() => {
        setIsCustomerTyping(false);
      }, 1500);
    } else {
      setIsCustomerTyping(false);
    }
  }

  function clearCustomerTyping() {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    setIsCustomerTyping(false);
  }

  const quickActions = [
    {
      icon: "⌕",
      title: t.find,
      desc: t.findDesc,
      prompt: "I want to find a property.",
    },
    {
      icon: "⌂",
      title: t.list,
      desc: t.listDesc,
      prompt: "I want to list my property.",
    },
    {
      icon: "✦",
      title: t.learn,
      desc: t.learnDesc,
      prompt: "How does Zerobriks work?",
    },
    {
      icon: "☏",
      title: t.assistance,
      desc: t.assistanceDesc,
      prompt: "I need assistance.",
    },
  ];

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, loading, open, step]);

  function changeLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);

    if (step === "name") {
      setMessages(current =>
        current.map((message, index) =>
          index === 0 && message.role === "assistant"
            ? {
                ...message,
                content: translations[nextLanguage].welcome,
              }
            : message
        )
      );
    }
  }

  // Save customer registration after all four details are collected.
  async function registerCustomer(nextLanguage: Language) {
    if (loading) return;

    if (!sessionId) {
      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Please wait a moment and try again.",
        },
      ]);

      return;
    }

    setLoading(true);
    setLanguage(nextLanguage);

    const languageMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: nextLanguage,
    };

    const receivedMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: translations[nextLanguage].received(customerName),
    };

    setMessages(current => [
      ...current,
      languageMessage,
      receivedMessage,
    ]);

    try {
      // Prepare registration messages.
      // Mobile and email are stored in customer fields,
      // not duplicated in the conversation history.
      const initialMessages = [
        ...messages,
        languageMessage,
        receivedMessage,
      ]
        .filter(message => {
          if (message.role !== "user") return true;

          const content = message.content.trim();

          if (content === customerMobile) return false;
          if (content === customerEmail) return false;

          return true;
        })
        .map(({ role, content }) => ({
          role,
          content,
        }));

      // Save all four customer details in MongoDB.
      const customerResponse = await fetch("/api/customer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          name: customerName,
          mobile: customerMobile,
          email: customerEmail,
          language: nextLanguage,
          messages: initialMessages,
        }),
      });

      const customerData = await customerResponse.json();

      if (!customerResponse.ok || !customerData.success) {
        throw new Error(
          customerData.error || translations[nextLanguage].registrationError
        );
      }

      if (!customerData.customerId) {
        throw new Error(
          "Customer was saved but customer ID was not returned."
        );
      }

      // Registration successful.
      setCustomerId(customerData.customerId);
      setStep("chat");
      setShowQuickActions(true);
    } catch (error) {
      console.error("Customer registration error:", error);

      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : translations[nextLanguage].registrationError,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // Language selection buttons
  function selectPreferredLanguage(nextLanguage: Language) {
    if (step !== "language" || loading) return;

    void registerCustomer(nextLanguage);
  }

  async function send(text: string) {
    const value = text.trim();

    if (!value || loading) return;

    clearCustomerTyping();
    setInput("");

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: value,
    };

    const next = [...messages, userMessage];

    setMessages(next);

    // STEP 1: Collect customer name.
    if (step === "name") {
      if (
        value.length < 2 ||
        /^\d+$/.test(value)
      ) {
        setMessages(current => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: t.validName,
          },
        ]);

        return;
      }

      setCustomerName(value);
      setStep("mobile");

      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: t.askMobile(value),
        },
      ]);

      return;
    }

    // STEP 2: Collect mobile number.
    if (step === "mobile") {
      const cleanMobile = value.replace(/\D/g, "");

      if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
        setMessages(current => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: t.invalidMobile,
          },
        ]);

        return;
      }

      setCustomerMobile(cleanMobile);
      setStep("email");

      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: t.askEmail,
        },
      ]);

      return;
    }

    // STEP 3: Collect and validate email address.
    if (step === "email") {
      const cleanEmail = value.trim().toLowerCase();

      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (
        !emailRegex.test(cleanEmail) ||
        cleanEmail.length > 254
      ) {
        setMessages(current => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: t.invalidEmail,
          },
        ]);

        return;
      }

      setCustomerEmail(cleanEmail);
      setStep("language");

      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: t.askLanguage,
        },
      ]);

      return;
    }

    // STEP 4: Language is selected through the language buttons.
    if (step === "language") {
      const selectedLanguage = value.toLowerCase();

      if (
        selectedLanguage === "english" ||
        selectedLanguage === "hindi" ||
        selectedLanguage === "marathi"
      ) {
        const nextLanguage =
          selectedLanguage === "english"
            ? "English"
            : selectedLanguage === "hindi"
              ? "Hindi"
              : "Marathi";

        // Remove typed language message because the selection
        // is handled by the language buttons.
        setMessages(current =>
          current.filter(message => message.id !== userMessage.id)
        );

        void registerCustomer(nextLanguage);
        return;
      }

      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: t.askLanguage,
        },
      ]);

      return;
    }

    // STEP 5: Existing chatbot API integration.
    if (step === "chat") {
      setShowQuickActions(false);
      setLoading(true);

      try {
        if (!sessionId || !customerId) {
          throw new Error(
            "Your customer session is missing. Please restart the chat."
          );
        }

        // Preserve existing conversation history.
        const history = next
          .slice(0, -1)
          .filter(message => {
            if (message.content === customerName) return false;

            if (message.content === customerMobile) return false;

            if (message.content === customerEmail) return false;

            return true;
          })
          .slice(-20)
          .map(({ role, content }) => ({
            role,
            content,
          }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: value,
            history,
            language,
            sessionId,
            customerId,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "Something went wrong."
          );
        }

        setMode(data.mode || "demo");

        setMessages(current => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.reply,
          },
        ]);
      } catch (error) {
        console.error("Chat API error:", error);

        setMessages(current => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              error instanceof Error
                ? error.message
                : "Please try again.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  // Restart registration and conversation.
  function restart() {
    clearCustomerTyping();

    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: translations[language].welcome,
      },
    ]);

    setInput("");
    setShowQuickActions(false);

    setCustomerName("");
    setCustomerMobile("");
    setCustomerEmail("");
    setCustomerId("");

    setSessionId(crypto.randomUUID());

    setStep("name");
    setMode("demo");
  }

  return (
    <main className="widget-demo-page">
      <div className="widget-note">
        <span className="note-mark">Z</span>
      </div>

      {open && (
        <section
          className="zera-widget"
          aria-label="ZERA AI chat window"
        >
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
              <label
                className="sr-only"
                htmlFor="zera-language"
              >
                Chat language
              </label>

              <select
                id="zera-language"
                value={language}
                onChange={e =>
                  changeLanguage(e.target.value as Language)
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

          <div
            className="widget-messages"
            aria-live="polite"
          >
            <div className="widget-date">
              START OF CONVERSATION
            </div>

            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`widget-message ${message.role}`}
              >
                {message.role === "assistant" && (
                  <div className="widget-mini-avatar">
                    ✦
                  </div>
                )}

                <div className="widget-message-body">
                  <div className="widget-bubble">
                    {message.content}
                  </div>

                  <small>
                    {message.role === "assistant"
                      ? "ZERA AI"
                      : "YOU"}
                    {index === 0 ? " · JUST NOW" : ""}
                  </small>
                </div>
              </div>
            ))}

            {/* Preferred language selection */}
            {step === "language" && !loading && (
              <div className="widget-quick-actions">
                <p>{t.selectLanguage}</p>

                <button
                  type="button"
                  onClick={() =>
                    selectPreferredLanguage("English")
                  }
                >
                  <span>🇬🇧</span>
                  <b>English</b>
                  <small>Continue in English</small>
                  <i>›</i>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    selectPreferredLanguage("Hindi")
                  }
                >
                  <span>🇮🇳</span>
                  <b>हिन्दी</b>
                  <small>हिंदी में जारी रखें</small>
                  <i>›</i>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    selectPreferredLanguage("Marathi")
                  }
                >
                  <span>🇮🇳</span>
                  <b>मराठी</b>
                  <small>मराठीत पुढे जा</small>
                  <i>›</i>
                </button>
              </div>
            )}

            {/* Existing quick actions */}
            {showQuickActions && step === "chat" && (
              <div className="widget-quick-actions">
                <p>{t.choose}</p>

                {quickActions.map(action => (
                  <button
                    type="button"
                    key={action.title}
                    onClick={() => void send(action.prompt)}
                  >
                    <span>{action.icon}</span>
                    <b>{action.title}</b>
                    <small>{action.desc}</small>
                    <i>›</i>
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="widget-message assistant">
                <div className="widget-mini-avatar">
                  ✦
                </div>

                <div className="widget-typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {step === "chat" && (
            <div className="widget-suggestions">
              {t.suggestions.map(suggestion => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() => void send(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Customer typing indicator */}
          {isCustomerTyping && !loading && (
            <div
              className="customer-typing"
              aria-live="polite"
            >
              <span>{t.customerTyping}</span>

              <div className="customer-typing-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <form
            className="widget-composer"
            onSubmit={submit}
          >
            <input
              value={input}
              onChange={e =>
                handleInputChange(e.target.value)
              }
              placeholder={
                step === "name"
                  ? t.namePlaceholder
                  : step === "mobile"
                    ? t.mobilePlaceholder
                    : step === "email"
                      ? t.emailPlaceholder
                      : step === "language"
                        ? t.selectLanguage
                        : t.messagePlaceholder
              }
              aria-label="Type your message"
              maxLength={
                step === "mobile"
                  ? 10
                  : step === "email"
                    ? 254
                    : 4000
              }
              type={
                step === "mobile"
                  ? "tel"
                  : step === "email"
                    ? "email"
                    : "text"
              }
              disabled={step === "language" || loading}
            />

            {step !== "language" && (
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
              >
                ➤
              </button>
            )}
          </form>

          <footer className="widget-footer">
            <span>{t.footer}</span>
            <b>POWERED BY ZEROBRIKS</b>
          </footer>
        </section>
      )}

      <button
        type="button"
        className={`zera-launcher ${
          open ? "launcher-open" : ""
        }`}
        onClick={() => setOpen(value => !value)}
        aria-label={
          open ? "Close ZERA AI chat" : "Open ZERA AI chat"
        }
      >
        {open ? (
          <span className="launcher-close">×</span>
        ) : (
          <>
            <span className="launcher-spark">✦</span>
            <span className="launcher-label">
              {t.launcher}
            </span>
            <span className="launcher-pulse" />
          </>
        )}
      </button>
    </main>
  );
}

