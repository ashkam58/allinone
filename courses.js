/* ============================================================
   YOUR COURSES. Each one fills its place in the class picker and
   gets its own page. Plans and lengths come from learnfun.in.

     level    Foundation | Skills | Advanced. Sets the price (see site.js)
     classes  how many live classes; perWeek, how many a week
     weeks    [when, topic, what is taught]
     aims     what the student works towards
     stuck    [where children get stuck, how the teacher helps]
     apps     ids from apps.js to try before joining
   ============================================================ */
window.COURSES = [
  {
    id: "c1", slug: "class-1-2-maths", group: "maths", tile: "1–2", name: "Class 1 and 2 maths",
    h1: "Class 1 and 2 maths online classes", ages: "Ages 5 to 7",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Short, playful lessons that build number sense. Children count, build and tell number stories before they write sums.",
    weeks: [
      ["Weeks 1–2","Counting and number names","Counting forwards and backwards, number names, and comparing numbers: more, less, before, after."],
      ["Weeks 3–4","Place value","Tens and ones: why 23 means two tens and three ones. This idea carries all the way to Class 10."],
      ["Weeks 5–6","Number bonds","Pairs that make 10 and 20. When these are automatic, addition and subtraction stop being slow."],
      ["Weeks 7–8","Adding and subtracting","Within 20 first, then within 100, with and without carrying."],
      ["Weeks 9–10","Shapes and patterns","Flat and solid shapes, repeating patterns and simple symmetry."],
      ["Weeks 11–12","Measuring and time","Longer and shorter, heavier and lighter, reading the clock to the hour and half-hour, and simple coins and notes."]
    ],
    aims: ["Count forwards and backwards and compare numbers","See 23 as two tens and three ones","Make 10 and 20 without counting on fingers","Add and subtract within 100","Read the clock to the half hour"],
    stuck: [["Writing 21 for 12","We say the tens first and build the number with objects."], ["Counting on fingers for every sum","We play with pairs that make 10 until they come quickly."], ["Mixing up + and −","Every sum starts as a story, such as having 5 sweets and eating 2."]],
    apps: ["pip","tenpop","mystery","chart100","candybar","braingym"]
  },
  {
    id: "c3", slug: "class-3-maths", group: "maths", tile: "3", name: "Class 3 maths",
    h1: "Class 3 maths online classes", ages: "Ages 7 to 8",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "The year tables and fractions arrive. We build each idea with arrays, sharing and folding, then practise it.",
    weeks: [
      ["Weeks 1–2","Numbers up to 1000","Place value with hundreds, tens and ones, and comparing and ordering."],
      ["Weeks 3–4","Add and subtract with regrouping","Carrying and borrowing with 3-digit numbers, including across zeros."],
      ["Weeks 5–6","Multiplication tables","Meaning of multiplication as repeated groups, then tables 2 to 10."],
      ["Weeks 7–8","Division as sharing","Sharing equally and grouping, linked to tables."],
      ["Weeks 9–10","Fractions","Halves, thirds and quarters of shapes and of small collections."],
      ["Weeks 11–12","Time, money, measurement","Reading the clock, rupees and paise, length, weight and capacity."]
    ],
    aims: ["Read, compare and order numbers up to 1000","Borrow across zeros, as in 300 − 167","Recall tables 2 to 10 and the division facts that match","Name and compare halves, thirds and quarters","Solve problems with time, money and length"],
    stuck: [["Borrowing across zeros","We use hundreds, tens and ones blocks until the reason is clear."], ["Tables learned as a chant","We link each table to an array and a pattern."], ["Choosing the operation","We draw the story first, then decide."]],
    apps: ["placevalue","equalgroups","tables","fairshare","fracparts","money"]
  },
  {
    id: "c4", slug: "class-4-maths", group: "maths", tile: "4", name: "Class 4 maths",
    h1: "Class 4 maths online classes", ages: "Ages 8 to 9",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Bigger numbers, long multiplication and the first decimals. This is the year to close any gaps in tables.",
    weeks: [
      ["Weeks 1–2","Large numbers","Place value for thousands and beyond, comparing, rounding and reading big numbers aloud."],
      ["Weeks 3–4","Multiplication and division","2-digit by 1-digit and 2-digit by 2-digit multiplication; division with remainders."],
      ["Weeks 5–6","Factors and multiples","Finding factors, multiples and simple patterns in numbers."],
      ["Weeks 7–8","Fractions","Equivalent fractions, comparing and adding fractions with the same denominator."],
      ["Weeks 9–10","Decimals begin","Tenths and hundredths through rupees, paise, metres and centimetres."],
      ["Weeks 11–12","Area, perimeter, angles, time","Counting squares for area, walking around a shape for perimeter, right angles and 24-hour time."]
    ],
    aims: ["Read, round and compare large numbers","Multiply two-digit numbers and divide with remainders","Find factors and multiples","Spot and add equivalent fractions","Use tenths and hundredths with money and metres"],
    stuck: [["Long multiplication slips","We start with a grid, then move to the short method."], ["Why 2/4 and 1/2 are equal","We line up fraction strips and number lines."], ["Area or perimeter?","We colour the inside and trace the edge."]],
    apps: ["bus","primes","fraccircle","fracline","chemx","lakhs"]
  },
  {
    id: "c5", slug: "class-5-maths", group: "maths", tile: "5", name: "Class 5 maths",
    h1: "Class 5 maths online classes", ages: "Ages 9 to 10",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Fractions and decimals become everyday tools, and word problems start to need real thinking.",
    weeks: [
      ["Weeks 1–2","Fractions","Adding and subtracting fractions with different denominators, mixed numbers and fractions of quantities."],
      ["Weeks 3–4","Decimals","Place value to hundredths, adding, subtracting and comparing decimals."],
      ["Weeks 5–6","Factors, multiples, divisibility","Divisibility tests, HCF and LCM in some books, and prime and composite numbers."],
      ["Weeks 7–8","Multi-step word problems","Problems with two or three steps and the habit of checking if an answer is sensible."],
      ["Weeks 9–10","Area, perimeter, volume","Rectangles and composite shapes, and an introduction to volume."],
      ["Weeks 11–12","Patterns, data and averages","Number patterns, reading graphs and simple averages in some books."]
    ],
    aims: ["Add and subtract fractions with different denominators","Compare and calculate with decimals","Use divisibility tests, HCF and LCM","Solve problems with two or three steps","Find area, perimeter and volume"],
    stuck: [["Adding tops and bottoms of fractions","We show why with a picture, then find a common denominator."], ["Thinking 0.25 is bigger than 0.3","We line up the decimal points and use money."], ["Rushing","We estimate first, so a wrong answer stands out."]],
    apps: ["slicer","imposter","repeat","constellation","longdiv","circleparts"]
  },
  {
    id: "c6", slug: "class-6-maths", group: "maths", tile: "6", name: "Class 6 maths",
    h1: "Class 6 maths online classes", ages: "Ages 10 to 11",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Negative numbers, ratio and the first algebra arrive together. We take each one slowly, with a model to move.",
    weeks: [
      ["Weeks 1–2","Integers","Negative numbers on a number line, and adding and subtracting them."],
      ["Weeks 3–4","Fractions and decimals","Operations with fractions and decimals, including word problems."],
      ["Weeks 5–6","Ratio and proportion","Comparing quantities, equivalent ratios and simple unitary method problems."],
      ["Weeks 7–8","Introduction to algebra","Using a letter for an unknown number, simple expressions and patterns."],
      ["Weeks 9–10","Basic geometry","Points, lines and angles, measuring and constructing, and simple symmetry."],
      ["Weeks 11–12","Mensuration and data","Perimeter and area of simple shapes, and reading and drawing bar graphs."]
    ],
    aims: ["Add and subtract negative numbers","Calculate with fractions and decimals","Compare quantities with ratio and the unitary method","Use a letter for an unknown number","Measure and draw angles, and read bar graphs"],
    stuck: [["Sign rules","We use temperatures and lift floors before any rule."], ["A letter standing for a number","We begin with think-of-a-number puzzles."], ["Dividing by a fraction","We ask how many halves fit into 3, and draw it."]],
    apps: ["integers","boxbot","divisible","satisfy","corner","boxdiv"]
  },
  {
    id: "c7", slug: "class-7-maths", group: "maths", tile: "7", name: "Class 7 maths",
    h1: "Class 7 maths online classes", ages: "Ages 11 to 12",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Equations, exponents, percentages and triangles. We solve one clear step at a time and always check the answer.",
    weeks: [
      ["Weeks 1–2","Rational numbers and operations","Integers, fractions and decimals together, with the sign rules."],
      ["Weeks 3–4","Simple equations","Solving one-variable equations step by step and forming equations from word problems."],
      ["Weeks 5–6","Exponents and powers","Laws like a² × a³ = a⁵ and standard form for very large and small numbers."],
      ["Weeks 7–8","Percentages and applications","Profit and loss, discount and simple interest."],
      ["Weeks 9–10","Lines, angles and triangles","Angle sum, exterior angles, congruence of triangles and an introduction to the Pythagorean theorem."],
      ["Weeks 11–12","Perimeter, area, data","Area of parallelograms, triangles and circles, and mean, median, mode and probability."]
    ],
    aims: ["Solve simple equations and check them","Use the laws of exponents and standard form","Work out percentage, profit, loss, discount and interest","Use angle sums and test triangles for congruence","Find mean, median, mode and simple probability"],
    stuck: [["Doing the same to both sides","We solve on a balance scale first."], ["Percentage of what?","We name the whole amount before we calculate."], ["SSS, SAS, ASA and RHS look alike","We build the triangles and see which ones fit."]],
    apps: ["balance","fraceq","angledet","charts","negpowers","inequality"]
  },
  {
    id: "c8", slug: "class-8-maths", group: "maths", tile: "8", name: "Class 8 maths",
    h1: "Class 8 maths online classes", ages: "Ages 12 to 13",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Algebra gets serious. A solid Class 8 makes Classes 9 and 10 much calmer.",
    weeks: [
      ["Weeks 1–2","Rational numbers and exponents","Properties of rational numbers and more on powers."],
      ["Weeks 3–4","Linear equations","Equations in one variable, including word problems and variables on both sides."],
      ["Weeks 5–6","Algebraic expressions and identities","Multiplying expressions and the standard identities such as (a + b)²."],
      ["Weeks 7–8","Factorisation","Taking out common factors and using identities to factorise."],
      ["Week 9","Squares, cubes and roots","Perfect squares, square and cube roots and patterns."],
      ["Week 10","Comparing quantities","Percentage change, profit and loss, and compound interest."],
      ["Week 11","Mensuration","Area of trapeziums and polygons, surface area and volume of cubes, cuboids and cylinders."],
      ["Week 12","Quadrilaterals, data, probability","Properties of quadrilaterals, grouped data and probability."]
    ],
    aims: ["Solve equations with the variable on both sides","Expand and factorise with identities","Find squares, cubes and roots","Calculate compound interest and percentage change","Find surface area and volume of solids"],
    stuck: [["Memorising (a + b)²","We cut a square into four pieces, so 2ab is something to see."], ["Factorising","We expand first, then run it backwards."], ["A dozen volume formulas","We build them all from base area × height."]],
    apps: ["eqquest","turbo","areafactor","skater","congruent","functions"]
  },
  {
    id: "c9", slug: "class-9-maths", group: "maths", tile: "9", name: "Class 9 maths",
    h1: "Class 9 maths online classes", ages: "Ages 13 to 14",
    level: "Skills", classes: 24, perWeek: 2,
    intro: "The start of the board years. We work on proof, polynomials and graphs, and on writing answers with a reason for every step.",
    weeks: [
      ["Weeks 1–2","Number systems","Rational and irrational numbers, real numbers on the number line and laws of exponents."],
      ["Weeks 3–4","Polynomials","Zeroes, the remainder and factor theorems and algebraic identities."],
      ["Weeks 5–6","Coordinate geometry","Plotting points in the Cartesian plane."],
      ["Weeks 7–8","Linear equations in two variables","Solutions as points and drawing the graph of a line."],
      ["Week 9","Lines, angles, triangles","Angle properties and congruence of triangles with proofs."],
      ["Week 10","Quadrilaterals and circles","Properties of parallelograms and circle theorems."],
      ["Week 11","Heron's formula, surface area, volume","Area from three sides, and surface area and volume of solids."],
      ["Week 12","Statistics","Grouped data, bar graphs, histograms and mean, median and mode."]
    ],
    aims: ["Place irrational numbers on a number line","Use the remainder and factor theorems","Plot points and draw the graph of a line","Write a geometry proof with reasons","Use Heron's formula and read grouped data"],
    stuck: [["Writing proofs","We use one layout every time: given, to prove, proof."], ["Is √2 a real number?","We draw it with a right triangle."], ["Graphs of equations","We plot three points, so the third checks the first two."]],
    apps: ["systems","funcfactory","anglelab","congruent","chords","zombie"]
  },
  {
    id: "c10", slug: "class-10-maths", group: "maths", tile: "10", name: "Class 10 maths",
    h1: "Class 10 maths online classes for board exams", ages: "Ages 14 to 15",
    level: "Skills", classes: 24, perWeek: 2,
    intro: "Every topic covered, then exam-style questions and a log of mistakes, so revision has a plan.",
    weeks: [
      ["Weeks 1–2","Real numbers and polynomials","Euclid's division lemma, HCF and LCM by prime factorisation, zeroes of polynomials."],
      ["Weeks 3–4","Linear and quadratic equations","Pairs of linear equations in two variables and solving quadratics by factorising and the formula."],
      ["Weeks 5–6","Arithmetic progressions","The nth term and the sum of n terms."],
      ["Weeks 7–8","Triangles and circles","Similarity of triangles and tangents to a circle."],
      ["Week 9","Coordinate geometry","Distance formula, section formula and area of a triangle."],
      ["Week 10","Trigonometry","Ratios, identities, and heights and distances problems."],
      ["Week 11","Mensuration","Areas related to circles, and surface areas and volumes of combined solids."],
      ["Week 12","Statistics and probability","Mean, median and mode of grouped data, and basic probability."]
    ],
    aims: ["Solve pairs of linear equations and quadratics","Use arithmetic progressions","Work with similar triangles, tangents and coordinates","Use trigonometry for heights and distances","Finish a full paper in exam time"],
    stuck: [["Which method for a quadratic?","We factorise when it is easy and use the formula when it is not."], ["Trigonometric identities","We turn everything into sin and cos, then simplify."], ["Running out of time","We practise full papers and sort mistakes by type."]],
    apps: ["bridge","trig","bisector","chords"]
  },
  {
    id: "c12", slug: "class-12-maths", group: "maths", tile: "12", name: "CBSE Class 12 maths",
    h1: "CBSE Class 12 maths online classes", ages: "Class 12",
    level: "Advanced", classes: 48, perWeek: 3,
    intro: "Three classes a week through calculus, vectors and probability, with graded practice and timed papers.",
    weeks: [
      ["Weeks 1–2","Relations and functions","Types of relations, one-one and onto functions, inverse trigonometric functions."],
      ["Weeks 3–4","Matrices and determinants","Operations, inverse, solving systems and properties."],
      ["Weeks 5–6","Continuity and differentiability","Limits, chain rule, implicit and logarithmic differentiation."],
      ["Weeks 7–8","Applications of derivatives","Rate of change, increasing and decreasing, maxima and minima."],
      ["Weeks 9–10","Integrals","Methods of integration and definite integrals, a large share of the paper."],
      ["Weeks 11–12","Differential equations","Forming and solving first-order equations."],
      ["Weeks 13–14","Vectors and 3D geometry","Dot and cross products, lines and planes in space."],
      ["Weeks 15–16","Linear programming and probability","Graphical solutions, conditional probability, Bayes' theorem and distributions."]
    ],
    aims: ["Differentiate with the chain rule and other methods","Find maxima, minima and rates of change","Choose a method for each integral","Work with matrices, vectors and planes","Use Bayes' theorem and linear programming"],
    stuck: [["Choosing a method of integration","We sort integrals by type before solving any."], ["Word problems on maxima and minima","We draw, name the variable, then differentiate."], ["Vectors in space","We sketch each line and plane first."]],
    apps: ["mathflix","galaxy"]
  },
  {
    id: "scratch", slug: "scratch-coding", group: "coding", tile: "Scratch", name: "Scratch coding",
    h1: "Scratch coding classes for kids online", ages: "Ages 7 to 11",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Children snap blocks together to make games and stories. No typing, so the ideas of coding come first.",
    weeks: [
      ["Weeks 1–3","Move and talk","Make a character move, speak and make sounds."],
      ["Weeks 4–6","Loops and events","Repeat actions and respond to keys and clicks."],
      ["Weeks 7–9","A small game","Add a score, a goal and a way to lose."],
      ["Weeks 10–12","Your own project","Design something original and share it."]
    ],
    aims: ["Make a catch-the-apple game with a score","Build a quiz with right and wrong answers","Use loops, conditions and variables","Find and fix their own mistakes","Share a project they designed"],
    stuck: [["An idea that is too big","We build the smallest version first, then add to it."], ["It nearly works","We run one block at a time to find the bug."]],
    apps: ["codequest","cinematic","adventure","braingym"]
  },
  {
    id: "python", slug: "python", group: "coding", tile: "Python", name: "Python",
    h1: "Python classes for kids and teens online", ages: "Ages 10 and up",
    level: "Skills", classes: 32, perWeek: 2,
    intro: "A real language that reads almost like English. Students type, run and change short programs in every class.",
    weeks: [
      ["Weeks 1–4","First programs","Print, input, variables and simple decisions."],
      ["Weeks 5–8","Loops and lists","Repeat actions and store collections of data."],
      ["Weeks 9–12","Functions and games","Organise code and build a small game."],
      ["Weeks 13–16","Projects","Files, data, graphics or an AI project, chosen by the student."]
    ],
    aims: ["Write a number-guessing game","Build a quiz that keeps score","Make a Tic-Tac-Toe to play with a friend","Use variables, loops, lists and functions","Read an error message and fix it"],
    stuck: [["Error messages","We read them together and find the line they point to."], ["Loops that never stop","We trace each turn in a table first."]],
    apps: ["sparky","funfair","loopquest","jungle","strings","magicpy"]
  },
  {
    id: "web", slug: "web-development", group: "coding", tile: "Web", name: "Web development",
    h1: "Web development classes for teens online", ages: "Ages 12 and up",
    level: "Skills", classes: 32, perWeek: 2,
    intro: "HTML, CSS and JavaScript. Students see every change in the browser and finish with a page they can show people.",
    weeks: [
      ["Weeks 1–4","HTML pages","Headings, text, images and links."],
      ["Weeks 5–8","CSS styling","Colours, fonts, spacing and layout."],
      ["Weeks 9–12","JavaScript basics","Variables, functions and responding to clicks."],
      ["Weeks 13–16","A real project","A site or small app the student cares about."]
    ],
    aims: ["Build a personal homepage","Style a page with colour, type and layout","Make a page respond to clicks","Write a calculator that works in the browser","Finish a site or small app of their own"],
    stuck: [["Layouts that fall apart","We draw the boxes on paper before writing CSS."], ["JavaScript after HTML","We start by changing one word on a click."]],
    apps: ["codekids","cinematic","adventure"],
    title: "Web Development Classes for Teens: HTML, CSS & JavaScript"
  },
  {
    id: "games", slug: "game-development", group: "coding", tile: "Games", name: "Game development",
    h1: "Game development classes for kids online", ages: "Ages 9 and up",
    level: "Skills", classes: 24, perWeek: 2,
    intro: "Players become makers. Younger children start with blocks, and older students move to Python, Roblox Studio or Unity.",
    weeks: [
      ["Weeks 1–3","Block-based games","Move, score and win or lose."],
      ["Weeks 4–6","Python basics","Variables, loops and functions."],
      ["Weeks 7–9","A text or simple graphics game","Tic-Tac-Toe, guessing or a Pygame project."],
      ["Weeks 10–12","An engine","Roblox Studio or Unity for older students."]
    ],
    aims: ["Make a catch or dodge game","Add movement, collisions, score and lives","Design levels that get harder","Build a two-player game","Test a game with friends and improve it"],
    stuck: [["Wanting to build a huge game","We finish a small one first. It can always grow."], ["Objects passing through each other","We draw the edges and test them one by one."]],
    apps: ["codequest","loopquest","jungle"]
  },
  {
    id: "ai", slug: "ai-for-kids", group: "coding", tile: "AI", name: "AI and machine learning",
    h1: "AI classes for kids and teens online", ages: "Ages 11 and up",
    level: "Skills", classes: 24, perWeek: 2,
    intro: "How AI learns, why it makes mistakes and how to use it with care. No coding needed to begin.",
    weeks: [
      ["Weeks 1–3","What AI is","How it learns from examples and why it makes mistakes."],
      ["Weeks 4–6","Using it well","Prompts, checking and citing sources."],
      ["Weeks 7–9","Making something","A small project with data or a chatbot."],
      ["Weeks 10–12","Thinking ahead","Fairness, privacy and the limits of AI."]
    ],
    aims: ["Explain how AI learns from examples","Write clear prompts and check the answers","Spot bias and protect private information","Compare AI answers with real sources","Make a small project with data or a chatbot"],
    stuck: [["Believing every answer","We check AI against a real source in every project."], ["Letting AI do the homework","We practise using it to explain, then do the work ourselves."]],
    apps: ["codequest","jungle","algorithms"]
  },
  {
    id: "kangaroo", slug: "math-kangaroo", group: "contests", tile: "Kangaroo", name: "Math Kangaroo",
    h1: "Math Kangaroo online classes", ages: "Class 1 to 12",
    level: "Skills", classes: 16, perWeek: 2,
    intro: "Contest puzzles that do not look like homework, with timed practice and a log of mistakes.",
    weeks: [
      ["Weeks 1–2","Number puzzles","Patterns and logic with numbers."],
      ["Weeks 3–4","Geometry and visual puzzles","Shapes, paths and counting."],
      ["Weeks 5–6","Combinatorial thinking","Counting arrangements."],
      ["Weeks 7–8","Logic stories","Reasoning from clues."]
    ],
    aims: ["Find the pattern behind a number puzzle","Count paths, shapes and arrangements","Reason from clues","Try more than one way to solve a problem","Manage time in a contest paper"],
    stuck: [["No idea how to start","We try small cases and draw them."], ["Guessing","We rule out answers with a reason."]],
    apps: ["repeat","growing","grids","glim","peak","braingym"]
  },
  {
    id: "imo", slug: "maths-olympiad", group: "contests", tile: "Olympiad", name: "Maths Olympiad (SOF IMO)",
    h1: "Maths Olympiad (IMO) online classes", ages: "Class 1 to 12",
    level: "Skills", classes: 24, perWeek: 2,
    intro: "Preparation for the SOF International Mathematics Olympiad, section by section.",
    weeks: [
      ["Weeks 1–3","Logical reasoning","Patterns, series, odd-one-out and spatial puzzles."],
      ["Weeks 4–6","Mathematical reasoning","School-syllabus questions asked in a tricky way."],
      ["Weeks 7–9","Everyday mathematics","Money, time and measurement in real situations."],
      ["Weeks 10–12","Achievers","A few higher-order questions."]
    ],
    aims: ["Solve series, odd-one-out and spatial puzzles","Handle school topics asked in an unfamiliar way","Use maths with money, time and measurement","Try the harder Achievers questions","Work through timed papers"],
    stuck: [["Tricky wording","We underline what is asked and restate it."], ["Spending too long on one question","We learn when to skip and come back."]],
    apps: ["grids","divisible","target11","glim","jmckit","polygon"]
  },
  {
    id: "cube", slug: "rubiks-cube", group: "skills", tile: "Rubik's Cube", name: "Rubik's Cube",
    h1: "Rubik's Cube classes for kids online", ages: "Ages 6 and up",
    level: "Foundation", classes: 16, perWeek: 2,
    intro: "From the first solved layer to a faster method, one small step each week. You need your own cube.",
    weeks: [
      ["Week 1","Notation and basics","Faces, turns and how the cube is built."],
      ["Week 2","The first layer","A cross and the corners, with the idea behind each move."],
      ["Week 3","The second layer","Edges, and the one algorithm to learn."],
      ["Week 4","The last layer","Orienting and placing the final pieces."],
      ["Week 5","Smoother solves","Finger tricks and a good grip."],
      ["Week 6","Look-ahead","Planning while you turn."],
      ["Week 7","Intro to the speedsolving method","Cross, pairs and shorter last layers."],
      ["Week 8","Other puzzles","2x2, Pyraminx and how to practise."]
    ],
    aims: ["Read cube notation","Solve the whole cube without help","Turn smoothly with finger tricks","Look ahead while turning","Try a 2x2 and a Pyraminx"],
    stuck: [["Forgetting the last-layer moves","We learn what each move does, then link them in order."], ["Pausing between steps","We turn slower and look for the next piece."]],
    apps: ["f2l"]
  },
  {
    id: "chess", slug: "chess", group: "skills", tile: "Chess", name: "Chess",
    h1: "Chess classes for kids online", ages: "Ages 5 and up",
    level: "Foundation", classes: 16, perWeek: 2,
    intro: "Rules, tactics, plans and endgames, with practice games and puzzles between classes.",
    weeks: [
      ["Weeks 1–2","Rules and basics","How pieces move, check, checkmate and special moves."],
      ["Weeks 3–4","Tactics","Forks, pins, skewers and checkmate patterns."],
      ["Week 5","Openings","Principles first, then simple repertoires."],
      ["Week 6","Middlegame planning","Piece activity, pawn structure and plans."],
      ["Week 7","Endgames","Basic checkmates and pawn endings."],
      ["Week 8","Competition","School, state and online tournaments, and rating basics."]
    ],
    aims: ["Play a full game by the rules","Spot forks, pins and skewers","Start a game with sound opening principles","Make a plan in the middlegame","Finish with basic checkmates"],
    stuck: [["Losing pieces to simple threats","We ask what the last move attacks before every move."], ["Winning but not checkmating","We drill the basic checkmates."]],
    apps: ["endgame","bishops"]
  },
  {
    id: "abacus", slug: "abacus-vedic-maths", group: "skills", tile: "Abacus", name: "Abacus and Vedic maths",
    h1: "Abacus and Vedic maths classes online", ages: "Ages 5 to 14",
    level: "Foundation", classes: 24, perWeek: 2,
    intro: "Beads first, then the picture of the beads, then quick methods linked back to school maths.",
    weeks: [
      ["Weeks 1–2","Abacus","Bead picture, addition and subtraction, then multiplication and division."],
      ["Weeks 3–4","Mental abacus","Calculating by visualising the abacus."],
      ["Weeks 5–6","Vedic maths","Shortcuts for multiplication, squares and checking."],
      ["Weeks 7–8","Number sense","Place value and number facts."],
      ["Weeks 9–10","Speed and accuracy drills","Short games and timed sets."],
      ["Weeks 11–12","Link to school maths","Using speed to support problem solving."]
    ],
    aims: ["Add and subtract on the abacus","Picture the beads and calculate mentally","Use Vedic shortcuts for multiplying and squares","Check answers quickly","Use speed to help with school problems"],
    stuck: [["Speed without understanding","We link every trick to place value."], ["Losing the bead picture","We go back to the real beads, then try again."]],
    apps: ["soroban","abacuslab","beads","ninja"]
  }
];
