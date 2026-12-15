/* ==========================================================================
   AsfawLab — site data

   This is the one file to edit when something changes:
     metrics        citation numbers shown on the PI and Publications pages
     publications   every paper, chapter, patent, dataset and thesis
     projects       funded projects (Research page, PI page)
     officeHours    weekly windows and meeting tracks (Office hours page)
     people, pages  what the site search can find

   Titles and findings may contain <sub>, <sup> and <i>. Everything else is
   plain text. Use null for a number you do not have.
   ========================================================================== */
window.LAB = {
  pi: {
    name: "Habtom Desta Asfaw",
    cite: "H. D. Asfaw",
    email: "habtom.desta.asfaw@kemi.uu.se"
  },

  /* Google Scholar profile q4HODlIAAAAJ. Update the snapshot label with the numbers. */
  metrics: {
    source: "Google Scholar",
    snapshot: "December 2026",
    citations: 1107,
    citationsSince2021: 852,
    hIndex: 21,
    hIndexSince2021: 16,
    i10: 25,
    i10Since2021: 20,
    orcidWorks: 32,
    divaRecords: 41,
    citationsByYear: [
      [2014, 8], [2015, 19], [2016, 30], [2017, 28], [2018, 38], [2019, 68], [2020, 48],
      [2021, 60], [2022, 73], [2023, 120], [2024, 166], [2025, 213], [2026, 215]
    ]
  },

  themes: {
    biomass: "Biomass and hard carbon",
    processing: "Processing and bio-graphite",
    graphite: "Graphite and dual-ion",
    porous: "Porous carbons and 3D foams",
    oxides: "Oxides and alloy anodes"
  },

  /* The three working ions. Colours live in site.css (--li, --na, --k). */
  ions: {
    Li: { z: 3, name: "Lithium" },
    Na: { z: 11, name: "Sodium" },
    K: { z: 19, name: "Potassium" }
  },

  kinds: {
    article: "Journal article",
    review: "Review article",
    conference: "Conference paper",
    chapter: "Book chapter",
    patent: "Patent application",
    dataset: "Open dataset",
    thesis: "Doctoral thesis"
  },

  /* ------------------------------------------------------------------------
     Publications, newest first.
     kind      article | review | conference | chapter | patent | dataset | thesis
     themes    keys of `themes` above
     ions      "Li", "Na", "K" — only where the title or finding says so
     lines     research lines on the Research page that list this work:
               data-driven | processing | upcycling | modelling | graphite
     cites     Google Scholar count, or null when not recorded
     featured  shown under "Selected works" on the PI page
     ------------------------------------------------------------------------ */
  publications: [
    {
      id: "jin2026induction", year: 2026, kind: "article",
      title: "Energy-Efficient Induction Carbonization: Tailoring Pore Structures in Hard Carbon Anodes Toward Enhanced Electrochemical Performance",
      authors: ["Y. Jin", "M. Sun", "Z. Shi", "D. P. S. Thanaweera Achchige", "H. Liu", "H. Yang", "Y. Subasi", "R. Gond", "Y. Wang", "H. D. Asfaw", "Y. Tian", "M. Baumann", "M. Weil", "Y. Yao", "H. Yang", "R. Younesi", "P. G. Jönsson", "W. Yang", "T. Han"],
      journal: "Carbon Energy", pages: "e70243", doi: "10.1002/cey2.70243",
      cites: null, oa: true, featured: true,
      themes: ["biomass", "processing"], ions: ["Na"], lines: ["processing"],
      finding: "Induction heating raises the closed-to-open pore ratio 266-fold (0.32 to 85.18), giving 95.0 % initial Coulombic efficiency against 84.4 %, a plateau capacity above 260 mAh/g (77.6 % of the total), about 60 % lower energy use and about 35 % lower global warming potential in life-cycle assessment."
    },
    {
      id: "asfaw2026zenodo", year: 2026, kind: "dataset",
      title: "Enhanced Sodium-ion Storage Characteristics of Hard Carbon derived from Solvent-fractionated Softwood Kraft Lignin (open dataset and Python notebooks)",
      authors: ["H. D. Asfaw", "A. Mukherjee", "O. Hosseinaei", "J. Hedman", "M. Terban"],
      publisher: "Zenodo", note: "Version 1, CC BY 4.0. CARAMEL grant P2022-00559", doi: "10.5281/zenodo.23442031",
      cites: null, oa: true, featured: true,
      themes: ["biomass", "processing"], ions: ["Na"], lines: ["data-driven", "upcycling"],
      finding: "Open experimental data for kraft-lignin hard carbon anodes, with the notebooks Raman-spectra-deconvolution.ipynb and SEM_Particle_Analysis.ipynb. Accompanies a manuscript submitted to ChemComm in October 2026."
    },
    {
      id: "hosseinaei2025patent", year: 2025, kind: "patent",
      title: "A dry method for preparing hard carbons from lignin",
      authors: ["O. Hosseinaei", "H. D. Asfaw"],
      number: "SE 2550458-0", note: "Swedish patent application", status: "pending",
      cites: null,
      themes: ["biomass", "processing"], ions: ["Na"], lines: ["processing", "upcycling"],
      finding: "A solvent-free, dry processing route for making lignin-derived hard carbon negative electrodes for sodium-ion batteries."
    },
    {
      id: "jin2025biooil", year: 2025, kind: "article",
      title: "Development of biomass pyrolysis bio-oil as a renewable surface engineering agent for bio-based hard carbon production",
      authors: ["Y. Jin", "H. Liu", "H. Yang", "D. P. S. Thanaweera Achchige", "Y. Subasi", "R. Gond", "Y. Wang", "H. D. Asfaw", "S. Chen", "Z. Shi", "T. Han", "M. Baumann", "N. von der Assen", "M. Weil", "R. Younesi", "P. G. Jönsson", "W. Yang"],
      journal: "Journal of Power Sources", vol: "641", pages: "236824", doi: "10.1016/j.jpowsour.2025.236824",
      cites: 8, featured: true,
      themes: ["biomass", "processing"], ions: ["Na"], lines: ["processing"],
      finding: "Sealing the surface with pyrolysis bio-oil cuts BET surface area by 67.9 % (28 to 9 m²/g), raises the closed-to-open pore ratio from 0.33 to 6.7, lowers the Raman I<sub>D</sub>/I<sub>G</sub> ratio from 1.86 to 1.59 and lifts initial Coulombic efficiency to 89.9 %."
    },
    {
      id: "shi2024biographite", year: 2024, kind: "article",
      title: "Bio-based anode material production for lithium-ion batteries through catalytic graphitization of biochar: the deployment of hybrid catalysts",
      authors: ["Z. Shi", "Y. Jin", "T. Han", "H. Yang", "R. Gond", "Y. Subasi", "H. D. Asfaw", "R. Younesi", "P. G. Jönsson", "W. Yang"],
      journal: "Scientific Reports", vol: "14", issue: "1", pages: "3966", doi: "10.1038/s41598-024-54509-8",
      cites: 55, featured: true,
      themes: ["biomass", "processing", "graphite"], ions: ["Li"], lines: ["processing", "graphite"],
      finding: "A trimetallic Ni–Fe–Mn (1:1:1) catalyst on Envigas biochar at 1300 °C reaches 89.28 % graphitization (d<sub>002</sub> = 0.3363 nm), 293 mAh/g reversible capacity and more than 98 % capacity retention."
    },
    {
      id: "asfaw2024ssdibs", year: 2024, kind: "review",
      title: "Charting the course to solid-state dual-ion batteries",
      authors: ["H. D. Asfaw", "A. Kotronia", "N. Garcia-Araez", "K. Edström", "D. Brandell"],
      journal: "Carbon Energy", vol: "6", issue: "3", pages: "e425", doi: "10.1002/cey2.425",
      cites: 29, featured: true,
      themes: ["graphite"], ions: [], lines: ["graphite"],
      finding: "A roadmap for solid-state dual-ion batteries: anion intercalation into graphite at high voltage, concentrated and ionic-liquid electrolytes, and polymer and ionogel interfaces."
    },
    {
      id: "hassan2023raman", year: 2023, kind: "article",
      title: "Monitoring self-discharge in a dual-ion battery using in situ Raman spectro-electrochemistry",
      authors: ["I. Y. Hassan", "W. W. A. van Ekeren", "A. Kotronia", "M. Hahlin", "H. D. Asfaw"],
      journal: "Materials Research Express", vol: "10", issue: "11", pages: "115506", doi: "10.1088/2053-1591/ad0af2",
      cites: null,
      themes: ["graphite"], ions: ["Li"], lines: ["graphite"],
      finding: "Follows FSI<sup>−</sup> de-intercalation staging and gas evolution in 4 M LiFSI/EMC in real time, and shows that only dilute graphite intercalation stages (stage IV and above) stay stable at open circuit."
    },
    {
      id: "kotronia2023additives", year: 2023, kind: "article",
      title: "Evaluating electrolyte additives in dual-ion batteries: Overcoming common pitfalls",
      authors: ["A. Kotronia", "H. D. Asfaw", "K. Edström"],
      journal: "Electrochimica Acta", vol: "459", pages: "142517", doi: "10.1016/j.electacta.2023.142517",
      cites: null,
      themes: ["graphite"], ions: ["Li"], lines: ["graphite"],
      finding: "Shows how crosstalk from lithium-metal counter electrodes distorts additive screening in graphite dual-ion batteries, and sets out reliable LTO–graphite test protocols."
    },
    {
      id: "asfaw2023supercap", year: 2023, kind: "article",
      title: "Electrochemical performance of supercapacitor electrodes based on carbon aerogel-reinforced spread tow carbon fiber fabrics",
      authors: ["H. D. Asfaw", "A. Kucernak", "E. S. Greenhalgh", "M. S. P. Shaffer"],
      journal: "Composites Science and Technology", vol: "238", pages: "110042", doi: "10.1016/j.compscitech.2023.110042",
      cites: 62, featured: true,
      themes: ["porous"], ions: [], lines: ["upcycling"],
      finding: "Less than 30 wt% monolithic carbon aerogel raises the fabric’s BET surface area above 230 m²/g (0.35 cm³/g pore volume), giving 3–5 F/g, 2.64 Wh/kg and 0.44 kW/kg in structural supercapacitors."
    },
    {
      id: "kotronia2023binders", year: 2023, kind: "article",
      title: "Impact of Binders on Self-Discharge in Graphite Dual-Ion Batteries",
      authors: ["A. Kotronia", "W. W. A. van Ekeren", "H. D. Asfaw", "K. Edström"],
      journal: "Electrochemistry Communications", vol: "146", pages: "107424", doi: "10.1016/j.elecom.2022.107424",
      cites: 26,
      themes: ["graphite"], ions: ["Li"], lines: ["graphite"],
      finding: "In natural-graphite cells with 4 M LiFSI/DMC, PVdF-HFP retains 50 % of its capacity (4.72 V) after 24 h at open circuit against 12 % (4.28 V) for CMC, while CMC delivers 72 against 53 mAh/g at 500 mA/g."
    },
    {
      id: "jin2023processes", year: 2023, kind: "review",
      title: "From Waste Biomass to Hard Carbon Anodes: Predicting the Relationship between Biomass Processing Parameters and Performance of Hard Carbons in Sodium-Ion Batteries",
      authors: ["Y. Jin", "Z. Shi", "T. Han", "H. Yang", "H. D. Asfaw", "R. Gond", "R. Younesi", "P. G. Jönsson", "W. Yang"],
      journal: "Processes", vol: "11", issue: "3", pages: "764", doi: "10.3390/pr11030764",
      cites: 51, oa: true, featured: true,
      themes: ["biomass"], ions: ["Na"], lines: ["data-driven"],
      finding: "A meta-analysis across forestry, agricultural and industrial waste feedstocks that places the best carbonization window at 1200–1400 °C for more than 300 mAh/g and more than 80 % initial Coulombic efficiency."
    },
    {
      id: "hakim2023oxide", year: 2023, kind: "article",
      title: "Development of P2 or P2/P3 cathode materials for sodium-ion batteries by controlling the Ni and Mn contents in Na<sub>0.7</sub>Co<sub>x</sub>Mn<sub>y</sub>Ni<sub>z</sub>O<sub>2</sub> layered oxide",
      authors: ["C. Hakim", "H. D. Asfaw", "R. Younesi", "D. Brandell", "K. Edström", "I. Saadoune"],
      journal: "Electrochimica Acta", vol: "438", pages: "141540", doi: "10.1016/j.electacta.2022.141540",
      cites: 36,
      themes: ["oxides"], ions: ["Na"], lines: ["modelling"],
      finding: "Ni/Mn stoichiometry sets whether the layered oxide forms a P2 or a mixed P2/P3 phase, trading about 120 mAh/g in Ni-rich compositions against 100-cycle stability in Mn-rich ones."
    },
    {
      id: "asfaw2022cork", year: 2022, kind: "article",
      title: "Bio-derived hard carbon nanosheets with high rate sodium-ion storage characteristics",
      authors: ["H. D. Asfaw", "R. Gond", "A. Kotronia", "C.-W. Tai", "R. Younesi"],
      journal: "Sustainable Materials and Technologies", vol: "32", pages: "e00407", doi: "10.1016/j.susmat.2022.e00407",
      cites: 84, featured: true,
      themes: ["biomass", "processing"], ions: ["Na"], lines: ["processing", "upcycling"],
      finding: "Cork bark stabilized in air at 300 °C and carbonized at 1500 °C has a BET surface area of 20 m²/g (down from about 55) and gives 88 % initial Coulombic efficiency, 276 mAh/g at 20 mA/g, 237–242 mAh/g at 1 A/g, and 152 mAh/g at about 90 % efficiency in full cells with Prussian white."
    },
    {
      id: "asfaw2022kdib", year: 2022, kind: "article",
      title: "A polymeric cathode-electrolyte interface enhances the performance of MoS<sub>2</sub>-graphite potassium dual-ion intercalation battery",
      authors: ["H. D. Asfaw", "A. Kotronia"],
      journal: "Cell Reports Physical Science", vol: "3", issue: "1", pages: "100693", doi: "10.1016/j.xcrp.2021.100693",
      cites: 29,
      themes: ["graphite"], ions: ["K"], lines: ["graphite"],
      finding: "Triallyl phosphate in 6 m KTFSI/DMC forms a polymeric cathode–electrolyte interphase on natural graphite in situ, lifting Coulombic efficiency from below 90 % to 97–99 % (40–80 mAh/g at 3.7 V)."
    },
    {
      id: "kotronia2022ionogel", year: 2022, kind: "article",
      title: "Ternary Ionogel Electrolytes Enable Quasi-Solid-State Potassium Dual-Ion Intercalation Batteries",
      authors: ["A. Kotronia", "K. Edström", "D. Brandell", "H. D. Asfaw"],
      journal: "Advanced Energy and Sustainability Research", vol: "3", issue: "1", pages: "2100122", doi: "10.1002/aesr.202100122",
      cites: null,
      themes: ["graphite"], ions: ["K"], lines: ["graphite"],
      finding: "A 30:28:42 ternary ionogel of KFSI, Pyr<sub>14</sub>FSI and pDDA-TFSI is stable above 200 °C, conducts 0.1–1.0 mS/cm and gives 90–100 % Coulombic efficiency in quasi-solid MoS<sub>2</sub>–graphite cells."
    },
    {
      id: "valvo2021chapter", year: 2021, kind: "chapter",
      title: "Chapter 3 – Impact of nanomaterials on Li-ion battery anodes",
      authors: ["M. Valvo", "H. D. Asfaw", "D. O. Ojwang"],
      book: "Nanomaterials for Electrochemical Energy Storage", series: "Frontiers of Nanoscience, vol. 19",
      editors: "R. Raccichini and U. Ulissi", publisher: "Elsevier", pages: "55–98", doi: "10.1016/B978-0-12-821434-3.00004-1",
      cites: null, featured: true,
      themes: ["porous", "oxides"], ions: ["Li"], lines: [],
      finding: "An invited chapter on nanostructured carbon, alloy and transition-metal-oxide anodes for lithium-ion batteries."
    },
    {
      id: "gond2021lignosulfonate", year: 2021, kind: "article",
      title: "A Lignosulfonate Binder for Hard Carbon Anodes in Sodium-Ion Batteries: A Comparative Study",
      authors: ["R. Gond", "H. D. Asfaw", "O. Hosseinaei", "K. Edström", "R. Younesi", "A. J. Naylor"],
      journal: "ACS Sustainable Chemistry & Engineering", vol: "9", issue: "37", pages: "12708–12717", doi: "10.1021/acssuschemeng.1c05263",
      cites: 69,
      themes: ["biomass", "porous"], ions: ["Na"], lines: ["upcycling"],
      finding: "Sodium lignosulfonate, a water-soluble and fluorine-free pulp by-product, works as a binder: 284 mAh/g at cycle 10, and 149–158 mAh/g in full cells with Prussian white with less than 5 % fade over cycles 2–40."
    },
    {
      id: "tesfamhret2021sb", year: 2021, kind: "article",
      title: "Revealing capacity fading in Sb-based anodes using symmetric sodium-ion cells",
      authors: ["Y. Tesfamhret", "M. Carboni", "H. D. Asfaw", "J. Kullgren", "R. Younesi"],
      journal: "Journal of Physics: Materials", vol: "4", issue: "2", pages: "024007", doi: "10.1088/2515-7639/abebe9",
      cites: null,
      themes: ["oxides"], ions: ["Na"], lines: ["modelling"],
      finding: "Symmetric cells isolate the capacity fade and interfacial resistance growth that belong to antimony-based anodes themselves."
    },
    {
      id: "kotronia2021hce", year: 2021, kind: "article",
      title: "Nature of the Cathode–Electrolyte Interface in Highly Concentrated Electrolytes Used in Graphite Dual-Ion Batteries",
      authors: ["A. Kotronia", "H. D. Asfaw", "C.-W. Tai", "M. Hahlin", "D. Brandell", "K. Edström"],
      journal: "ACS Applied Materials & Interfaces", vol: "13", issue: "3", pages: "3867–3880", doi: "10.1021/acsami.0c18586",
      cites: 95, featured: true,
      themes: ["graphite"], ions: ["Li"], lines: ["graphite"],
      finding: "XPS, TEM and Raman show that 4 M LiFSI and LiTFSI electrolytes avoid the thick decomposition layers that form on graphite in LiPF<sub>6</sub>, giving 80–100 mAh/g at more than 90 % Coulombic efficiency (below 70 % in LiPF<sub>6</sub>)."
    },
    {
      id: "asfaw2020polyphenols", year: 2020, kind: "article",
      title: "Facile synthesis of hard carbon microspheres from polyphenols for sodium-ion batteries: insight into local structure and interfacial kinetics",
      authors: ["H. D. Asfaw", "C.-W. Tai", "M. Valvo", "R. Younesi"],
      journal: "Materials Today Energy", vol: "18", pages: "100505", doi: "10.1016/j.mtener.2020.100505",
      cites: 93, featured: true,
      themes: ["biomass", "processing"], ions: ["Na"], lines: ["processing", "modelling"],
      finding: "Acid-catalysed polyphenol microspheres of about 1.3 µm, carbonized at 1500 °C, deliver 300–340 mAh/g at 10 mA/g with 85–89 % initial Coulombic efficiency. Cited in industrial battery patents."
    },
    {
      id: "kotronia2020foams", year: 2020, kind: "article",
      title: "Catalytically graphitized freestanding carbon foams for 3D Li-ion microbatteries",
      authors: ["A. Kotronia", "H. D. Asfaw", "C.-W. Tai", "K. Edström", "D. Brandell"],
      journal: "Journal of Power Sources Advances", vol: "1", pages: "100002", doi: "10.1016/j.powera.2020.100002",
      cites: null,
      themes: ["porous", "processing"], ions: ["Li"], lines: [],
      finding: "Catalytic graphitization turns monolithic emulsion-templated carbon foams into free-standing graphitic electrodes for 3D microbatteries with higher reversible lithium capacity."
    },
    {
      id: "hakim2019pdoped", year: 2019, kind: "conference",
      title: "P-doped Hard Carbon as Anode Material for Sodium-ion Batteries",
      authors: ["C. Hakim", "H. D. Asfaw", "M. Dahbi", "D. Brandell", "K. Edström", "R. Younesi", "I. Saadoune"],
      book: "2019 7th International Renewable and Sustainable Energy Conference (IRSEC)", publisher: "IEEE", place: "Agadir, Morocco", pages: "1–3", doi: "10.1109/IRSEC48032.2019.9078196",
      cites: null,
      themes: ["biomass"], ions: ["Na"], lines: [],
      finding: "Explores phosphorus doping to widen the interlayer spacing and tune sodium storage in hard carbon anodes."
    },
    {
      id: "asfaw2019tailoring", year: 2019, kind: "article",
      title: "Tailoring the Microstructure and Electrochemical Performance of 3D Micro-battery Electrodes Based on Carbon Foams",
      authors: ["H. D. Asfaw", "A. Kotronia", "C.-W. Tai", "L. Nyholm", "K. Edström"],
      journal: "Energy Technology", vol: "7", pages: "1900797", doi: "10.1002/ente.201900797",
      cites: null,
      themes: ["porous"], ions: [], lines: [],
      finding: "Relates pore architecture, strut wall thickness and graphitic order in carbon foams to rate and areal capacity in 3D microbattery electrodes."
    },
    {
      id: "priimagi2018modeling", year: 2018, kind: "article",
      title: "Modeling 3D-microbatteries based on carbon foams",
      authors: ["P. Priimägi", "H. D. Asfaw", "S. Srivastav", "H. Kasemägi", "A. Aabloo", "D. Brandell", "V. Zadin"],
      journal: "Electrochimica Acta", vol: "281", pages: "665–675", doi: "10.1016/j.electacta.2018.05.179",
      cites: null,
      themes: ["porous"], ions: [], lines: ["modelling"],
      finding: "Finite-element simulations of bicontinuous carbon-foam 3D microbatteries that map ion transport and the uniformity of current density."
    },
    {
      id: "doubaji2018p2", year: 2018, kind: "article",
      title: "On the P2-Na<sub>x</sub>Co<sub>1−y</sub>(Mn<sub>2/3</sub>Ni<sub>1/3</sub>)<sub>y</sub>O<sub>2</sub> Cathode Materials for Sodium-Ion Batteries: Synthesis, Electrochemical Performance, and Redox Processes Occurring during Electrochemical Cycling",
      authors: ["S. Doubaji", "L. Ma", "H. D. Asfaw", "I. Izanzar", "R. Xu", "J. Alami", "J. Lu", "T. Wu", "K. Amine", "K. Edström", "I. Saadoune"],
      journal: "ACS Applied Materials & Interfaces", vol: "10", issue: "1", pages: "488–501", doi: "10.1021/acsami.7b13472",
      cites: null,
      themes: ["oxides"], ions: ["Na"], lines: ["modelling"],
      finding: "Resolves transition-metal and oxygen redox and the structural changes during sodium extraction and insertion in P2-type Co–Mn–Ni layered oxides."
    },
    {
      id: "sun2018polycarbonate", year: 2018, kind: "article",
      title: "Toward Solid-State 3D-Microbatteries Using Functionalized Polycarbonate-Based Polymer Electrolytes",
      authors: ["B. Sun", "H. D. Asfaw", "D. Rehnlund", "J. Mindemark", "L. Nyholm", "K. Edström", "D. Brandell"],
      journal: "ACS Applied Materials & Interfaces", vol: "10", issue: "3", pages: "2407–2413", doi: "10.1021/acsami.7b13788",
      cites: 38,
      themes: ["porous"], ions: [], lines: [],
      finding: "Functionalized polycarbonate solid polymer electrolytes infiltrate 3D microbattery electrode scaffolds conformally."
    },
    {
      id: "asfaw2017nbo2", year: 2017, kind: "article",
      title: "Over-Stoichiometric NbO<sub>2</sub> Nanoparticles for a High Energy and Power Density Lithium Microbattery",
      authors: ["H. D. Asfaw", "C.-W. Tai", "L. Nyholm", "K. Edström"],
      journal: "ChemNanoMat", vol: "3", issue: "9", pages: "646–655", doi: "10.1002/cnma.201700141",
      cites: null,
      themes: ["oxides"], ions: ["Li"], lines: [],
      finding: "Surface-oxidized, over-stoichiometric NbO<sub>2</sub> nanoparticle electrodes with high energy and power density for lithium microbatteries."
    },
    {
      id: "asfaw2017thesis", year: 2017, kind: "thesis",
      title: "Multifunctional Carbon Foams by Emulsion Templating: Synthesis, Microstructure, and 3D Li-ion Microbatteries",
      authors: ["H. D. Asfaw"],
      school: "Uppsala University", series: "Digital Comprehensive Summaries of Uppsala Dissertations from the Faculty of Science and Technology, no. 1469",
      isbn: "978-91-554-9799-6", url: "https://www.diva-portal.org/smash/record.jsf?pid=diva2:1065386",
      cites: null, oa: true, featured: true,
      themes: ["porous", "oxides"], ions: ["Li"], lines: [],
      finding: "Doctoral dissertation built on six peer-reviewed papers on emulsion-templated carbon foams and free-standing oxide composite electrodes for 3D microbatteries."
    },
    {
      id: "etman2016v2o5", year: 2016, kind: "article",
      title: "A one-step water based strategy for synthesizing hydrated vanadium pentoxide nanosheets from VO<sub>2</sub>(B) as free-standing electrodes for lithium battery applications",
      authors: ["A. S. Etman", "H. D. Asfaw", "N. Yuan", "J. Li", "Z. Zhou", "F. Peng", "I. Persson", "X. Zou", "T. Gustafsson", "K. Edström", "J. Sun"],
      journal: "Journal of Materials Chemistry A", vol: "4", issue: "46", pages: "17988–18001", doi: "10.1039/C6TA06571F",
      cites: 43,
      themes: ["oxides"], ions: ["Li"], lines: [],
      finding: "One-step aqueous exfoliation of VO<sub>2</sub>(B) gives hydrated V<sub>2</sub>O<sub>5</sub> nanosheet dispersions that are cast into free-standing lithium-ion cathode films."
    },
    {
      id: "ma2016silicon", year: 2016, kind: "article",
      title: "Encasing Si particles within a versatile TiO<sub>2−x</sub>F<sub>x</sub> layer as an extremely reversible anode for high energy-density lithium-ion battery",
      authors: ["Y. Ma", "H. D. Asfaw", "C. Liu", "B. Wei", "K. Edström"],
      journal: "Nano Energy", vol: "30", pages: "745–755", doi: "10.1016/j.nanoen.2016.09.026",
      cites: 37,
      themes: ["oxides"], ions: ["Li"], lines: [],
      finding: "A fluorinated titania (TiO<sub>2−x</sub>F<sub>x</sub>) shell buffers the volume change of silicon and stabilizes cycling in high-energy lithium-ion anodes."
    },
    {
      id: "asfaw2016sulfonation", year: 2016, kind: "article",
      title: "Boosting the Thermal Stability of Emulsion-Templated Polymers via Sulfonation: An Efficient Synthetic Route to Hierarchically Porous Carbon Foams",
      authors: ["H. D. Asfaw", "R. Younesi", "M. Valvo", "J. Maibach", "J. Ångström", "C.-W. Tai", "Z. Bacsik", "M. Sahlberg", "L. Nyholm", "K. Edström"],
      journal: "ChemistrySelect", vol: "1", issue: "4", pages: "784–792", doi: "10.1002/slct.201600139",
      cites: 27,
      themes: ["porous", "processing"], ions: [], lines: [],
      finding: "Sulfonation stabilizes emulsion-templated (polyHIPE) polymers thermally, giving hierarchically porous carbon foams in high yield on pyrolysis."
    },
    {
      id: "ma2015sno2", year: 2015, kind: "article",
      title: "Three-dimensional carbon foam supported tin oxide nanocrystallites with tunable size range: Sulfonate anchoring synthesis and high rate lithium storage properties",
      authors: ["Y. Ma", "H. D. Asfaw", "K. Edström"],
      journal: "Journal of Power Sources", vol: "294", pages: "208–215", doi: "10.1016/j.jpowsour.2015.06.060",
      cites: 33,
      themes: ["porous", "oxides"], ions: ["Li"], lines: [],
      finding: "Sulfonate anchoring controls how SnO<sub>2</sub> nanocrystallites nucleate on 3D porous carbon foams for high-rate lithium storage."
    },
    {
      id: "ma2015freestanding", year: 2015, kind: "article",
      title: "A General Method to Fabricate Free-Standing Electrodes: Sulfonate Directed Synthesis and their Li<sup>+</sup> Storage Properties",
      authors: ["Y. Ma", "H. D. Asfaw", "K. Edström"],
      journal: "Chemistry of Materials", vol: "27", issue: "11", pages: "3957–3965", doi: "10.1021/acs.chemmater.5b00853",
      cites: 30,
      themes: ["porous", "oxides"], ions: ["Li"], lines: [],
      finding: "A general, sulfonate-directed synthesis of binder-free, free-standing 3D composite electrodes."
    },
    {
      id: "asfaw2014lfp", year: 2014, kind: "article",
      title: "Nanosized LiFePO<sub>4</sub>-decorated emulsion-templated carbon foam for 3D micro batteries: a study of structure and electrochemical performance",
      authors: ["H. D. Asfaw", "M. R. Roberts", "C.-W. Tai", "R. Younesi", "M. Valvo", "L. Nyholm", "K. Edström"],
      journal: "Nanoscale", vol: "6", issue: "15", pages: "8804–8813", doi: "10.1039/C4NR01682C",
      cites: 38,
      themes: ["porous", "oxides"], ions: ["Li"], lines: [],
      finding: "A conformal sol–gel coating of nanosized LiFePO<sub>4</sub> on bicontinuous emulsion-templated carbon foam gives high-surface-area cathodes for 3D microbatteries."
    },
    {
      id: "oltean2014micro", year: 2014, kind: "article",
      title: "A Li-Ion Microbattery with 3D Electrodes of Different Geometries",
      authors: ["G. Oltean", "H. D. Asfaw", "L. Nyholm", "K. Edström"],
      journal: "ECS Electrochemistry Letters", vol: "3", issue: "6", pages: "A54–A57", doi: "10.1149/2.003406eel",
      cites: null,
      themes: ["porous"], ions: ["Li"], lines: [],
      finding: "A full lithium-ion microbattery that combines complementary 3D electrode geometries."
    },
    {
      id: "asfaw2013jmca", year: 2013, kind: "article",
      title: "Emulsion-templated bicontinuous carbon network electrodes for use in 3D microstructured batteries",
      authors: ["H. D. Asfaw", "M. R. Roberts", "R. Younesi", "K. Edström"],
      journal: "Journal of Materials Chemistry A", vol: "1", issue: "44", pages: "13750–13758", doi: "10.1039/C3TA12680C",
      cites: 57, cover: true,
      themes: ["porous"], ions: [], lines: [],
      finding: "Monolithic emulsion-templated carbon foam networks (433 m²/g BET) as electrodes for 3D microbatteries. On the journal’s front cover."
    }
  ],

  /* ------------------------------------------------------------------------
     Funded projects. start / end are "YYYY-MM"; end: null means still running;
     leave both out when the dates are not fixed (the project is then listed
     but not drawn on the timeline).
     ------------------------------------------------------------------------ */
  projects: [
    {
      id: "caramel", name: "CARAMEL", title: "Efficient production of hard carbon from modified lignin",
      role: "Principal investigator", funder: "Swedish Energy Agency, Bio+ programme", ref: "P2022-00559",
      amount: "7.53 MSEK for the consortium (about 7.1 MSEK listed in the CV)", start: "2023-01", end: "2026-08", period: "January 2023 to August 2026",
      partners: "Uppsala University, RISE, Altris AB, with Momentum Transfer GmbH",
      url: "https://bioplusportalen.se/project/effektiv-produktion-av-hart-kol-fran-modifierat-lignin/",
      about: "Controlled isolation, solvent fractionation, modification and carbonization routes that turn softwood kraft lignin into commercial-grade sodium-ion battery anodes, with open Python pipelines for Raman and SEM data and synchrotron PDF and SAXS diagnostics."
    },
    {
      id: "base-p7", name: "BASE P7", title: "Carbon Materials in Batteries (BASE phase 2, subproject P7)",
      role: "Subproject coordinator", funder: "Vinnova, Batteries Sweden (BASE)",
      start: "2025-01", end: "2029-12", period: "2025 to 2029",
      partners: "Presented for Uppsala University by H. D. Asfaw and M. Chakraborty",
      url: "https://www.batteriessweden.se/w/bs/research/base-projects-2025-2029",
      about: "A national competence-centre subproject on sustainable natural graphite, bio-derived hard carbon and circular carbon electrodes, alongside BASE P1 (characterization at MAX IV), P2 (recycling and hydrometallurgy at Chalmers) and P3 (modelling at KTH)."
    },
    {
      id: "boras", name: "Residual streams", title: "Resource recovery of industrial residual streams into carbon materials for energy storage",
      role: "External partner", funder: "Sparbanksstiftelsen Sjuhärad",
      start: "2026-04", end: "2028-04", period: "April 2026 to April 2028",
      partners: "Led by the University of Borås (A. Mohsenzadeh), with Uppsala University",
      url: "https://www.hb.se/en/research/research-portal/projects/resource-recovery-of-industrial-residual-streams-into-carbon-materials-for-energy-storage/",
      about: "Pyrolysis and post-treatment of Swedish paper-industry fibre sludge, sawdust, bark and waste wood, mapping how feedstock sets structure in negative electrodes for sodium-ion batteries."
    },
    {
      id: "structure-ml", name: "Structure and ML", title: "Advanced structural analysis and ML/MD of disordered carbon and natural graphite",
      role: "Principal investigator", funder: "Uppsala University, two-year postdoctoral position", ref: "UFV-PA 2026/2862",
      period: "Two years; recruitment closed 26 October 2026",
      partners: "Ångström Laboratory and MAX IV",
      about: "Quantitative structure–electrochemistry relationships across natural graphite, porous carbon and hard carbon, using total X-ray and neutron scattering (PDF), SAXS/SANS at MAX IV, Raman and XPS, molecular dynamics and machine learning."
    },
    {
      id: "kth", name: "Fossil-free graphite", title: "Fossil-free graphite and induction-heated biomass hard carbon",
      role: "Co-investigator", funder: "Swedish Energy Agency (2021-00048) and Vinnova (2021-03735)",
      period: "Papers in 2023, 2024, 2025 and 2026",
      partners: "KTH Royal Institute of Technology, Uppsala University, Envigas AB",
      about: "A joint materials and thermochemical engineering programme with KTH: hybrid catalytic graphitization of Envigas biochar, bio-oil surface engineering and energy-saving induction carbonization."
    },
    {
      id: "al-dib", name: "Al–graphite", title: "Rechargeable aluminium–graphite dual-ion battery",
      role: "Co-investigator", funder: "Swedish Energy Agency",
      amount: "5.42 MSEK", start: "2023-09", end: "2026-06", period: "September 2023 to June 2026",
      partners: "Led by Mid Sweden University (G. Razaz, FSCN), with Uppsala University",
      about: "Earth-abundant aluminium–graphite dual-ion storage: passivation and corrosion of aluminium alloy anodes, electrolyte formulation, and reversible anion staging in graphite cathodes."
    },
    {
      id: "base-graphite", name: "Swedish graphite", title: "Swedish natural graphite in high-voltage batteries",
      role: "Co-investigator", funder: "Batteries Sweden (Vinnova)",
      amount: "More than 3 MSEK", start: "2020-01", end: null, period: "2020 to present, continuing in BASE P7",
      about: "Swedish natural graphite as an additive and active material in high-voltage batteries, and how to stabilize its interface."
    },
    {
      id: "operando", name: "Operando Ni-rich", title: "Operando spectro-electrochemistry of nickel-rich cathodes",
      role: "Principal investigator", funder: "Swedish Energy Agency",
      amount: "About 0.5 MSEK", start: "2023-01", end: "2024-12", period: "2023 to 2024",
      about: "An operando spectro-electrochemical method for following capacity fade and degradation in nickel-rich cathodes."
    },
    {
      id: "kdib", name: "Potassium dual-ion", title: "Potassium-based dual-ion batteries",
      role: "Main applicant", funder: "ÅForsk Foundation",
      amount: "0.5 MSEK", start: "2019-01", end: "2020-12", period: "2019 to 2020",
      about: "Carbon electrodes, polymeric cathode–electrolyte interphases and electrolyte formulations for potassium-based dual-ion batteries."
    }
  ],

  /* ------------------------------------------------------------------------
     Office hours. Times are Uppsala time (Europe/Stockholm).
     weekday: 1 = Monday … 5 = Friday. Set weekday to null for "by appointment".
     These windows are provisional: confirm them each semester.
     ------------------------------------------------------------------------ */
  officeHours: {
    timeZone: "Europe/Stockholm",
    workday: { start: "08:30", end: "17:00" },
    /* Dates on which the weekly windows do not run, for example
       { from: "2026-12-21", to: "2027-01-08", label: "winter break" }.
       Those dates are left out of the page and of the date picker. */
    breaks: [],
    /* weekday: 1 is Monday … 5 is Friday. Use null for "by appointment". */
    tracks: [
      {
        id: "course", short: "1KB274", label: "Course advising for 1KB274",
        name: "Course advising, Batteries and Storage (1KB274)",
        weekday: 2, start: "14:00", end: "15:30", slotMinutes: 30,
        role: "Uppsala student on 1KB274 Batteries and Storage",
        topic: "Course 1KB274 (Batteries and Storage) advising"
      },
      {
        id: "thesis", short: "Theses", label: "Thesis consultation",
        name: "Bachelor’s and master’s thesis consultations",
        weekday: 4, start: "10:00", end: "11:30", slotMinutes: 30,
        role: "Prospective BSc or MSc thesis student",
        topic: "BSc or MSc degree project consultation"
      },
      {
        id: "research", short: "Research", label: "Research or partnership meeting",
        name: "Research, fellowships and partners",
        weekday: null, slotMinutes: 30,
        role: "Academic collaborator or industry partner",
        topic: "Research collaboration, fellowship or BASE P7 inquiry"
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Site search index (people and page sections). Publications and projects
     are added automatically from the lists above.
     ------------------------------------------------------------------------ */
  people: [
    { name: "Habtom Desta Asfaw", role: "Principal investigator", url: "pi-habtom-asfaw.html" },
    { name: "Monalisa Chakraborty", role: "Postdoctoral researcher", url: "team.html#chakraborty" },
    { name: "Akshay Biju", role: "PhD student", url: "team.html#biju" },
    { name: "Jiayi Liu", role: "PhD student", url: "team.html#liu" },
    { name: "Anwesa Mukherjee", role: "Alumna, postdoctoral researcher 2023–2025", url: "team.html#alumni" },
    { name: "Antonia Kotronia", role: "Alumna, PhD 2021", url: "team.html#alumni" },
    { name: "Yanghao Jin", role: "Alumnus, PhD 2026 at KTH", url: "team.html#alumni" }
  ],
  pages: [
    { t: "Home", u: "index.html", k: "asfawlab start overview" },
    { t: "Research", u: "research.html", k: "research lines pillars overview" },
    { t: "Data-driven synthesis of biomass carbons", u: "research.html#data-driven", k: "AI machine learning XGBoost SHAP python raman notebooks" },
    { t: "Low-energy processing and carbonization", u: "research.html#processing", k: "induction bio-oil stabilization catalytic graphitization closed pores" },
    { t: "Upcycling waste into functional carbons", u: "research.html#upcycling", k: "lignin lignosulfonate fibre sludge bark sawdust binders supercapacitors PFAS remediation" },
    { t: "Machine-learned potentials for disordered carbons and oxides", u: "research.html#modelling", k: "MLIP MACE GAP molecular dynamics PDF SAXS SANS MAX IV scattering layered oxides" },
    { t: "Natural and recycled graphite", u: "research.html#graphite", k: "BASE P7 HF-free purification recycling dual-ion CEI interphase" },
    { t: "Benchmarks", u: "research.html#benchmarks", k: "initial coulombic efficiency ICE BET capacity full cell data" },
    { t: "Funded projects", u: "research.html#projects", k: "grants CARAMEL BASE Vinnova Swedish Energy Agency ÅForsk funding" },
    { t: "Facilities and methods", u: "research.html#facilities", k: "raman XPS XRD synchrotron glovebox cleanroom SEM TEM" },
    { t: "Partners", u: "research.html#partners", k: "RISE KTH Altris Envigas Borås collaborators" },
    { t: "PI: Habtom Desta Asfaw", u: "pi-habtom-asfaw.html", k: "principal investigator biography CV contact" },
    { t: "Career and education", u: "pi-habtom-asfaw.html#path", k: "positions education PhD Imperial Empa Erasmus Mundus Addis Ababa" },
    { t: "Citations and impact", u: "pi-habtom-asfaw.html#impact", k: "h-index google scholar metrics bibliometrics" },
    { t: "Funding, patent and awards", u: "pi-habtom-asfaw.html#funding", k: "grants patent SE 2550458-0 scholarship fellowships" },
    { t: "Team", u: "team.html", k: "members people group" },
    { t: "Alumni", u: "team.html#alumni", k: "former members theses DiVA" },
    { t: "Collaborators", u: "team.html#collaborators", k: "partners network BASE consortium industry" },
    { t: "Join us: positions and fellowships", u: "team.html#join", k: "PhD postdoc vacancies MSCA Wenner-Gren Carl Trygger WISE visiting jobs" },
    { t: "Publications", u: "publications.html", k: "papers articles archive bibliography" },
    { t: "Patent, open data and book chapter", u: "publications.html#outputs", k: "zenodo dataset python notebooks patent chapter" },
    { t: "Theses and team papers", u: "publications.html#theses", k: "supervised theses DiVA" },
    { t: "Teaching", u: "teaching.html", k: "courses education" },
    { t: "Batteries and Storage (1KB274)", u: "teaching.html#course", k: "course syllabus 38010 learning outcomes exam entry requirements" },
    { t: "Thesis projects", u: "teaching.html#thesis-projects", k: "BSc MSc degree project examensarbete topics apply" },
    { t: "Supervision record", u: "teaching.html#supervision", k: "completed theses supervised students" },
    { t: "Office hours", u: "office-hours.html", k: "meeting appointment contact advising" },
    { t: "Request a meeting", u: "office-hours.html#request", k: "form email appointment book contact" },
    { t: "Find us at the Ångström Laboratory", u: "office-hours.html#location", k: "address directions bus Polacksbacken map visit" },
    { t: "Who to contact", u: "office-hours.html#directory", k: "course office study adviser counsellor directory email" }
  ]
};
