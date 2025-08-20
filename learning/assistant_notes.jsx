import React, { useState } from 'react';
import { MessageCircle, FileText, Send, ArrowLeft, FileAudio } from 'lucide-react';

const TafseerNotesApp = () => {
  const [activeTab, setActiveTab] = useState('Notes');
  const [selectedNote, setSelectedNote] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    { id: 1, text: "How can I help you with tafseer notes today?", sender: 'bot', timestamp: new Date() }
  ]);
  const [inputMessage, setInputMessage] = useState('');

  // Sample tafseer notes data
  const notes = [
    {
      id: 1,
      title: "Al-Fatiha - The Opening",
      preview: "The essence of the entire Quran...",
      content: `Al-Fatiha - The Opening

This chapter is called "The Opening" because it opens the Quran and is recited at the opening of each prayer. It contains the essence of the entire Quran.

Key Points:
- Contains praise, supplication, and guidance
- Emphasizes Allah's mercy and justice
- The straight path (Sirat al-Mustaqeem)
- Protection from going astray

The chapter establishes the relationship between the servant and Allah, combining worship ('ibadah) and seeking help (isti'anah).`,
      transcript: `Audio Transcript - Al-Fatiha Lecture

[Speaker begins]

Assalamu alaikum wa rahmatullahi wa barakatuh, dear brothers and sisters. Today we're going to discuss the opening chapter of the Quran, Al-Fatiha.

Al-Fatiha, which means "The Opening," is not just the first chapter we encounter when we open the mushaf, but it's also the opening of our prayers, the opening of our relationship with Allah subhanahu wa ta'ala.

This chapter... [pause] ...contains seven verses, and these seven verses encompass the entire message of the Quran. SubhanAllah, how Allah has compressed the essence of 6,000-plus verses into just these seven verses.

The chapter begins with "Alhamdulillahi rabbil alameen" - All praise is due to Allah, the Lord of all the worlds. This is not just praise, but it's an acknowledgment that all praise belongs to Allah alone.

[Audio continues for 45 minutes discussing each verse in detail]

End of transcript.`
    },
    {
      id: 2,
      title: "Al-Baqarah 2:255 - Ayat al-Kursi",
      preview: "The Throne Verse - Allah's eternal dominion...",
      content: `Al-Baqarah 2:255 - Ayat al-Kursi (The Throne Verse)

"Allah - there is no deity except Him, the Ever-Living, the Sustainer of existence..."

This verse is considered one of the greatest verses in the Quran.

Key Themes:
- Tawheed (Oneness of Allah)
- Allah's eternal life and self-sufficiency
- His knowledge encompasses all things
- His authority over the heavens and earth
- The vastness of His Throne (Kursi)

The verse emphasizes that Allah never slumbers nor sleeps, and His preservation of creation requires no effort from Him.`,
      transcript: `Audio Transcript - Ayat al-Kursi Explanation

[Recording starts]

Bismillah. Brothers and sisters, today we're covering what many consider to be the greatest verse in the Quran - Ayat al-Kursi, verse 255 from Surah Al-Baqarah.

The Prophet (peace be upon him) said this is the greatest verse in the Quran. Why? Because it encapsulates the absolute perfection of Allah's attributes.

Let me read the verse first: "Allahu la ilaha illa huwa, al-hayyu al-qayyum..."

[Speaker continues with detailed Arabic pronunciation and translation]

The verse has several key components. First, "La ilaha illa Allah" - there is no god but Allah. This is the foundation of our aqeedah, our creed.

Then "Al-Hayy" - The Ever-Living. Allah's life is not like our life, dependent on oxygen, food, or rest. His life is eternal and perfect.

"Al-Qayyum" - The Sustainer. Everything depends on Him, but He depends on nothing.

[Continues for 35 minutes with verse-by-verse breakdown]

May Allah increase us in understanding. Ameen.`
    },
    {
      id: 3,
      title: "Al-Ikhlas - Sincerity",
      preview: "The pure monotheism chapter...",
      content: `Al-Ikhlas (Chapter 112) - Sincerity

This short chapter is said to be equivalent to one-third of the Quran in terms of its theological significance.

Verse Analysis:
1. "Say: He is Allah, the One" - Absolute unity
2. "Allah, the Eternal, Absolute" - Self-sufficient and needed by all
3. "He begets not, nor is He begotten" - Beyond human concepts of generation
4. "And there is none like unto Him" - Absolute uniqueness

This chapter refutes all forms of shirk (associating partners with Allah) and establishes pure monotheism (tawheed).`,
      transcript: `Audio Transcript - Surah Al-Ikhlas Deep Dive

[Lecture Recording - Friday Night Tafseer Class]

Assalamu alaikum everyone. MashaAllah, good turnout tonight. We're studying Surah Al-Ikhlas, chapter 112.

This surah... SubhanAllah... it's only four verses, but the Prophet (salallahu alayhi wa sallam) said it's equivalent to one-third of the Quran. How can four verses equal one-third of the entire Quran?

The answer lies in understanding that the Quran deals with three main themes: stories of the past nations, laws and guidance for this life, and information about Allah and the unseen. This surah deals entirely with the nature of Allah.

[Speaker pauses for water]

Let's break it down verse by verse. "Qul huwa Allahu ahad" - Say: He is Allah, the One.

The word "Ahad" here is different from "Wahid." Wahid means one in number, but Ahad means unique, incomparable. Nothing can be compared to Allah.

[Continues with detailed linguistic analysis]

This is why when you recite this surah three times, it's like reading the whole Quran in terms of the knowledge about Allah that you're affirming.

[40-minute lecture continues]

BarakAllahu feekum, any questions?`
    },
    {
      id: 4,
      title: "An-Nas & Al-Falaq - The Two Protecting Chapters",
      preview: "Seeking refuge from various forms of evil...",
      content: `An-Nas & Al-Falaq - Al-Mu'awwidhatayn (The Two Protecting Chapters)

These final two chapters of the Quran are recited together for protection.

Al-Falaq (Chapter 113) - The Daybreak:
- Protection from the evil of creation
- Protection from darkness and its hidden dangers
- Protection from those who practice harmful magic
- Protection from the evil of envy

An-Nas (Chapter 114) - Mankind:
- Seeking refuge in the Lord of mankind
- Protection from the whispering of Shaytan
- Protection from evil suggestions that affect the heart
- Emphasizes Allah as King, God, and Lord of all people

Both chapters teach us to seek Allah's protection from seen and unseen evils.`,
      transcript: `Audio Transcript - The Mu'awwidhatayn (Protecting Chapters)

[Morning Dhikr & Tafseer Session]

As-salamu alaykum wa rahmatullahi wa barakatuh, brothers and sisters.

This morning we're covering the final two chapters of the Quran, known as Al-Mu'awwidhatayn - the two chapters of seeking refuge.

These were among the last revelations to the Prophet (peace be upon him), and they came at a very specific time. The Prophet was affected by magic, and these chapters were revealed as a cure and protection.

SubhanAllah, look at Allah's mercy. He didn't just cure the Prophet from that specific incident, but gave the entire ummah eternal protection through these verses.

Al-Falaq means the daybreak, the splitting of dawn. Why does Allah mention seeking refuge in the Lord of daybreak? Because dawn represents hope, new beginnings, and the departure of darkness - both literal and metaphorical.

[Audio continues with detailed explanation]

"Min sharri ghasiqin idha waqab" - from the evil of darkness when it settles. This includes all kinds of darkness - physical darkness where harmful things hide, spiritual darkness of ignorance, and the darkness of evil intentions.

[Speaker continues for 30 minutes covering both chapters]

Remember, these are not just words to recite, but shields Allah has given us. Use them regularly, especially in your morning and evening adhkar.

BarakAllahu feekum.`
    }
  ];

  const [viewingTranscript, setViewingTranscript] = useState(false);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: chatMessages.length + 1,
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    // Simple bot response logic
    let botResponse = "I understand you're asking about tafseer. Let me help you with that. You can explore the notes section for detailed explanations of various verses and chapters.";
    
    if (inputMessage.toLowerCase().includes('fatiha')) {
      botResponse = "Al-Fatiha is the opening chapter of the Quran. It's called 'The Mother of the Book' and contains the essence of the entire Quran. Would you like me to explain any specific aspect of this chapter?";
    } else if (inputMessage.toLowerCase().includes('kursi')) {
      botResponse = "Ayat al-Kursi is one of the most powerful verses in the Quran. It speaks about Allah's eternal dominion and knowledge. The verse emphasizes that Allah never slumbers nor sleeps. What aspect would you like to explore?";
    } else if (inputMessage.toLowerCase().includes('ikhlas')) {
      botResponse = "Surah Al-Ikhlas defines pure monotheism and is equivalent to one-third of the Quran in meaning. It completely refutes any form of shirk. Which verse from this chapter would you like to discuss?";
    }

    const botMessage = {
      id: chatMessages.length + 2,
      text: botResponse,
      sender: 'bot',
      timestamp: new Date()
    };

    setChatMessages([...chatMessages, userMessage, botMessage]);
    setInputMessage('');
  };

  const NotesPage = () => (
    <div className="h-full flex flex-col bg-gradient-to-br from-emerald-50 to-teal-50">
      {selectedNote ? (
        <div className="h-full flex flex-col">
          <div className="bg-white border-b p-4 shadow-sm">
            <button 
              onClick={() => {
                setSelectedNote(null);
                setViewingTranscript(false);
              }}
              className="flex items-center text-emerald-600 hover:text-emerald-800 mb-2"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Notes
            </button>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">{selectedNote.title}</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewingTranscript(false)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    !viewingTranscript 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FileText className="w-4 h-4 mr-2 inline" />
                  Notes
                </button>
                <button
                  onClick={() => setViewingTranscript(true)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    viewingTranscript 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FileAudio className="w-4 h-4 mr-2 inline" />
                  View Transcript
                </button>
              </div>
            </div>
          </div>
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-sm p-6 max-w-4xl mx-auto">
              <pre className="whitespace-pre-wrap text-gray-700 leading-relaxed font-sans">
                {viewingTranscript ? selectedNote.transcript : selectedNote.content}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col">
          <div className="bg-white border-b p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-gray-800">Tafseer Notes</h1>
            <p className="text-gray-600 mt-2">Click on any note to read the full content</p>
          </div>
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid gap-4 max-w-4xl mx-auto">
              {notes.map(note => (
                <div 
                  key={note.id}
                  onClick={() => setSelectedNote(note)}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6 border border-emerald-100 hover:border-emerald-200"
                >
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{note.title}</h3>
                  <p className="text-gray-600 text-sm">{note.preview}</p>
                  <div className="mt-4 text-emerald-600 text-sm font-medium">
                    Click to read more →
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const ChatbotPage = () => (
    <div className="h-full flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="bg-white border-b p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">Tafseer Assistant</h1>
        <p className="text-gray-600 mt-2">Ask questions about Quranic verses and their meanings</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {chatMessages.map(message => (
            <div 
              key={message.id} 
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.sender === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-800 border border-gray-200'
              }`}>
                <p className="text-sm">{message.text}</p>
                <p className={`text-xs mt-1 ${
                  message.sender === 'user' ? 'text-blue-200' : 'text-gray-500'
                }`}>
                  {message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border-t p-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask about any verse or chapter..."
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSendMessage}
            className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-screen bg-gray-100">
      {/* Tab Navigation */}
      <div className="bg-white border-b shadow-sm">
        <div className="flex">
          <button
            onClick={() => setActiveTab('Notes')}
            className={`flex items-center px-6 py-4 text-sm font-medium border-b-2 ${
              activeTab === 'Notes'
                ? 'border-emerald-500 text-emerald-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <FileText className="w-4 h-4 mr-2" />
            Notes
          </button>
          <button
            onClick={() => setActiveTab('Chatbot')}
            className={`flex items-center px-6 py-4 text-sm font-medium border-b-2 ${
              activeTab === 'Chatbot'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Chatbot
          </button>
        </div>
      </div>

      {/* Page Content */}
      <div className="h-[calc(100vh-65px)]">
        {activeTab === 'Notes' ? <NotesPage /> : <ChatbotPage />}
      </div>
    </div>
  );
};

export default TafseerNotesApp;