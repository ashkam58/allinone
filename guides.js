/* ============================================================
   ANSWERS FOR PARENTS. Each one becomes a page under /parents/.

     q       the question, as a parent would type it
     short   the answer in 40 to 60 words. Google and AI tools quote this
     table   [headings, ...rows]
     parts   [heading, paragraphs or a list]
     next    links: [text, address]
   Write [text](address) inside a paragraph to make a link.
   {group}, {one}, {groupLong}, {oneLong} and {apps} fill in your
   own prices and app count, so they are never out of date.
   ============================================================ */
window.GUIDES_UPDATED = "2026-12-20";   // change this when you revise an answer
window.GUIDES = [
  {
    slug: "online-maths-class-fees", q: "How much do online maths classes cost in India?", crumb: "Class fees",
    short: "At LearnFun, a live maths class for Class 1 to 8 costs {group} in a small group of up to six, or {one} one to one. A full 24-class course costs {groupLong} a class in a group and {oneLong} one to one. Class 9 and 10 cost a little more. The first demo class is free.",
    table: [["What changes the price", "Costs less", "Costs more"], ["Class size", "Small group", "One to one"], ["Level", "Class 1 to 8", "Class 9 to 12 and entrance exams"], ["Length", "40 classes or more", "A few classes"], ["Class time", "30 minutes", "60 minutes"]],
    parts: [
      ["Compare classes fairly", ["Two prices can look the same and mean different things. Work out the cost of one hour, then look at how many children share it."]],
      ["Ask these five things first", [["How long is one class, and how many children are in it?", "Is tax included?", "Do I have to pay for many months at once?", "What happens if my child misses a class?", "Can I see the refund terms in writing?"]]],
      ["Small group or one to one?", ["A small group costs less and suits a child who is keeping up. One to one suits a child who is far behind, far ahead or very shy. [Read the full comparison](/parents/one-to-one-or-small-group/)."]]
    ],
    next: [["See every class and fee", "/classes/"], ["Find your child's gaps first", "/maths-check/"]]
  },
  {
    slug: "scratch-or-python", q: "Scratch or Python: which should my child learn first?", crumb: "Scratch or Python",
    short: "Most children aged 7 to 10 do best starting with Scratch, because they build games by joining blocks and never meet a typing error. From about 10 or 11, a child who types comfortably can start with Python. A child who has already made a Scratch game with a score is ready to move on.",
    table: [["", "Scratch", "Python"], ["Good age to start", "7 to 10", "10 and up"], ["Typing needed", "Almost none", "Yes, every line"], ["First project", "A catching game with a score", "A number-guessing game"], ["What it feels like", "Snapping blocks together", "Writing short instructions"], ["Leads to", "Python and game making", "School computing, data and AI"]],
    parts: [
      ["Signs your child is ready for Python", [["They can type a sentence without hunting for each key.", "They read instructions by themselves.", "They can stay calm when something does not work.", "They want to build more than Scratch allows."]]],
      ["Try both today, free", ["Let your child play [CodeQuest](/#app=codequest) to see how instructions work, then [Python Funfair](/#app=funfair) for a first taste of real code. Watch which one they ask to play again."]],
      ["What about skipping Scratch?", ["That is fine for an older child. The ideas are the same in both: steps, loops, choices and variables. Scratch only makes them easier to see."]]
    ],
    next: [["Scratch classes: weekly plan", "/classes/scratch-coding/"], ["Python classes: weekly plan", "/classes/python/"]]
  },
  {
    slug: "one-to-one-or-small-group", q: "Is one-to-one tuition better than a small group?", crumb: "One to one or group",
    short: "Neither is better for every child. One to one suits a child who is far behind, far ahead or too shy to speak in a group, because the teacher follows their pace. A small group suits a child who is keeping up, enjoys company and learns from other children's ideas. It also costs about half as much.",
    table: [["", "One to one", "Small group, up to 6"], ["Pace", "Set by your child", "Shared by the group"], ["Best for", "Big gaps, exams, shy children", "Steady progress, confidence, fun"], ["Talking time", "The whole class", "Shared, with other ideas to hear"], ["LearnFun price, Class 1 to 8", "{one} a class", "{group} a class"]],
    parts: [
      ["A simple way to decide", ["Take the [five-minute maths check](/maths-check/). If two or more topics need work, start one to one for a few weeks. If it is one topic or none, a group is usually enough."]],
      ["You can change later", ["Many children begin one to one to close a gap, then join a group. Tell us how it is going and we will suggest when to switch."]]
    ],
    next: [["See prices for both", "/#fees"], ["Book a free demo class", "/#book"]]
  },
  {
    slug: "maths-gaps", q: "How do I know if my child has gaps in maths?", crumb: "Finding maths gaps",
    short: "Look for topics your child avoids, answers they cannot explain, and mistakes that keep coming back. A gap is often from an earlier year: trouble with fractions in Class 6 may begin with times tables from Class 3. A short check across several topics shows where to start.",
    table: [["What you see now", "Where the gap may be"], ["Slow long division", "Times tables and subtraction"], ["Fractions make no sense", "Equal sharing and times tables"], ["Algebra feels random", "Order of operations and negative numbers"], ["Word problems are always wrong", "Choosing the operation, or reading"], ["Percentages go wrong", "Fractions and decimals"]],
    parts: [
      ["Check in five minutes", ["Our [free maths check](/maths-check/) asks eight questions for your child's grade. If one is missed, it asks another like it, so a slip does not count as a gap. You see what is going well and what to practise."]],
      ["Listen, do not test", ["Ask your child to teach you one problem. Where they stop, or say \"you just do it\", is usually where the understanding ends."]],
      ["Then go back one step", ["Practise the earlier idea for ten minutes a day before returning to this year's work. It feels slower and saves time."]]
    ],
    next: [["Start the maths check", "/maths-check/"], ["See the plan for each class", "/classes/"]]
  },
  {
    slug: "learn-times-tables", q: "What is the best way to learn times tables?", crumb: "Times tables",
    short: "Learn them in an order that uses patterns: 2, 5 and 10 first, then 4 and 3, then 9, 6, 8 and 7. Show each fact as rows of dots, practise for five minutes a day, and mix old facts with new ones. Chanting alone fades quickly, because a child cannot work out a fact they forget.",
    table: [["Table", "Pattern to use"], ["2, 4, 8", "Double, double again, and once more"], ["5 and 10", "Count on a clock face or with coins"], ["3 and 6", "Double the 3s to get the 6s"], ["9", "Ten times, then take one group away"], ["7", "By now only 7 × 7 is new"]],
    parts: [
      ["A five-minute routine", [["One minute: say what the table means with a picture of dots.", "Three minutes: ten mixed questions, old and new.", "One minute: turn two facts into division."]]],
      ["Free apps that help", ["Start with [Equal Groups](/#app=equalgroups), practise with [Times Tables](/#app=tables), then race in [Math Ninja Dojo](/#app=ninja)."]],
      ["When to worry", ["Most children know their tables by the end of Class 4. If your child is older and still counts on fingers, go back to the 2s, 5s and 10s without any hurry."]]
    ],
    next: [["All multiplication and division games", "/multiplication-division/"], ["Class 3 maths plan", "/classes/class-3-maths/"]]
  },
  {
    slug: "coding-age", q: "What age should a child start coding?", crumb: "Best age for coding",
    short: "Children can start from about 5 with puzzles about order and patterns, from 7 with block coding such as Scratch, and from 10 or 11 with typed Python. Age matters less than interest. A child who likes building things and can follow three steps in order is ready to begin.",
    table: [["Age", "Good first step", "What they can make"], ["5 to 7", "Sequencing and logic games", "A story in the right order"], ["7 to 10", "Scratch", "A game with a score"], ["10 to 12", "Python", "A quiz or guessing game"], ["12 and up", "Python or web pages", "A website, a game or a small AI project"]],
    parts: [
      ["Starting at 12 is not late", ["Older children read faster and think further ahead, so they often move quickly. They can skip blocks and begin with typed code."]],
      ["Before any class, try this", ["Play [Glim's Film Reel](/#app=filmreel) with a 5 to 7 year old, [CodeQuest](/#app=codequest) with an 8 year old, or [Loop Quest](/#app=loopquest) with a 10 year old. If they want another turn, they are ready."]]
    ],
    next: [["Compare Scratch and Python", "/parents/scratch-or-python/"], ["See all coding classes", "/classes/"]]
  },
  {
    slug: "math-kangaroo-preparation", q: "How should my child prepare for Math Kangaroo?", crumb: "Math Kangaroo",
    short: "Start eight to twelve weeks before the contest. Spend the first half on types of puzzles, such as patterns, paths, shapes and logic, and the second half on past papers with a timer. After each paper, sort the mistakes by type and practise the weakest one. Two or three short sessions a week are enough.",
    table: [["Weeks", "What to do"], ["1 to 2", "Number patterns and puzzles"], ["3 to 4", "Shapes, folding and paths"], ["5 to 6", "Counting arrangements"], ["7 to 8", "Logic stories and clues"], ["Last weeks", "Past papers with a timer, then a mistake list"]],
    parts: [
      ["Good habits for contest questions", [["Draw it, even when it looks easy.", "Try a smaller version of the problem first.", "Cross out answers that cannot be right.", "Skip and come back."]]],
      ["Free practice here", ["[The Repeat Machine](/#app=repeat), [Number Grids](/#app=grids) and [Island Bridges](/#app=islands) use the same kinds of thinking."]],
      ["Check the official details", ["Dates, levels and rules change each year. Always use the official Math Kangaroo site for your country. LearnFun is not the organiser."]]
    ],
    next: [["Math Kangaroo classes: weekly plan", "/classes/math-kangaroo/"], ["Number pattern games", "/patterns/"]]
  },
  {
    slug: "choose-online-tutor", q: "How do I choose a good online tutor for my child?", crumb: "Choosing a tutor",
    short: "Watch one class before you pay. A good teacher asks your child to explain their thinking, lets them do most of the work, and starts from what they already know. Check who teaches, how many children join, how you will hear about progress, and get the price and refund terms in writing.",
    table: [["Good sign", "Warning sign"], ["Your child talks and solves for most of the class", "The teacher talks nearly all the time"], ["You can try a class first", "You must pay for months to see one"], ["Prices are written down for everyone", "The price depends on the sales call"], ["You are told what still needs work", "You hear only that everything is great"], ["No promise of marks or ranks", "Guaranteed results"]],
    parts: [
      ["Safety questions to ask", [["Who will teach my child, and can I meet them?", "Will messages go to me rather than to my child?", "Are classes recorded, and who can watch them?", "May I sit nearby?"]]],
      ["After the first class", ["Ask your child two things: what did you work out today, and was there a moment you felt stuck? A good class has an answer to both."]]
    ],
    next: [["Why learn with LearnFun", "/#why"], ["Book a free demo class", "/#book"]]
  }
];
