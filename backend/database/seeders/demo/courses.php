<?php

// The demo courses. DemoDataSeeder reads this file.
//
// lessons:   [title, minutes, text, YouTube link or null]
// questions: ['mcq', text, options, index of the correct option, explanation]
//            ['true_false', text, true or false, explanation]
//            ['scenario', text, ideal answer, [good answer, average answer, weak answer]]
// reviews:   [student, rating, comment]
// board:     [student, question, answer of the instructor]

return [
    [
        'title' => 'Cash desk fundamentals',
        'instructor' => 'omar', 'cover' => 'cash-desk', 'category' => 'pos', 'level' => 'beginner', 'price' => 0, 'featured' => true,
        'summary' => 'Open your till, take payments and give the right change.',
        'description' => 'Your first days at the cash desk, step by step. You learn how to open the till, how to take cash without mistakes, and what to do when the numbers do not match.',
        'lessons' => [
            ['Open the till', 6, "Before the first customer, count the opening float. The float is the cash that is already in the drawer when you start.\n\nCount the notes first, then the coins. Write the total on the opening sheet and sign it. If the total is not the same as the sheet, stop and call your supervisor before you sell anything.\n\nThen check three things: the receipt printer has paper, the scanner works, and you have enough small coins for the morning.", null],
            ['Take a cash payment', 5, "Use the same five steps every time.\n\n1. Say the total: \"That is 12 dollars and 50 cents.\"\n2. Take the money and say what you received: \"Out of 20.\"\n3. Put the note on top of the drawer, not inside it.\n4. Count the change into the hand of the customer.\n5. Put the note inside, close the drawer and give the receipt.\n\nStep 3 is the important one. If the customer says \"I gave you 50\", the note is still in front of both of you.", null],
            ['Count back the change', 4, "Watch how to count the change up from the price to the amount you received. It is faster than subtracting in your head, and the customer can follow you.\n\nAfter the video, try it: the total is 7.35 and the customer gives you 20.", 'https://www.youtube.com/watch?v=TwWUKQHd6HI'],
            ['When something goes wrong', 6, "Everybody makes mistakes at the till. What matters is what you do next.\n\nWrong item scanned: remove the line before the customer pays. If he already paid, do a correction with your supervisor.\n\nCustomer says the change is wrong: do not argue. Say \"Let me count it again with you\", and count it on the counter.\n\nThe drawer is short at the end: write the real number. Never add your own money to fix it.", null],
        ],
        'questions' => [
            ['mcq', 'What do you do first when you open the till?', ['Serve the first customer', 'Count the opening float', 'Order more bags', 'Print a receipt'], 1, 'You count the float first, so you know that any difference came from your shift or from before it.'],
            ['mcq', 'Where do you put the note while you count the change?', ['In your pocket', 'Inside the drawer, with the others', 'On top of the drawer, where you both see it', 'Back in the hand of the customer'], 2, 'The note stays visible until the change is given. It ends most arguments.'],
            ['true_false', 'If the drawer is short at the end of the day, you can add your own money to fix it.', false, 'Write the real number. Adding money hides the mistake, and nobody can find the reason.'],
            ['scenario', 'A customer says you gave him the wrong change, and five people are waiting in the line. What do you say and do?', 'Stay calm, say you will check it now, count the change again in front of the customer, correct it if you were wrong, and call the supervisor if you do not agree. Say a short sorry to the line.', [
                'I say: "Let me count it again with you." I count the change on the counter so he can see it. If I was wrong, I say sorry and give him the rest. If not, I ask my supervisor to check the drawer. I also tell the line that I will be with them in a minute.',
                'I say sorry and count the change again. If he is right I give him the missing money.',
                'I tell him that I am sure about the change and I serve the next customer.',
            ]],
        ],
        'reviews' => [
            ['sara', 5, 'Short lessons and clear steps. I used them on my first shift.'],
            ['dina', 5, 'The part about the note on top of the drawer saved me on day one.'],
            ['hadi', 4, 'Good examples. I want more about refunds.'],
            ['noor', 5, 'Simple language, and the test is close to real life.'],
            ['tariq', 4, 'Helpful. The video about counting change is the best part.'],
        ],
        'board' => [
            ['hadi', 'What do I do if the float is not correct in the morning?', 'Count it again with a colleague, write the difference down, and tell your supervisor before you open the till.'],
            ['rama', 'Can I open the drawer to give change for a big note without a sale?', 'Only if your store allows it. Use the "no sale" button, so the system knows why the drawer was opened.'],
        ],
    ],
    [
        'title' => 'Card and mobile payments',
        'instructor' => 'rana', 'cover' => 'card-payments', 'category' => 'pos', 'level' => 'beginner', 'price' => 0, 'featured' => true,
        'summary' => 'Cards, phones and watches: take every payment with no stress.',
        'description' => 'Most customers pay with a card or a phone. Learn what each way of paying looks like, what to say when a payment is declined, and how to protect the customer.',
        'lessons' => [
            ['Chip, tap and phone', 5, "There are three common ways to pay without cash.\n\nChip: the customer puts the card in the machine and types the PIN.\nTap: the customer holds the card near the machine for a second.\nPhone or watch: it works like tap, but the customer unlocks the phone first.\n\nTurn the machine to the customer and say one short sentence: \"You can tap or insert your card.\"", null],
            ['When the payment is declined', 6, "A declined card is embarrassing for the customer. Keep your voice low and your words neutral.\n\nSay: \"The machine did not accept it. Do you want to try again or use another way?\"\n\nDo not say: \"Your card has no money.\" You do not know the reason. It can be the bank, the connection or the limit of the card.\n\nIf the second try fails too, offer cash or keep the items at the desk for a few minutes.", null],
            ['Protect the customer', 5, "Never ask a customer for the PIN, and look away while he types it.\n\nNever write a card number on paper, and never take a photo of a card.\n\nIf somebody forgets a card, put it in the safe place of your store, write the time, and tell your supervisor. Give it back only after you check the name.", null],
            ['The machine is offline', 4, "First check the cable and the paper. Then restart the machine one time.\n\nIf it still does not work, put a small sign at the desk and tell every customer before you scan: \"Today we can take cash only.\" Telling them early is much better than telling them at the end.\n\nCall the support number on the back of the machine and write the time of the call.", null],
        ],
        'questions' => [
            ['mcq', 'The card is declined. What is the best sentence?', ['"You have no money in your card."', '"The machine did not accept it. Do you want to try again or use another way?"', '"Next customer, please."', '"Call your bank now."'], 1, 'You do not know the reason, so you stay neutral and offer a solution.'],
            ['mcq', 'What do you do while the customer types the PIN?', ['Look at the numbers to help', 'Look away', 'Type it for him', 'Write it down'], 1, 'The PIN is private, so you look away every time.'],
            ['true_false', 'You can write the card number on paper if the machine is offline.', false, 'Never write or photograph a card number. Take cash, or keep the items for the customer.'],
            ['scenario', 'The card machine stops working at 6 pm, and the store is full. What do you do?', 'Check the cable and restart once, tell the customers early that it is cash only, put up a sign, tell the supervisor and call support. Offer to keep items for customers who have no cash.', [
                'I check the cable and restart the machine one time. If it does not work, I put a sign and tell the people in the line that we take only cash now. I tell my supervisor, and I offer to keep the items for people who need to go to an ATM.',
                'I restart the machine and I tell the customers that they can pay cash.',
                'I wait until the machine works again.',
            ]],
        ],
        'reviews' => [
            ['majd', 5, 'Now I know what to say when a card does not work.'],
            ['lana', 4, 'Very useful. Please add a lesson about split payments.'],
            ['karam', 5, 'Everything I needed in 20 minutes.'],
        ],
        'board' => [
            ['lana', 'A customer wants to pay half cash and half card. Is that possible?', 'Yes. Take the cash first, type the amount, and the system shows the rest. Then take the card for the rest.'],
        ],
    ],
    [
        'title' => 'Closing the till without mistakes',
        'instructor' => 'omar', 'cover' => 'closing-till', 'category' => 'pos', 'level' => 'intermediate', 'price' => 15, 'featured' => false,
        'summary' => 'Count, compare and hand over the cash at the end of the day.',
        'description' => 'A calm routine for the last 20 minutes of your shift. Count in the right order, find a difference fast, and hand over a report that your manager can trust.',
        'lessons' => [
            ['Prepare before you count', 5, "Good closing starts before the doors close.\n\nPut the notes in order: big notes at the back, all faces in the same direction. Collect the card receipts and the refund papers in one place.\n\nCount away from the customers and close the drawer if somebody talks to you. If you lose the number, start that pile again.", null],
            ['See a full cash up', 8, "Watch a small shop close its till from start to finish. Look for the moment when the count is compared with the report of the system.\n\nWrite down the steps that are the same in your store, and the steps that are different.", 'https://www.youtube.com/watch?v=HpFxnQf9il4'],
            ['Find the difference', 7, "The count and the report are not the same. Check in this order, because the first reasons are the most common.\n\n1. Count the drawer again.\n2. Look for a missing card receipt.\n3. Look at the refunds of the day.\n4. Look for a sale that was paid by card but closed as cash.\n\nA difference that you can divide by 9 is often two digits in the wrong order, like 54 and 45.", null],
            ['Write the report', 5, "A good report has four numbers: opening float, cash sales, cash counted and the difference.\n\nWrite one sentence about any difference: what you checked and what you found. \"2 dollars short, counted twice, no missing receipts\" is a good sentence.\n\nSign it, put the cash in the safe with a colleague, and leave the float ready for the morning.", null],
        ],
        'questions' => [
            ['mcq', 'The count does not match the report. What do you check first?', ['The refunds', 'The card receipts', 'The drawer, one more time', 'The stock'], 2, 'A second count solves most differences, so it comes first.'],
            ['mcq', 'The difference is 27 dollars. What does it often mean?', ['A customer stole it', 'Two digits were written in the wrong order', 'The printer has no paper', 'The float was too big'], 1, '27 can be divided by 9. This often happens when two digits are swapped, like 85 and 58.'],
            ['true_false', 'You should count the cash with a colleague near you when you put it in the safe.', true, 'Two people protect the store and protect you.'],
            ['scenario', 'You are 20 dollars short, and your colleague says: "Just write that it matches, we are late." What do you do?', 'Refuse politely, count again, check receipts and refunds, write the real number with a short note, and tell the manager. Offer to finish fast together.', [
                'I say that I understand we are late, but I must write the real number. I count one more time and check the card receipts and the refunds. Then I write "20 short, counted twice" and tell the manager in the morning.',
                'I write the real number and go home.',
                'I write that it matches, because it is only 20 dollars.',
            ]],
        ],
        'reviews' => [
            ['dina', 5, 'The trick with the number 9 found my mistake in two minutes.'],
            ['sara', 4, 'Clear routine. I follow the same order every night now.'],
            ['omarf', 5, 'Worth the price. My manager noticed the better reports.'],
        ],
        'board' => [
            ['omarf', 'Do I count the coins or weigh them?', 'Both are fine. If your store has a scale, weigh the coins and count the notes by hand.'],
        ],
    ],
    [
        'title' => 'Coffee basics for new staff',
        'instructor' => 'lina', 'cover' => 'coffee', 'category' => 'products', 'level' => 'beginner', 'price' => 0, 'featured' => true,
        'summary' => 'Know the drinks, steam the milk and serve a good cup.',
        'description' => 'You do not need to be a barista to work in a coffee shop on your first day. Learn the names of the drinks, what is inside each one, and how to keep the machine clean.',
        'lessons' => [
            ['The drinks on the menu', 6, "Almost every hot coffee starts with one or two shots of espresso. The rest is milk, water and foam.\n\nAmericano: espresso and hot water.\nLatte: espresso, a lot of steamed milk and a little foam.\nCappuccino: espresso, less milk and more foam.\nFlat white: two shots, a small cup and very thin foam.\n\nA customer asks for \"something not too strong\"? Offer a latte.", null],
            ['Steam the milk', 7, "Watch how the sound and the surface of the milk change. You want milk that looks like wet paint, with no big bubbles.\n\nTwo things to remember: always start with cold milk, and clean the steam pipe right after every use.", 'https://www.youtube.com/watch?v=NuR76h7j6pQ'],
            ['Allergies and milk types', 5, "Coffee shops serve people with allergies every day, so take every question seriously.\n\nCow milk has lactose. Almond milk has nuts. Soy milk has soy. Oat milk can have gluten.\n\nUse a clean jug for every type of milk. If you are not sure about an ingredient, read the label or ask. Never guess, and never say \"a little will not hurt\".", null],
            ['Keep the machine clean', 4, "A clean machine makes better coffee and breaks less.\n\nAfter every drink: wipe the steam pipe and empty the old coffee.\nEvery hour: clean the tray and change the cloth.\nAt the end of the day: wash the filters, run the cleaning program and empty the milk fridge of open bottles.", null],
        ],
        'questions' => [
            ['mcq', 'What is the difference between a latte and a cappuccino?', ['A latte has no espresso', 'A cappuccino has more foam and less milk', 'A cappuccino is always cold', 'There is no difference'], 1, 'Both start with espresso. The cappuccino has more foam, the latte has more milk.'],
            ['mcq', 'A customer with a nut allergy asks for plant milk. Which one do you avoid?', ['Oat', 'Soy', 'Almond', 'Rice'], 2, 'Almond milk is made from nuts. Use a clean jug for the other types too.'],
            ['true_false', 'You can steam the same milk again if some is left in the jug.', false, 'Start with fresh cold milk every time. Heated milk loses its texture and is not safe to keep.'],
            ['scenario', 'A customer tastes the coffee and says it is too bitter. What do you say and do?', 'Thank the customer for telling you, do not argue, ask what he likes, offer to make a new one or a milder drink such as a latte, and bring it fast.', [
                'I say: "Thank you for telling me, I will fix it now." I ask if he likes it with more milk, and I make him a latte or a new cup. Then I ask him if it is better.',
                'I make a new coffee for him.',
                'I tell him that this is how our coffee tastes.',
            ]],
        ],
        'reviews' => [
            ['yara', 5, 'I finally understand the menu!'],
            ['aya', 5, 'Friendly and short. The part about allergies is very important.'],
            ['zain', 4, 'Nice course. I want a second part about latte art.'],
            ['noor', 5, 'I watched the milk video three times, and now it works.'],
        ],
        'board' => [
            ['yara', 'How long can I keep open milk in the fridge?', 'Follow the label, and write the opening date on the bottle. In most shops an open bottle is used in two or three days.'],
            ['zain', 'My foam always has big bubbles. What is wrong?', 'The steam pipe is too high in the milk. Put it a little lower and turn the jug until the milk moves in a circle.'],
        ],
    ],
    [
        'title' => 'Fabrics, sizes and fit',
        'instructor' => 'yousef', 'cover' => 'fabrics', 'category' => 'products', 'level' => 'beginner', 'price' => 12, 'featured' => false,
        'summary' => 'Help the customer find clothes that fit and last.',
        'description' => 'Learn the fabrics you sell every day, how to read a care label, and how to talk about size in a kind way.',
        'lessons' => [
            ['Five fabrics to know', 7, "Cotton: soft and good in summer, but it can shrink.\nLinen: very cool, and it creases fast.\nWool: warm, needs a gentle wash.\nPolyester: strong and dries fast, but it is warm in summer.\nDenim: thick cotton that becomes softer with time.\n\nTouch every fabric in your store this week. It is easier to describe something that you have felt.", null],
            ['Read the care label', 5, "The label inside the clothes tells the customer how to keep them new.\n\nA bucket with a number is the highest washing temperature. A triangle is about bleach. A square with a circle is the dryer. An iron with dots is the heat: one dot is low, three dots are high. A line through any symbol means \"do not\".\n\nWhen you sell wool or silk, show the label before the customer pays.", null],
            ['Talk about size', 5, "Talk about the clothes, not about the body.\n\nSay: \"This cut is small. Let us try one size up.\"\nDo not say: \"You need a bigger size.\"\n\nBring two sizes to the fitting room, the one the customer asked for and the next one. It saves time, and nobody has to come out and ask.", null],
            ['In the fitting room', 5, "Count the pieces before the customer goes in, and count them again after.\n\nKnock or ask from outside: \"How is the fit?\" Be honest and kind. If it does not look good, offer another cut: \"The straight one may be more comfortable.\"\n\nHang everything back in the right place in the next five minutes, or other customers will not find their size.", null],
        ],
        'questions' => [
            ['mcq', 'A customer wants a shirt for a very hot day. What do you suggest?', ['Wool', 'Polyester', 'Linen', 'Denim'], 2, 'Linen is the coolest of the four. Tell the customer that it creases fast.'],
            ['mcq', 'What does a line through a symbol on the label mean?', ['Wash twice', 'Do not do this', 'Use cold water', 'Iron it'], 1, 'A line through any care symbol means "do not".'],
            ['true_false', 'It is better to say "this cut is small" than "you need a bigger size".', true, 'You talk about the clothes, so the customer feels comfortable.'],
            ['scenario', 'A customer comes out of the fitting room and asks: "How do I look?" The jacket is too tight. What do you say?', 'Be honest and kind. Talk about the cut, not the body, offer the next size or another cut, and bring it to the fitting room.', [
                'I say: "The color is great on you. This cut is small in the shoulders, so let me bring you the next size to compare." Then I bring it to the fitting room, with another cut that is more comfortable.',
                'I say that a bigger size is better and I bring it.',
                'I say that it looks perfect, so she buys it.',
            ]],
        ],
        'reviews' => [
            ['rama', 5, 'I use the sentence about the cut every day.'],
            ['lana', 4, 'The care labels are finally clear.'],
        ],
        'board' => [
            ['rama', 'A customer asks if a cotton shirt will shrink. What do I answer?', 'Say that cotton can shrink a little in hot water, and show the label. Washing at 30 degrees keeps the size.'],
        ],
    ],
    [
        'title' => 'Food labels and freshness',
        'instructor' => 'lina', 'cover' => 'food-labels', 'category' => 'products', 'level' => 'beginner', 'price' => 0, 'featured' => false,
        'summary' => 'Dates, storage and allergies, in words that customers understand.',
        'description' => 'Food safety is everybody\'s job. Learn how to read the dates, how to arrange the shelf, and how to answer a customer who has an allergy.',
        'lessons' => [
            ['Use by and best before', 5, "These two dates are not the same.\n\n\"Use by\" is about safety. After this date the food must not be sold or eaten, even if it looks good. You see it on meat, fish and fresh milk.\n\n\"Best before\" is about quality. After this date the food is usually safe, but the taste can change. You see it on rice, biscuits and cans.\n\nCheck your store rule about \"best before\". Many stores remove these items too.", null],
            ['First in, first out', 5, "New stock goes to the back, old stock comes to the front. The customer takes the first one, so the oldest item is sold first.\n\nWhen you fill a shelf: take the old items out, clean the shelf, put the new ones at the back, and then put the old ones in front.\n\nIt takes two more minutes, and it saves a lot of food.", null],
            ['Cold food stays cold', 4, "Keep fridges at 5 degrees or less, and freezers at -18 or less. Write the temperature two times a day.\n\nCold food can be out of the fridge for a short time only. Fill the fridge in small parts: take one box, put it away, then take the next one.\n\nIf you find a chicken on the biscuit shelf, do not put it back in the fridge. You do not know how long it was there.", null],
            ['Answer an allergy question', 6, "The ingredients list shows the allergens in bold letters. The most common ones are milk, eggs, nuts, peanuts, soy, wheat, fish, shellfish and sesame.\n\nRead the label together with the customer. \"May contain nuts\" means that the factory uses nuts, so it is not safe for somebody with a nut allergy.\n\nIf food has no label, say: \"I cannot be sure, so I do not recommend it.\"", null],
        ],
        'questions' => [
            ['mcq', 'Which date is about safety?', ['Best before', 'Use by', 'The packing date', 'The delivery date'], 1, '"Use by" is about safety. "Best before" is about quality.'],
            ['mcq', 'You have new milk to put in the fridge. Where does it go?', ['In front', 'At the back', 'On another shelf', 'It does not matter'], 1, 'New stock goes to the back, so the older milk is sold first.'],
            ['true_false', 'You find a frozen pizza on the bread shelf. You can put it back in the freezer.', false, 'You do not know how long it was there, so it must not be sold.'],
            ['scenario', 'A mother asks if a cake is safe for her son, who has a nut allergy. The cake has no label. What do you say?', 'Do not guess. Say you cannot be sure, check with the kitchen or supplier if possible, do not recommend it, and offer a product with a full label.', [
                'I tell her that this cake has no label, so I cannot be sure and I do not recommend it. I offer to ask the bakery, and I show her cakes in a box where we can read the ingredients together.',
                'I tell her that I do not know and she should choose something else.',
                'I tell her that I do not see nuts on it, so it is fine.',
            ]],
        ],
        'reviews' => [
            ['aya', 5, 'Everybody who works with food should take it.'],
            ['majd', 4, 'Good and simple.'],
            ['hala', 5, 'I check the dates in a different way now.'],
        ],
        'board' => [
            ['hala', 'Can I lower the price of items one day before the date?', 'Yes, most stores do it. Use the yellow label, and remove the item at the end of the "use by" day.'],
        ],
    ],
    [
        'title' => 'Shelf displays that sell',
        'instructor' => 'yousef', 'cover' => 'shelf-display', 'category' => 'products', 'level' => 'intermediate', 'price' => 18, 'featured' => true,
        'summary' => 'Arrange a shelf that customers stop at.',
        'description' => 'Small changes on a shelf can change how much it sells. Learn the rules of eye level, groups and colors, and practice them in your own store.',
        'lessons' => [
            ['Eye level is buy level', 6, "Customers look first at the shelves between the chest and the eyes. Put the products that you most want to sell there.\n\nHeavy and big items go to the bottom. Products for children go lower, because children see them there. Slow products can go to the top.\n\nStand two meters away from your shelf. What is the first thing you see? That is what your customers see too.", null],
            ['Simple dos and do nots', 9, "Watch the video and choose one mistake that you can find in your store today.\n\nTake a photo before you fix it and another one after. Compare them with your colleague.", 'https://www.youtube.com/watch?v=gozyHwFPebc'],
            ['Groups of three', 5, "Our eyes like odd numbers. Three products with different heights look better than two or four that are the same.\n\nPut things together that are used together: pasta, sauce and cheese. The customer came for one, and goes home with three.\n\nKeep one clear color line. Too many colors next to each other look like a mess.", null],
            ['Keep it full, keep it clean', 4, "A half-empty shelf says \"old\". Pull the products to the front edge two or three times a day. This is called facing.\n\nEvery product needs a price. If customers cannot find the price, many of them will not ask. They just leave.\n\nClean the shelf when you change the display, not only when it is dirty.", null],
        ],
        'questions' => [
            ['mcq', 'Where do you put the product that you most want to sell?', ['On the lowest shelf', 'On the top shelf', 'At eye level', 'Behind the desk'], 2, 'Customers look first between the chest and the eyes.'],
            ['mcq', 'Which group is best next to pasta?', ['Sauce and cheese', 'Soap and towels', 'Batteries', 'Pet food'], 0, 'Products that are used together sell together.'],
            ['true_false', 'If a product has no price, most customers will ask for it.', false, 'Many customers do not ask. They put it back and leave.'],
            ['scenario', 'A table with winter scarves is near the door, and nobody stops at it. What do you change?', 'Give one clear idea with a concrete plan: change height, use a group of three, add a matching product and a clear price, check it from two meters, and compare the sales after some days.', [
                'I stand two meters away and look at it like a customer. Then I put three scarves with different heights in the middle, add matching gloves and one clear price sign. After three days I compare the sales with last week.',
                'I change the place of the scarves and add a price.',
                'I wait for cold weather.',
            ]],
        ],
        'reviews' => [
            ['noor', 5, 'We moved one table and sold two times more.'],
            ['tariq', 5, 'Practical. Every lesson has something to try the same day.'],
            ['rama', 4, 'I like the photos idea, before and after.'],
        ],
        'board' => [
            ['noor', 'How often should I change the display near the door?', 'Every two weeks is a good start. Regular customers stop seeing a display that never changes.'],
        ],
    ],
    [
        'title' => 'Stock counts you can trust',
        'instructor' => 'yousef', 'cover' => 'stock-count', 'category' => 'products', 'level' => 'advanced', 'price' => 20, 'featured' => false,
        'summary' => 'Receive, count and find out where the missing items went.',
        'description' => 'For team leaders and people who work in the back store. Check a delivery, plan a count, and read the difference between the system and the shelf.',
        'lessons' => [
            ['Check a delivery', 6, "Never sign before you check.\n\nCount the boxes with the driver next to you. Open one or two of them and compare the items with the delivery note. Look for wet or broken boxes.\n\nIf something is missing or broken, write it on the paper of the driver, take a photo, and then sign. A note after he leaves is much harder to prove.", null],
            ['Plan the count', 6, "Choose a quiet time, early in the morning or after closing. Divide the store into small areas and give every area a number.\n\nWork in pairs: one person counts, the other one writes. Put a sticker on every shelf that is finished.\n\nStop moving stock while you count. Items that move are counted two times or not at all.", null],
            ['Understand the difference', 7, "The system says 40 and the shelf says 34. Before you say \"stolen\", check the simple reasons.\n\nIs there another box in the back store? Was a broken item thrown away without a note? Was one product scanned as another one? Did a customer return it without a receipt?\n\nMost differences are mistakes on paper. Write the reason when you find it, so it does not happen again.", null],
            ['Count a little every day', 4, "One big count a year is hard and full of mistakes. Counting ten products a day is easy.\n\nStart with the products that are small, expensive or sell fast. After two months you have checked the important part of the store.\n\nKeep the list in the same place and write the name of the person who counted.", null],
        ],
        'questions' => [
            ['mcq', 'A box in the delivery is broken. What do you do?', ['Sign and call later', 'Write it on the paper, take a photo, then sign', 'Send the driver away', 'Put it on the shelf'], 1, 'Write it while the driver is there. Later it is hard to prove.'],
            ['mcq', 'Which products do you count more often?', ['Big and cheap', 'Small, expensive or fast-selling', 'Only new ones', 'Only food'], 1, 'These products have the most differences, and they cost the most.'],
            ['true_false', 'When the shelf has fewer items than the system, somebody stole them.', false, 'Most differences are mistakes on paper. Check the simple reasons first.'],
            ['scenario', 'The system shows 12 phones, but you count 10. The store opens in 15 minutes. What do you do?', 'Count again with a second person, check the back store, display units, returns and yesterday\'s sales, write the result, and tell the manager before opening. Do not accuse anybody.', [
                'I ask a colleague to count with me. Then we check the display, the back store and the sales and returns of yesterday. If two are still missing, I write it with the time and tell the manager before we open. I do not blame anybody.',
                'I count again and tell the manager.',
                'I change the number in the system to 10.',
            ]],
        ],
        'reviews' => [
            ['omarf', 5, 'We count ten products a day now. It works.'],
            ['dina', 4, 'Detailed. It is better for people with some experience.'],
        ],
        'board' => [
            ['omarf', 'Do we count the broken items too?', 'Yes, but in a separate list. Then the manager can remove them from the system with a reason.'],
        ],
    ],
    [
        'title' => 'Calming an upset customer',
        'instructor' => 'omar', 'cover' => 'upset-customer', 'category' => 'service', 'level' => 'beginner', 'price' => 0, 'featured' => true,
        'summary' => 'Listen, name the problem, fix it and follow up.',
        'description' => 'Four steps that work with almost every angry customer. You practice the exact words, so you do not have to search for them when somebody is shouting.',
        'lessons' => [
            ['Listen first', 5, "An angry customer wants to be heard before he wants a solution. Let him finish, even if you know the answer.\n\nStand still, look at him and put your hands where he can see them. Say small words like \"I see\" and \"I understand\".\n\nDo not say \"calm down\". Nobody in the history of shops became calm because of these words.", null],
            ['Say the problem back', 5, "When he finishes, repeat the problem in one sentence with your own words.\n\n\"So you bought the kettle yesterday, and today it does not work. And you had to drive here again.\"\n\nThis shows that you listened. If you understood something wrong, he corrects you now and not after ten minutes.\n\nThen say sorry for the situation: \"I am sorry about that.\" It does not mean that you are guilty.", null],
            ['See how others do it', 8, "Watch the video and listen to the words. Which sentence would feel natural for you?\n\nWrite it on a small card and keep it near the desk this week.", 'https://www.youtube.com/watch?v=2mcayYnHGuw'],
            ['Offer one clear solution', 5, "Give one or two choices, not five. \"I can change it now, or give you the money back. What do you prefer?\"\n\nSay when it will happen, and then do it. If you need your supervisor, say it as help: \"My supervisor can solve this faster. I will bring her now.\"\n\nIf somebody insults you or you do not feel safe, step back and call for help. You never have to accept that.", null],
        ],
        'questions' => [
            ['mcq', 'What do you do first when a customer is angry?', ['Explain the store rules', 'Listen until he finishes', 'Call security', 'Offer a discount'], 1, 'People listen to you only after they feel heard.'],
            ['mcq', 'Which sentence makes most people more angry?', ['"I understand."', '"I am sorry about that."', '"Calm down."', '"Let me check it now."'], 2, '"Calm down" sounds like an order. It makes the problem bigger.'],
            ['true_false', 'Saying sorry means that you accept that the mistake is yours.', false, 'You are sorry about the situation. It helps the customer, and it does not mean guilt.'],
            ['scenario', 'A customer shouts at the desk because his order is late for the second time. Other customers are looking. What do you say and do?', 'Listen without interrupting, repeat the problem, say sorry, offer one clear solution with a time, move a little to the side if possible, involve the supervisor if needed and follow up.', [
                'I let him finish. Then I say: "Your order is late for the second time, and you lost your time again. I am sorry." I move with him to the side of the desk, check the order and tell him exactly when it will arrive. I write his number and call him myself when it is here.',
                'I say sorry and I check where the order is.',
                'I tell him to calm down because other people are waiting.',
            ]],
        ],
        'reviews' => [
            ['aya', 5, 'Now I know what to say when somebody is angry.'],
            ['karam', 4, 'Very close to what happens in the store.'],
            ['sara', 5, 'The four steps are easy to remember, even under stress.'],
            ['yara', 5, 'I was afraid of the returns desk. Not anymore.'],
        ],
        'board' => [
            ['karam', 'What if the customer is wrong and he knows it?', 'Do the same steps. Listen, then say what you can do, not what you cannot do. You do not need to win, you need to finish it well.'],
            ['aya', 'How long should I listen before I speak?', 'Until he takes a breath and waits for you. It is usually less than one minute, even if it feels longer.'],
        ],
    ],
    [
        'title' => 'Refunds and returns',
        'instructor' => 'omar', 'cover' => 'returns', 'category' => 'service', 'level' => 'intermediate', 'price' => 15, 'featured' => true,
        'summary' => 'Handle every return without losing the customer.',
        'description' => 'When to refund, when to exchange, and how to say no politely. With the questions to ask and the words to use.',
        'lessons' => [
            ['Check the receipt', 5, "Start with a smile and one question: \"Was something wrong with it?\" You learn the reason, and it does not sound like a police check.\n\nLook at the date on the receipt, the price and the way of payment. The money goes back the same way it came: card to card, cash to cash.\n\nNo receipt? Ask for the card he used or the day he came. Many systems can find the sale.", null],
            ['Refund, exchange or credit', 6, "Refund: the customer gets the money back.\nExchange: he takes another size, color or product.\nStore credit: he gets a card to use later.\n\nOffer the exchange first if the customer still wants the product: \"Do you want to try the bigger size?\" If he does not want it, do the refund fast and friendly. A quick refund brings people back to the store.", null],
            ['Check the product', 5, "Check it together with the customer, on the desk, not in the back.\n\nIs everything in the box? Is it used? Is it the same product as the one on the receipt? Look at the serial number for electronics.\n\nBroken when he opened it: this is our problem, so solve it now. Broken after a month of use: look at the warranty.", null],
            ['Say no politely', 6, "Sometimes the answer is no. Say it in three parts.\n\n1. Thank him or show that you understand: \"I see why you want to return it.\"\n2. The reason in one sentence: \"The receipt is from five months ago, and we can return for 30 days.\"\n3. What you can do: \"I can check the warranty for you, or show you how to repair it.\"\n\nNever end with \"it is the rule\". End with something you can do.", null],
        ],
        'questions' => [
            ['mcq', 'The customer paid by card. How do you give the money back?', ['Cash, it is faster', 'To the same card', 'As store credit only', 'To any card he likes'], 1, 'The money goes back the same way it came. It also protects the store from fraud.'],
            ['mcq', 'How do you end a "no"?', ['"It is the rule."', '"I cannot help you."', 'With something that you can do', '"Ask somebody else."'], 2, 'The customer remembers the last sentence, so make it a helpful one.'],
            ['true_false', 'You should check the returned product together with the customer.', true, 'You both see the same thing, so there is nothing to argue about later.'],
            ['scenario', 'A customer wants to return shoes that he used for two weeks. He has the receipt, but the shoes are dirty. What do you say and do?', 'Stay friendly, ask what was wrong, check the shoes together, explain in one sentence why used shoes cannot be returned unless there is a fault, and offer an alternative such as a repair, warranty check or a supervisor decision.', [
                'I ask him what was wrong with the shoes and we look at them together. If there is a fault, I change them. If not, I say: "I see why you want to return them. We can take back only shoes that were not used. I can ask my supervisor, or show you how to make them more comfortable."',
                'I explain that we cannot return used shoes.',
                'I give him the money back so he does not shout.',
            ]],
        ],
        'reviews' => [
            ['noor', 5, 'The three parts of a polite "no" are gold.'],
            ['hala', 5, 'I feel ready for the returns desk now.'],
            ['karam', 4, 'Good course. The test is not easy.'],
        ],
        'board' => [
            ['hala', 'Can I accept a return if the box is open but the product is new?', 'In most stores yes, if everything is inside. Check the list on the box with the customer, and write "open box" on the return.'],
        ],
    ],
    [
        'title' => 'Restaurant service, from hello to the bill',
        'instructor' => 'lina', 'cover' => 'restaurant', 'category' => 'service', 'level' => 'beginner', 'price' => 0, 'featured' => false,
        'summary' => 'Welcome guests, take the order and end the visit well.',
        'description' => 'A full visit in four lessons. Learn how to welcome a table, write an order that the kitchen understands, and handle a busy evening.',
        'lessons' => [
            ['The first minute', 4, "Guests should hear a hello in the first minute, even if you are busy. \"Good evening, I will be with you in two minutes\" is enough.\n\nBring the menu and water, say your name, and tell them about one thing: the dish of the day or something that is finished.\n\nA table that feels seen will wait. A table that feels forgotten will leave.", null],
            ['Take the order', 6, "Start with the same person every time, for example the one near the window, and go around the table. Write the seat number next to every dish.\n\nAsk about allergies before they order. Repeat the full order at the end: \"Two burgers, one without onion, and one soup.\"\n\nThis takes 15 seconds and saves a wrong plate that takes 15 minutes.", null],
            ['During the meal', 5, "Put the plate in front of the right person without asking \"who has the burger?\" Your seat numbers tell you.\n\nCome back after two or three bites and ask: \"Is everything good?\" Early enough to fix a problem, and late enough to taste the food.\n\nTake the empty glasses on your way back. Never walk to the kitchen with empty hands.", null],
            ['The bill and goodbye', 4, "Waiting for the bill is the part that guests hate most. When they put the fork down, ask if they want dessert or coffee. If not, bring the bill in two minutes.\n\nCheck it before you bring it: the right table, the right number of drinks.\n\nSay thank you and goodbye, also when you are far away. The last sentence is the one they remember.", null],
        ],
        'questions' => [
            ['mcq', 'You are very busy and new guests sit down. What do you do?', ['Nothing, they can wait', 'Say hello and tell them when you will come', 'Send them to another restaurant', 'Give them the bill'], 1, 'A short hello in the first minute makes the waiting feel shorter.'],
            ['mcq', 'Why do you write the seat number next to every dish?', ['For the kitchen music', 'To bring the plate to the right person without asking', 'To count the chairs', 'It is the law'], 1, 'You know who has the burger, so the service looks professional.'],
            ['true_false', 'You should repeat the full order before you send it to the kitchen.', true, '15 seconds now can save a wrong plate later.'],
            ['scenario', 'You bring the wrong dish to a table, and the other guests at the table already have their food. What do you do?', 'Say sorry at once, take the wrong dish away, ask the kitchen to make the right one first, give the guest an honest time, offer something small while waiting and tell the supervisor.', [
                'I say sorry right away and take the plate back. I ask the kitchen to make the right dish first and tell the guest that it needs 6 minutes. I bring him a small salad while he waits, and I tell my supervisor so we can take something off the bill.',
                'I take the plate back and bring the right one.',
                'I ask him if he wants to eat this one.',
            ]],
        ],
        'reviews' => [
            ['zain', 5, 'The seat numbers changed my evenings.'],
            ['yara', 4, 'Good for new waiters.'],
            ['lana', 5, 'Clear, and the examples are real.'],
        ],
        'board' => [
            ['zain', 'What do I say when the dish they want is finished?', 'Say it early and offer something close: "The salmon is finished, but the sea bass is very similar and it is fresh today."'],
        ],
    ],
    [
        'title' => 'Suggest, do not push',
        'instructor' => 'rana', 'cover' => 'suggesting', 'category' => 'service', 'level' => 'intermediate', 'price' => 12, 'featured' => false,
        'summary' => 'Ask good questions and add one useful item to the sale.',
        'description' => 'Selling more does not mean talking more. Learn how to start a conversation, ask open questions, and suggest one thing that really helps the customer.',
        'lessons' => [
            ['Open a conversation', 6, "\"Can I help you?\" has one easy answer: \"No, I am just looking.\"\n\nTry something about the moment: \"That jacket came in this morning.\" Or a question that is not yes or no: \"What are you looking for today?\"\n\nThen give people space. Stay close enough to help, and far enough to let them breathe.", null],
            ['Build trust', 5, "Watch how a good salesperson finds something in common with the customer before talking about the product.\n\nToday, try it with three customers. Do not sell anything. Just find one thing that you both like.", 'https://www.youtube.com/watch?v=16_XX8BK66c'],
            ['Ask, then suggest', 6, "Ask two questions before you suggest: what is it for, and what matters most?\n\n\"Is it for work or for trips?\" \"Is weight or price more important?\"\n\nThen suggest one product and say why, with the words of the customer: \"You said you travel a lot. This one is the lightest.\"", null],
            ['One more item', 5, "The extra item must solve a problem that the customer will really have. A phone needs a case. New leather shoes need a spray. A toy needs batteries.\n\nSay it once: \"This toy needs two batteries. Do you have some at home?\"\n\nIf the answer is no thanks, smile and finish the sale. Asking again feels like pressure, and people remember pressure.", null],
        ],
        'questions' => [
            ['mcq', 'Which question is an open question?', ['"Do you like it?"', '"Can I help you?"', '"What will you use it for?"', '"Cash or card?"'], 2, 'An open question cannot be answered with yes or no, so you learn something.'],
            ['mcq', 'A customer buys leather shoes. What is a useful extra item?', ['A spray that protects the leather', 'A second pair of the same shoes', 'A kettle', 'Nothing is ever useful'], 0, 'The spray solves a problem that he will really have.'],
            ['true_false', 'If the customer says no, you should ask one more time.', false, 'Suggest once. Asking again feels like pressure.'],
            ['scenario', 'A customer looks at laptops and says: "I am just looking." What do you say and do?', 'Respect the answer, give space, mention one useful thing or an open question, stay near, and come back later with a suggestion based on what the customer looks at.', [
                'I say: "Of course, take your time. The ones on the left are the lightest, if you travel." Then I stay near and arrange something. If he stays at one laptop, I come back and ask what he will use it for.',
                'I say OK and I come back after some minutes.',
                'I show him the most expensive one.',
            ]],
        ],
        'reviews' => [
            ['tariq', 5, 'I stopped saying "can I help you" and it works.'],
            ['noor', 4, 'Useful and honest. No tricks.'],
        ],
        'board' => [
            ['tariq', 'What if my manager wants me to ask two times?', 'Make the second one a different idea, not the same question. "Do you want me to show you how to clean them?" helps, and it does not push.'],
        ],
    ],
    [
        // A draft, so the instructor has something to publish
        'title' => 'Your first day in the store',
        'instructor' => 'omar', 'cover' => 'first-day', 'category' => 'service', 'level' => 'beginner', 'price' => 0, 'featured' => false, 'published' => false,
        'summary' => 'Who to ask, where to stand and what to wear.',
        'description' => 'A short welcome for new people in the team. This course is a draft.',
        'lessons' => [
            ['Before you arrive', 4, "Arrive 15 minutes early. Wear closed shoes that you can stand in for hours.\n\nBring a pen and a small notebook. You will hear many names today, and nobody expects you to remember all of them.", null],
            ['People and places', 5, "Ask somebody to show you four things: the emergency exit, the first aid box, the break room and the phone list.\n\nThen learn three names: your supervisor, the person at the next desk, and the person who knows everything. There is always one.", null],
        ],
        'questions' => [],
        'reviews' => [],
        'board' => [],
    ],
];
