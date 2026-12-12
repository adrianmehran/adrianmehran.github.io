const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Language toggle
const defaultLanguage = "en";
const storageKey = "preferredLanguage";
const cvByLanguage = {
  en: "assets/Adrian_Mehran_CV_Eng.pdf",
  fr: "assets/Adrian_Mehran_CV_Fra.pdf",
};

const translations = {
  en: {
    meta: {
      title: "Adrian Mehran | IB Student, Research & Leadership",
      description: "Adrian Mehran is an IB Diploma student at the International School of Nice. View his CV, medical AI research, clinical internships, and student leadership.",
    },
    skip: "Skip to content",
    nav: {
      aria: "Primary",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      profile: "Profile",
      education: "Education",
      research: "Research",
      leadership: "Leadership",
      experience: "Experience",
      honors: "Honors",
      skills: "Skills",
      contact: "Contact",
      download: "Download CV",
      toggleLabel: "FR: Switch to French",
    },
    hero: {
      statement: "Aspiring neurosurgeon building at the intersection of <span class=\"accent\">medicine</span>, <span class=\"accent\">technology</span>, and <span class=\"accent\">public policy</span>.",
      school: "Grade 11 IB Diploma student at the International School of Nice.",
      photoAlt: "Adrian Mehran speaking at the European Parliament in Strasbourg",
      explorePortrait: "Reveal brain",
      revealDescription: "Shows a 3D anatomical rendering over the portrait.",
      download: "Download CV",
      contact: "Get in touch",
      meta: {
        academicLabel: "Academic standing",
        academicValue: "1st of 59 · GPA 7.00/7.00 · SAT 1530/1600 (99th percentile)",
        interestsLabel: "Research interests",
        interests: "Neuroscience, AI in medicine, surgical innovation, bioethics, and global health",
        languagesLabel: "Languages",
        languages: "English, French, Persian, Spanish",
      },
    },
    profile: {
      title: "Explore my profile",
      research: "Medical AI, ethics and surgical technology",
      experience: "Clinical observation and independent initiatives",
      education: "IB Diploma, IGCSE results and academic standing",
      leadership: "Policy, Model UN and public speaking",
    },
    education: {
      title: "Education",
      subtitle: "Current studies and exam results at the International School of Nice.",
      igcse: {
        title: "IGCSE Programme (Cambridge & Pearson Edexcel)",
        meta: "Grades 9–10 · 2024–2026",
        item2: "<strong>Results: 9 A* grades and 1 A.</strong> A* in Mathematics (Extended), Double Award Science, English and French (First Language), Spanish (Foreign Language), World Literature, Global Perspectives, and History. A in Computer Science.",
        item4: "<strong>Acceleration:</strong> Advanced directly from Grade 4 to Grade 6.",
        standing: "Ranked first in the year group throughout middle and high school.",
      },
      ib: {
        title: "IB Diploma Programme + American High School Diploma",
        meta: "International School of Nice · 2026–present",
        body: "Ranked 1st in a cohort of 59, with a GPA of 7.00/7.00 and an SAT score of 1530/1600 (99th percentile).",
        subjectsTitle: "Subject Choices",
        subjects: "<strong>HL:</strong> Biology, Chemistry, Mathematics: Analysis and Approaches, and Global Politics.<br><strong>SL:</strong> English A and French A (Language and Literature).",
      },
    },
    research: {
      title: "Research & Academic Projects",
      subtitle: "Selected work at the intersection of healthcare, ethics, and technology.",
      ai: {
        pill: "Research · 2025",
        title: "AI in Medical Diagnosis",
        meta: "IGCSE Global Perspectives · Nice, France",
        item1: "Analyzed the use of AI in medical diagnosis and treatment for an IGCSE Global Perspectives research report.",
        item2: "Earned full marks on both the individual research and the team project.",
        recognition: "The work was recognized for its “forensic precision” and depth of analysis.",
      },
      essay: {
        pill: "John Locke Institute · 2025",
        title: "Junior Essay Prize Entry",
        body: "Wrote <em>“Rethinking Fair Share in a Shared World”</em>, applying ethical theory to global policy analysis.",
        link: "Read essay",
      },
      ted: {
        pill: "TED-Ed · 2021",
        title: "Robotic Surgery Presentation",
        meta: "Presenter and Speaker · Global",
        body: "Researched and delivered a TED-Ed talk on the future of medicine and robotic surgery.",
        link: "Watch video",
      },
      ib: {
        pill: "IB research · In progress",
        title: "IB Biology Extended Essay",
        meta: "International School of Nice",
        body: "Investigating how caffeine concentration affects acetylcholinesterase activity by estimating initial reaction rates from changes in absorbance.",
      },
    },
    leadership: {
      title: "Leadership & Conferences",
      subtitle: "Speaking, chairing, and policy leadership.",
      conference: {
        title: "Globeducate NextGen School Leadership Conference — Student Speaker",
        meta: "Madrid, Spain",
        body: "Selected as one of four speakers from a network of 42,000 students. Spoke on inclusive leadership to more than 100 senior school leaders from 11 countries.",
      },
      mun: {
        title: "Globeducate Model United Nations",
        meta: "Geneva, Nice and Valencia",
        item1: "<strong>Security Council Head Chair · Nice, 2026.</strong> Set the agenda, prepared co-chairs, and moderated debate.",
        item2: "<strong>Best Delegate, Security Council · Valencia, 2025.</strong> Represented the United States and negotiated passage of two resolutions, on Kosovo and the Russia–Ukraine war.",
        period: "2025–present",
        current: "<strong>Secretary-General · Geneva, March 2027.</strong> Leading preparations for approximately 150 delegates across five committees covering security, health, education, and human rights.",
      },
      epp: {
        title: "European Pupils’ Parliament — European People’s Party Chair",
        meta: "European Parliament, Strasbourg, France",
        body: "Chaired the simulation’s largest political group, representing 100 students. Coordinated amendments in the English–French committee and negotiated with other parties on water resilience and climate preparedness. Delivered three speeches and secured passage of every amendment proposed by the group.",
      },
      head: {
        period: "2026–present",
        title: "Head Student",
        meta: "International School of Nice · Nice, France",
        body: "Represented ISN at the Globeducate Student Leadership Summit in Rome, among 41 student leaders from 18 schools. Previously served as class representative in Grades 9 and 10.",
        link: "Read the ISN article",
      },
    },
    experience: {
      title: "Clinical Experience & Community Engagement",
      subtitle: "Clinical observation in Monaco and Nice, followed by community projects and coaching.",
      monaco: {
        title: "Centre Cardio-Thoracique de Monaco — Cardiothoracic Surgery and Cardiology Intern",
        meta: "Monte-Carlo, Monaco · 2026",
        item1: "Shadowed 7+ cardiac operations and 6+ other interventions over two weeks, including coronary bypass, valve replacements, angioplasty, stenting, and pacemaker procedures.",
        item2: "Observed vascular surgery and minimally invasive catheter procedures in the operating theatre and interventional cardiology unit. Followed cardiac MRI and CT examinations and heart rhythm assessments.",
      },
      hospital: {
        title: "Polyclinique Saint George — Plastic and Reconstructive Surgery Intern",
        meta: "Nice, France · 2025",
        item1: "Spent one week shadowing consultations on burn and trauma scarring and breast augmentation.",
        item2: "Observed eyelid surgery, skin grafting, and reconstructive procedures.",
      },
      water: {
        title: "DropByDrop Water Conservation Campaign — Founder and Project Lead",
        meta: "Nice, France · 2025–2026",
        item1: "Led an interdisciplinary school campaign on water scarcity that reached an estimated 650+ people.",
        item2: "Raised <strong>€351 for TeamWater</strong>, funding a full year of clean water access for 351 people.",
        item3: "Built the campaign website, coordinated an awareness stand, and analyzed 96 survey responses on water-use habits.",
        link: "Visit project",
      },
      tennis: {
        title: "Volunteer Assistant Tennis Coach",
        meta: "Nice Lawn Tennis Club · 2025–2026",
        body: "Planned and led weekly tennis lessons for eight children aged 3–5 over two years.",
        skills: "Introduced the basics of footwork and balance, helping the children learn how to move into position before swinging the racket.",
        focus: "Adapted racket exercises to the age of the group, giving young players time to build coordination and confidence on court.",
      },
      community: "Community Engagement",
    },
    honors: {
      title: "Honors & Distinctions",
      delegate: {
        title: "Best Delegate",
        meta: "Globeducate Model United Nations · Valencia, 2025",
        body: "Represented the United States in the Security Council. Negotiated the adoption of two resolutions, one on Kosovo and the other on the Russia–Ukraine war.",
      },
      caribou: {
        value: "Global top 5%",
        label: "Caribou Math Competition (2020)",
      },
      kangaroo: {
        value: "Certificate of Honor",
        label: "International Math Kangaroo (2020)",
      },
      tsl: {
        value: "Winner",
        label: "TSL International Schools Essay Competition",
      },
      athletics: {
        title: "Athletics",
        team: "Departmental tennis championships",
        result1: "<strong>2026 · U16</strong> Division 1 team captain and runner-up.",
        result2: "<strong>2025 · U14</strong> Captained the Division 1 team to the title.",
        singles: "Singles tennis",
        matches: "Played 90+ singles matches per year in French Tennis Federation (FFT) competitions in Grades 9 and 10.",
        karate: "Karate",
        kumite: "National U10 runner-up in kumite.",
      },
      personal: {
        title: "Personal Development",
        music: "Classical violin",
        diplomas: "Eight years of study and three performance diplomas.",
        chess: "Chess",
        rating: "Rated 1700 on Lichess.",
        languages: "Languages",
        fluency: "Fluent in English, French and Persian. Semi-fluent in Spanish.",
      },
      ai: {
        title: "AI VISIONS International AI Competition",
        meta: "<strong>First Prize</strong> · 2026 · Ages 13–16 · 143 entries from 8 countries",
        body: "Created <em>The Museum of Small Reasons</em>, a photorealistic image and written reflection on how everyday moments support youth mental health. Exhibited online and in Velika Gorica, Croatia.",
        link: "View exhibition",
      },
      academic: {
        title: "Outstanding Academic Achievement Award",
        meta: "International School of Nice",
        grade11: "<strong>Grade 11</strong> Awarded for the highest IGCSE results in the year group.",
        grade10: "<strong>Grade 10</strong> Earned the award in every subject for outstanding performance.",
        grade9: "<strong>Grade 9</strong> Recognized for academic excellence in nine subjects.",
      },
      dofe: {
        title: "The Duke of Edinburgh’s International Award",
        silver: "<strong>2026</strong> Silver Award",
        bronze: "<strong>2025</strong> Bronze Award",
      },
    },
    skills: {
      title: "Skills",
      pause: "Pause",
      play: "Play",
      research: {
        title: "Research",
        item1: "Literature synthesis",
        item2: "Qualitative analysis",
        item3: "Data interpretation",
        item4: "Scientific writing",
      },
      technical: {
        title: "Technical",
        item3: "Data analysis",
        web: "Website development",
      },
    },
    contact: {
      title: "Contact",
      copyButton: "Copy email",
      copied: "Copied to clipboard.",
      copyFailed: "Copy failed — you can manually select the email above.",
      email: "Email",
      send: "Send email",
    },
    footer: {
      nav: "Footer navigation",
      rights: "All rights reserved.",
    },
    exhibit: {
      close: "Close exhibition",
      skip: "Show full text",
      prize: "1st Prize",
      reflection: "Artist’s reflection",
      alt: "A student with a backpack stands in a warmly lit gallery of everyday scenes, including a sleeping dog, a family meal and a handwritten note.",
      p1: "I chose the idea of “The Museum of Small Reasons” because I think mental health is not always improved by one big solution. Sometimes what keeps a person going is a collection of small things: a kind sentence, a pet, a hobby, a memory, a meal with family, a friend who stays, or a quiet moment alone. I wanted to show mental well-being as something made from many small pieces. In the image, the museum is not filled with famous artworks, but with ordinary moments.",
      p2: "This makes those moments feel important, almost sacred. I think that is true in real life too. Small moments can seem unimportant when they happen, but later they can become reasons to continue, to calm down, or to feel less alone. The student in the center represents someone who may be tired or under pressure, but who is surrounded by reminders of hope. The image does not show perfect happiness. It shows quiet strength.",
      p3: "For me, inner peace is not pretending that everything is easy. It is remembering that there are still good things, even when life feels heavy.",
    },
  },
  fr: {
    meta: {
      title: "Adrian Mehran | Élève de l’IB, recherche et leadership",
      description: "Adrian Mehran suit le Programme du diplôme de l’IB à l’International School of Nice. Découvrez son CV, ses recherches en IA médicale, ses stages cliniques et ses responsabilités au sein de l’école.",
    },
    skip: "Aller au contenu",
    nav: {
      aria: "Navigation principale",
      openMenu: "Ouvrir le menu",
      closeMenu: "Fermer le menu",
      profile: "Profil",
      education: "Éducation",
      research: "Recherche",
      leadership: "Leadership",
      experience: "Expérience",
      honors: "Distinctions",
      skills: "Compétences",
      contact: "Contact",
      download: "Télécharger le CV",
      toggleLabel: "EN : Passer en anglais",
    },
    hero: {
      statement: "Aspirant neurochirurgien à la croisée de la <span class=\"accent\">médecine</span>, de la <span class=\"accent\">technologie</span> et des <span class=\"accent\">politiques publiques</span>.",
      school: "Élève de 11e année au Programme du diplôme de l’IB à l’International School of Nice.",
      photoAlt: "Adrian Mehran prend la parole au Parlement européen à Strasbourg",
      explorePortrait: "Révéler le cerveau",
      revealDescription: "Affiche un rendu anatomique 3D du cerveau sur le portrait.",
      download: "Télécharger le CV",
      contact: "Me contacter",
      meta: {
        academicLabel: "Niveau académique",
        academicValue: "1er sur 59 · GPA 7,00/7,00 · SAT 1530/1600 (99e percentile)",
        interestsLabel: "Intérêts de recherche",
        interests: "Neurosciences, IA en médecine, innovation chirurgicale, bioéthique et santé mondiale",
        languagesLabel: "Langues",
        languages: "Anglais, français, persan, espagnol",
      },
    },
    profile: {
      title: "Découvrir mon parcours",
      research: "IA médicale, éthique et technologies chirurgicales",
      experience: "Observation clinique et projets indépendants",
      education: "Diplôme de l’IB, résultats IGCSE et classement",
      leadership: "Politiques publiques, MUN et prise de parole",
    },
    education: {
      title: "Éducation",
      subtitle: "Études en cours et résultats aux examens à l’International School of Nice.",
      igcse: {
        title: "Programme IGCSE (Cambridge & Pearson Edexcel)",
        meta: "9e et 10e années · 2024–2026",
        item2: "<strong>Résultats : 9 A* et 1 A.</strong> A* en mathématiques (niveau approfondi), sciences (double certification), anglais et français (première langue), espagnol (langue étrangère), littérature mondiale, perspectives mondiales et histoire. A en informatique.",
        item4: "<strong>Accélération :</strong> passage direct du Grade 4 au Grade 6.",
        standing: "Premier de promotion tout au long du collège et du lycée.",
      },
      ib: {
        title: "Programme du diplôme de l’IB + diplôme de fin d’études secondaires américain",
        meta: "International School of Nice · depuis 2026",
        body: "Classé 1er sur 59, avec un GPA de 7,00/7,00 et un score de 1530/1600 au SAT (99e percentile).",
        subjectsTitle: "Choix des matières",
        subjects: "<strong>Niveau supérieur :</strong> biologie, chimie, mathématiques (analyse et approches) et politique mondiale.<br><strong>Niveau moyen :</strong> anglais A et français A (langue et littérature).",
      },
    },
    research: {
      title: "Recherche & projets académiques",
      subtitle: "Travaux sélectionnés à l’intersection de la santé, de l’éthique et de la technologie.",
      ai: {
        pill: "Recherche · 2025",
        title: "IA dans le diagnostic médical",
        meta: "IGCSE Global Perspectives · Nice, France",
        item1: "Analyse des applications de l’IA au diagnostic et au traitement dans un rapport de recherche en perspectives mondiales (IGCSE).",
        item2: "Note maximale pour la recherche individuelle et le projet d’équipe.",
        recognition: "Le travail a été salué pour sa précision et la profondeur de son analyse.",
      },
      essay: {
        pill: "John Locke Institute · 2025",
        title: "Participation au prix junior de dissertation",
        body: "Rédaction de <em>« Rethinking Fair Share in a Shared World »</em>, appliquant la théorie éthique à l’analyse des politiques mondiales.",
        link: "Lire l’essai",
      },
      ted: {
        pill: "TED-Ed · 2021",
        title: "Présentation sur la chirurgie robotique",
        meta: "Présentateur et orateur · International",
        body: "Recherche et présentation d’une conférence TED-Ed sur l’avenir de la médecine et de la chirurgie robotique.",
        link: "Voir la vidéo",
      },
      ib: {
        pill: "Recherche IB · En cours",
        title: "Mémoire de biologie de l’IB",
        meta: "International School of Nice",
        body: "Étude de l’effet de la concentration de caféine sur l’activité de l’acétylcholinestérase à partir des variations d’absorbance et des vitesses initiales de réaction.",
      },
    },
    leadership: {
      title: "Leadership & conférences",
      subtitle: "Prise de parole, présidence de comités et leadership en matière de politiques.",
      conference: {
        title: "Conférence NextGen de Globeducate sur la direction scolaire — Élève intervenant",
        meta: "Madrid, Espagne",
        body: "Sélectionné parmi 42 000 élèves du réseau pour faire partie des quatre intervenants. Présentation sur le leadership inclusif devant plus de 100 responsables d’établissements de 11 pays.",
      },
      mun: {
        title: "Modèle des Nations unies de Globeducate",
        meta: "Genève, Nice et Valence",
        item1: "<strong>Président du Conseil de sécurité · Nice, 2026.</strong> Définition de l’ordre du jour, formation des coprésidents et modération des débats.",
        item2: "<strong>Meilleur délégué, Conseil de sécurité · Valence, 2025.</strong> Représentation des États-Unis et négociation de deux résolutions adoptées sur le Kosovo et la guerre russo-ukrainienne.",
        period: "Depuis 2025",
        current: "<strong>Secrétaire général · Genève, mars 2027.</strong> Coordination des préparatifs pour environ 150 délégués répartis en cinq commissions consacrées à la sécurité, à la santé, à l’éducation et aux droits de l’homme.",
      },
      epp: {
        title: "Parlement européen des lycéens — Président du Parti populaire européen",
        meta: "Parlement Européen, Strasbourg, France",
        body: "Présidence du plus grand groupe politique de la simulation, représentant 100 élèves. Coordination des amendements au sein de la commission bilingue et négociations sur la résilience hydrique et la préparation aux risques climatiques. Trois discours prononcés et adoption de tous les amendements du groupe.",
      },
      head: {
        period: "Depuis 2026",
        title: "Délégué général des élèves",
        meta: "International School of Nice · Nice, France",
        body: "Représentation de l’ISN au sommet Globeducate sur le leadership des élèves à Rome, aux côtés de 40 autres élèves issus de 18 établissements. Délégué de classe en 9e et 10e années.",
        link: "Lire l’article de l’ISN",
      },
    },
    experience: {
      title: "Expérience clinique et engagement dans la communauté",
      subtitle: "Stages d’observation clinique à Monaco et à Nice, projets de sensibilisation et encadrement sportif.",
      monaco: {
        title: "Centre Cardio-Thoracique de Monaco — Stagiaire en chirurgie cardiothoracique et en cardiologie",
        meta: "Monte-Carlo, Monaco · 2026",
        item1: "Observation d’au moins 7 opérations cardiaques et 6 autres interventions en deux semaines, dont des pontages coronariens, des remplacements valvulaires, des angioplasties, des poses de stents et des interventions sur stimulateur cardiaque.",
        item2: "Suivi d’opérations vasculaires et d’interventions mini-invasives par cathéter au bloc opératoire et en cardiologie interventionnelle. Observation d’IRM et de scanners cardiaques ainsi que d’évaluations du rythme cardiaque.",
      },
      hospital: {
        title: "Polyclinique Saint George — Stagiaire en chirurgie plastique et reconstructrice",
        meta: "Nice, France · 2025",
        item1: "Une semaine d’observation en consultation sur les cicatrices de brûlures ou de traumatismes et sur l’augmentation mammaire.",
        item2: "Observation d’opérations des paupières, de greffes cutanées et d’interventions reconstructrices.",
      },
      water: {
        title: "Campagne DropByDrop pour la préservation de l’eau — Fondateur et responsable du projet",
        meta: "Nice, France · 2025–2026",
        item1: "Direction d’une campagne scolaire interdisciplinaire sur la pénurie d’eau qui a touché plus de 650 personnes selon les estimations.",
        item2: "Collecte de <strong>351 € pour TeamWater</strong> pour financer un an d’accès à l’eau potable pour 351 personnes.",
        item3: "Création du site de la campagne, coordination d’un stand de sensibilisation et analyse de 96 réponses à une enquête sur la consommation d’eau.",
        link: "Voir le projet",
      },
      tennis: {
        title: "Entraîneur adjoint de tennis bénévole",
        meta: "Nice Lawn Tennis Club · 2025–2026",
        body: "Préparation et animation de cours hebdomadaires de tennis pour huit enfants de 3 à 5 ans pendant deux ans.",
        skills: "Initiation aux déplacements et à l’équilibre pour apprendre aux enfants à se placer avant la frappe.",
        focus: "Exercices de maniement de la raquette adaptés à l’âge du groupe pour développer la coordination et la confiance sur le court.",
      },
      community: "Engagement dans la communauté",
    },
    honors: {
      title: "Distinctions & prix",
      delegate: {
        title: "Meilleur délégué",
        meta: "Modèle des Nations unies de Globeducate · Valence, 2025",
        body: "Représentation des États-Unis au Conseil de sécurité. Négociation de deux résolutions adoptées, l’une sur le Kosovo et l’autre sur la guerre russo-ukrainienne.",
      },
      caribou: {
        value: "Top 5 % mondial",
        label: "Concours Caribou Math (2020)",
      },
      kangaroo: {
        value: "Certificat d’honneur",
        label: "International Math Kangaroo (2020)",
      },
      tsl: {
        value: "Lauréat",
        label: "Concours international de dissertation scolaire TSL",
      },
      athletics: {
        title: "Sport",
        team: "Championnat départemental de tennis",
        result1: "<strong>2026 · U16</strong> Capitaine de l’équipe finaliste en division 1.",
        result2: "<strong>2025 · U14</strong> Capitaine de l’équipe championne en division 1.",
        singles: "Tennis en simple",
        matches: "Plus de 90 matchs en simple par an en compétition FFT en 9e et 10e années.",
        karate: "Karaté",
        kumite: "Vice-champion national U10 en kumite.",
      },
      personal: {
        title: "Développement personnel",
        music: "Violon classique",
        diplomas: "Huit ans de pratique et trois diplômes d’interprétation.",
        chess: "Échecs",
        rating: "Classement de 1 700 sur Lichess.",
        languages: "Langues",
        fluency: "Anglais, français et persan courants. Espagnol semi-courant.",
      },
      ai: {
        title: "Concours international d’IA AI VISIONS",
        meta: "<strong>Premier prix</strong> · 2026 · 13–16 ans · 143 participations de 8 pays",
        body: "Création de <em>The Museum of Small Reasons</em>, une image photoréaliste accompagnée d’une réflexion sur le rôle du quotidien dans la santé mentale des jeunes. Œuvre exposée en ligne et à Velika Gorica, en Croatie.",
        link: "Voir l’exposition",
      },
      academic: {
        title: "Prix d’excellence scolaire",
        meta: "International School of Nice",
        grade11: "<strong>11e année</strong> Prix décerné pour les meilleurs résultats de la promotion aux IGCSE.",
        grade10: "<strong>10e année</strong> Prix reçu dans toutes les matières pour des résultats exceptionnels.",
        grade9: "<strong>9e année</strong> Distinction pour l’excellence des résultats dans neuf matières.",
      },
      dofe: {
        title: "The Duke of Edinburgh’s International Award",
        silver: "<strong>2026</strong> Niveau argent",
        bronze: "<strong>2025</strong> Niveau bronze",
      },
    },
    skills: {
      title: "Compétences",
      pause: "Mettre en pause",
      play: "Lire",
      research: {
        title: "Recherche",
        item1: "Synthèse bibliographique",
        item2: "Analyse qualitative",
        item3: "Interprétation de données",
        item4: "Rédaction scientifique",
      },
      technical: {
        title: "Technique",
        item3: "Analyse de données",
        web: "Développement web",
      },
    },
    contact: {
      title: "Contact",
      copyButton: "Copier l’e-mail",
      copied: "Copié dans le presse-papiers.",
      copyFailed: "Échec de la copie — vous pouvez sélectionner l’e-mail manuellement ci-dessus.",
      email: "E-mail",
      send: "Envoyer un e-mail",
    },
    footer: {
      nav: "Navigation de pied de page",
      rights: "Tous droits réservés.",
    },
    exhibit: {
      close: "Fermer l’exposition",
      skip: "Afficher tout le texte",
      prize: "1er prix",
      reflection: "Réflexion de l’artiste",
      alt: "Un élève portant un sac à dos regarde des scènes du quotidien dans une galerie éclairée d’une lumière chaude. On y voit un chien endormi, un repas de famille et un mot écrit à la main.",
      p1: "J’ai choisi l’idée du « Musée des petites raisons » parce que je pense qu’une seule grande solution ne suffit pas toujours à améliorer la santé mentale. Parfois, ce qui aide à tenir, c’est un ensemble de petites choses : un mot gentil, un animal de compagnie, un loisir, un souvenir, un repas en famille, un ami qui reste ou un moment de calme en solitaire. Je voulais montrer que le bien-être mental se construit à partir d’une multitude de petits éléments. Dans l’image, le musée est rempli de moments ordinaires plutôt que d’œuvres célèbres.",
      p2: "Ces moments prennent ainsi de l’importance et deviennent presque sacrés. Je pense que c’est vrai dans la vie aussi. Sur le moment, ces instants peuvent sembler insignifiants, mais ils peuvent ensuite devenir des raisons de continuer, de retrouver son calme ou de se sentir moins seul. L’élève au centre représente quelqu’un qui est peut-être fatigué ou sous pression, mais qui est entouré de rappels qu’il y a de l’espoir. L’image ne montre pas un bonheur parfait. Elle montre une force tranquille.",
      p3: "Pour moi, la paix intérieure, ce n’est pas faire semblant que tout est facile. C’est se rappeler qu’il reste de bonnes choses, même quand la vie paraît lourde.",
    },
  },
};

const allowedTranslationTags = new Set(["BR", "EM", "STRONG", "SPAN"]);
const allowedTranslationClasses = new Set(["accent"]);

function t(key, language = document.documentElement.lang) {
  return key.split(".").reduce((value, part) => value?.[part], translations[language]) ?? "";
}

function getStoredLanguage() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function storeLanguage(language) {
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // The site still works when browser storage is unavailable.
  }
}

function sanitizeTranslation(html) {
  const template = document.createElement("template");
  template.innerHTML = html;

  template.content.querySelectorAll("*").forEach((node) => {
    if (!allowedTranslationTags.has(node.tagName)) {
      node.replaceWith(document.createTextNode(node.textContent || ""));
      return;
    }

    Array.from(node.attributes).forEach((attr) => {
      if (node.tagName === "SPAN" && attr.name === "class") {
        const safeClasses = attr.value.split(/\s+/).filter((className) => allowedTranslationClasses.has(className));
        if (safeClasses.length) {
          node.setAttribute("class", safeClasses.join(" "));
        } else {
          node.removeAttribute("class");
        }
        return;
      }

      node.removeAttribute(attr.name);
    });
  });

  return template.innerHTML;
}

function setLanguage(language) {
  const nextLanguage = Object.hasOwn(translations, language) ? language : defaultLanguage;
  storeLanguage(nextLanguage);
  document.documentElement.lang = nextLanguage;
  document.title = t("meta.title", nextLanguage);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = t(element.dataset.i18n, nextLanguage);
    if (value) element.innerHTML = sanitizeTranslation(value);
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((element) => {
    element.dataset.i18nAttr.split(",").forEach((mapping) => {
      const [attribute, key] = mapping.split(":").map((part) => part.trim());
      const value = t(key, nextLanguage);
      if (attribute && value) element.setAttribute(attribute, value);
    });
  });

  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute("content", t("meta.description", nextLanguage));
  }

  document.querySelectorAll("[data-cv-link]").forEach((link) => {
    link.setAttribute("href", cvByLanguage[nextLanguage] || cvByLanguage[defaultLanguage]);
  });

  document.querySelectorAll("[data-language-toggle]").forEach((button) => {
    const targetLanguage = nextLanguage === "en" ? "fr" : "en";
    button.textContent = targetLanguage.toUpperCase();
    button.setAttribute("aria-label", t("nav.toggleLabel", nextLanguage));
  });
  const menuToggle = document.querySelector(".nav__toggle");
  if (menuToggle?.getAttribute("aria-expanded") === "true") {
    menuToggle.querySelector(".sr-only").textContent = t("nav.closeMenu", nextLanguage);
  }
}

document.querySelectorAll("[data-language-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const nextLanguage = document.documentElement.lang === "en" ? "fr" : "en";
    setLanguage(nextLanguage);
  });
});

setLanguage(getStoredLanguage());

// Reveal the duplicate tile text with the overlay background.
document.querySelectorAll(".profile-tile").forEach(tile => {
  const fill = document.createElement("span");
  fill.className = "profile-tile__fill";
  fill.setAttribute("aria-hidden", "true");
  fill.append(...Array.from(tile.children, child => child.cloneNode(true)));
  tile.append(fill);
});

// Section links cross the hero directly; wheel and touch scrolling drive its camera.
const profile = document.getElementById("profile");
if (profile) {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hash === "#home") {
      event.preventDefault();
      if (location.hash !== "#home") history.pushState(null, "", "#home");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (profile.getBoundingClientRect().top <= innerHeight / 2) return;
    document.documentElement.style.scrollBehavior = "auto";
    requestAnimationFrame(() => { document.documentElement.style.scrollBehavior = ""; });
  });
}

// Mobile menu
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("navMenu");

if (toggle && menu) {
  document.documentElement.classList.add("has-menu");

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = t(open ? "nav.closeMenu" : "nav.openMenu");
  }

  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  const compactMenu = window.matchMedia("(max-width: 76rem)");
  compactMenu.addEventListener("change", () => setMenu(false));
  menu.querySelectorAll(".nav__sections a").forEach((link, index) => {
    link.style.setProperty("--menu-step", String(index + 1));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!menu.classList.contains("is-open")) return;
      setMenu(false);
      if (link.hash && link.origin === location.origin) {
        const target = document.getElementById(link.hash.slice(1));
        if (target) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!menu.classList.contains("is-open")) return;
    const isClickInside = menu.contains(e.target) || toggle.contains(e.target);
    if (!isClickInside) setMenu(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !menu.classList.contains("is-open")) return;
    setMenu(false);
    toggle.focus();
  });
}

// Active section highlighting
const navLinks = Array.from(document.querySelectorAll(".nav__link")).filter((a) =>
  a.getAttribute("href")?.startsWith("#")
);

const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean)
  .sort((a, b) => a.offsetTop - b.offsetTop);

function setActive(id) {
  navLinks.forEach((a) => {
    const isActive = a.getAttribute("href") === `#${id}`;
    a.classList.toggle("is-active", isActive);
    if (isActive) {
      a.setAttribute("aria-current", "location");
    } else {
      a.removeAttribute("aria-current");
    }
  });
}

const progressLine = document.querySelector(".topbar__progress");
const profileTitle = document.getElementById("profile-title");

function updateActiveNav() {
  const header = document.querySelector(".topbar");
  const headerOffset = header ? header.offsetHeight + 24 : 100;

  const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
  let progress = 0;
  if (progressLine && profileTitle) {
    // Use the heading's layout position so its reveal animation doesn't shift the start.
    const start = profileTitle.offsetTop + profileTitle.offsetHeight - innerHeight;
    const seen = scrollY - start;
    if (seen > 0) progress = remaining <= 1 ? 1 : seen / (seen + remaining);
  }

  let currentSection = null;

  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= headerOffset) {
      currentSection = section;
    }
  });

  if (progressLine) progressLine.style.transform = `scaleX(${progress})`;

  // The final section may be shorter than the space below the header.
  if (remaining <= 2) {
    setActive("contact");
  } else if (currentSection?.id) {
    setActive(currentSection.id);
  } else {
    navLinks.forEach((a) => {
      a.classList.remove("is-active");
      a.removeAttribute("aria-current");
    });
  }
}

if (sections.length) {
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav);
  window.addEventListener("load", updateActiveNav);
  new ResizeObserver(updateActiveNav).observe(document.body);
  updateActiveNav();
}

// Reveal on scroll
const revealEls = document.querySelectorAll(".reveal");

if (!prefersReduced && revealEls.length && "IntersectionObserver" in window) {
  document.documentElement.classList.add("has-reveal");
  const revealObs = new IntersectionObserver(
    (entries) => {
      let revealed = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.setProperty("--reveal-delay", `${Math.min(revealed, 2) * 45}ms`);
          entry.target.classList.add("is-visible");
          revealObs.unobserve(entry.target);
          revealed += 1;
        }
      });
    },
    { rootMargin: "0px 0px -24px" }
  );

  revealEls.forEach((el) => revealObs.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// Copy email
const toast = document.getElementById("copyToast");

document.querySelectorAll("[data-copy]").forEach((btn) => {
  if (!navigator.clipboard?.writeText) return;
  btn.hidden = false;

  btn.addEventListener("click", async () => {
    const text = btn.getAttribute("data-copy") || "";

    try {
      await navigator.clipboard.writeText(text);
      if (toast) {
        toast.textContent = t("contact.copied");
        setTimeout(() => {
          toast.textContent = "";
        }, 1800);
      }
    } catch {
      if (toast) {
        toast.textContent = t("contact.copyFailed");
        setTimeout(() => {
          toast.textContent = "";
        }, 2200);
      }
    }
  });
});
