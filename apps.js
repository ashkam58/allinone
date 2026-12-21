/* ============================================================
   THE APP CATALOGUE. This is the only file you edit to add an app.

   Copy one line, change the details, save. Nothing else needed.

     id       short, unique, never change it later (shared links use it)
     title    what students see
     subject  maths | coding | logic | science | chess | typing
     topic    the heading the app sits under
     grades   [from, to], for example [5, 6], or [7, 7] for one grade
     about    one short line: what the student does
     url      the live link, or /play/... for an app copied into this site
     laptop   true if it needs a keyboard, or is too small to read on a phone

   Picture: save a 480x300 image as thumbs/<id>.webp.
   With no picture, the hub draws a coloured tile with the title.
   ============================================================ */

const IXL = "https://ixl-lite.vercel.app/chapters/";
const FLIX = "https://mathflix-xi.vercel.app/games/";
const CUE = "https://cue-math.vercel.app/games/";
const OGGY = "https://cue-math-tanishi.vercel.app/";
const QUEST = "https://grade-1-math-arjun.vercel.app/";
const PATTERN = "https://alldevilpattern.vercel.app/";
const STUDIO = "https://aisfrontend.vercel.app/";

// Apps that live on this site. sync-apps.mjs copies them into play/
const QUESTS = "/play/logic-quest/";
const NIGHTS = "/play/number-nights/";
const PIP = "/play/year1-outback-arcade/";
const LAGOON = "/play/logic-lagoon/#";

window.APPS = [
  // ---------- MATHS: warm-ups and mixed practice ----------
  { id: "galaxy", title: "Warm-Up Galaxy", subject: "maths", topic: "Warm-ups and mixed practice", grades: [1, 12], about: "Pick your grade, choose a planet and play a 15-minute warm-up.", url: "https://warriors-warmups.vercel.app" },
  { id: "mathwarmup", title: "Math Warm-Up", subject: "maths", topic: "Warm-ups and mixed practice", grades: [1, 10], about: "Endless questions that get harder or gentler as you play.", url: "/play/warm-up/" },
  { id: "pip", title: "Pip's Outback Maths Arcade", subject: "maths", topic: "Warm-ups and mixed practice", grades: [1, 1], about: "Ten-frames, make 10, patterns, skip counting and Australian coins.", url: PIP },
  { id: "cove", title: "Maths Cove", subject: "maths", topic: "Warm-ups and mixed practice", grades: [1, 1], about: "Twenty games with Captain Pip: numbers, sharing, money, time, measuring and graphs.", url: "/play/maths-cove/" },
  { id: "safari", title: "Maths Safari", subject: "maths", topic: "Warm-ups and mixed practice", grades: [1, 1], about: "Fifteen short activities on numbers, patterns, measuring and shapes.", url: "/play/maths-safari/" },
  { id: "g3mix", title: "Grade 3 Maths Playground", subject: "maths", topic: "Warm-ups and mixed practice", grades: [3, 3], about: "Place value, arrays, fractions, time, shapes and graphs in one place.", url: IXL + "grade3/grade3Mega.html" },
  { id: "ninja", title: "Math Ninja Dojo", subject: "maths", topic: "Warm-ups and mixed practice", grades: [3, 8], about: "Fast mental maths with combos and three difficulty levels.", url: FLIX + "mathNinjaDojo.html" },
  { id: "cosmic", title: "Cosmic Crunch", subject: "maths", topic: "Warm-ups and mixed practice", grades: [7, 7], about: "Four labs on integers, equations, percentages and angles.", url: "/play/cosmic-crunch/" },
  { id: "mathflix", title: "MathFlix", subject: "maths", topic: "Warm-ups and mixed practice", grades: [3, 12], about: "The full game shelf, including circle theorems and calculus.", url: "https://mathflix-xi.vercel.app" },

  // ---------- MATHS: number sense ----------
  { id: "quicklook", title: "Quick Look", subject: "maths", topic: "Number sense", grades: [1, 1], about: "Dots flash for two seconds. See the groups and say how many.", url: QUEST + "quick-look/" },
  { id: "tenpop", title: "Ten Pop", subject: "maths", topic: "Number sense", grades: [1, 1], about: "Pop pairs of bubbles that make 10, then 20.", url: QUEST + "ten-pop/" },
  { id: "gumnut", title: "The Great Gumnut Spill", subject: "maths", topic: "Number sense", grades: [1, 1], about: "Pack gumnuts in tens and build numbers up to 120.", url: PIP + "app1-gumnut-spill/" },
  { id: "mystery", title: "Mystery Box", subject: "maths", topic: "Number sense", grades: [1, 2], about: "Find the missing number with a balance scale.", url: QUEST + "mystery-box/" },
  { id: "chart100", title: "Hundred Chart", subject: "maths", topic: "Number sense", grades: [2, 2], about: "Find, add and subtract on a 1 to 100 chart.", url: IXL + "grade2/numberChart.html" },
  { id: "dots", title: "Everything Is a Dot", subject: "maths", topic: "Number sense", grades: [2, 5], about: "See numbers, operations, fractions and decimals as dots.", url: IXL + "dotTheory/dotTheory.html" },
  { id: "placevalue", title: "Place Value Builder", subject: "maths", topic: "Number sense", grades: [3, 3], about: "Drag ones, tens, hundreds and thousands to build a number.", url: IXL + "grade3/place_value.html" },
  { id: "lakhs", title: "Place Value to Lakhs", subject: "maths", topic: "Number sense", grades: [4, 7], about: "Build big numbers with blocks worth up to 1,00,000.", url: IXL + "grade7Basics/grade7PlaceValueBasics.html" },
  { id: "integers", title: "Integer Counter Lab", subject: "maths", topic: "Number sense", grades: [6, 7], about: "Add and subtract integers with counters and zero pairs.", url: IXL + "grade7/integers.html" },
  { id: "carnival", title: "Integer Carnival", subject: "maths", topic: "Number sense", grades: [6, 7], about: "Zap zero pairs and beat the timer.", url: STUDIO + "games/subtract-integers-b6" },
  { id: "negpowers", title: "Negative Integers and Powers", subject: "maths", topic: "Number sense", grades: [7, 7], about: "Practice sets with instant checking and worked solutions.", url: IXL + "yuvan/Numbers/negativeIntegersAndPowers.html" },
  { id: "rootcellar", title: "Root Cellar", subject: "maths", topic: "Number sense", grades: [5, 8], about: "Dig down with Midge the mole to square numbers and square roots.", url: NIGHTS + "night04-root-cellar/" },

  // ---------- MATHS: abacus ----------
  { id: "soroban", title: "Soroban Kids", subject: "maths", topic: "Abacus", grades: [1, 4], about: "Move the beads on a full Japanese abacus.", url: IXL + "abacus/Soroban.html" },
  { id: "abacuslab", title: "Abacus Practice Lab", subject: "maths", topic: "Abacus", grades: [1, 3], about: "Free play, make a number, and first additions.", url: IXL + "abacus/abacusLab.html" },
  { id: "beads", title: "Abacus Bead Fun", subject: "maths", topic: "Abacus", grades: [1, 3], about: "Read the beads, then build the number yourself.", url: IXL + "abacus/beadsRecognition.html" },

  // ---------- MATHS: adding, measuring and money ----------
  { id: "candybar", title: "Candy Bar Blocks", subject: "maths", topic: "Adding, subtracting and measuring", grades: [1, 3], about: "Measure a pencil that does not start at zero.", url: CUE + "candyBlock.html" },
  { id: "frogjump", title: "Frog Jump Championship", subject: "maths", topic: "Adding, subtracting and measuring", grades: [1, 3], about: "Count the hops along a ruler to find a length.", url: CUE + "frogjump.html" },
  { id: "zero", title: "The Invisible Zero", subject: "maths", topic: "Adding, subtracting and measuring", grades: [2, 3], about: "Slide the pencil and see why the difference stays the same.", url: CUE + "invisbleZero.html" },
  { id: "addition", title: "Addition Practice", subject: "maths", topic: "Adding, subtracting and measuring", grades: [2, 3], about: "Two-digit addition with hints and a mastery score.", url: IXL + "grade3/addition.html" },
  { id: "money", title: "Money Lab", subject: "maths", topic: "Adding, subtracting and measuring", grades: [3, 3], about: "Add and subtract rupees and paise, plus word problems.", url: IXL + "grade3/Money.html" },
  { id: "subwall", title: "Repair the Wall", subject: "maths", topic: "Adding, subtracting and measuring", grades: [3, 6], about: "Drop each subtraction block into the right answer hole.", url: FLIX + "subtractionTetris.html", laptop: true },

  // ---------- MATHS: multiplying and dividing ----------
  { id: "pizzashare", title: "Pizza Party Division", subject: "maths", topic: "Multiplying and dividing", grades: [2, 4], about: "Share pizza slices equally between friends.", url: CUE + "pizzaDivision.html" },
  { id: "equalgroups", title: "Equal Groups", subject: "maths", topic: "Multiplying and dividing", grades: [3, 3], about: "Build groups and link each × fact to its ÷ fact.", url: IXL + "grade3/EqualGroups.html" },
  { id: "multoons", title: "Multiplication with Cartoons", subject: "maths", topic: "Multiplying and dividing", grades: [3, 3], about: "Picture stories that turn into times-table facts.", url: IXL + "grade3/multiplication.html" },
  { id: "tables", title: "Math Toons: Times Tables", subject: "maths", topic: "Multiplying and dividing", grades: [3, 4], about: "Practise facts up to 12 with a picture for each one.", url: IXL + "grade3/table.html" },
  { id: "tablesheet", title: "Times Table Worksheet", subject: "maths", topic: "Multiplying and dividing", grades: [3, 4], about: "Fill in the blanks on a multiplication grid.", url: IXL + "grade3/tableWorksheet.html" },
  { id: "distributive", title: "Split the Array", subject: "maths", topic: "Multiplying and dividing", grades: [3, 4], about: "Break a rectangle of dots to see the distributive property.", url: IXL + "grade3/distributive_property.html" },
  { id: "divsort", title: "Division Fact Sorter", subject: "maths", topic: "Multiplying and dividing", grades: [3, 3], about: "Drag each division fact into the correct bin.", url: IXL + "grade3/divisionFactSorter.html" },
  { id: "divskill", title: "Division Skill Builder", subject: "maths", topic: "Multiplying and dividing", grades: [3, 4], about: "Share cookies into groups, with facts up to 12.", url: IXL + "grade3/multiplicationSkillBuilder.html" },
  { id: "bus", title: "Bus Packer Arcade", subject: "maths", topic: "Multiplying and dividing", grades: [3, 5], about: "Fill buses with 25 seats and meet the remainder.", url: CUE + "theBus.html" },
  { id: "longdiv", title: "Division Dojo", subject: "maths", topic: "Multiplying and dividing", grades: [5, 5], about: "Divide 4, 5 and 6-digit numbers by 2-digit numbers.", url: IXL + "grade5/longDivision.html" },
  { id: "boxdiv", title: "Box Method Division", subject: "maths", topic: "Multiplying and dividing", grades: [5, 6], about: "Break the dividend into easy chunks, box by box.", url: IXL + "grade6/boxdivision.html" },
  { id: "divlab", title: "Division Fun Lab", subject: "maths", topic: "Multiplying and dividing", grades: [5, 6], about: "Long division and the box method, one step at a time.", url: IXL + "grade6/longDivisionBoxMethod.html" },
  { id: "calc7", title: "Calculations and Estimation", subject: "maths", topic: "Multiplying and dividing", grades: [7, 7], about: "Real-life problems with hidden solutions to check.", url: IXL + "yuvan/Numbers/Calculation.html" },

  // ---------- MATHS: factors and primes ----------
  { id: "primes", title: "Prime Sieve Playground", subject: "maths", topic: "Factors and primes", grades: [4, 6], about: "Sweep away multiples until only the primes are left.", url: IXL + "grade4/primeNumbers.html" },
  { id: "dotdisco", title: "Dot Disco", subject: "maths", topic: "Factors and primes", grades: [4, 8], about: "Make numbers dance to find factors, primes and Goldbach pairs.", url: NIGHTS + "night03-dot-disco/" },
  { id: "chemx", title: "Chemical X Factor Missions", subject: "maths", topic: "Factors and primes", grades: [4, 6], about: "Find every rectangle with a given area to find all the factors.", url: FLIX + "powerPuffFactorMIssion.html" },
  { id: "perfectfit", title: "The Perfect Fit", subject: "maths", topic: "Factors and primes", grades: [4, 6], about: "Arrange cells in rows to discover factor pairs.", url: FLIX + "thePerfectFitFactorGame.html" },
  { id: "divisible", title: "Divisibility Playground", subject: "maths", topic: "Factors and primes", grades: [6, 7], about: "Test divisibility rules and see why they work.", url: IXL + "yuvan/Numbers/DivisionAndDivisibility.html" },
  { id: "sync", title: "The Sync-inator 3000", subject: "maths", topic: "Factors and primes", grades: [6, 8], about: "Sort prime factors to find the HCF and LCM.", url: FLIX + "theSync-Inator3000.html" },

  // ---------- MATHS: fractions ----------
  { id: "fracparts", title: "Fraction Lab: Part of a Whole", subject: "maths", topic: "Fractions", grades: [3, 3], about: "Name the fraction of a group that is coloured.", url: IXL + "grade3/fractionAsAPartOfWhole.html" },
  { id: "fractionfun", title: "Fraction Fun", subject: "maths", topic: "Fractions", grades: [3, 4], about: "Look at the pizza and pick the fraction that is shaded.", url: IXL + "grade3/fraction.html" },
  { id: "fairshare", title: "Pizza Factory", subject: "maths", topic: "Fractions", grades: [3, 4], about: "Are the pieces equal? Pass or reject each pizza.", url: FLIX + "fairShareValidator.html" },
  { id: "unitcell", title: "The Unit Collector", subject: "maths", topic: "Fractions", grades: [3, 4], about: "Collect unit fractions to fill the target fraction.", url: FLIX + "theUnitCollector.html" },
  { id: "salami", title: "Salami Sniper", subject: "maths", topic: "Fractions", grades: [3, 5], about: "Slice into equal parts and see what a denominator means.", url: FLIX + "SalamiSniperDeniminatorTrainer.html" },
  { id: "hopper", title: "Number Line Hopper", subject: "maths", topic: "Fractions", grades: [3, 5], about: "Split the number line, then hop to the fraction.", url: FLIX + "NummberLineHopper-CoordinateQuest.html" },
  { id: "ghost", title: "Ghost Fraction Match", subject: "maths", topic: "Fractions", grades: [3, 5], about: "Type the fraction you see to catch the ghost.", url: FLIX + "ghostFractionMatch.html" },
  { id: "fracadd", title: "Fraction Addition Master", subject: "maths", topic: "Fractions", grades: [3, 4], about: "Add fractions with the same denominator using bars.", url: IXL + "grade3/fractions_like_denom.html" },
  { id: "fraccircle", title: "Fraction Circle Lab", subject: "maths", topic: "Fractions", grades: [4, 4], about: "Build two circles and match equivalent fractions.", url: IXL + "grade4/equivalentFractionCircle.html" },
  { id: "fracline", title: "Fractions on Number Lines", subject: "maths", topic: "Fractions", grades: [4, 4], about: "Line up two number lines to find equal fractions.", url: IXL + "grade4/numberLineEquivalentFraction.html" },
  { id: "slicer", title: "Oggy's Fraction Slicer", subject: "maths", topic: "Fractions", grades: [4, 5], about: "Slice a chocolate bar to make an equivalent fraction.", url: OGGY + "game1.html" },
  { id: "cloning", title: "Dr. Oggy's Cloning Machine", subject: "maths", topic: "Fractions", grades: [4, 5], about: "Multiply top and bottom by the same number.", url: OGGY + "game2.html" },
  { id: "vacuum", title: "Oggy's Kitchen Vacuum", subject: "maths", topic: "Fractions", grades: [4, 5], about: "Group the tiles to simplify a fraction.", url: OGGY + "game3.html" },
  { id: "clothesline", title: "Oggy's Clothesline Hops", subject: "maths", topic: "Fractions", grades: [4, 5], about: "Hang each fraction in its place on the line.", url: OGGY + "game4.html" },
  { id: "imposter", title: "Oggy's Imposter Hunt", subject: "maths", topic: "Fractions", grades: [4, 5], about: "Pop the fractions that do not belong to the family.", url: OGGY + "game5.html" },

  // ---------- MATHS: patterns ----------
  { id: "repeat", title: "The Repeat Machine", subject: "maths", topic: "Patterns", grades: [5, 6], about: "Build a repeating pattern, then find bead 100 without counting.", url: PATTERN + "app1-repeat/" },
  { id: "growing", title: "Growing Patterns", subject: "maths", topic: "Patterns", grades: [5, 6], about: "Matchsticks, triangle and square numbers, and Fibonacci.", url: PATTERN + "app2-grow/" },
  { id: "grids", title: "Number Grids", subject: "maths", topic: "Patterns", grades: [5, 6], about: "Remainders, calendars, multiples and primes on a grid.", url: PATTERN + "app3-grids/" },

  // ---------- MATHS: algebra ----------
  { id: "satisfy", title: "Does x Satisfy the Equation?", subject: "maths", topic: "Algebra", grades: [6, 6], about: "Substitute a value and check if both sides match.", url: STUDIO + "math/one-variable%20equation" },
  { id: "equatia", title: "Welcome to Equatia", subject: "maths", topic: "Algebra", grades: [6, 8], about: "A comic story about moving terms across the equals sign.", url: "https://flip-master-math.vercel.app" },
  { id: "balance", title: "Algebra Balance", subject: "maths", topic: "Algebra", grades: [7, 7], about: "Solve two-step equations on a balance scale.", url: IXL + "grade7/algebraBalance.html" },
  { id: "fraceq", title: "Fraction and Decimal Equations", subject: "maths", topic: "Algebra", grades: [7, 7], about: "One-step and two-step equations at three difficulty levels.", url: IXL + "grade7/oneStepSolution.html" },
  { id: "eqquest", title: "Equation Quest", subject: "maths", topic: "Algebra", grades: [7, 8], about: "Multi-step equations with step-by-step solutions.", url: IXL + "grade7/multiStepEquation.html" },
  { id: "areafactor", title: "Area Model Factoring", subject: "maths", topic: "Algebra", grades: [7, 8], about: "Find the common factor using an area model.", url: IXL + "grade7/areaModelFactor.html" },
  { id: "inequality", title: "Inequality Island", subject: "maths", topic: "Algebra", grades: [7, 9], about: "Twelve mini skills on inequalities, with adaptive practice.", url: "https://chapterinequalities.vercel.app" },
  { id: "functions", title: "Function Heroes", subject: "maths", topic: "Algebra", grades: [8, 9], about: "Function notation in a comic, with a lab and a boss exam.", url: "https://mcdaougalllittlehighschoolalgebracl.vercel.app" },
  { id: "funcfactory", title: "Function Factory", subject: "maths", topic: "Algebra", grades: [8, 9], about: "Fill the table, plot the points and find the slope.", url: "/play/function-factory/" },
  { id: "skater", title: "Boardwalk Slope Skater", subject: "maths", topic: "Algebra", grades: [7, 8], about: "Build a ramp to see what rise over run means.", url: "/play/slope-skater/" },
  { id: "turbo", title: "Algebra 1 Turbo Warm-Up", subject: "maths", topic: "Algebra", grades: [8, 9], about: "Four stations: equations, systems, exponents and area models.", url: "/play/algebra-turbo/" },
  { id: "systems", title: "Systems Quest", subject: "maths", topic: "Algebra", grades: [8, 9], about: "Find where two lines meet, by graphing, substitution and elimination.", url: "/play/systems-quest/", laptop: true },

  // ---------- MATHS: geometry ----------
  { id: "shapehero", title: "Shape Hero", subject: "maths", topic: "Geometry", grades: [3, 4], about: "Name triangles and quadrilaterals by their sides and angles.", url: IXL + "grade3/shape3.html" },
  { id: "circleparts", title: "Parts of a Circle", subject: "maths", topic: "Geometry", grades: [5, 7], about: "Tap radius, chord, tangent and more to see each one.", url: IXL + "geometry/PartsOfACircle.html" },
  { id: "boxbot", title: "Box Bot's Delivery Lab", subject: "maths", topic: "Geometry", grades: [6, 6], about: "Unfold a box, build its net and find the surface area.", url: IXL + "grade6/RectangularPrism.html" },
  { id: "angledet", title: "Angle Detective Lab", subject: "maths", topic: "Geometry", grades: [7, 7], about: "Solve complement and supplement word problems.", url: IXL + "grade7/angleLab.html" },
  { id: "anglejive", title: "Geometry Jive: Angles", subject: "maths", topic: "Geometry", grades: [7, 9], about: "Learn and practise angle pairs, measures and bisectors.", url: IXL + "geometry/Angle/angle.html" },
  { id: "anglelab", title: "Geometry Lab: Angles", subject: "maths", topic: "Geometry", grades: [9, 9], about: "Vocabulary, solving for x, constructions and proofs.", url: IXL + "geometry/Angles/index.html" },
  { id: "parallel", title: "Parallel Lines", subject: "maths", topic: "Geometry", grades: [8, 9], about: "Drag a line across two parallels, then chase the angles.", url: STUDIO + "math/geometry/parallel-lines" },
  { id: "transform", title: "Rigid Motion Rescue", subject: "maths", topic: "Geometry", grades: [8, 9], about: "Rotate, translate and dilate shapes to match the outline.", url: STUDIO + "math/geometry/cartoon-transformations" },
  { id: "congruent", title: "Triangle Quest", subject: "maths", topic: "Geometry", grades: [8, 9], about: "Study the congruence rules, then test yourself.", url: "https://congruent-triangles.vercel.app" },
  { id: "chords", title: "DNA Match: Equal Chords", subject: "maths", topic: "Geometry", grades: [8, 10], about: "Drag a chord and discover what its central angle does.", url: FLIX + "ben10DnaMatch.html" },
  { id: "bisector", title: "Bridge Stabilizer", subject: "maths", topic: "Geometry", grades: [8, 10], about: "See a perpendicular from the centre bisect a chord.", url: FLIX + "phineasBridgeStabilizer.html" },
  { id: "bridge", title: "Bridge Engineering Challenge", subject: "maths", topic: "Geometry", grades: [8, 10], about: "Find chord distances with Pythagoras.", url: FLIX + "phineasBridgeChallange.html" },
  { id: "trig", title: "Tri-Fun-ometry Journey", subject: "maths", topic: "Geometry", grades: [9, 10], about: "A hands-on first look at right-angle trigonometry.", url: "https://tri-fun-ometry-journey.vercel.app" },

  // ---------- MATHS: coordinates ----------
  { id: "constellation", title: "Constellation Connect", subject: "maths", topic: "Coordinates", grades: [5, 7], about: "Plot points in order to draw a constellation.", url: FLIX + "connectTheDots.html" },
  { id: "taxi", title: "City Taxi", subject: "maths", topic: "Coordinates", grades: [5, 7], about: "Drive to each coordinate and drop passengers off.", url: FLIX + "taxiDriverChallenge.html" },
  { id: "battleship", title: "Coordinate Battleship", subject: "maths", topic: "Coordinates", grades: [5, 7], about: "Place your fleet and fire using (x, y) coordinates.", url: FLIX + "battleshipGrid.html", laptop: true },
  { id: "corner", title: "Missing Corner Mystery", subject: "maths", topic: "Coordinates", grades: [5, 7], about: "Three corners are given. Find the coordinates of the fourth.", url: FLIX + "missingCornerMystery.html" },
  { id: "mirror", title: "Mirror Mirror", subject: "maths", topic: "Coordinates", grades: [6, 8], about: "Reflect a shape across the axis, point by point.", url: FLIX + "treasureIslandHunt.html" },
  { id: "zombie", title: "Zombie Radar", subject: "maths", topic: "Coordinates", grades: [7, 9], about: "Spot the linear pattern and predict the next points.", url: FLIX + "zombieRadar.html" },

  // ---------- MATHS: data ----------
  { id: "charts", title: "Visual Stats Lab", subject: "maths", topic: "Data and statistics", grades: [7, 7], about: "Pie charts, bar charts and tables with worked solutions.", url: "https://piechartart.vercel.app" },
  { id: "scatter", title: "Scatter Plot and Best-Fit Line", subject: "maths", topic: "Data and statistics", grades: [8, 9], about: "Read a trend, draw the line and predict a value.", url: IXL + "statistics/interpretScatterPlot.html" },
  { id: "scattercity", title: "Scatter City", subject: "maths", topic: "Data and statistics", grades: [8, 9], about: "Play with outliers and correlation.", url: IXL + "statistics/scatterplotInterpretOutlier.html" },

  // ---------- MATHS: olympiad ----------
  { id: "jmckit", title: "JMC Survival Kit", subject: "maths", topic: "Olympiad and contests", grades: [7, 8], about: "A grid-paths calculator and ten quick drills for the Junior Maths Challenge.", url: STUDIO + "jmc2024/index.html" },
  { id: "polygon", title: "The Polygon Problem", subject: "maths", topic: "Olympiad and contests", grades: [7, 9], about: "Work through a Junior Olympiad question on unit squares.", url: STUDIO + "jmc/polygon-sides" },

  // ---------- LOGIC ----------
  { id: "braingym", title: "Brain Gym", subject: "logic", topic: "Logic puzzles", grades: [1, 2], about: "Odd one out, pattern trains, analogies and detective grids.", url: QUEST + "brain-gym/" },
  { id: "peak", title: "Puzzle Peak", subject: "logic", topic: "Logic puzzles", grades: [1, 2], about: "Number paths, sum pyramids, picture sudoku and magic lines.", url: QUEST + "puzzle-peak/" },
  { id: "glim", title: "Glim and the Great Mix-Up", subject: "logic", topic: "Clues and deduction", grades: [1, 3], about: "Read the clues and work out who has which parcel.", url: QUESTS + "app1-mix-up/" },
  { id: "filmreel", title: "Glim's Film Reel", subject: "logic", topic: "Logic puzzles", grades: [1, 2], about: "Put the story pictures in order, then watch them play.", url: QUESTS + "junior1-film-reel/" },
  { id: "pon", title: "Pon and the Wobbly Islands", subject: "logic", topic: "Paths, loops and bridges", grades: [3, 6], about: "Learn six thinking moves and join every island.", url: QUESTS + "app3-bridges/" },
  { id: "lanterns", title: "Kage and the Thousand Lanterns", subject: "logic", topic: "Clues and deduction", grades: [5, 8], about: "Light a ninja town with Akari lantern puzzles.", url: QUESTS + "ninja1-lanterns/" },
  { id: "railrush", title: "Rail Rush", subject: "logic", topic: "Paths, loops and bridges", grades: [3, 6], about: "Lay the track so every row and column total is right.", url: LAGOON + "play/tracks/0" },
  { id: "islands", title: "Island Bridges", subject: "logic", topic: "Paths, loops and bridges", grades: [2, 6], about: "Connect the numbered islands with planks.", url: LAGOON + "play/bridge/0" },
  { id: "meadow", title: "Meadow Loop", subject: "logic", topic: "Paths, loops and bridges", grades: [3, 7], about: "Draw one unbroken loop through every stone.", url: LAGOON + "play/loop/0" },
  { id: "powerloop", title: "Power Loop", subject: "logic", topic: "Paths, loops and bridges", grades: [1, 5], about: "Turn the pipes until the power runs all the way round.", url: LAGOON + "play/pipes/0" },
  { id: "minisudoku", title: "Mini Sudoku", subject: "logic", topic: "Number puzzles", grades: [1, 5], about: "Fill the grid with no repeats, from 4 by 4 to 6 by 6.", url: LAGOON + "play/sudoku/0" },
  { id: "gator", title: "Gator Grid", subject: "logic", topic: "Number puzzles", grades: [2, 6], about: "The gator's mouth always opens to the bigger number.", url: LAGOON + "play/gator/0" },
  { id: "cargo", title: "Cargo Sums", subject: "logic", topic: "Number puzzles", grades: [2, 5], about: "Swap the crates until every bridge total matches.", url: LAGOON + "play/cargo/0" },
  { id: "vault", title: "Secret Vault", subject: "logic", topic: "Clues and deduction", grades: [3, 7], about: "Combine the clues to crack a code of shapes.", url: LAGOON + "play/vault/0" },
  { id: "treasure", title: "Treasure Hunt", subject: "logic", topic: "Clues and deduction", grades: [3, 7], about: "Place one gem in every region, row and column.", url: LAGOON + "play/treasure/0" },
  { id: "sunmoon", title: "Sun and Moon", subject: "logic", topic: "Clues and deduction", grades: [2, 6], about: "Fill the sky without four in a line.", url: LAGOON + "play/eclipse/0" },
  { id: "pixel", title: "Pixel Pictures", subject: "logic", topic: "Picture and planning puzzles", grades: [2, 6], about: "Use the number clues to paint a hidden picture.", url: LAGOON + "play/pixel/0" },
  { id: "lights", title: "Light Switch", subject: "logic", topic: "Picture and planning puzzles", grades: [2, 7], about: "Each tap flips its neighbours. Turn on every light.", url: LAGOON + "play/lights/0" },
  { id: "target11", title: "Target 11 Clock", subject: "logic", topic: "Logic puzzles", grades: [3, 6], about: "Find every time whose digits add up to 11.", url: "https://eleven-dusky-five.vercel.app" },
  { id: "f2l", title: "F2L Cube Guide", subject: "logic", topic: "Rubik's Cube", grades: [3, 12], about: "Answer simple questions to solve the first two layers.", url: "https://f2l-six.vercel.app" },

  // ---------- CODING: first steps ----------
  { id: "codequest", title: "CodeQuest", subject: "coding", topic: "First steps in coding", grades: [2, 5], about: "Ten short levels on giving a computer instructions.", url: "https://code-quest-olive.vercel.app" },
  { id: "cinematic", title: "Cinematic Lessons", subject: "coding", topic: "First steps in coding", grades: [4, 8], about: "What is coding? Then build a web page piece by piece.", url: "https://demodemodemo-alpha.vercel.app" },
  { id: "adventure", title: "My Coding Adventure", subject: "coding", topic: "First steps in coding", grades: [4, 8], about: "Choose Python or web development for a first project.", url: "https://project-codingal.vercel.app" },
  { id: "comiccode", title: "Comic Coding Class", subject: "coding", topic: "First steps in coding", grades: [4, 8], about: "A comic slide lesson that starts the coding journey.", url: "https://demo-python58.vercel.app", laptop: true },
  { id: "codekids", title: "CodeQuest Kids", subject: "coding", topic: "Web development", grades: [4, 12], about: "44 lessons on HTML, CSS and JavaScript, with an editor that checks your code.", url: "/play/codequest-kids/", laptop: true },

  // ---------- CODING: Python ----------
  { id: "sparky", title: "Sparky's Variable Playground", subject: "coding", topic: "Python", grades: [3, 6], about: "Store names and numbers in magic boxes.", url: IXL + "python/index.html" },
  { id: "funfair", title: "Python Funfair", subject: "coding", topic: "Python", grades: [3, 5], about: "Nine small games on print, variables, input and if.", url: "https://pythongrade3.vercel.app" },
  { id: "pyclass1", title: "Python Lab: Class 1", subject: "coding", topic: "Python", grades: [4, 8], about: "Print, variables and input, one step at a time.", url: IXL + "python/printVariableSimpleInput.html" },
  { id: "pyfirst", title: "Python First Class", subject: "coding", topic: "Python", grades: [4, 8], about: "Predict the output of short programs, from easy to hard.", url: IXL + "python/basicPython.html" },
  { id: "magicpy", title: "Magic Python Playground", subject: "coding", topic: "Python", grades: [4, 8], about: "Predict what each short program prints, from easy to hard.", url: IXL + "python/python-kids.html" },
  { id: "strings", title: "String Sorcerer", subject: "coding", topic: "Python", grades: [4, 8], about: "Ten spells that teach Python strings.", url: IXL + "python/String.html" },
  { id: "pyarcade", title: "Python Game Lab", subject: "coding", topic: "Python", grades: [4, 8], about: "Quick questions on variables, input, print and operators.", url: IXL + "python/pythonLabArcade.html" },
  { id: "pydrill", title: "Python Drill Questions", subject: "coding", topic: "Python", grades: [4, 8], about: "Guess the output, then check the console.", url: IXL + "python/drillLabBasics.html" },
  { id: "pythink", title: "Python Warm-Ups: THINK Mode", subject: "coding", topic: "Python", grades: [5, 9], about: "Predict first, then run the code in a real editor.", url: IXL + "python/variableInputPrint.html", laptop: true },
  { id: "loopquest", title: "Loop Quest", subject: "coding", topic: "Python", grades: [4, 8], about: "Build, trace and debug while loops with Loopy the robot.", url: "https://whileloop-iota.vercel.app" },
  { id: "jungle", title: "Python Jungle", subject: "coding", topic: "Python", grades: [4, 8], about: "Write real Python, run it and get it checked, from print to functions.", url: "https://python-jungle.vercel.app" },
  { id: "picnic", title: "Pip's Picnic", subject: "coding", topic: "Python", grades: [4, 8], about: "Pack a picnic with real Python: strings, lists, tuples and dictionaries.", url: "/play/pips-picnic/", laptop: true },
  { id: "pybegin", title: "Python for Beginners", subject: "coding", topic: "Python", grades: [5, 9], about: "Short chapters, a playground, quizzes and projects.", url: "https://ashkampython.vercel.app" },
  { id: "pyinterview", title: "Python Interview Drills", subject: "coding", topic: "Python", grades: [10, 12], about: "Read the question, imagine the code, then reveal it.", url: IXL + "python/leetCodePlacement.html" },
  { id: "pyinterview2", title: "Python Drill Lab: Interview Edition", subject: "coding", topic: "Python", grades: [10, 12], about: "Choose a topic and difficulty, from lists to nested functions.", url: IXL + "python/pythonDrillLeetcode.html" },

  // ---------- CODING: computer science ----------
  { id: "algorithms", title: "Fundamentals of Algorithms", subject: "coding", topic: "Computer science and algorithms", grades: [9, 10], about: "AQA GCSE 3.1: flowcharts, pseudocode and trace tables.", url: "https://aqa-lac.vercel.app" },
  { id: "dsa", title: "DSA Wonderland", subject: "coding", topic: "Computer science and algorithms", grades: [9, 12], about: "Arrays, stacks, queues and Big-O explained simply.", url: "https://dsaintro.vercel.app" },
  { id: "second", title: "Second Largest Visualizer", subject: "coding", topic: "Computer science and algorithms", grades: [9, 12], about: "Step through the code and watch the pointers move.", url: "https://dsa-fun-second-largest.vercel.app" },
  { id: "window", title: "Poké-Sum Slider", subject: "coding", topic: "Computer science and algorithms", grades: [9, 12], about: "See the sliding window technique in action.", url: FLIX + "poke-sum.html" },

  // ---------- SCIENCE ----------
  { id: "density", title: "Matter and Density Test", subject: "science", topic: "Chemistry", grades: [6, 8], about: "A 70-mark unit test with hints and worked solutions.", url: "https://sajeevtestchemistrygrade8.vercel.app" },
  { id: "periodic", title: "Periodic Playground", subject: "science", topic: "Chemistry", grades: [11, 11], about: "NCERT Unit 3: blocks, periodic trends, flashcards and a quiz.", url: "https://class11science1.vercel.app" },
  { id: "physics", title: "What Is Physics?", subject: "science", topic: "Physics", grades: [6, 9], about: "Swipe through gravity and motion demos.", url: "https://physics-blush.vercel.app" },
  { id: "static", title: "Static Shock", subject: "science", topic: "Physics", grades: [6, 9], about: "Rub materials, move electrons and work out the net charge.", url: FLIX + "static-shock.html" },

  // ---------- CHESS ----------
  { id: "endgame", title: "Chess Endgame Trainer", subject: "chess", topic: "Chess", grades: [3, 12], about: "Queen, rook and other basic checkmates on a live board.", url: IXL + "chess/endgameTrainer.html" },
  { id: "bishops", title: "Two Bishops Mate", subject: "chess", topic: "Chess", grades: [5, 12], about: "Push the king to the corner and finish the game.", url: IXL + "chess/bishopEndgame.html" },
  { id: "chessbuddies", title: "Chess Buddies", subject: "chess", topic: "Chess", grades: [1, 4], about: "Meet each piece and learn its moves in 180 small activities.", url: LAGOON + "play/chess/0" },
  { id: "chessmatch", title: "Chess Against the Computer", subject: "chess", topic: "Chess", grades: [1, 8], about: "Play a full game. Choose a gentle buddy or a challenge.", url: LAGOON + "match" },

  // ---------- TYPING ----------
  { id: "typingfun", title: "Kids Typing Fun", subject: "typing", topic: "Typing", grades: [1, 4], about: "Short typing lessons that start with a single key.", url: "https://typingapp-pied.vercel.app", laptop: true },
  { id: "bubbles", title: "Bubble Typing", subject: "typing", topic: "Typing", grades: [2, 6], about: "Type each letter to pop its bubble.", url: "https://bubbletyping.vercel.app", laptop: true },
];
