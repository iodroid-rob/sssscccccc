// Pre-populated curriculum books, chapters, and question bank for teachers across classes

export const SAMPLE_LOGOS = [
  {
    id: 'crest-shield',
    name: 'Academic Shield',
    url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=160&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  },
  {
    id: 'crest-torch',
    name: 'Wisdom Torch',
    url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=160&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  },
  {
    id: 'crest-book',
    name: 'Open Book Emblem',
    url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?w=160&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  },
  {
    id: 'crest-globe',
    name: 'Global Academy',
    url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=160&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }
];

export const INITIAL_BOOKS = [
  // ==========================================
  // CLASS 12 CURRICULUM
  // ==========================================
  {
    id: 'book-phy-12',
    title: 'NCERT Physics Part I & II',
    subject: 'Physics',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-phy12-1', title: 'Chapter 1: Electric Charges and Fields' },
      { id: 'ch-phy12-2', title: 'Chapter 2: Electrostatic Potential and Capacitance' },
      { id: 'ch-phy12-3', title: 'Chapter 3: Current Electricity' },
      { id: 'ch-phy12-4', title: 'Chapter 4: Moving Charges and Magnetism' },
      { id: 'ch-phy12-5', title: 'Chapter 5: Magnetism and Matter' },
      { id: 'ch-phy12-6', title: 'Chapter 6: Electromagnetic Induction' },
      { id: 'ch-phy12-11', title: 'Chapter 7: Alternating Current' },
      { id: 'ch-phy12-12', title: 'Chapter 8: Electromagnetic Waves' },
      { id: 'ch-phy12-7', title: 'Chapter 9: Ray Optics and Optical Instruments' },
      { id: 'ch-phy12-8', title: 'Chapter 10: Wave Optics' },
      { id: 'ch-phy12-9', title: 'Chapter 11: Dual Nature of Radiation and Matter' },
      { id: 'ch-phy12-13', title: 'Chapter 12: Atoms' },
      { id: 'ch-phy12-14', title: 'Chapter 13: Nuclei' },
      { id: 'ch-phy12-10', title: 'Chapter 14: Semiconductor Electronics: Materials, Devices & Simple Circuits' }
    ]
  },
  {
    id: 'book-chem-12',
    title: 'NCERT Chemistry Part I & II',
    subject: 'Chemistry',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-chem12-1', title: 'Chapter 1: Solutions & Colligative Properties' },
      { id: 'ch-chem12-2', title: 'Chapter 2: Electrochemistry & Nernst Equation' },
      { id: 'ch-chem12-3', title: 'Chapter 3: Chemical Kinetics & Rate Laws' },
      { id: 'ch-chem12-4', title: 'Chapter 4: The d- and f-Block Elements' },
      { id: 'ch-chem12-5', title: 'Chapter 5: Coordination Compounds & Isomerism' },
      { id: 'ch-chem12-6', title: 'Chapter 6: Haloalkanes and Haloarenes' },
      { id: 'ch-chem12-7', title: 'Chapter 7: Alcohols, Phenols and Ethers' },
      { id: 'ch-chem12-8', title: 'Chapter 8: Aldehydes, Ketones and Carboxylic Acids' },
      { id: 'ch-chem12-9', title: 'Chapter 9: Amines & Diazonium Salts' },
      { id: 'ch-chem12-10', title: 'Chapter 10: Biomolecules (Carbohydrates, Proteins, Vitamins & Nucleic Acids)' }
    ]
  },
  {
    id: 'book-math-12',
    title: 'NCERT Mathematics Part I & II',
    subject: 'Mathematics',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-math12-1', title: 'Chapter 1: Relations and Functions' },
      { id: 'ch-math12-2', title: 'Chapter 2: Inverse Trigonometric Functions' },
      { id: 'ch-math12-3', title: 'Chapter 3: Matrices' },
      { id: 'ch-math12-11', title: 'Chapter 4: Determinants' },
      { id: 'ch-math12-4', title: 'Chapter 5: Continuity and Differentiability' },
      { id: 'ch-math12-5', title: 'Chapter 6: Application of Derivatives (AOD)' },
      { id: 'ch-math12-6', title: 'Chapter 7: Integrals (Indefinite & Definite)' },
      { id: 'ch-math12-12', title: 'Chapter 8: Application of Integrals' },
      { id: 'ch-math12-7', title: 'Chapter 9: Differential Equations' },
      { id: 'ch-math12-8', title: 'Chapter 10: Vector Algebra' },
      { id: 'ch-math12-13', title: 'Chapter 11: Three Dimensional Geometry' },
      { id: 'ch-math12-9', title: 'Chapter 12: Linear Programming' },
      { id: 'ch-math12-10', title: 'Chapter 13: Probability & Bayes Theorem' }
    ]
  },
  {
    id: 'book-bio-12',
    title: 'NCERT Biology Class 12',
    subject: 'Biology',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-bio12-1', title: 'Chapter 1: Sexual Reproduction in Flowering Plants' },
      { id: 'ch-bio12-2', title: 'Chapter 2: Human Reproduction' },
      { id: 'ch-bio12-9', title: 'Chapter 3: Reproductive Health' },
      { id: 'ch-bio12-3', title: 'Chapter 4: Principles of Inheritance and Variation' },
      { id: 'ch-bio12-4', title: 'Chapter 5: Molecular Basis of Inheritance' },
      { id: 'ch-bio12-10', title: 'Chapter 6: Evolution' },
      { id: 'ch-bio12-5', title: 'Chapter 7: Human Health and Disease' },
      { id: 'ch-bio12-11', title: 'Chapter 8: Microbes in Human Welfare' },
      { id: 'ch-bio12-6', title: 'Chapter 9: Biotechnology: Principles and Processes' },
      { id: 'ch-bio12-12', title: 'Chapter 10: Biotechnology and its Applications' },
      { id: 'ch-bio12-7', title: 'Chapter 11: Organisms and Populations' },
      { id: 'ch-bio12-8', title: 'Chapter 12: Ecosystem' },
      { id: 'ch-bio12-13', title: 'Chapter 13: Biodiversity and Conservation' }
    ]
  },
  {
    id: 'book-cs-12',
    title: 'Computer Science with Python & SQL',
    subject: 'Computer Science',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-cs12-1', title: 'Chapter 1: Python Revision Tour I & II' },
      { id: 'ch-cs12-2', title: 'Chapter 2: Working with Functions' },
      { id: 'ch-cs12-7', title: 'Chapter 3: Exception Handling in Python' },
      { id: 'ch-cs12-8', title: 'Chapter 4: File Handling: Text Files' },
      { id: 'ch-cs12-9', title: 'Chapter 5: File Handling: Binary & CSV Files' },
      { id: 'ch-cs12-3', title: 'Chapter 6: Data Structures: Stack Using Lists' },
      { id: 'ch-cs12-4', title: 'Chapter 7: Computer Networks: Evolution, Media & Topologies' },
      { id: 'ch-cs12-10', title: 'Chapter 8: Network Protocols & Web Services' },
      { id: 'ch-cs12-5', title: 'Chapter 9: Database Concepts & Relational Data Model' },
      { id: 'ch-cs12-11', title: 'Chapter 10: Structured Query Language (SQL) Commands' },
      { id: 'ch-cs12-12', title: 'Chapter 11: Grouping Records, Joins & Aggregate Functions in SQL' },
      { id: 'ch-cs12-6', title: 'Chapter 12: Interface Python with MySQL Database' }
    ]
  },
  {
    id: 'book-eng-12',
    title: 'Flamingo & Vistas: English Core',
    subject: 'English',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-eng12-1', title: 'Chapter 1: The Last Lesson (Flamingo Prose)' },
      { id: 'ch-eng12-2', title: 'Chapter 2: Lost Spring: Stories of Stolen Childhood' },
      { id: 'ch-eng12-8', title: 'Chapter 3: Deep Water' },
      { id: 'ch-eng12-3', title: 'Chapter 4: The Rattrap' },
      { id: 'ch-eng12-9', title: 'Chapter 5: Indigo' },
      { id: 'ch-eng12-10', title: 'Chapter 6: Poets and Pancakes & The Interview' },
      { id: 'ch-eng12-11', title: 'Chapter 7: Going Places' },
      { id: 'ch-eng12-4', title: 'Chapter 8: My Mother at Sixty-Six & Keeping Quiet (Poetry)' },
      { id: 'ch-eng12-5', title: 'Chapter 9: A Thing of Beauty, A Roadside Stand & Aunt Jennifer’s Tigers' },
      { id: 'ch-eng12-6', title: 'Chapter 10: The Third Level & The Tiger King (Vistas)' },
      { id: 'ch-eng12-12', title: 'Chapter 11: Journey to the End of the Earth & The Enemy' },
      { id: 'ch-eng12-13', title: 'Chapter 12: On the Face of It & Memories of Childhood' },
      { id: 'ch-eng12-14', title: 'Chapter 13: Reading Comprehension (Unseen Passages & Case-Based)' },
      { id: 'ch-eng12-7', title: 'Chapter 14: Creative Writing: Notice, Invitations, Letters, Article & Report' }
    ]
  },
  {
    id: 'book-comm-12',
    title: 'Accountancy & Business Studies Class 12',
    subject: 'Commerce',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-comm12-1', title: 'Chapter 1: Accounting for Partnership: Basic Concepts' },
      { id: 'ch-comm12-7', title: 'Chapter 2: Reconstitution of a Partnership Firm: Admission of a Partner' },
      { id: 'ch-comm12-8', title: 'Chapter 3: Retirement, Death & Dissolution of a Partnership Firm' },
      { id: 'ch-comm12-2', title: 'Chapter 4: Accounting for Share Capital' },
      { id: 'ch-comm12-9', title: 'Chapter 5: Issue and Redemption of Debentures' },
      { id: 'ch-comm12-10', title: 'Chapter 6: Financial Statements & Ratio Analysis' },
      { id: 'ch-comm12-11', title: 'Chapter 7: Cash Flow Statement' },
      { id: 'ch-comm12-3', title: 'Chapter 8: Nature and Significance of Management & Principles' },
      { id: 'ch-comm12-12', title: 'Chapter 9: Business Environment & Planning' },
      { id: 'ch-comm12-13', title: 'Chapter 10: Organising, Staffing, Directing & Controlling' },
      { id: 'ch-comm12-4', title: 'Chapter 11: Financial Management & Financial Markets' },
      { id: 'ch-comm12-14', title: 'Chapter 12: Marketing Management & Consumer Protection' }
    ]
  },
  {
    id: 'book-econ-12',
    title: 'Macroeconomics & Indian Economic Development',
    subject: 'Economics',
    classLevel: 'Class 12',
    chapters: [
      { id: 'ch-econ12-1', title: 'Chapter 1: National Income and Related Aggregates' },
      { id: 'ch-econ12-2', title: 'Chapter 2: Money and Banking' },
      { id: 'ch-econ12-3', title: 'Chapter 3: Determination of Income and Employment' },
      { id: 'ch-econ12-4', title: 'Chapter 4: Government Budget and the Economy' },
      { id: 'ch-econ12-5', title: 'Chapter 5: Balance of Payments & Foreign Exchange Rate' },
      { id: 'ch-econ12-6', title: 'Chapter 6: Indian Economy on the Eve of Independence' },
      { id: 'ch-econ12-7', title: 'Chapter 7: Indian Economy (1950–1990) & Economic Reforms Since 1991' },
      { id: 'ch-econ12-8', title: 'Chapter 8: Human Capital Formation & Rural Development' },
      { id: 'ch-econ12-9', title: 'Chapter 9: Employment: Growth, Informalisation and Other Issues' },
      { id: 'ch-econ12-10', title: 'Chapter 10: Environment and Sustainable Development' },
      { id: 'ch-econ12-11', title: 'Chapter 11: Comparative Development Experiences of India and Its Neighbours' }
    ]
  },

  // ==========================================
  // CLASS 11 CURRICULUM
  // ==========================================
  {
    id: 'book-phy-11',
    title: 'NCERT Physics Class 11 (Part I & II)',
    subject: 'Physics',
    classLevel: 'Class 11',
    chapters: [
      { id: 'ch-phy11-1', title: 'Chapter 1: Units and Measurements' },
      { id: 'ch-phy11-2', title: 'Chapter 2: Motion in a Straight Line' },
      { id: 'ch-phy11-10', title: 'Chapter 3: Motion in a Plane' },
      { id: 'ch-phy11-3', title: 'Chapter 4: Laws of Motion' },
      { id: 'ch-phy11-4', title: 'Chapter 5: Work, Energy and Power' },
      { id: 'ch-phy11-5', title: 'Chapter 6: System of Particles and Rotational Motion' },
      { id: 'ch-phy11-6', title: 'Chapter 7: Gravitation' },
      { id: 'ch-phy11-7', title: 'Chapter 8: Mechanical Properties of Solids' },
      { id: 'ch-phy11-11', title: 'Chapter 9: Mechanical Properties of Fluids' },
      { id: 'ch-phy11-12', title: 'Chapter 10: Thermal Properties of Matter' },
      { id: 'ch-phy11-8', title: 'Chapter 11: Thermodynamics' },
      { id: 'ch-phy11-13', title: 'Chapter 12: Kinetic Theory' },
      { id: 'ch-phy11-9', title: 'Chapter 13: Oscillations' },
      { id: 'ch-phy11-14', title: 'Chapter 14: Waves' }
    ]
  },
  {
    id: 'book-chem-11',
    title: 'NCERT Chemistry Class 11 (Part I & II)',
    subject: 'Chemistry',
    classLevel: 'Class 11',
    chapters: [
      { id: 'ch-chem11-1', title: 'Chapter 1: Some Basic Concepts of Chemistry' },
      { id: 'ch-chem11-2', title: 'Chapter 2: Structure of Atom' },
      { id: 'ch-chem11-3', title: 'Chapter 3: Classification of Elements and Periodicity in Properties' },
      { id: 'ch-chem11-4', title: 'Chapter 4: Chemical Bonding and Molecular Structure' },
      { id: 'ch-chem11-5', title: 'Chapter 5: Chemical Thermodynamics' },
      { id: 'ch-chem11-6', title: 'Chapter 6: Equilibrium (Physical, Chemical & Ionic)' },
      { id: 'ch-chem11-7', title: 'Chapter 7: Redox Reactions' },
      { id: 'ch-chem11-8', title: 'Chapter 8: Organic Chemistry: Some Basic Principles and Techniques' },
      { id: 'ch-chem11-9', title: 'Chapter 9: Hydrocarbons (Alkanes, Alkenes, Alkynes & Aromatic)' }
    ]
  },
  {
    id: 'book-math-11',
    title: 'NCERT Mathematics Class 11',
    subject: 'Mathematics',
    classLevel: 'Class 11',
    chapters: [
      { id: 'ch-math11-1', title: 'Chapter 1: Sets' },
      { id: 'ch-math11-10', title: 'Chapter 2: Relations and Functions' },
      { id: 'ch-math11-2', title: 'Chapter 3: Trigonometric Functions' },
      { id: 'ch-math11-3', title: 'Chapter 4: Complex Numbers and Quadratic Equations' },
      { id: 'ch-math11-4', title: 'Chapter 5: Linear Inequalities' },
      { id: 'ch-math11-5', title: 'Chapter 6: Permutations and Combinations' },
      { id: 'ch-math11-11', title: 'Chapter 7: Binomial Theorem' },
      { id: 'ch-math11-6', title: 'Chapter 8: Sequences and Series' },
      { id: 'ch-math11-7', title: 'Chapter 9: Straight Lines' },
      { id: 'ch-math11-12', title: 'Chapter 10: Conic Sections' },
      { id: 'ch-math11-13', title: 'Chapter 11: Introduction to Three Dimensional Geometry' },
      { id: 'ch-math11-8', title: 'Chapter 12: Limits and Derivatives' },
      { id: 'ch-math11-9', title: 'Chapter 13: Statistics' },
      { id: 'ch-math11-14', title: 'Chapter 14: Probability' }
    ]
  },
  {
    id: 'book-bio-11',
    title: 'NCERT Biology Class 11',
    subject: 'Biology',
    classLevel: 'Class 11',
    chapters: [
      { id: 'ch-bio11-1', title: 'Chapter 1: The Living World' },
      { id: 'ch-bio11-2', title: 'Chapter 2: Biological Classification' },
      { id: 'ch-bio11-3', title: 'Chapter 3: Plant Kingdom' },
      { id: 'ch-bio11-4', title: 'Chapter 4: Animal Kingdom' },
      { id: 'ch-bio11-5', title: 'Chapter 5: Morphology of Flowering Plants' },
      { id: 'ch-bio11-6', title: 'Chapter 6: Anatomy of Flowering Plants' },
      { id: 'ch-bio11-7', title: 'Chapter 7: Structural Organisation in Animals' },
      { id: 'ch-bio11-8', title: 'Chapter 8: Cell: The Unit of Life' },
      { id: 'ch-bio11-9', title: 'Chapter 9: Biomolecules' },
      { id: 'ch-bio11-10', title: 'Chapter 10: Cell Cycle and Cell Division' },
      { id: 'ch-bio11-11', title: 'Chapter 11: Photosynthesis in Higher Plants' },
      { id: 'ch-bio11-12', title: 'Chapter 12: Respiration in Plants' },
      { id: 'ch-bio11-13', title: 'Chapter 13: Plant Growth and Development' },
      { id: 'ch-bio11-14', title: 'Chapter 14: Breathing and Exchange of Gases' },
      { id: 'ch-bio11-15', title: 'Chapter 15: Body Fluids and Circulation' },
      { id: 'ch-bio11-16', title: 'Chapter 16: Excretory Products and their Elimination' },
      { id: 'ch-bio11-17', title: 'Chapter 17: Locomotion and Movement' },
      { id: 'ch-bio11-18', title: 'Chapter 18: Neural Control and Coordination' },
      { id: 'ch-bio11-19', title: 'Chapter 19: Chemical Coordination and Integration' }
    ]
  },
  {
    id: 'book-cs-11',
    title: 'Computer Science with Python Class 11',
    subject: 'Computer Science',
    classLevel: 'Class 11',
    chapters: [
      { id: 'ch-cs11-1', title: 'Chapter 1: Computer System Overview & Memory' },
      { id: 'ch-cs11-2', title: 'Chapter 2: Encoding Schemes and Number System' },
      { id: 'ch-cs11-3', title: 'Chapter 3: Boolean Logic & Emerging Trends (AI, IoT, Cloud)' },
      { id: 'ch-cs11-4', title: 'Chapter 4: Introduction to Problem Solving & Algorithms' },
      { id: 'ch-cs11-5', title: 'Chapter 5: Getting Started with Python & Data Handling' },
      { id: 'ch-cs11-6', title: 'Chapter 6: Flow of Control (Conditionals & Loops)' },
      { id: 'ch-cs11-7', title: 'Chapter 7: Functions & Python Modules' },
      { id: 'ch-cs11-8', title: 'Chapter 8: Strings in Python' },
      { id: 'ch-cs11-9', title: 'Chapter 9: Lists in Python' },
      { id: 'ch-cs11-10', title: 'Chapter 10: Tuples and Dictionaries' },
      { id: 'ch-cs11-11', title: 'Chapter 11: Society, Law and Cyber Ethics' }
    ]
  },
  {
    id: 'book-eng-11',
    title: 'Hornbill & Snapshots: English Class 11',
    subject: 'English',
    classLevel: 'Class 11',
    chapters: [
      { id: 'ch-eng11-1', title: 'Chapter 1: The Portrait of a Lady (Hornbill)' },
      { id: 'ch-eng11-2', title: 'Chapter 2: We\'re Not Afraid to Die... If We Can All Be Together' },
      { id: 'ch-eng11-3', title: 'Chapter 3: Discovering Tut: The Saga Continues' },
      { id: 'ch-eng11-7', title: 'Chapter 4: The Adventure & Silk Road' },
      { id: 'ch-eng11-4', title: 'Chapter 5: A Photograph, The Laburnum Top & The Voice of the Rain (Poetry)' },
      { id: 'ch-eng11-8', title: 'Chapter 6: Childhood & Father to Son (Poetry)' },
      { id: 'ch-eng11-5', title: 'Chapter 7: The Summer of the Beautiful White Horse (Snapshots)' },
      { id: 'ch-eng11-9', title: 'Chapter 8: The Address & Mother\'s Day' },
      { id: 'ch-eng11-10', title: 'Chapter 9: Birth & The Tale of Melon City' },
      { id: 'ch-eng11-6', title: 'Chapter 10: Note Making, Summarising, Posters, Letters & Grammar' }
    ]
  },

  // ==========================================
  // CLASS 10 CURRICULUM
  // ==========================================
  {
    id: 'book-sci-10',
    title: 'NCERT Science & Technology Class 10',
    subject: 'Science',
    classLevel: 'Class 10',
    chapters: [
      { id: 'ch-sci-1', title: 'Chapter 1: Chemical Reactions and Equations' },
      { id: 'ch-sci-2', title: 'Chapter 2: Acids, Bases and Salts' },
      { id: 'ch-sci-3', title: 'Chapter 3: Metals and Non-metals' },
      { id: 'ch-sci-9', title: 'Chapter 4: Carbon and its Compounds' },
      { id: 'ch-sci-4', title: 'Chapter 5: Life Processes' },
      { id: 'ch-sci-5', title: 'Chapter 6: Control and Coordination' },
      { id: 'ch-sci-10', title: 'Chapter 7: How do Organisms Reproduce?' },
      { id: 'ch-sci-11', title: 'Chapter 8: Heredity' },
      { id: 'ch-sci-6', title: 'Chapter 9: Light – Reflection and Refraction' },
      { id: 'ch-sci-12', title: 'Chapter 10: The Human Eye and the Colourful World' },
      { id: 'ch-sci-7', title: 'Chapter 11: Electricity' },
      { id: 'ch-sci-13', title: 'Chapter 12: Magnetic Effects of Electric Current' },
      { id: 'ch-sci-8', title: 'Chapter 13: Our Environment' }
    ]
  },
  {
    id: 'book-math-10',
    title: 'NCERT Mathematics Class 10',
    subject: 'Mathematics',
    classLevel: 'Class 10',
    chapters: [
      { id: 'ch-math-1', title: 'Chapter 1: Real Numbers' },
      { id: 'ch-math-2', title: 'Chapter 2: Polynomials' },
      { id: 'ch-math-3', title: 'Chapter 3: Pair of Linear Equations in Two Variables' },
      { id: 'ch-math-4', title: 'Chapter 4: Quadratic Equations' },
      { id: 'ch-math-5', title: 'Chapter 5: Arithmetic Progressions' },
      { id: 'ch-math-6', title: 'Chapter 6: Triangles' },
      { id: 'ch-math-9', title: 'Chapter 7: Coordinate Geometry' },
      { id: 'ch-math-7', title: 'Chapter 8: Introduction to Trigonometry' },
      { id: 'ch-math-10', title: 'Chapter 9: Some Applications of Trigonometry' },
      { id: 'ch-math-11', title: 'Chapter 10: Circles' },
      { id: 'ch-math-12', title: 'Chapter 11: Areas Related to Circles' },
      { id: 'ch-math-13', title: 'Chapter 12: Surface Areas and Volumes' },
      { id: 'ch-math-8', title: 'Chapter 13: Statistics' },
      { id: 'ch-math-14', title: 'Chapter 14: Probability' }
    ]
  },
  {
    id: 'book-eng-10',
    title: 'First Flight & Footprints Without Feet: English Class 10',
    subject: 'English',
    classLevel: 'Class 10',
    chapters: [
      { id: 'ch-eng-1', title: 'Chapter 1: A Letter to God & Dust of Snow / Fire and Ice' },
      { id: 'ch-eng-2', title: 'Chapter 2: Nelson Mandela: Long Walk to Freedom' },
      { id: 'ch-eng-3', title: 'Chapter 3: Two Stories about Flying' },
      { id: 'ch-eng-4', title: 'Chapter 4: From the Diary of Anne Frank' },
      { id: 'ch-eng-5', title: 'Chapter 5: Glimpses of India' },
      { id: 'ch-eng-8', title: 'Chapter 6: Mijbil the Otter & Madam Rides the Bus' },
      { id: 'ch-eng-9', title: 'Chapter 7: The Sermon at Benares & The Proposal' },
      { id: 'ch-eng-6', title: 'Chapter 8: Poetry: The Trees, Fog, Custard the Dragon & For Anne Gregory' },
      { id: 'ch-eng-10', title: 'Chapter 9: A Triumph of Surgery & The Thief\'s Story (Footprints)' },
      { id: 'ch-eng-11', title: 'Chapter 10: The Midnight Visitor, A Question of Trust & Footprints Without Feet' },
      { id: 'ch-eng-12', title: 'Chapter 11: The Making of a Scientist, The Necklace & Bholi' },
      { id: 'ch-eng-7', title: 'Chapter 12: Grammar: Tenses, Modals, Subject-Verb Concord & Reported Speech' },
      { id: 'ch-eng-13', title: 'Chapter 13: Formal Letters, Analytical Paragraphs & Unseen Passages' }
    ]
  },
  {
    id: 'book-sst-10',
    title: 'Social Science: History, Geography, Civics & Economics Class 10',
    subject: 'Social Science',
    classLevel: 'Class 10',
    chapters: [
      { id: 'ch-sst-1', title: 'History Ch 1: The Rise of Nationalism in Europe' },
      { id: 'ch-sst-2', title: 'History Ch 2: Nationalism in India' },
      { id: 'ch-sst-7', title: 'History Ch 3: The Making of a Global World' },
      { id: 'ch-sst-8', title: 'History Ch 4: Print Culture and the Modern World' },
      { id: 'ch-sst-3', title: 'Geography Ch 1: Resources and Development' },
      { id: 'ch-sst-9', title: 'Geography Ch 2: Forest and Wildlife Resources' },
      { id: 'ch-sst-10', title: 'Geography Ch 3: Water Resources' },
      { id: 'ch-sst-4', title: 'Geography Ch 4: Agriculture' },
      { id: 'ch-sst-11', title: 'Geography Ch 5: Minerals and Energy Resources' },
      { id: 'ch-sst-12', title: 'Geography Ch 6: Manufacturing Industries & Lifelines of National Economy' },
      { id: 'ch-sst-5', title: 'Civics Ch 1: Power Sharing & Federalism' },
      { id: 'ch-sst-13', title: 'Civics Ch 2: Gender, Religion and Caste' },
      { id: 'ch-sst-14', title: 'Civics Ch 3: Political Parties & Outcomes of Democracy' },
      { id: 'ch-sst-15', title: 'Economics Ch 1: Development & Sectors of the Indian Economy' },
      { id: 'ch-sst-6', title: 'Economics Ch 2: Money and Credit & Globalisation' }
    ]
  },
  {
    id: 'book-cs-10',
    title: 'Computer Applications & Artificial Intelligence Class 10',
    subject: 'Computer Science',
    classLevel: 'Class 10',
    chapters: [
      { id: 'ch-cs-1', title: 'Chapter 1: Networking Basics & Internet Services' },
      { id: 'ch-cs-2', title: 'Chapter 2: HTML5: Tables, Lists, Links & Forms' },
      { id: 'ch-cs-5', title: 'Chapter 3: Cascading Style Sheets (CSS)' },
      { id: 'ch-cs-3', title: 'Chapter 4: Cyber Ethics, Privacy & Digital Footprints' },
      { id: 'ch-cs-4', title: 'Chapter 5: Python Programming & Data Handling' },
      { id: 'ch-cs-6', title: 'Chapter 6: Introduction to Artificial Intelligence & Project Cycle' },
      { id: 'ch-cs-7', title: 'Chapter 7: Data Science & Computer Vision Basics' },
      { id: 'ch-cs-8', title: 'Chapter 8: Natural Language Processing (NLP) & Model Evaluation' }
    ]
  },

  // ==========================================
  // CLASS 9 CURRICULUM
  // ==========================================
  {
    id: 'book-sci-9',
    title: 'NCERT Science Class 9',
    subject: 'Science',
    classLevel: 'Class 9',
    chapters: [
      { id: 'ch-sci9-1', title: 'Chapter 1: Matter in Our Surroundings' },
      { id: 'ch-sci9-2', title: 'Chapter 2: Is Matter Around Us Pure?' },
      { id: 'ch-sci9-3', title: 'Chapter 3: Atoms and Molecules' },
      { id: 'ch-sci9-4', title: 'Chapter 4: Structure of the Atom' },
      { id: 'ch-sci9-5', title: 'Chapter 5: The Fundamental Unit of Life (Cell)' },
      { id: 'ch-sci9-6', title: 'Chapter 6: Tissues (Plant & Animal)' },
      { id: 'ch-sci9-7', title: 'Chapter 7: Motion' },
      { id: 'ch-sci9-10', title: 'Chapter 8: Force and Laws of Motion' },
      { id: 'ch-sci9-8', title: 'Chapter 9: Gravitation' },
      { id: 'ch-sci9-9', title: 'Chapter 10: Work and Energy' },
      { id: 'ch-sci9-11', title: 'Chapter 11: Sound' },
      { id: 'ch-sci9-12', title: 'Chapter 12: Improvement in Food Resources' }
    ]
  },
  {
    id: 'book-math-9',
    title: 'NCERT Mathematics Class 9',
    subject: 'Mathematics',
    classLevel: 'Class 9',
    chapters: [
      { id: 'ch-math9-1', title: 'Chapter 1: Number Systems' },
      { id: 'ch-math9-2', title: 'Chapter 2: Polynomials' },
      { id: 'ch-math9-3', title: 'Chapter 3: Coordinate Geometry' },
      { id: 'ch-math9-8', title: 'Chapter 4: Linear Equations in Two Variables' },
      { id: 'ch-math9-9', title: 'Chapter 5: Introduction to Euclid\'s Geometry' },
      { id: 'ch-math9-4', title: 'Chapter 6: Lines and Angles' },
      { id: 'ch-math9-10', title: 'Chapter 7: Triangles' },
      { id: 'ch-math9-5', title: 'Chapter 8: Quadrilaterals' },
      { id: 'ch-math9-11', title: 'Chapter 9: Circles' },
      { id: 'ch-math9-6', title: 'Chapter 10: Heron\'s Formula' },
      { id: 'ch-math9-12', title: 'Chapter 11: Surface Areas and Volumes' },
      { id: 'ch-math9-7', title: 'Chapter 12: Statistics' }
    ]
  },
  {
    id: 'book-eng-9',
    title: 'Beehive & Moments: English Class 9',
    subject: 'English',
    classLevel: 'Class 9',
    chapters: [
      { id: 'ch-eng9-1', title: 'Chapter 1: The Fun They Had (Beehive)' },
      { id: 'ch-eng9-2', title: 'Chapter 2: The Sound of Music' },
      { id: 'ch-eng9-3', title: 'Chapter 3: The Little Girl & A Truly Beautiful Mind' },
      { id: 'ch-eng9-7', title: 'Chapter 4: The Snake and the Mirror & My Childhood' },
      { id: 'ch-eng9-8', title: 'Chapter 5: Reach for the Top, Kathmandu & If I Were You' },
      { id: 'ch-eng9-4', title: 'Chapter 6: Poetry: The Road Not Taken, Wind & Rain on the Roof' },
      { id: 'ch-eng9-9', title: 'Chapter 7: Poetry: The Lake Isle of Innisfree & A Legend of the Northland' },
      { id: 'ch-eng9-5', title: 'Chapter 8: Moments: The Lost Child, The Adventures of Toto & Iswaran' },
      { id: 'ch-eng9-10', title: 'Chapter 9: Moments: In the Kingdom of Fools, The Happy Prince & The Last Leaf' },
      { id: 'ch-eng9-6', title: 'Chapter 10: Writing & Grammar: Descriptive Paragraph, Diary Entry, Story & Tenses' }
    ]
  },
  {
    id: 'book-sst-9',
    title: 'Social Science: History, Geography, Civics & Economics Class 9',
    subject: 'Social Science',
    classLevel: 'Class 9',
    chapters: [
      { id: 'ch-sst9-1', title: 'History Ch 1: The French Revolution' },
      { id: 'ch-sst9-2', title: 'History Ch 2: Socialism in Europe and the Russian Revolution' },
      { id: 'ch-sst9-8', title: 'History Ch 3: Nazism and the Rise of Hitler' },
      { id: 'ch-sst9-9', title: 'History Ch 4: Forest Society, Colonialism & Pastoralists' },
      { id: 'ch-sst9-3', title: 'Geography Ch 1: India – Size and Location & Physical Features' },
      { id: 'ch-sst9-4', title: 'Geography Ch 2: Drainage & Climate' },
      { id: 'ch-sst9-10', title: 'Geography Ch 3: Natural Vegetation, Wildlife & Population' },
      { id: 'ch-sst9-5', title: 'Civics Ch 1: What is Democracy? Why Democracy?' },
      { id: 'ch-sst9-11', title: 'Civics Ch 2: Constitutional Design & Electoral Politics' },
      { id: 'ch-sst9-6', title: 'Civics Ch 3: Working of Institutions & Democratic Rights' },
      { id: 'ch-sst9-7', title: 'Economics Ch 1: The Story of Village Palampur & People as Resource' },
      { id: 'ch-sst9-12', title: 'Economics Ch 2: Poverty as a Challenge & Food Security in India' }
    ]
  },
  {
    id: 'book-cs-9',
    title: 'Computer Applications & AI Foundations Class 9',
    subject: 'Computer Science',
    classLevel: 'Class 9',
    chapters: [
      { id: 'ch-cs9-1', title: 'Chapter 1: Computer System, Hardware & Software' },
      { id: 'ch-cs9-2', title: 'Chapter 2: Cyber Safety, Security & Cloud Computing' },
      { id: 'ch-cs9-3', title: 'Chapter 3: Office Tools: Word Processing, Spreadsheets & Presentations' },
      { id: 'ch-cs9-4', title: 'Chapter 4: Introduction to Python Programming' },
      { id: 'ch-cs9-5', title: 'Chapter 5: Introduction to Artificial Intelligence & AI Ethics' },
      { id: 'ch-cs9-6', title: 'Chapter 6: AI Project Cycle & Neural Networks Basics' }
    ]
  },

  // ==========================================
  // CLASS 8 CURRICULUM
  // ==========================================
  {
    id: 'book-sci-8',
    title: 'NCERT Science Class 8',
    subject: 'Science',
    classLevel: 'Class 8',
    chapters: [
      { id: 'ch-sci8-1', title: 'Chapter 1: Crop Production and Management' },
      { id: 'ch-sci8-2', title: 'Chapter 2: Microorganisms: Friend and Foe' },
      { id: 'ch-sci8-3', title: 'Chapter 3: Coal and Petroleum' },
      { id: 'ch-sci8-4', title: 'Chapter 4: Combustion and Flame' },
      { id: 'ch-sci8-5', title: 'Chapter 5: Conservation of Plants and Animals' },
      { id: 'ch-sci8-6', title: 'Chapter 6: Reproduction in Animals' },
      { id: 'ch-sci8-10', title: 'Chapter 7: Reaching the Age of Adolescence' },
      { id: 'ch-sci8-7', title: 'Chapter 8: Force and Pressure' },
      { id: 'ch-sci8-11', title: 'Chapter 9: Friction' },
      { id: 'ch-sci8-8', title: 'Chapter 10: Sound' },
      { id: 'ch-sci8-12', title: 'Chapter 11: Chemical Effects of Electric Current' },
      { id: 'ch-sci8-13', title: 'Chapter 12: Some Natural Phenomena' },
      { id: 'ch-sci8-9', title: 'Chapter 13: Light' }
    ]
  },
  {
    id: 'book-math-8',
    title: 'NCERT Mathematics Class 8',
    subject: 'Mathematics',
    classLevel: 'Class 8',
    chapters: [
      { id: 'ch-math8-1', title: 'Chapter 1: Rational Numbers' },
      { id: 'ch-math8-2', title: 'Chapter 2: Linear Equations in One Variable' },
      { id: 'ch-math8-3', title: 'Chapter 3: Understanding Quadrilaterals' },
      { id: 'ch-math8-4', title: 'Chapter 4: Data Handling' },
      { id: 'ch-math8-8', title: 'Chapter 5: Squares and Square Roots' },
      { id: 'ch-math8-5', title: 'Chapter 6: Cubes and Cube Roots' },
      { id: 'ch-math8-9', title: 'Chapter 7: Comparing Quantities' },
      { id: 'ch-math8-6', title: 'Chapter 8: Algebraic Expressions and Identities' },
      { id: 'ch-math8-7', title: 'Chapter 9: Mensuration' },
      { id: 'ch-math8-10', title: 'Chapter 10: Exponents and Powers' },
      { id: 'ch-math8-11', title: 'Chapter 11: Direct and Inverse Proportions' },
      { id: 'ch-math8-12', title: 'Chapter 12: Factorisation' },
      { id: 'ch-math8-13', title: 'Chapter 13: Introduction to Graphs' }
    ]
  },
  {
    id: 'book-eng-8',
    title: 'Honeydew & It So Happened: English Class 8',
    subject: 'English',
    classLevel: 'Class 8',
    chapters: [
      { id: 'ch-eng8-1', title: 'Chapter 1: The Best Christmas Present in the World' },
      { id: 'ch-eng8-2', title: 'Chapter 2: The Tsunami & Glimpses of the Past' },
      { id: 'ch-eng8-3', title: 'Chapter 3: Bepin Choudhury\'s Lapse of Memory' },
      { id: 'ch-eng8-4', title: 'Chapter 4: The Summit Within & This is Jody\'s Fawn' },
      { id: 'ch-eng8-5', title: 'Chapter 5: A Visit to Cambridge & A Short Monsoon Diary' },
      { id: 'ch-eng8-6', title: 'Chapter 6: Poetry: The Ant and the Cricket, Geography Lesson & Macavity' },
      { id: 'ch-eng8-7', title: 'Chapter 7: Supplementary: How the Camel Got His Hump & Children at Work' },
      { id: 'ch-eng8-8', title: 'Chapter 8: Supplementary: The Selfish Giant, The Treasure Within & Princess September' },
      { id: 'ch-eng8-9', title: 'Chapter 9: Grammar: Active/Passive Voice, Modals, Clauses & Reported Speech' },
      { id: 'ch-eng8-10', title: 'Chapter 10: Writing: Notice, Formal Letter, Story & Comprehension' }
    ]
  },
  {
    id: 'book-sst-8',
    title: 'Social Science: History, Geography & Civics Class 8',
    subject: 'Social Science',
    classLevel: 'Class 8',
    chapters: [
      { id: 'ch-sst8-1', title: 'History Ch 1: How, When and Where & From Trade to Territory' },
      { id: 'ch-sst8-2', title: 'History Ch 2: Ruling the Countryside & Tribals, Dikus' },
      { id: 'ch-sst8-3', title: 'History Ch 3: When People Rebel (1857 and After)' },
      { id: 'ch-sst8-4', title: 'History Ch 4: Civilising the "Native", Educating the Nation & Women, Caste Reform' },
      { id: 'ch-sst8-5', title: 'History Ch 5: The Making of the National Movement (1870s–1947)' },
      { id: 'ch-sst8-6', title: 'Geography Ch 1: Resources & Land, Soil, Water, Natural Vegetation' },
      { id: 'ch-sst8-7', title: 'Geography Ch 2: Agriculture & Industries' },
      { id: 'ch-sst8-8', title: 'Geography Ch 3: Human Resources' },
      { id: 'ch-sst8-9', title: 'Civics Ch 1: The Indian Constitution & Understanding Secularism' },
      { id: 'ch-sst8-10', title: 'Civics Ch 2: Parliament, Making of Laws & Judiciary' },
      { id: 'ch-sst8-11', title: 'Civics Ch 3: Understanding Marginalisation & Public Facilities' }
    ]
  },
  {
    id: 'book-cs-8',
    title: 'Computer Science & Coding Class 8',
    subject: 'Computer Science',
    classLevel: 'Class 8',
    chapters: [
      { id: 'ch-cs8-1', title: 'Chapter 1: Operating Systems & Computer Networks' },
      { id: 'ch-cs8-2', title: 'Chapter 2: Algorithms, Flowcharts & Logic Building' },
      { id: 'ch-cs8-3', title: 'Chapter 3: Introduction to Python & Conditional Statements' },
      { id: 'ch-cs8-4', title: 'Chapter 4: Loops & Functions in Python' },
      { id: 'ch-cs8-5', title: 'Chapter 5: HTML5 & Web Page Formatting' },
      { id: 'ch-cs8-6', title: 'Chapter 6: Introduction to Artificial Intelligence & Smart Systems' },
      { id: 'ch-cs8-7', title: 'Chapter 7: Cyber Security & Safe Digital Practices' }
    ]
  }
];

// Helper to filter or generate books for any class level
export function getBooksForClass(classLevel, allBooks = INITIAL_BOOKS) {
  const matching = allBooks.filter((b) => b.classLevel === classLevel);
  if (matching.length > 0) {
    return matching;
  }

  // Dynamic comprehensive books for Classes 1-7
  return [
    {
      id: `book-gen-sci-${classLevel}`,
      title: `${classLevel} Science & Environmental Studies`,
      subject: 'Science',
      classLevel: classLevel,
      chapters: [
        { id: `ch-${classLevel}-sci-1`, title: 'Chapter 1: Nutrition in Plants and Animals' },
        { id: `ch-${classLevel}-sci-2`, title: 'Chapter 2: Matter, Materials and Changes Around Us' },
        { id: `ch-${classLevel}-sci-3`, title: 'Chapter 3: Living Organisms, Habitats and Adaptations' },
        { id: `ch-${classLevel}-sci-4`, title: 'Chapter 4: Heat, Temperature and Weather' },
        { id: `ch-${classLevel}-sci-5`, title: 'Chapter 5: Acids, Bases and Salts' },
        { id: `ch-${classLevel}-sci-6`, title: 'Chapter 6: Motion, Force and Time' },
        { id: `ch-${classLevel}-sci-7`, title: 'Chapter 7: Light, Shadows and Reflections' },
        { id: `ch-${classLevel}-sci-8`, title: 'Chapter 8: Electricity, Circuits and Magnetism' },
        { id: `ch-${classLevel}-sci-9`, title: 'Chapter 9: Water, Air and Conservation of Forests' }
      ]
    },
    {
      id: `book-gen-math-${classLevel}`,
      title: `${classLevel} Mathematics Core`,
      subject: 'Mathematics',
      classLevel: classLevel,
      chapters: [
        { id: `ch-${classLevel}-math-1`, title: 'Chapter 1: Knowing Our Numbers & Integers' },
        { id: `ch-${classLevel}-math-2`, title: 'Chapter 2: Whole Numbers, Factors and Multiples' },
        { id: `ch-${classLevel}-math-3`, title: 'Chapter 3: Fractions and Decimals' },
        { id: `ch-${classLevel}-math-4`, title: 'Chapter 4: Ratio, Proportion and Percentages' },
        { id: `ch-${classLevel}-math-5`, title: 'Chapter 5: Basic Algebra and Simple Equations' },
        { id: `ch-${classLevel}-math-6`, title: 'Chapter 6: Lines, Angles and Triangles' },
        { id: `ch-${classLevel}-math-7`, title: 'Chapter 7: Symmetry and Practical Geometry' },
        { id: `ch-${classLevel}-math-8`, title: 'Chapter 8: Perimeter, Area and Mensuration' },
        { id: `ch-${classLevel}-math-9`, title: 'Chapter 9: Data Handling and Graphs' }
      ]
    },
    {
      id: `book-gen-eng-${classLevel}`,
      title: `${classLevel} English Language, Literature & Grammar`,
      subject: 'English',
      classLevel: classLevel,
      chapters: [
        { id: `ch-${classLevel}-eng-1`, title: 'Chapter 1: Unseen Reading Comprehension Passages' },
        { id: `ch-${classLevel}-eng-2`, title: 'Chapter 2: Prose: Moral Stories & Biographies' },
        { id: `ch-${classLevel}-eng-3`, title: 'Chapter 3: Poetry: Rhythm, Imagery and Comprehension' },
        { id: `ch-${classLevel}-eng-4`, title: 'Chapter 4: Parts of Speech: Nouns, Pronouns, Adjectives & Adverbs' },
        { id: `ch-${classLevel}-eng-5`, title: 'Chapter 5: Verbs, Tenses and Subject-Verb Agreement' },
        { id: `ch-${classLevel}-eng-6`, title: 'Chapter 6: Prepositions, Conjunctions and Punctuation' },
        { id: `ch-${classLevel}-eng-7`, title: 'Chapter 7: Active/Passive Voice & Direct/Indirect Speech' },
        { id: `ch-${classLevel}-eng-8`, title: 'Chapter 8: Creative Writing: Paragraphs, Applications, Letters & Stories' }
      ]
    },
    {
      id: `book-gen-sst-${classLevel}`,
      title: `${classLevel} Social Studies (History, Geography & Civics)`,
      subject: 'Social Science',
      classLevel: classLevel,
      chapters: [
        { id: `ch-${classLevel}-sst-1`, title: 'History Ch 1: What, Where, How and When (Early Societies)' },
        { id: `ch-${classLevel}-sst-2`, title: 'History Ch 2: Ancient Civilisations, Kingdoms & Empires' },
        { id: `ch-${classLevel}-sst-3`, title: 'History Ch 3: Medieval India, Culture and Heritage' },
        { id: `ch-${classLevel}-sst-4`, title: 'Geography Ch 1: The Earth in the Solar System & Globe' },
        { id: `ch-${classLevel}-sst-5`, title: 'Geography Ch 2: Major Landforms, Continents and Oceans' },
        { id: `ch-${classLevel}-sst-6`, title: 'Geography Ch 3: Climate, Natural Vegetation and Wildlife' },
        { id: `ch-${classLevel}-sst-7`, title: 'Civics Ch 1: Understanding Diversity and Equality' },
        { id: `ch-${classLevel}-sst-8`, title: 'Civics Ch 2: Local & State Government, Democracy and Rights' }
      ]
    },
    {
      id: `book-gen-cs-${classLevel}`,
      title: `${classLevel} Computer Science & Coding`,
      subject: 'Computer Science',
      classLevel: classLevel,
      chapters: [
        { id: `ch-${classLevel}-cs-1`, title: 'Chapter 1: Computer Hardware, Software & Memory' },
        { id: `ch-${classLevel}-cs-2`, title: 'Chapter 2: Operating Systems & File Management' },
        { id: `ch-${classLevel}-cs-3`, title: 'Chapter 3: Word Processing & Presentation Skills' },
        { id: `ch-${classLevel}-cs-4`, title: 'Chapter 4: Spreadsheets, Formulas & Charts' },
        { id: `ch-${classLevel}-cs-5`, title: 'Chapter 5: Algorithms, Flowcharts & Block Coding (Scratch)' },
        { id: `ch-${classLevel}-cs-6`, title: 'Chapter 6: Internet Safety, Digital Citizenship & AI Awareness' }
      ]
    }
  ];
}

export const INITIAL_QUESTION_BANK = [
  // Class 12 Physics & Chemistry samples
  {
    id: 'q-phy12-1',
    bookId: 'book-phy-12',
    chapterId: 'ch-phy12-1',
    type: 'mcq',
    marks: 1,
    text: 'What is the electric flux through a Gaussian cube enclosing a single dipole of charges +q and -q?',
    options: ['A) q / ε₀', 'B) 2q / ε₀', 'C) Zero', 'D) q / (2ε₀)'],
    answer: 'C) Zero (Net enclosed charge is zero)',
    answerLinesCount: 1
  },
  {
    id: 'q-chem12-1',
    bookId: 'book-chem-12',
    chapterId: 'ch-chem12-3',
    type: 'mcq',
    marks: 1,
    text: 'What are the units of rate constant for a second-order chemical reaction?',
    options: ['A) s⁻¹', 'B) mol L⁻¹ s⁻¹', 'C) L mol⁻¹ s⁻¹', 'D) L² mol⁻² s⁻¹'],
    answer: 'C) L mol⁻¹ s⁻¹',
    answerLinesCount: 1
  },
  {
    id: 'q-math12-1',
    bookId: 'book-math-12',
    chapterId: 'ch-math12-3',
    type: 'mcq',
    marks: 1,
    text: 'If A is a square matrix of order 3 and |A| = 5, then what is the value of |adj A|?',
    options: ['A) 5', 'B) 25', 'C) 125', 'D) 1/5'],
    answer: 'B) 25 (|adj A| = |A|^(n-1) = 5^(3-1) = 25)',
    answerLinesCount: 1
  },
  {
    id: 'q-phy12-2',
    bookId: 'book-phy-12',
    chapterId: 'ch-phy12-7',
    type: 'sa',
    marks: 3,
    text: 'State Huygens\' principle of wave optics. Use it to prove Snell\'s law of refraction of light.',
    answer: 'Every point on a primary wavefront acts as a secondary source. v1/v2 = sin i / sin r = constant n.',
    answerLinesCount: 6
  },
  {
    id: 'q-chem12-2',
    bookId: 'book-chem-12',
    chapterId: 'ch-chem12-2',
    type: 'la',
    marks: 5,
    text: 'State Kohlrausch law of independent migration of ions. Calculate the limiting molar conductivity of acetic acid given limiting molar conductivities of HCl, NaCl and CH3COONa.',
    answer: 'Kohlrausch law: Λ°m = ν+λ°+ + ν-λ°-. Λ°m(CH3COOH) = Λ°m(CH3COONa) + Λ°m(HCl) - Λ°m(NaCl).',
    answerLinesCount: 12
  },

  // Class 10 Science
  {
    id: 'q-sci-1',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-1',
    type: 'mcq',
    marks: 1,
    text: 'Which of the following is an example of an exothermic reaction?',
    options: [
      'A) Photosynthesis',
      'B) Respiration',
      'C) Decomposition of calcium carbonate',
      'D) Evaporation of water'
    ],
    answer: 'B) Respiration',
    answerLinesCount: 1
  },
  {
    id: 'q-sci-2',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-1',
    type: 'fillups',
    marks: 1,
    text: 'A chemical reaction in which heat is evolved is known as an __________ reaction.',
    answer: 'exothermic',
    answerLinesCount: 1
  },
  {
    id: 'q-sci-3',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-1',
    type: 'true_false',
    marks: 1,
    text: 'Rusting of iron is an irreversible oxidation-reduction reaction.',
    answer: 'True',
    answerLinesCount: 1
  },
  {
    id: 'q-sci-4',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-2',
    type: 'matching',
    marks: 4,
    text: 'Match the common chemical substance with its correct chemical formula:',
    matchPairs: [
      { left: '1. Bleaching Powder', right: 'a) NaHCO3' },
      { left: '2. Baking Soda', right: 'b) CaOCl2' },
      { left: '3. Washing Soda', right: 'c) CaSO4 · ½ H2O' },
      { left: '4. Plaster of Paris', right: 'd) Na2CO3 · 10H2O' }
    ],
    answer: '1 -> b, 2 -> a, 3 -> d, 4 -> c',
    answerLinesCount: 4
  },
  {
    id: 'q-sci-5',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-1',
    type: 'vsa',
    marks: 2,
    text: 'Why does the color of copper sulphate solution change when an iron nail is dipped in it?',
    answer: 'Because iron is more reactive than copper and displaces it from CuSO4 solution to form greenish FeSO4.',
    answerLinesCount: 3
  },
  {
    id: 'q-sci-6',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-4',
    type: 'sa',
    marks: 3,
    text: 'Explain the role of bile juice and pancreatic enzymes in the digestion of human beings.',
    answer: 'Bile emulsifies large fat globules and creates an alkaline medium. Pancreatic juice contains amylase for starch, trypsin for proteins, and lipase for emulsified fats.',
    answerLinesCount: 6
  },
  {
    id: 'q-sci-7',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-6',
    type: 'la',
    marks: 5,
    text: 'State Snell’s law of refraction. A ray of light enters from water into glass with refractive indices 1.33 and 1.50 respectively. Draw a labeled ray diagram and calculate the relative refractive index of glass with respect to water.',
    answer: 'Snell\'s law: sin(i)/sin(r) = constant. Refractive index = 1.50 / 1.33 = 1.127. Light bends towards the normal as it enters an optically denser medium.',
    answerLinesCount: 12
  },

  // Class 10 Mathematics
  {
    id: 'q-math-1',
    bookId: 'book-math-10',
    chapterId: 'ch-math-1',
    type: 'mcq',
    marks: 1,
    text: 'If HCF(306, 657) = 9, what is the LCM(306, 657)?',
    options: [
      'A) 22338',
      'B) 22838',
      'C) 3069',
      'D) 5913'
    ],
    answer: 'A) 22338',
    answerLinesCount: 1
  },
  {
    id: 'q-math-2',
    bookId: 'book-math-10',
    chapterId: 'ch-math-4',
    type: 'fillups',
    marks: 1,
    text: 'For a quadratic equation ax² + bx + c = 0 to have two distinct real roots, the discriminant b² - 4ac must be __________ 0.',
    answer: 'greater than (> 0)',
    answerLinesCount: 1
  },
  {
    id: 'q-math-3',
    bookId: 'book-math-10',
    chapterId: 'ch-math-5',
    type: 'true_false',
    marks: 1,
    text: 'The common difference of an Arithmetic Progression can be negative, positive, or zero.',
    answer: 'True',
    answerLinesCount: 1
  },
  {
    id: 'q-math-4',
    bookId: 'book-math-10',
    chapterId: 'ch-math-7',
    type: 'matching',
    marks: 4,
    text: 'Match the trigonometric ratio with its exact value:',
    matchPairs: [
      { left: '1. sin 30°', right: 'a) 1' },
      { left: '2. cos 45°', right: 'b) 1/2' },
      { left: '3. tan 45°', right: 'c) 1/√2' },
      { left: '4. sin 60°', right: 'd) √3/2' }
    ],
    answer: '1 -> b, 2 -> c, 3 -> a, 4 -> d',
    answerLinesCount: 4
  },
  {
    id: 'q-math-5',
    bookId: 'book-math-10',
    chapterId: 'ch-math-2',
    type: 'vsa',
    marks: 2,
    text: 'Find a quadratic polynomial whose sum and product of zeroes are -3 and 2 respectively.',
    answer: 'p(x) = x² - (sum)x + product = x² - (-3)x + 2 = x² + 3x + 2.',
    answerLinesCount: 3
  },
  {
    id: 'q-math-6',
    bookId: 'book-math-10',
    chapterId: 'ch-math-5',
    type: 'sa',
    marks: 3,
    text: 'The 17th term of an AP exceeds its 10th term by 7. Find the common difference of the AP.',
    answer: 'a_17 = a + 16d, a_10 = a + 9d. (a + 16d) - (a + 9d) = 7 => 7d = 7 => d = 1.',
    answerLinesCount: 6
  },
  {
    id: 'q-math-7',
    bookId: 'book-math-10',
    chapterId: 'ch-math-7',
    type: 'la',
    marks: 5,
    text: 'Prove that: (sin θ - 2 sin³ θ) / (2 cos³ θ - cos θ) = tan θ. Also state the trigonometric identities utilized.',
    answer: 'Numerator: sin θ(1 - 2 sin² θ) = sin θ(cos 2θ). Denominator: cos θ(2 cos² θ - 1) = cos θ(cos 2θ). Ratio = tan θ.',
    answerLinesCount: 12
  },
  {
    id: 'q-sci-8',
    bookId: 'book-sci-10',
    chapterId: 'ch-sci-6',
    type: 'case_study',
    marks: 4,
    text: 'Read the following passage carefully and answer the questions that follow:',
    passage: 'A student places a candle flame in front of a concave mirror of focal length 15 cm to project a sharp inverted image on a white screen kept in the laboratory. When the candle is placed at 30 cm from the pole, a clear image of the exact same size is formed on the screen. Moving the candle closer to 20 cm shifts the image farther away and enlarges it.',
    subQuestions: [
      { label: '(i)', text: 'What is the radius of curvature of the concave mirror?', marks: 1 },
      { label: '(ii)', text: 'Where is the image formed when the candle is at 30 cm?', marks: 1 },
      { label: '(iii)', text: 'Calculate the image distance when the candle is placed at 20 cm from the mirror.', marks: 2 }
    ],
    answer: '(i) R = 2f = 30 cm. (ii) At 30 cm in front of the mirror (at C). (iii) Using 1/f = 1/v + 1/u: 1/(-15) = 1/v + 1/(-20) => v = -60 cm.',
    answerLinesCount: 8
  },
  {
    id: 'q-math-8',
    bookId: 'book-math-10',
    chapterId: 'ch-math-5',
    type: 'case_study',
    marks: 4,
    text: 'Read the following case study and answer the questions below:',
    passage: 'A school auditorium has 20 seats in the first row, 24 seats in the second row, 28 seats in the third row, and so on, forming an arithmetic progression. The auditorium has a total of 15 rows.',
    subQuestions: [
      { label: '(i)', text: 'Find the common difference in the number of seats between consecutive rows.', marks: 1 },
      { label: '(ii)', text: 'How many seats are there in the 10th row?', marks: 1 },
      { label: '(iii)', text: 'Calculate the total seating capacity of the auditorium.', marks: 2 }
    ],
    answer: '(i) d = 4. (ii) a_10 = 20 + 9(4) = 56 seats. (iii) S_15 = (15/2)[40 + 14(4)] = 720 seats.',
    answerLinesCount: 8
  }
];

export const QUESTION_TYPES_CONFIG = [
  { id: 'fillups', label: 'Fill in the Blanks', defaultMarks: 1, defaultLines: 1 },
  { id: 'mcq', label: 'Multiple Choice Questions (MCQ)', defaultMarks: 1, defaultLines: 1 },
  { id: 'assertion_reason', label: 'Assertion & Reason', defaultMarks: 1, defaultLines: 1 },
  { id: 'true_false', label: 'True / False', defaultMarks: 1, defaultLines: 1 },
  { id: 'matching', label: 'Match the Following', defaultMarks: 4, defaultLines: 4 },
  { id: 'vsa', label: 'Very Short Answers (VSA)', defaultMarks: 2, defaultLines: 3 },
  { id: 'sa', label: 'Short Answers (SA)', defaultMarks: 3, defaultLines: 6 },
  { id: 'la', label: 'Long Answers (LA)', defaultMarks: 5, defaultLines: 12 },
  { id: 'case_study', label: 'Case Study / Passage Based', defaultMarks: 4, defaultLines: 8 }
];

export const BLOOM_LEVELS = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate'];
