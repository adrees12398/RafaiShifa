import { Product, BlogPost, TeamMember, FAQItem, CategoryFolderInfo } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-muraba-saib',
    name: 'Muraba Saib (Apple Murabba)',
    urduName: 'مربہ سیب دیسی خاص',
    price: 650,
    originalPrice: 850,
    category: 'Heart & Digestion',
    description: 'Classical Unani apple murabba prepared in natural honey & syrup base to strengthen cardiac muscles, reduce palpitations, and eliminate stomach heat.',
    fullDescription: 'Muraba Saib (Apple Murabba) is a premier Unani cardio-protective and gastric restorative preparation. Sourced from organic fresh mountain apples, it soothes rapid heart palpitations, relieves mental fatigue, and restores liver vitality naturally.',
    dosage: '1 piece in the morning with empty stomach or with milk',
    ingredients: ['Fresh Mountain Apples (Saib)', 'Pure Syrup Base', 'Cardamom (Ilaichi)', 'Silver Leaves (Warq-e-Nuqra)'],
    imageUrl: '/products/LiverBoost.jpeg',
    rating: 4.9,
    reviewsCount: 42,
    isFeatured: true,
    inStock: true,
    unit: '500g Jar'
  },
  {
    id: 'prod-muraba-amla',
    name: 'Muraba Amla (Indian Gooseberry)',
    urduName: 'مربہ آملہ وٹامن سی',
    price: 600,
    originalPrice: 750,
    category: 'Immunity & Daily Wellness',
    description: 'Pure antioxidant-rich Amla preserve with natural Vitamin C for eyesight, brain power, digestion, and anti-aging vitality.',
    fullDescription: 'Amla Murabba is nature\'s richest natural source of bioavailable Vitamin C. Prepared under master Hakeem supervision, it strengthens eye vision, cures chronic gastric acidity, prevents premature hair graying, and rejuvenates bodily resistance.',
    dosage: '1-2 pieces in the morning with breakfast',
    ingredients: ['Fresh Organic Amla', 'Cardamom', 'Purified Sugar Base', 'Rose Essence'],
    imageUrl: '/products/LiverBoost.jpeg',
    rating: 5.0,
    reviewsCount: 38,
    isFeatured: true,
    inStock: true,
    unit: '500g Jar'
  },
  {
    id: 'prod-muraba-bahi',
    name: 'Muraba Bahi (Quince / Safarjal Murabba)',
    urduName: 'مربہ بہی (سفرجل) نبوی',
    price: 850,
    originalPrice: 1100,
    category: 'Tib-e-Nabvi Special',
    description: 'Special Prophetic Quince (Safarjal) murabba renowned in Tib-e-Nabvi for cardiac comfort, anxiety relief, and respiratory support.',
    fullDescription: 'Quince (Bahi / Safarjal) holds a prominent position in Islamic Tib-e-Nabvi literature. It strengthens the cardiac valves, relieves heaviness of the chest, clears breathing passages, and calms emotional anxiety.',
    dosage: '1-2 tablespoons with breakfast daily',
    ingredients: ['Wild Quince Fruit (Bahi)', 'Pure Sidr Honey Blend', 'Saffron (Zafran)'],
    imageUrl: '/products/LiverBoost.jpeg',
    rating: 5.0,
    reviewsCount: 56,
    isFeatured: true,
    inStock: true,
    unit: '500g Jar'
  },
  {
    id: 'prod-muraba-harar',
    name: 'Muraba Harar (Halela / Chebula Murabba)',
    urduName: 'مربہ ہرڑ کلاں ہاضم',
    price: 620,
    originalPrice: 800,
    category: 'Heart & Digestion',
    description: 'Legendary Unani digestive tonic for chronic constipation, gas, acidity, and gentle whole-body digestive cleansing.',
    fullDescription: 'Yellow Harar (Halela Zard) is renowned in Greco-Arab medicine as an unmatched digestive balancer. Matured carefully in syrup, it cures stubborn constipation, expels trapped flatulence, and balances stomach acidity without causing abdominal pain.',
    dosage: '1 piece at night with warm milk or water',
    ingredients: ['Selected Large Harar', 'Cardamom', 'Fennel Extracts', 'Natural Syrup Base'],
    imageUrl: '/products/LiverBoost.jpeg',
    rating: 4.8,
    reviewsCount: 31,
    inStock: true,
    unit: '500g Jar'
  },
  {
    id: 'prod-liverboost',
    name: 'Liverbost Syrup',
    urduName: 'لیور بوسٹ شربت برائے جگر',
    price: 550,
    originalPrice: 700,
    category: 'Heart & Digestion',
    description: 'Herbal liver corrective syrup for fatty liver, jaundice recovery, sluggish metabolism, and healthy red blood cell synthesis.',
    fullDescription: 'Formulated with Kasni, Mako, and Tukhm-e-Kasoot, LiverBoost cleanses hepatic tissue, promotes healthy bile secretion, and treats digestive sluggishness.',
    dosage: '2 tablespoons twice daily after meals',
    ingredients: ['Tukhm Kasni', 'Berg Mako', 'Afsanteen', 'Sharbat Bazoori Base'],
    imageUrl: '/products/LiverBoost.jpeg',
    rating: 4.9,
    reviewsCount: 88,
    isFeatured: true,
    inStock: true,
    unit: '240ml Bottle'
  },
  {
    id: 'prod-slimaura',
    name: 'SlimAura Botanical Tea',
    urduName: 'سلیم اورا ہربل قہوہ',
    price: 680,
    originalPrice: 850,
    category: 'Herbal Teas & Extracts',
    description: 'Metabolism-accelerating botanical green tea blend for safe fat burning, belly reduction, and digestive detox.',
    fullDescription: 'SlimAura combines Senna-free traditional botanical ingredients that activate lipid metabolism and flush excess fluids without digestive distress.',
    dosage: '1 cup before sleep and 1 cup after morning breakfast',
    ingredients: ['Green Tea Leaves', 'Ajwain Desi', 'Lemon Grass', 'Sana Makki Extracts'],
    imageUrl: '/products/SlimAura.jpeg',
    rating: 4.7,
    reviewsCount: 65,
    isFeatured: true,
    inStock: true,
    unit: '100g Pack'
  },
  {
    id: 'prod-tila-azam',
    name: 'TILA E Azam',
    urduName: 'طلا اعظم خاص الخاص',
    price: 1200,
    originalPrice: 1500,
    category: 'Joint Care & Oils',
    description: 'Classical restorative herbal liniment and nerve revitalizing oil prepared with amber, zafran, and warming botanicals.',
    fullDescription: 'Tila-e-Azam is prepared using classical Unani hydro-infusion techniques to soothe strained nerves, improve localized micro-circulation, and restore vitality.',
    dosage: '4-5 drops for external massage at night',
    ingredients: ['Zafran (Saffron)', 'Roghan Zaitoon', 'Roghan Balsan', 'Javitri Extracts'],
    imageUrl: '/products/TILLA-E-AZAM.jpeg',
    rating: 5.0,
    reviewsCount: 74,
    isFeatured: true,
    inStock: true,
    unit: '30ml Bottle'
  },
  {
    id: 'prod-growmax',
    name: 'Growmax Hair Tonic',
    urduName: 'گرو میکس ہربل ہیئر ٹانک',
    price: 950,
    originalPrice: 1250,
    category: 'Joint Care & Oils',
    description: 'Natural herbal hair root revitalizer for stopping hair fall, eliminating stubborn dandruff, and stimulating new follicular growth.',
    fullDescription: 'Growmax is enriched with Amla, Sikakai, Reetha, and Bhringraj botanical extracts in cold-pressed sesame oil base. Reaches deep hair follicles to strengthen hair from roots.',
    dosage: 'Massage gently into scalp 3 times a week before sleeping',
    ingredients: ['Amla Oil', 'Brahmi Extract', 'Bhringraj', 'Kalonji Oil Base'],
    imageUrl: '/products/growmax.jpeg',
    rating: 4.9,
    reviewsCount: 93,
    isFeatured: true,
    inStock: true,
    unit: '120ml Bottle'
  },
  {
    id: 'prod-majun-jawahari',
    name: 'Majun E Jawahari',
    urduName: 'معجون جوہری مقوی اعصاب',
    price: 1450,
    originalPrice: 1800,
    category: 'Immunity & Daily Wellness',
    description: 'Royal restorative Unani electuary infused with Kashmiri saffron, silver foil, and natural aphrodisiac & nerve tonics.',
    fullDescription: 'Majun Jawahari is a classical royal formulation developed for physical weakness, chronic nervous fatigue, and general debility. Restores natural stamina and immune resilience.',
    dosage: 'Half teaspoon morning and evening with warm milk',
    ingredients: ['Zafran', 'Salab Misri', 'Sidr Honey', 'Warq Nuqra', 'Musli Safaid'],
    imageUrl: '/products/jawahri.jpeg',
    rating: 5.0,
    reviewsCount: 110,
    isFeatured: true,
    inStock: true,
    unit: '250g Jar'
  },
  {
    id: 'prod-rogan-zafran',
    name: 'Rogan E Zafran',
    urduName: 'روغنِ زعفران خالص',
    price: 1100,
    originalPrice: 1400,
    category: 'Joint Care & Oils',
    description: 'Pure saffron infused therapeutic oil for joint stiffness, facial glow, nerve relief, and arthritis massage.',
    fullDescription: 'Pure Kashmiri saffron slow-infused into organic cold-pressed almond and sesame oils. Excellent for facial beauty, anti-wrinkle care, and soothing aching joints.',
    dosage: 'Apply a few drops to affected area and massage gently',
    ingredients: ['Pure Kashmiri Saffron', 'Roghan Badam Shireen', 'Wild Sesame Oil Base'],
    imageUrl: '/products/zafrani.jpeg',
    rating: 4.9,
    reviewsCount: 47,
    isFeatured: true,
    inStock: true,
    unit: '30ml Bottle'
  }
];

export const INITIAL_CATEGORIES: CategoryFolderInfo[] = [
  {
    id: 'tib-e-nabvi',
    name: 'Tib-e-Nabvi Special',
    urduName: 'طبِ نبوی خاص',
    folderType: 'Prophetic Medicine & Sunnah Formulations (نبوی و اسلامی طریقہ علاج)',
    folderTypeUrdu: 'سنتِ نبوی و اسلامی علاج',
    badge: 'Prophetic Cures',
    description: 'Pure cold-pressed Kalonji oil, Sidr honey blends, Talbina, and classical prophetic remedies.',
    focusArea: 'Immune revival, respiratory relief & prophetic sunnah cures',
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'heart-digestion',
    name: 'Heart & Digestion',
    urduName: 'امراضِ قلب و معدہ',
    folderType: 'Cardiovascular & Gastrointestinal Care (ہاضمہ، جگر اور امراضِ قلب)',
    folderTypeUrdu: 'ہاضمہ، جگر و امراضِ قلب',
    badge: 'Internal Health',
    description: 'LiverBoost, Gestrocare syrups, digestive enzyme formulas, and natural heart circulation tonics.',
    focusArea: 'Fatty liver, acidity, cholesterol, gastric relief & vascular circulation',
    imageUrl: '/products/LiverBoost.jpeg'
  },
  {
    id: 'immunity-wellness',
    name: 'Immunity & Daily Wellness',
    urduName: 'قوتِ مدافعت و عمومی صحت',
    folderType: 'Immune Defense & Vitality Restoration (قوتِ مدافعت و بحالیِ توانائی)',
    folderTypeUrdu: 'قوتِ مدافعت و بحالیِ توانائی',
    badge: 'Vitality Tonic',
    description: 'Herbal multivitamins, natural stamina tonics, and restorative compounds for daily energy and physical vitality.',
    focusArea: 'Daily stamina, physical weakness, fatigue & natural immune defense',
    imageUrl: '/products/jawahri.jpeg'
  },
  {
    id: 'joint-care',
    name: 'Joint Care & Oils',
    urduName: 'جوڑوں کے امراض و روغنیات',
    folderType: 'Musculoskeletal Therapy & Pain Relief (جوڑوں، اعصاب و درد کش روغنیات)',
    folderTypeUrdu: 'جوڑوں، اعصاب و درد کش روغنیات',
    badge: 'Pain Relief',
    description: 'Roghan-e-Balsan, Zafrani oils, and warming herbal liniments for joint flexibility, arthritis, and nerves.',
    focusArea: 'Arthritis, back pain, sciatica, knee stiffness & nerve soothing',
    imageUrl: '/products/zafrani.jpeg'
  },
  {
    id: 'teas-extracts',
    name: 'Herbal Teas & Extracts',
    urduName: 'ہربل چائے و عرقیات',
    folderType: 'Botanical Decoctions & Pure Distillates (خالص عرقیات، ہربل قہوہ و جوشاندہ)',
    folderTypeUrdu: 'خالص عرقیات و ہربل قہوہ',
    badge: 'Pure Extracts',
    description: 'SlimAura botanical teas, detox infusions, and traditionally hydro-distilled pure botanical essences.',
    focusArea: 'Weight management, metabolic detox & deep organic cleansing',
    imageUrl: '/products/SlimAura.jpeg'
  }
];

export const INITIAL_BLOGS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'The Miraculous Healing Powers of Kalonji (Black Seed) in Sunnah & Science',
    titleUrdu: 'کلونجی کے طبی فوائد اور نبوی تعالیم',
    excerpt: 'Explore why Nigella Sativa is hailed as a divine cure, supported by both Islamic traditions and modern clinical research.',
    content: `Kalonji (Nigella Sativa) holds a prominent position in Islamic Tib-e-Nabvi. Hadith collections highlight its virtues as containing a remedy for every ailment except old age and death.

Modern pharmacological research has identified Thymoquinone as the primary bioactive constituent in black seeds. Thymoquinone possesses potent anti-inflammatory, antioxidant, immunomodulatory, and bronchodilator qualities.

### Key Benefits:
1. **Immune Enhancement**: Stimulates T-cell production and antibody activity.
2. **Respiratory Health**: Relieves asthma symptoms, seasonal allergies, and bronchial constriction.
3. **Blood Sugar Regulation**: Assists insulin sensitivity and glucose metabolism.
4. **Digestive Comfort**: Soothes gastric ulcers and liver toxicity.

At **RafaiShifa**, we ensure that our Kalonji Oil is cold-extracted without thermal degradation, maintaining 100% natural potency.`,
    category: 'Tib-e-Nabvi',
    author: 'Hakeem Muhammad Tariq',
    authorRole: 'Chief Physician (Unani Specialist)',
    date: 'August 2, 2026',
    readTime: '5 min read',
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    tags: ['Kalonji', 'Tib-e-Nabvi', 'Immunity', 'Herbal Science']
  },
  {
    id: 'blog-2',
    title: 'Understanding Temperament (Mizaj) in Unani Medicine for Personalized Health',
    titleUrdu: 'مزاج شناسی اور یونانی طب میں اس کی اہمیت',
    excerpt: 'Learn how identifying your unique Mizaj (Hot, Cold, Moist, Dry) can guide your diet, lifestyle, and herbal remedies.',
    content: `In Unani Tib, every human organism possesses a unique temperament known as **Mizaj**. Disease arises when internal humors (Dam, Balgham, Safra, Sauda) fall out of equilibrium due to diet, emotional stress, or environmental shifts.

### The Four Core Temperaments:
- **Damwi (Sanguine - Hot & Moist)**: Energetic, good circulation, prone to blood heat.
- **Balghami (Phlegmatic - Cold & Moist)**: Calm, slow metabolism, prone to chest congestion.
- **Safrawi (Choleric - Hot & Dry)**: Quick-tempered, sharp digestion, prone to acidity and dry skin.
- **Saudawi (Melancholic - Cold & Dry)**: Analytical, thoughtful, prone to insomnia and joint stiffness.

Knowing your Mizaj allows our Hakeems at RafaiShifa to prescribe the exact opposing herbal formula to restore equilibrium naturally.`,
    category: 'Unani Philosophy',
    author: 'Dr. Ayesha Al-Hashemi',
    authorRole: 'Unani Research Advisor',
    date: 'July 28, 2026',
    readTime: '7 min read',
    imageUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80',
    tags: ['Mizaj', 'Unani Philosophy', 'Wellness', 'Holistic Health']
  },
  {
    id: 'blog-3',
    title: 'Natural Remedies for Joint Pain, Backache, and Nerve Inflammation',
    titleUrdu: 'جوڑوں اور اعصاب کے درد کا جڑی بوٹیوں سے علاج',
    excerpt: 'How prophetic oils like Balsan, Myrrh, and Olive Oil combined with herbal pastes relieve stubborn arthritic aches.',
    content: `Joint stiffness and sciatica are frequently attributed to cold humor accumulation in deep synovial tissue. Synthetic analgesics often mask symptoms while irritating the gastric lining. Unani medicine uses warming topical herbal oils and internal restorative Majoons.

### Effective Natural Strategy:
1. **Topical Balsan & Kalonji Warm Oil Massage**: Gently stimulates capillary circulation and dissipates localized swelling.
2. **Internal Turmeric & Ginger Decoction**: Reduces inflammatory cytokines safely.
3. **Avoid Cold Foods**: Minimize chilled drinks and heavy dairy that increase Balgham humor.

Discover our specially prepared **Roghan-e-Balsan** at RafaiShifa for long-lasting joint comfort.`,
    category: 'Herbal Remedies',
    author: 'Hakeem Imran Khan',
    authorRole: 'Senior Herbalist',
    date: 'July 15, 2026',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    tags: ['Joint Pain', 'Roghan Balsan', 'Arthritis', 'Natural Healing']
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'team-mohsin',
    name: 'Dr. Hakeem Hafiz Mohsin Ali',
    title: 'Chief Unani & Homeopathic Physician',
    qualification: 'DHMS, DUMS, Fazil-e-Tibb, Gold Medalist',
    credentialsList: [
      'DHMS (Diploma in Homeopathic Medical Sciences)',
      'DUMS (Diploma in Unani Medical Sciences)',
      'Fazil-e-Tibb',
      'Gold Medalist',
      'National Councillor – Islamabad',
      'National Council for Tibb (NCT) Reg No: QH-30989-A',
      'Punjab Healthcare Commission (PHC) Reg No: R-21465'
    ],
    experience: '25+ Years of Professional Clinical Experience',
    specialty: 'Liver & Digestive, Chronic Diseases, Men & Women\'s Health, Unani & Homeopathic Medicine',
    specialtiesList: [
      'Liver & Digestive Disorders',
      'Chronic Diseases',
      'Men & Women\'s Health',
      'Lifestyle Disorders',
      'Unani & Homeopathic Medicine'
    ],
    bio: 'Dr. Hakeem Hafiz Mohsin Ali is a highly experienced Unani and Homeopathic Physician with over 25 years of clinical practice. He holds DHMS and DUMS qualifications, is a Fazil-e-Tibb, a Gold Medalist, and has served as a National Councillor, Islamabad.\n\nWith a strong commitment to authentic Unani and Homeopathic medicine, he has dedicated his career to providing safe, natural, and evidence-based healthcare. His mission through Rafai Shifa is to combine traditional wisdom with modern healthcare practices, helping patients achieve long-term wellness through trusted herbal and natural treatments.',
    imageUrl: '/products/hakeem-mohsin-ali.jpg',
    isHeadPhysician: true
  },
  {
    id: 'team-2',
    name: 'Dr. Ayesha Al-Hashemi',
    title: 'Head of Herbal Research & Quality',
    qualification: 'M.Phil Phytochemistry, BUMS',
    credentialsList: [
      'M.Phil Phytochemistry',
      'BUMS (Bachelor of Unani Medicine & Surgery)',
      'Botanical Analytics Lead'
    ],
    experience: '15+ Years Research & Botanical Analytics',
    specialty: 'Botanical Standardization, Saffron & Honey Testing, Clinical Safety',
    specialtiesList: [
      'Botanical Standardization',
      'Saffron & Honey Purity Testing',
      'Clinical Herbal Safety'
    ],
    bio: 'Oversees rigorous quality control at RafaiShifa. Ensures every herb and compound passes heavy metal tests, purity verifications, and cold-extraction standard protocols.',
    imageUrl: ''
  },
  {
    id: 'team-3',
    name: 'Hakeem Imran Khan',
    title: 'Senior Unani Consultant',
    qualification: 'D.U.M.S, Specialist in Prophetic Medicine',
    credentialsList: [
      'D.U.M.S (Unani Medicine)',
      'Specialist in Prophetic Medicine (Tib-e-Nabvi)'
    ],
    experience: '18+ Years Clinical Practice',
    specialty: 'Joint Care, Nerve Rehabilitation, Respiratory Care',
    specialtiesList: [
      'Joint Care & Arthritis Remedies',
      'Nerve Rehabilitation',
      'Respiratory & Chest Care'
    ],
    bio: 'Specializes in pain management, arthritis therapies, and herbal oil extractions. Passionate about spreading authentic Tib-e-Nabvi knowledge to global households.',
    imageUrl: ''
  }
];

export const FAQS: FAQItem[] = [
  {
    question: 'Are RafaiShifa medicines 100% natural and free from side effects?',
    answer: 'Yes! All RafaiShifa products are prepared from pure botanical extracts, natural Sidr honey, minerals, and cold-pressed oils. We strictly exclude synthetic steroids, chemical preservatives, and artificial additives.',
    category: 'Product Quality'
  },
  {
    question: 'How do I know which product suits my condition or Mizaj?',
    answer: 'You can read detailed dosage and benefit breakdowns on each product page or send a direct consultation message through our Help Page. Our qualified Hakeems will guide you.',
    category: 'Usage & Guidance'
  },
  {
    question: 'What are the delivery times and payment methods?',
    answer: 'We deliver nationwide within 2-4 business days. Payment methods include Cash on Delivery (COD), JazzCash, EasyPaisa, and Direct Bank Transfer.',
    category: 'Shipping & Payment'
  },
  {
    question: 'Can I take Unani herbal remedies alongside conventional medicines?',
    answer: 'In most cases yes, provided you maintain a 1 to 2-hour interval between taking allopathic and herbal formulas. Always consult our expert Hakeems if you are on prescribed blood thinners or chronic medication.',
    category: 'Medical Advice'
  }
];
