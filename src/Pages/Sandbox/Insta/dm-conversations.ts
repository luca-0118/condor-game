type Message = {
  sender: 'contact' | 'self'
  text: string
  attachment?: boolean
  screenshot?: Screenshot
}

// Screenshot van een ándere chat die iemand doorstuurt.
// In de screenshot is 'contact' de afzender links (bv. noobmaster69) en 'self' de persoon die de screenshot maakte.
export type Screenshot = {
  with: string
  dark?: boolean // telefoon van de afzender staat in dark mode
  date: string
  messages: { sender: 'contact' | 'self'; text: string; attachment?: boolean }[]
}

type MessageDay = {
  date: string
  messages: Message[]
}

export type Conversation = {
  id: string
  name: string
  username: string
  initials: string
  preview: string
  days: MessageDay[]
  pinned?: boolean
}

export const conversations: Conversation[] = [
  {
    id: 'noobmaster69',
    name: 'NoobMaster69',
    pinned: true,
    username: 'noobmaster69',
    initials: 'NM',
    preview: 'Okay. Good luck! · Oct 17',
    days: [
      {
        date: 'October 14, 2026',
        messages: [
          { sender: 'contact', text: "Hey Sofia! I've been following you for months. Love your content!" },
          { sender: 'self', text: 'Aww, thank you so much!!' },
          {
            sender: 'contact',
            text: "I work with a new online store called MONA. We're launching a new collection and looking for influencers to promote our products.",
          },
          { sender: 'self', text: 'Oh really? That sounds interesting! What kind of products?' },
          {
            sender: 'contact',
            text: 'Mostly beauty products, skincare and lifestyle accessories. We offer free products and paid promotions.',
          },
          { sender: 'self', text: 'That sounds great! How does the collaboration work?' },
          {
            sender: 'contact',
            text: "It's very simple. We send you our campaign details, you check out the products, and then you post about our website on your social media.",
          },
          { sender: 'self', text: "Okay! Send me the details and I'll have a look." },
        ],
      },
      {
        date: 'October 15, 2026',
        messages: [
          {
            sender: 'contact',
            text: "Hey Sofia! Here's the campaign document. It contains all the information about the products and payment.",
          },
          { sender: 'contact', text: 'MONA_Campaign.pdf.exe', attachment: true },
          { sender: 'self', text: 'Thanks! But why does the file end with .exe? I thought it was a PDF.' },
          {
            sender: 'contact',
            text: "Haha, don't worry! That's just how our system exports the files. It's completely normal.",
          },
          { sender: 'self', text: "Alright, I'll open it on my laptop later." },
          { sender: 'contact', text: "Perfect! Let me know when you've checked everything." },
        ],
      },
      {
        date: 'October 16, 2026',
        messages: [
          {
            sender: 'self',
            text: "Hey! I opened the document yesterday, but my laptop has been acting really strangely since then.",
          },
          { sender: 'contact', text: "Really? That's strange. Maybe it's just a Windows update." },
          {
            sender: 'self',
            text: "I don't know. Some applications opened by themselves, and my laptop was suddenly very slow.",
          },
          { sender: 'contact', text: "Don't worry about it. Anyway, we should start the promotion today!" },
          { sender: 'self', text: 'Sure! Send me the website link.' },
          { sender: 'contact', text: 'Here it is: MONA.' },
          { sender: 'contact', text: 'Website: www.mona-shop.example' },
          { sender: 'self', text: "Looks good! I'll check it out." },
          { sender: 'contact', text: "Great! We'd love to see your first post today." },
        ],
      },
      {
        date: 'October 17, 2026',
        messages: [
          { sender: 'self', text: 'Hey, did you change something on my Instagram account?' },
          { sender: 'contact', text: 'What do you mean?' },
          { sender: 'self', text: "There are posts promoting MONA that I didn't upload myself." },
          { sender: 'contact', text: 'Maybe you scheduled them by accident?' },
          { sender: 'self', text: "No, I definitely didn't. Also, I can't access some of my account settings." },
          { sender: 'contact', text: 'I think you should contact Instagram support.' },
          { sender: 'self', text: "Something is seriously wrong. I'm going to get my laptop checked." },
          { sender: 'contact', text: 'Okay. Good luck!' },
        ],
      },
    ],
  },
  {
    id: 'yara.ea',
    name: 'Yara El Amrani',
    username: 'yara.ea',
    initials: 'YE',
    preview: 'Please be careful, he is still doing this · Oct 18',
    days: [
      {
        date: 'October 18, 2026',
        messages: [
          { sender: 'contact', text: "Hi Sofia, sorry to message you out of nowhere. I saw the MONA posts on your page today..." },
          { sender: 'contact', text: 'Did a guy called noobmaster69 contact you about a "collab"? Because the exact same thing happened to me last month.' },
          { sender: 'self', text: 'Wait what?? Yes! He sent me a campaign file and now there are posts on my account I never made.' },
          { sender: 'contact', text: "I knew it. Look at these, this is my chat with him:" },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              date: 'September 9, 2026',
              messages: [
                { sender: 'contact', text: 'Hii Yara! Huge fan of your fashion content 😍' },
                { sender: 'contact', text: 'MONA Jewelry wants you as an ambassador. Free jewelry + €750 per post!' },
                { sender: 'self', text: 'Omg really? Send me the info!' },
                { sender: 'contact', text: 'MONA_Ambassador_Contract.pdf.exe', attachment: true },
                { sender: 'contact', text: 'Just open it on your computer and sign it 🙏' },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              date: 'September 10, 2026',
              messages: [
                { sender: 'self', text: 'Signed it! But the file just closed when I opened it?' },
                { sender: 'contact', text: 'Perfect, that means it was received 👍 Expect your first jewelry box soon!' },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              date: 'September 11, 2026',
              messages: [
                { sender: 'self', text: 'Someone posted MONA ads on my account and changed my email??' },
                { sender: 'contact', text: 'Not me haha. Maybe your password was weak' },
                { sender: 'self', text: 'You are the only one I sent anything to.' },
                { sender: 'contact', text: 'Good luck with that 👋' },
              ],
            },
          },
          { sender: 'contact', text: 'After that he blocked me. It took me 2 weeks to get my account back.' },
          { sender: 'self', text: "That's almost word for word what he did to me. I opened the file too 😞" },
          { sender: 'contact', text: 'Please be careful, he is still doing this' },
        ],
      },
    ],
  },
  {
    id: 'oliviasmit',
    name: 'Olivia Smit',
    username: 'oliviasmit',
    initials: 'OS',
    preview: 'I almost fell for it too · Oct 19',
    days: [
      {
        date: 'October 19, 2026',
        messages: [
          { sender: 'contact', text: 'Hey Sofia! Yara told me what happened to you. I almost fell for it too.' },
          { sender: 'contact', text: 'He tried it with me 2 weeks ago, but I never opened the file. Screenshots:' },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              dark: true,
              date: 'October 2, 2026',
              messages: [
                { sender: 'contact', text: 'Hi Olivia 🎶 Your concert content is amazing!' },
                { sender: 'contact', text: 'A new jewelry brand wants to sponsor your next festival outfit. Interested?' },
                { sender: 'self', text: 'Maybe! Which brand?' },
                { sender: 'contact', text: 'MONA. Brand new, launching this month 💍' },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              dark: true,
              date: 'October 3, 2026',
              messages: [
                { sender: 'contact', text: 'Hey Olivia! We would love to work with you for our new jewelry line, MONA 💍' },
                { sender: 'contact', text: 'Here are the campaign details:' },
                { sender: 'contact', text: 'MONA_Campaign_Details.pdf.exe', attachment: true },
                { sender: 'self', text: 'This is an .exe file, not a PDF. Can you just send a normal PDF?' },
                { sender: 'contact', text: 'Our system only exports like that. If your antivirus complains just turn it off for a minute 😉' },
                { sender: 'self', text: "I'm not turning off my antivirus. What's your company's email address?" },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              dark: true,
              date: 'October 4, 2026',
              messages: [
                { sender: 'self', text: 'Hello? Can you send me the email address?' },
                { sender: 'contact', text: 'Forget it, we found someone else.' },
              ],
            },
          },
          { sender: 'self', text: 'He told me it was "just how the system exports files" too!' },
          { sender: 'contact', text: "Same story every time. It's the same guy, maybe you should report it to the police." },
        ],
      },
    ],
  },
  {
    id: 'milavdijk',
    name: 'Mila van Dijk',
    username: 'milavdijk',
    initials: 'MD',
    preview: 'My followers got messages from MY account · Oct 20',
    days: [
      {
        date: 'October 20, 2026',
        messages: [
          { sender: 'contact', text: 'Hi Sofia, I saw your story about getting hacked. Was it noobmaster69 with the MONA offer?' },
          { sender: 'self', text: 'Yes... how did you know?' },
          { sender: 'contact', text: 'Because he did the same to me, only he promised to pay me first. Look:' },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              date: 'August 22, 2026',
              messages: [
                { sender: 'contact', text: 'Hi Mila! MONA wants to pay you €500 upfront for one story 🤑' },
                { sender: 'self', text: 'Upfront? Sounds great, how do I get paid?' },
                { sender: 'contact', text: 'Fill in your bank details in this form:' },
                { sender: 'contact', text: 'MONA_Payment_Form.pdf.exe', attachment: true },
                { sender: 'self', text: 'Done! Nothing really happened when I opened it though?' },
                { sender: 'contact', text: "That's normal, the payment takes 3–5 days 👍" },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              date: 'August 24, 2026',
              messages: [
                { sender: 'self', text: 'Still no payment and my Instagram logged me out twice today?' },
                { sender: 'contact', text: 'Bank is slow, be patient 🙏' },
                { sender: 'contact', text: 'And do not change your password now, it will cancel the payment' },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              date: 'August 25, 2026',
              messages: [
                { sender: 'self', text: 'I never got paid, and my followers are getting DMs from MY account with a link to monajewelry.com!' },
                { sender: 'self', text: 'Did you do this?' },
              ],
            },
          },
          { sender: 'contact', text: 'He never answered that one. The €500 never came either.' },
          { sender: 'self', text: "Different file name, but it's the same trick. Thank you for sending this." },
          { sender: 'contact', text: 'My followers got messages from MY account. Please warn yours!' },
        ],
      },
    ],
  },
  {
    id: 'luca-0118',
    name: 'Luca Klomp',
    username: 'luca-0118',
    initials: 'LK',
    preview: 'Maybe his name helps you · Oct 21',
    days: [
      {
        date: 'October 21, 2026',
        messages: [
          { sender: 'contact', text: 'Hi Sofia, Mila added me to the group of people who got scammed by noobmaster69. He got me too 😔' },
          { sender: 'contact', text: 'When I told him I would expose him, he completely lost it. Look at this:' },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              dark: true,
              date: 'October 7, 2026',
              messages: [
                { sender: 'contact', text: 'Hey Luca! Huge fan of your gaming streams 🎮' },
                { sender: 'contact', text: 'MONA is launching a jewelry line for gamers and wants you as the face of it. €600 per post!' },
                { sender: 'self', text: 'Haha gamer jewelry? Okay I am curious!' },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              dark: true,
              date: 'October 8, 2026',
              messages: [
                { sender: 'contact', text: 'Here is the contract, open it on your laptop:' },
                { sender: 'contact', text: 'MONA_GamerCollection_Contract.pdf.exe', attachment: true },
                { sender: 'self', text: 'Why .exe?' },
                { sender: 'contact', text: 'Our system exports it like that, nothing to worry about' },
              ],
            },
          },
          {
            sender: 'contact',
            text: '',
            screenshot: {
              with: 'noobmaster69',
              dark: true,
              date: 'October 12, 2026',
              messages: [
                { sender: 'self', text: 'My account is full of MONA ads since I opened your "contract". I know it was you.' },
                { sender: 'self', text: 'I am going to find out who you are and post your real name everywhere.' },
                { sender: 'contact', text: 'lol go ahead and try' },
                { sender: 'contact', text: "You don't know who you're fucking with." },
                { sender: 'contact', text: "I'm Jamie fucking Cole." },
              ],
            },
          },
          { sender: 'self', text: 'Wait, he actually told you his name??' },
          { sender: 'contact', text: 'Yes, he blocked me right after. Maybe his name helps you' },
        ],
      },
    ],
  },
]
