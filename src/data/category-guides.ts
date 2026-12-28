/* Search titles and helpful copy for each category page. One entry per category in categories.json. */
export interface CategoryGuide {
  /** Used in titles, as in "Birthday Invitation Template". */
  noun: string;
  /** Page title without the site name. Keep it under about 50 characters. */
  title: string;
  /** Search description. Keep it under 160 characters. */
  meta: string;
  /** Page heading, when "<name> invitations" does not read well. */
  heading?: string;
  intro: string;
  wording: string[];
  tips: string[];
}

export const categoryGuides: Record<string, CategoryGuide> = {
  birthday: {
    noun: 'Birthday', title: 'Free Birthday Invitation Templates to Edit',
    meta: 'Free birthday invitation templates for kids and adults. Add the name, age, date and photo online, then print the card or share it on WhatsApp.',
    intro: 'From a first birthday to a golden fiftieth, every design here can be changed to suit the person it is for. Type the name and age once and the whole card updates.',
    wording: ['Leo is turning five! Join us for cake, games and a lot of roaring. Saturday 22 May at 2:30 PM, Riverside Park.', 'Fifty looks good on her. Please join us for dinner and dancing to celebrate Maria on Friday 9 July at 7 PM.'],
    tips: ['For a children’s party, give an end time so parents know when to come back.', 'Ask about allergies next to the RSVP number.', 'Send invitations three to four weeks ahead.'],
  },
  wedding: {
    noun: 'Wedding', title: 'Free Wedding Invitation Templates to Print',
    meta: 'Free wedding invitation templates: floral, photo and two-page Indian cards with Ganesha and mantras. Edit online and download a print-ready PDF.',
    intro: 'Choose between soft florals, art deco gold, palace arches and cards with room for your own photo. The Indian designs include two-page cards with Ganesha and a Sanskrit mantra on the front and the invitation inside, one of them entirely in Hindi. Fonts, colours and flowers can all be matched to your day.',
    wording: ['Together with their families, Sofia and James request the pleasure of your company at their wedding on Saturday 12 June at four o’clock.', 'We are getting married! Join us for the ceremony, dinner and a very full dance floor.'],
    tips: ['Send invitations six to eight weeks ahead, and earlier for guests who have to travel.', 'Keep gift lists and hotel details off the card and share them separately.', 'Print one copy at home to check the size and spelling before ordering the full set.'],
  },
  engagement: {
    noun: 'Engagement', title: 'Engagement Invitation Templates, Free to Edit',
    meta: 'Engagement party and ring ceremony invitation templates. Add both names, the date and venue, change the colours, then print or share the card.',
    intro: 'For ring ceremonies, sagai functions and engagement drinks. Each card puts both names first and leaves space for the details your guests need.',
    wording: ['She said yes! Come and raise a glass to Emma and Noah on Saturday 3 April at 6 PM.', 'With the blessings of our families, please join us for the ring ceremony of Aarav and Diya.'],
    tips: ['Say whether it is a surprise, so nobody congratulates the couple too early.', 'Mention if both families are hosting.', 'Three to four weeks’ notice is usually enough.'],
  },
  anniversary: {
    noun: 'Anniversary', title: 'Anniversary Invitation Templates, Free to Edit',
    meta: 'Wedding anniversary invitation templates for 10, 25 and 50 years or any year in between. Edit the names and years online, then print or share.',
    intro: 'Whether you are planning a silver jubilee for your parents or a quiet dinner for ten years together, change the number of years and the card follows.',
    wording: ['Fifty years, three children and one shared crossword. Join us for lunch in honour of Rose and Arthur.', 'Please join us as we celebrate the 25th wedding anniversary of our parents, Sunita and Rajesh.'],
    tips: ['If the children are hosting, say so in the first line.', 'Add “No gifts, please” if that is what the couple wants.', 'Use a design with a photo frame for a picture from the wedding day.'],
  },
  'baby-shower': {
    noun: 'Baby Shower', title: 'Free Baby Shower Invitation Templates',
    meta: 'Baby shower and godh bharai invitation templates with teddies, rainbows and moons. Personalise online for free, then print or send by phone.',
    intro: 'Gentle designs for a baby shower, sprinkle or godh bharai. Colours are easy to change, so any card can be blue, pink or neither.',
    wording: ['A little one is on the way! Join us for tea and cake in honour of Hannah on Sunday 18 April at 2 PM.', 'With joy in our hearts, we invite you to the godh bharai of our daughter Priya.'],
    tips: ['Most showers take place four to eight weeks before the due date.', 'Check with the parents before mentioning the baby’s name or sex.', 'Put gift registry details in your message rather than on the card.'],
  },
  housewarming: {
    noun: 'Housewarming', title: 'Free Housewarming Invitation Templates',
    meta: 'Housewarming party invitation templates you can edit for free. Add your new address, date and time, then print the card or share it by message.',
    intro: 'You have the keys, so let everyone see the place. These cards give your new address the space it needs.',
    wording: ['New door, same us. Come and see the house on Saturday 5 June from 4 PM. Boxes may still be present.', 'We have moved! Join us for drinks and a tour of our new home.'],
    tips: ['Write the full address, with parking or buzzer details.', 'An open house with a start and end time suits a small home.', 'Planning a traditional ceremony? See the Griha Pravesh designs.'],
  },
  graduation: {
    noun: 'Graduation', title: 'Graduation Invitation Templates, Free to Edit',
    meta: 'Graduation party invitation templates for school, college and university. Add the graduate’s name, degree and photo, then print or share.',
    intro: 'Celebrate years of early mornings and late essays. Add the graduate’s name, their degree or school, and a portrait if you have one.',
    wording: ['She did it! Join us for dinner in honour of Maya, Bachelor of Science, Class of 2027.', 'The tassel was worth the hassle. Help us celebrate Ethan’s graduation on Friday 4 June.'],
    tips: ['State clearly whether guests are invited to the ceremony, the party or both.', 'Avoid the same afternoon as other local graduations where you can.', 'Send the card three to four weeks ahead.'],
  },
  school: {
    noun: 'School Event', title: 'School Event Flyers and Posters, Free to Edit',
    meta: 'Free school event flyer templates for spirit week, games, sign-ups, breakfasts and ticket sales. Edit online, add your QR code, then print or share.',
    heading: 'School event flyers and posters',
    intro: 'For spirit weeks, game days, club sign-ups, breakfasts and dances. Change the words, drop in a picture of your QR code where there is a frame for one, and post it to the feed or the noticeboard.',
    wording: ['Come and play! Bead Relay on Wednesday 16 December in the main gym. All grades welcome.', 'Last call for tickets. The Winter Formal sale closes on Friday at 3 PM.'],
    tips: ['Put the date, place and price where they can be read from across a hallway.', 'Scan the QR code from the finished file with your own phone before you print.', 'If plans change, post the notice in the same style as the first poster so people recognise it.'],
  },
  retirement: {
    noun: 'Retirement', title: 'Retirement Party Invitation Templates',
    meta: 'Retirement party invitation templates you can edit online. Add the name, years of service and venue, then print the card or send it to colleagues.',
    intro: 'A warm send-off for someone who has earned it, with designs that suit both an office lunch and a family party.',
    wording: ['After 32 years at the helm, David is heading for calmer waters. Join us to wish him well.', 'No more Mondays! Please join us for drinks to celebrate Patricia’s retirement.'],
    tips: ['Invite former colleagues as well as the current team.', 'Ask guests to bring a photo or a short story to share.', 'Say if the party is a surprise.'],
  },
  corporate: {
    noun: 'Corporate Event', title: 'Free Corporate Flyer & Invitation Templates', heading: 'Corporate flyers and invitations',
    meta: 'Free corporate flyer templates for webinars, training and conferences in finance, medical, engineering, energy and tech. Edit online, then share.',
    intro: 'Flyers and invitations for webinars, training days, conferences and launches. Pick your industry, add your speakers’ photos, and change the colours to match your brand.',
    wording: ['Northwind Partners invites you to the Annual Leadership Summit on Thursday 23 September at 9 AM.', 'Join us for an evening of demos, drinks and good questions as we launch our new product.'],
    tips: ['Speakers in several cities? List the time for each time zone.', 'Share meeting passcodes only with the people you invite, not on public posts.', 'Put the start time and the registration contact where they are easy to find.', 'State the dress code for evening events.', 'Send a save-the-date six to eight weeks before a conference.'],
  },
  christmas: {
    noun: 'Christmas', title: 'Free Christmas Cards & Party Invitations', heading: 'Christmas cards and invitations',
    meta: 'Free Christmas card and party invitation templates. Add your family photo, names and message online, then print them or share on WhatsApp.',
    intro: 'Greeting cards for family and friends, plus invitations for Christmas dinners, office parties and children’s parties. Add a photo, change the message and send it the same day.',
    wording: ['Wishing you a Christmas full of warmth, laughter and good food. With love from all of us.', 'Eat, drink and be merry! Join us for Christmas drinks on Saturday 18 December at 6 PM.', 'Cocoa, cookies and a visit from Santa. Bring the children on Saturday at 2 PM.'],
    tips: ['Post printed cards in early December, and earlier for addresses abroad.', 'Short of time? Download a PNG and share the card in a message.', 'December fills up quickly, so send party invitations about four weeks ahead.'],
  },
  'new-year': {
    noun: 'New Year', title: 'Free New Year Cards & Party Invitations', heading: 'New Year cards and invitations',
    meta: 'Free New Year cards and party invitations for kids, teens, adults, families and grandparents. Edit the words online, then print or share.',
    intro: 'Greeting cards for the first of January and invitations for the night before, for every age: noon countdowns for toddlers, neon nights for teens, family brunches and large-print cards for grandparents.',
    wording: ['Happy New Year! May every month bring you something worth celebrating.', 'नव वर्ष की हार्दिक शुभकामनाएँ। May the new year bring health and happiness to your home.', 'Count down to midnight with us on 31 December from 8:30 PM. Wear something that sparkles.'],
    tips: ['Change the year in the event details and it updates across the card.', 'For a party, say whether dinner is served and how late it runs.', 'Greeting cards are welcome through the first weeks of January.'],
  },
  festival: {
    noun: 'Festival', title: 'Festival Invitation Templates: Diwali, Eid', heading: 'Festival invitations',
    meta: 'Diwali, Eid and Christmas invitation templates with diyas, lanterns and garlands. Edit in English or Hindi, then print or share with family.',
    intro: 'Diyas for Diwali, lanterns for Eid and pine for Christmas. The Devanagari fonts let you write a greeting in Hindi or Marathi beside the English.',
    wording: ['Join us for an evening of lights, sweets and good company. शुभ दीपावली!', 'Eid Mubarak! Please join our family for Eid lunch on Wednesday at 1 PM.'],
    tips: ['Check the date each year, because Diwali and Eid move with the lunar calendar.', 'Mention if food is vegetarian or halal.', 'Say if children should bring fireworks, or leave them at home.'],
  },
  religious: {
    noun: 'Religious Ceremony', title: 'Puja & Baptism Invitation Templates', heading: 'Religious ceremony invitations',
    meta: 'Invitation templates for a Satyanarayan puja, baptism, christening or first communion. Edit the details in English or Hindi, then print or share.',
    intro: 'Calm, respectful designs for a puja at home, a baptism or a first communion, with space for the order of the day.',
    wording: ['We request your gracious presence at the Satyanarayan Puja at our home. Katha at 10 AM, followed by prasad and lunch.', 'Please join us as Lucas James is baptised at St Andrew’s Church on Sunday 9 May at 11 AM.'],
    tips: ['List the main timings, such as the start of the katha and the aarti.', 'Tell guests who are new to the ceremony what to wear.', 'Say whether a meal follows.'],
  },
  party: {
    noun: 'Party', title: 'Free Party Invitation Templates to Edit', heading: 'Party invitations',
    meta: 'Free party invitation templates for pool days, dinners, garden parties and more. Change the text and colours online, then print or share.',
    intro: 'For the gatherings that need no special reason: suppers, pool days, reunions and Friday nights.',
    wording: ['Long table, slow food, good friends. Join us for supper in the garden on Saturday 26 June at 6 PM.', 'Sun’s out! Bring a towel and your loudest shirt to our pool party.'],
    tips: ['Tell guests what to bring, even if the answer is nothing.', 'Have a plan for rain and put it on the card.', 'Two to three weeks’ notice is plenty for a casual party.'],
  },
  'griha-pravesh': {
    noun: 'Griha Pravesh', title: 'Griha Pravesh Invitation Card Templates',
    meta: 'Griha Pravesh invitation cards with kalash and toran designs. Edit in English, Hindi or Marathi, then print or share on WhatsApp for free.',
    intro: 'Traditional kalash and marigold designs for the blessing of a new home. Write in English, Hindi or Marathi, or use two languages on one card.',
    wording: ['With the blessings of our elders, we invite you to the Griha Pravesh of our new home. Puja at 9:30 AM, followed by lunch.', 'आपको हमारे नए घर के गृह प्रवेश पर सादर आमंत्रित करते हैं।'],
    tips: ['Give the muhurat time as well as the time guests should arrive.', 'Add a landmark if the area is new and not yet on maps.', 'Mention lunch or prasad so guests can plan.'],
  },
  mundan: {
    noun: 'Mundan', title: 'Mundan Ceremony Invitation Templates',
    meta: 'Mundan ceremony invitation cards with mandala and elephant designs. Add your child’s name, muhurat and venue, then print or share for free.',
    intro: 'Bright, child-friendly cards for a first haircut, whether you are holding it at home, at a temple or beside the river.',
    wording: ['Please bless our son Vihaan on the occasion of his Mundan ceremony on Sunday 21 March at 10 AM.', 'आपको हमारे सुपुत्र के मुंडन संस्कार में सादर आमंत्रित करते हैं।'],
    tips: ['Share the muhurat and ask guests to arrive a little before it.', 'Name both parents, and the grandparents if they are hosting.', 'For a temple or ghat, give a clear meeting point.'],
  },
  'naming-ceremony': {
    noun: 'Naming Ceremony', title: 'Naming Ceremony Invitation Templates',
    meta: 'Naamkaran and naming ceremony invitation templates with cradles, lotuses and moons. Edit in English or Hindi, then print or share for free.',
    intro: 'For a namkaran, barsa or cradle ceremony. You can keep the baby’s name a secret until the day or announce it on the card.',
    wording: ['A tiny blessing deserves a beautiful name. Join us for the Namkaran of our daughter on Sunday at 11 AM.', 'आपको हमारे शिशु के नामकरण संस्कार में सादर आमंत्रित करते हैं।'],
    tips: ['Write “our baby boy” or “our baby girl” if the name is a surprise.', 'Keep the event short and give an end time, because newborns set the schedule.', 'Mention if you would like name suggestions from guests.'],
  },
  mehndi: {
    noun: 'Mehndi', title: 'Mehndi Invitation Card Templates, Free',
    meta: 'Mehndi ceremony invitation templates with henna, paisley and lantern designs. Add the bride’s name, date and dress code, then print or share.',
    intro: 'Henna hands, paisleys and jewel colours for the evening before the wedding. Add a dress code so the photos match the mood.',
    wording: ['Hands full of henna, hearts full of joy. Join us for Zara’s Mehndi on Friday 20 August at 6:30 PM.', 'मेहंदी की रस्म में आप सादर आमंत्रित हैं।'],
    tips: ['Tell guests when the henna artists start, because the queue forms early.', 'Suggest a colour theme such as green or jewel tones.', 'If the sangeet follows, put both times on the card.'],
  },
  sangeet: {
    noun: 'Sangeet', title: 'Sangeet Invitation Card Templates, Free',
    meta: 'Sangeet night invitation templates with dhol and Bollywood designs. Edit the couple’s names, date and venue, then print or share for free.',
    intro: 'Loud colours for a loud evening. Pick dhol drums or a retro film poster with the couple in the starring roles.',
    wording: ['Get your dancing shoes ready! Join us for the Sangeet of Naina and Arjun on Friday 15 January at 7:30 PM.', 'Now showing: one night of song, dance and questionable choreography.'],
    tips: ['Tell families when performances begin and who to contact to join in.', 'Mention dinner timings.', 'Use the same colours as your mehndi and haldi cards for a matching set.'],
  },
  haldi: {
    noun: 'Haldi', title: 'Haldi Invitation Card Templates, Free',
    meta: 'Haldi ceremony invitation cards with marigold and lotus designs. Edit the names, date and venue in English or Hindi, then print or share free.',
    intro: 'Marigolds, brass bowls and as much yellow as the page will hold. Every card works in English, Hindi or both.',
    wording: ['Join us for a morning of turmeric, songs and sunshine as we celebrate the Haldi of Ishita and Dev.', 'हल्दी की रस्म में आप सादर आमंत्रित हैं।'],
    tips: ['Ask guests to wear yellow, or clothes that they do not mind staining.', 'Most haldi ceremonies are in the morning, so include breakfast or lunch details.', 'Give the venue for the bride’s and groom’s sides if they are separate.'],
  },
  reception: {
    noun: 'Wedding Reception', title: 'Wedding Reception Invitation Templates',
    meta: 'Wedding reception invitation templates in peacock teal, blush and gold. Edit the names, date and venue online, then print or share the card.',
    intro: 'For the grand evening after the wedding, or a celebration back home when the ceremony was far away.',
    wording: ['With joyful hearts, Nisha and Tom invite you to their wedding reception on Saturday 19 June at 6 PM.', 'We eloped! Now let us feed you. Join us for dinner and dancing.'],
    tips: ['Make it clear that the card is for the reception only if the ceremony is private.', 'Give the time for guests to arrive and the time dinner is served.', 'Include the dress code.'],
  },
};
