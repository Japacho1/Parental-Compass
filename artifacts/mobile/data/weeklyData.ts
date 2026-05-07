export interface WeekData {
  week: number;
  babySize: string;
  sizeComparison: string;
  babyLength: string;
  babyWeight: string;
  development: string[];
  motherChanges: string[];
  healthTips: string[];
  trimester: 1 | 2 | 3;
}

export const weeklyData: WeekData[] = [
  {
    week: 4,
    babySize: "Poppy seed",
    sizeComparison: "poppy seed",
    babyLength: "0.1 cm",
    babyWeight: "< 1 g",
    development: ["Implantation is occurring", "Neural tube forming", "Heart cells beginning to develop"],
    motherChanges: ["Missed period", "Possible light spotting", "Tender breasts"],
    healthTips: ["Start prenatal vitamins", "Avoid alcohol and smoking", "Schedule your first prenatal visit"],
    trimester: 1,
  },
  {
    week: 5,
    babySize: "Apple seed",
    sizeComparison: "apple seed",
    babyLength: "0.4 cm",
    babyWeight: "< 1 g",
    development: ["Heart begins beating", "Brain and spinal cord developing", "Tiny limb buds forming"],
    motherChanges: ["Morning sickness may start", "Fatigue", "Frequent urination"],
    healthTips: ["Eat small frequent meals", "Stay hydrated", "Rest when needed"],
    trimester: 1,
  },
  {
    week: 6,
    babySize: "Sweet pea",
    sizeComparison: "sweet pea",
    babyLength: "0.6 cm",
    babyWeight: "< 1 g",
    development: ["Face features forming", "Arm and leg buds growing", "Heart beating regularly"],
    motherChanges: ["Nausea may peak", "Breast tenderness", "Mood changes"],
    healthTips: ["Ginger tea for nausea", "Wear comfortable bra", "Take prenatal vitamins daily"],
    trimester: 1,
  },
  {
    week: 7,
    babySize: "Blueberry",
    sizeComparison: "blueberry",
    babyLength: "1 cm",
    babyWeight: "< 1 g",
    development: ["Hands and feet forming", "Eyelid formation begins", "All major organs developing"],
    motherChanges: ["Increased saliva", "Food aversions", "Heightened sense of smell"],
    healthTips: ["Avoid strong smells that trigger nausea", "Eat protein-rich foods", "Stay active with gentle walks"],
    trimester: 1,
  },
  {
    week: 8,
    babySize: "Raspberry",
    sizeComparison: "raspberry",
    babyLength: "1.6 cm",
    babyWeight: "1 g",
    development: ["Fingers and toes separating", "Joints can bend", "Facial features more distinct"],
    motherChanges: ["Uterus growing", "Cramping may occur", "Clothes may feel tight"],
    healthTips: ["First ultrasound scheduled", "Continue folic acid", "Avoid raw foods"],
    trimester: 1,
  },
  {
    week: 9,
    babySize: "Green olive",
    sizeComparison: "green olive",
    babyLength: "2.3 cm",
    babyWeight: "2 g",
    development: ["Tail disappears", "Heartbeat audible on Doppler", "Eyelids fused shut"],
    motherChanges: ["Visible veins on breasts", "Bloating", "Round ligament pain"],
    healthTips: ["Listen for baby's heartbeat at appointment", "Gentle prenatal yoga", "Iron-rich diet"],
    trimester: 1,
  },
  {
    week: 10,
    babySize: "Strawberry",
    sizeComparison: "strawberry",
    babyLength: "3.1 cm",
    babyWeight: "4 g",
    development: ["All organs formed", "Tooth buds developing", "Baby can swallow"],
    motherChanges: ["Nausea may ease soon", "Increased energy approaching", "Waistline expanding"],
    healthTips: ["Dental checkup recommended", "Continue prenatal vitamins", "Practice Kegel exercises"],
    trimester: 1,
  },
  {
    week: 12,
    babySize: "Lime",
    sizeComparison: "lime",
    babyLength: "5.4 cm",
    babyWeight: "14 g",
    development: ["Reflexes developing", "Kidneys producing urine", "Fingers and toes fully formed"],
    motherChanges: ["Risk of miscarriage decreases", "Nausea often subsides", "Energy returning"],
    healthTips: ["First trimester screening", "Share pregnancy news if ready", "Begin maternity shopping"],
    trimester: 1,
  },
  {
    week: 16,
    babySize: "Avocado",
    sizeComparison: "avocado",
    babyLength: "11.6 cm",
    babyWeight: "100 g",
    development: ["Baby can make faces", "Ears functioning", "Skeleton hardening"],
    motherChanges: ["Baby bump visible", "Feeling more energetic", "Skin may glow"],
    healthTips: ["Start sleeping on your side", "Moisturize belly to prevent stretch marks", "Prenatal yoga"],
    trimester: 2,
  },
  {
    week: 20,
    babySize: "Banana",
    sizeComparison: "banana",
    babyLength: "25.6 cm",
    babyWeight: "300 g",
    development: ["You may feel movements", "Hair growing on scalp", "Vernix coating skin"],
    motherChanges: ["Anatomy scan time", "Belly button may pop", "Back pain starting"],
    healthTips: ["Anatomy scan at 18-22 weeks", "Prenatal massage", "Sleep with pillow support"],
    trimester: 2,
  },
  {
    week: 24,
    babySize: "Ear of corn",
    sizeComparison: "ear of corn",
    babyLength: "30 cm",
    babyWeight: "600 g",
    development: ["Brain developing rapidly", "Lungs developing", "Responds to sound"],
    motherChanges: ["Braxton Hicks contractions", "Leg cramps", "Heartburn"],
    healthTips: ["Glucose screening test", "Talk and sing to baby", "Stay hydrated"],
    trimester: 2,
  },
  {
    week: 28,
    babySize: "Eggplant",
    sizeComparison: "eggplant",
    babyLength: "37.6 cm",
    babyWeight: "1 kg",
    development: ["Eyes open and close", "Dreaming possible", "Strong kicks"],
    motherChanges: ["Third trimester begins", "Shortness of breath", "Pelvic pressure"],
    healthTips: ["Kick counts daily", "Start birth plan", "Hospital tour"],
    trimester: 3,
  },
  {
    week: 32,
    babySize: "Squash",
    sizeComparison: "butternut squash",
    babyLength: "42.4 cm",
    babyWeight: "1.7 kg",
    development: ["Practicing breathing", "Gaining weight rapidly", "Nails fully formed"],
    motherChanges: ["Swollen ankles", "Frequent urination returns", "Difficulty sleeping"],
    healthTips: ["Prepare hospital bag", "Prenatal classes", "Rest and elevate feet"],
    trimester: 3,
  },
  {
    week: 36,
    babySize: "Romaine lettuce",
    sizeComparison: "head of romaine lettuce",
    babyLength: "47.4 cm",
    babyWeight: "2.6 kg",
    development: ["Baby drops into pelvis", "Full term approaching", "Immune system maturing"],
    motherChanges: ["Easier breathing", "Increased pelvic pressure", "Nesting instinct"],
    healthTips: ["Group B strep test", "Pack hospital bag", "Finalize birth plan"],
    trimester: 3,
  },
  {
    week: 38,
    babySize: "Pumpkin",
    sizeComparison: "small pumpkin",
    babyLength: "49.8 cm",
    babyWeight: "3.1 kg",
    development: ["Ready for birth", "Organs fully mature", "Less movement normal"],
    motherChanges: ["Cervix softening", "Bloody show possible", "Strong Braxton Hicks"],
    healthTips: ["Watch for labor signs", "Stay near home", "Rest as much as possible"],
    trimester: 3,
  },
  {
    week: 40,
    babySize: "Watermelon",
    sizeComparison: "small watermelon",
    babyLength: "51.2 cm",
    babyWeight: "3.4 kg",
    development: ["Fully developed", "Ready to meet you!", "Immune system ready"],
    motherChanges: ["Due date reached", "Watch for contractions", "Water may break"],
    healthTips: ["Call your doctor for any labor signs", "Stay calm and positive", "You're almost there!"],
    trimester: 3,
  },
];

export function getWeekData(week: number): WeekData {
  const found = weeklyData.find((d) => d.week === week);
  if (found) return found;
  const sorted = [...weeklyData].sort((a, b) => Math.abs(a.week - week) - Math.abs(b.week - week));
  return { ...sorted[0]!, week };
}

export const defaultVaccineSchedule = [
  { name: "BCG", doseNumber: 1, ageWeeks: 0, notes: "At birth" },
  { name: "Hepatitis B", doseNumber: 1, ageWeeks: 0, notes: "At birth" },
  { name: "OPV", doseNumber: 1, ageWeeks: 0, notes: "At birth" },
  { name: "DPT-HepB-Hib", doseNumber: 1, ageWeeks: 6, notes: "6 weeks" },
  { name: "OPV", doseNumber: 2, ageWeeks: 6, notes: "6 weeks" },
  { name: "PCV", doseNumber: 1, ageWeeks: 6, notes: "6 weeks" },
  { name: "Rotavirus", doseNumber: 1, ageWeeks: 6, notes: "6 weeks" },
  { name: "DPT-HepB-Hib", doseNumber: 2, ageWeeks: 10, notes: "10 weeks" },
  { name: "OPV", doseNumber: 3, ageWeeks: 10, notes: "10 weeks" },
  { name: "PCV", doseNumber: 2, ageWeeks: 10, notes: "10 weeks" },
  { name: "Rotavirus", doseNumber: 2, ageWeeks: 10, notes: "10 weeks" },
  { name: "DPT-HepB-Hib", doseNumber: 3, ageWeeks: 14, notes: "14 weeks" },
  { name: "OPV", doseNumber: 4, ageWeeks: 14, notes: "14 weeks" },
  { name: "PCV", doseNumber: 3, ageWeeks: 14, notes: "14 weeks" },
  { name: "IPV", doseNumber: 1, ageWeeks: 14, notes: "14 weeks" },
  { name: "Measles-Rubella", doseNumber: 1, ageWeeks: 36, notes: "9 months" },
  { name: "Yellow Fever", doseNumber: 1, ageWeeks: 36, notes: "9 months" },
  { name: "Measles-Rubella", doseNumber: 2, ageWeeks: 72, notes: "18 months" },
  { name: "DPT", doseNumber: 4, ageWeeks: 72, notes: "18 months (booster)" },
  { name: "OPV", doseNumber: 5, ageWeeks: 72, notes: "18 months (booster)" },
];

export function generateVaccineSchedule(birthDate: string) {
  const birth = new Date(birthDate);
  return defaultVaccineSchedule.map((v) => {
    const dueDate = new Date(birth);
    dueDate.setDate(dueDate.getDate() + v.ageWeeks * 7);
    const today = new Date();
    const status: "upcoming" | "completed" | "missed" =
      dueDate > today ? "upcoming" : "missed";
    return {
      id: `${v.name}-${v.doseNumber}-${Date.now().toString() + Math.random().toString(36).substr(2, 9)}`,
      name: v.name,
      doseNumber: v.doseNumber,
      scheduledDate: dueDate.toISOString().split("T")[0] ?? "",
      status,
      notes: v.notes,
    };
  });
}

export const offlineFAQs = [
  {
    question: "What are signs of labor?",
    answer: "Signs of labor include regular contractions every 5 minutes lasting 60 seconds, water breaking, bloody show, and strong back pain. Contact your healthcare provider immediately.",
  },
  {
    question: "How often should I feed my newborn?",
    answer: "Newborns typically feed every 2-3 hours, or 8-12 times per day. Breastfed babies may feed more frequently than formula-fed babies.",
  },
  {
    question: "What are danger signs in a newborn?",
    answer: "Danger signs include difficulty breathing, unusual skin color (very pale, blue, or yellow), high fever over 38°C, refusing feeds, or unusual limpness. Seek immediate medical attention.",
  },
  {
    question: "When should my baby start solid foods?",
    answer: "The WHO recommends exclusive breastfeeding for 6 months, then introducing solid foods while continuing breastfeeding. Start with iron-rich pureed foods.",
  },
  {
    question: "What is a normal baby temperature?",
    answer: "Normal body temperature is 36.5-37.5°C (97.7-99.5°F). A fever is 38°C (100.4°F) or higher. Consult your doctor if your baby has a fever.",
  },
  {
    question: "How much should my baby sleep?",
    answer: "Newborns (0-3 months) sleep 14-17 hours/day in short periods. By 3-6 months, they may sleep 4-6 hour stretches at night. Every baby is different.",
  },
  {
    question: "When should baby have first checkup?",
    answer: "First checkup should be at 3-5 days after birth, then 1 month, 2 months, 4 months, 6 months, 9 months, and 12 months for vaccinations and growth monitoring.",
  },
];
