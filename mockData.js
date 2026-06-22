// TN-eCare: Mock Data for Patient Records, Medicine Inventory, and District Health Analytics

const MOCK_PATIENTS = [
  {
    id: "PT-2026-0001",
    householdId: "HH-4021-09",
    name: "Muthuvel Karunanidhi",
    age: 68,
    gender: "Male",
    phone: "9840123456",
    address: "12, Sannathi Street, Mylapore, Chennai - 600004",
    bloodGroup: "O+",
    allergies: "Penicillin, Sulfa drugs",
    chronicIllnesses: "Hypertension, Type-2 Diabetes Mellitus",
    emergencyContact: "Anbarasan (Son) - 9840987654",
    fingerprintToken: "FP_MUTHUVEL_68M_O_POS",
    priority: "Elderly",
    visits: [
      {
        date: "2026-03-10",
        hospital: "Government General Hospital, Chennai",
        doctor: "Dr. A. Ramachandran, MD",
        vitals: {
          systolicBP: 150,
          diastolicBP: 95,
          bloodSugar: 185, // mg/dL (Random)
          temperature: 98.4,
          weight: 74,
          pulse: 82
        },
        clinicalNotes: "Patient complained of mild headache and occasional dizziness. Non-compliant with Metformin. Counseled on diet control.",
        prescription: [
          { name: "Metformin 500mg", dosage: "1-0-1 (After Food)", duration: "30 Days", status: "In Stock" },
          { name: "Amlodipine 5mg", dosage: "0-0-1 (Night)", duration: "30 Days", status: "In Stock" }
        ]
      },
      {
        date: "2026-05-15",
        hospital: "Government General Hospital, Chennai",
        doctor: "Dr. A. Ramachandran, MD",
        vitals: {
          systolicBP: 142,
          diastolicBP: 88,
          bloodSugar: 140, // mg/dL (Fasting)
          temperature: 98.6,
          weight: 73,
          pulse: 78
        },
        clinicalNotes: "Vitals improving. Headache resolved. Patient is regular with Amlodipine. BP controlled compared to last visit.",
        prescription: [
          { name: "Metformin 500mg", dosage: "1-0-1 (After Food)", duration: "30 Days", status: "In Stock" },
          { name: "Amlodipine 5mg", dosage: "0-0-1 (Night)", duration: "30 Days", status: "In Stock" }
        ]
      }
    ]
  },
  {
    id: "PT-2026-0002",
    householdId: "HH-4021-09",
    name: "Karpagam Karunanidhi",
    age: 62,
    gender: "Female",
    phone: "9840123456",
    address: "12, Sannathi Street, Mylapore, Chennai - 600004",
    bloodGroup: "B+",
    allergies: "None reported",
    chronicIllnesses: "Osteoarthritis",
    emergencyContact: "Anbarasan (Son) - 9840987654",
    fingerprintToken: "FP_KARPAGAM_62F_B_POS",
    priority: "Elderly",
    visits: [
      {
        date: "2026-04-02",
        hospital: "Government General Hospital, Chennai",
        doctor: "Dr. S. Meena, MS (Ortho)",
        vitals: {
          systolicBP: 130,
          diastolicBP: 80,
          bloodSugar: 110,
          temperature: 98.4,
          weight: 68,
          pulse: 72
        },
        clinicalNotes: "Bilateral knee joint pain. Crepitus present. Diagnosed with Grade II Osteoarthritis. Prescribed analgesics and daily knee exercises.",
        prescription: [
          { name: "Paracetamol 650mg", dosage: "1-0-1 (PRN - Pain)", duration: "10 Days", status: "In Stock" },
          { name: "Calcium + Vit D3", dosage: "0-1-0", duration: "30 Days", status: "In Stock" }
        ]
      }
    ]
  },
  {
    id: "PT-2026-0003",
    householdId: "HH-5091-23",
    name: "Priyanka Pandian",
    age: 26,
    gender: "Female",
    phone: "9442110033",
    address: "45, Gandhi Road, Othakadai, Madurai - 625107",
    bloodGroup: "A-",
    allergies: "Aspirin, Shellfish",
    chronicIllnesses: "Pregnancy (2nd Trimester - 24 Weeks)",
    emergencyContact: "Pandian (Husband) - 9442110044",
    fingerprintToken: "FP_PRIYANKA_26F_A_NEG",
    priority: "Pregnant",
    visits: [
      {
        date: "2026-02-18",
        hospital: "Government Rajaji Hospital, Madurai",
        doctor: "Dr. K. Anuradha, DGO",
        vitals: {
          systolicBP: 110,
          diastolicBP: 70,
          bloodSugar: 95,
          temperature: 98.6,
          weight: 56,
          pulse: 80
        },
        clinicalNotes: "First ANC registration. Urine albumin nil. Vitals stable. Fetal heart rate 142 bpm. Recommended routine scan.",
        prescription: [
          { name: "Iron & Folic Acid", dosage: "0-1-0 (After Lunch)", duration: "90 Days", status: "In Stock" },
          { name: "Calcium Carbonate", dosage: "1-0-0 (After Breakfast)", duration: "90 Days", status: "In Stock" }
        ]
      },
      {
        date: "2026-05-20",
        hospital: "Government Rajaji Hospital, Madurai",
        doctor: "Dr. K. Anuradha, DGO",
        vitals: {
          systolicBP: 138,
          diastolicBP: 88,
          bloodSugar: 145,
          temperature: 98.2,
          weight: 61,
          pulse: 85
        },
        clinicalNotes: "Second ANC check. Fetal movements satisfactory. Mild ankle edema. Checked gestational diabetes risk. Advised low salt and low sugar diet.",
        prescription: [
          { name: "Iron & Folic Acid", dosage: "0-1-0 (After Lunch)", duration: "60 Days", status: "In Stock" },
          { name: "Calcium Carbonate", dosage: "1-0-0 (After Breakfast)", duration: "60 Days", status: "In Stock" }
        ]
      }
    ]
  },
  {
    id: "PT-2026-0004",
    householdId: "HH-1082-55",
    name: "Selvam Duraisamy",
    age: 45,
    gender: "Male",
    phone: "9150022446",
    address: "B-24, TNHB Quarters, Salem - 636008",
    bloodGroup: "AB+",
    allergies: "Sulfa allergies",
    chronicIllnesses: "Chronic Asthma",
    emergencyContact: "Kalpana (Wife) - 9150022447",
    fingerprintToken: "FP_SELVAM_45M_AB_POS",
    priority: "Normal",
    visits: [
      {
        date: "2026-05-01",
        hospital: "Government Mohan Kumaramangalam GH, Salem",
        doctor: "Dr. R. Vignesh, MD (Chest)",
        vitals: {
          systolicBP: 120,
          diastolicBP: 80,
          bloodSugar: 102,
          temperature: 98.4,
          weight: 70,
          pulse: 74
        },
        clinicalNotes: "Patient complained of increased wheezing at night due to seasonal change. Salbutamol inhaler prescribed.",
        prescription: [
          { name: "Salbutamol Inhaler 100mcg", dosage: "2 puffs as needed", duration: "1 Inhaler", status: "In Stock" },
          { name: "Montelukast 10mg", dosage: "0-0-1 (Night)", duration: "30 Days", status: "In Stock" }
        ]
      }
    ]
  },
  {
    id: "PT-2026-0005",
    householdId: "HH-1082-55",
    name: "Kavin Selvam",
    age: 9,
    gender: "Male",
    phone: "9150022446",
    address: "B-24, TNHB Quarters, Salem - 636008",
    bloodGroup: "O+",
    allergies: "Dust, Peanuts",
    chronicIllnesses: "None",
    emergencyContact: "Selvam (Father) - 9150022446",
    fingerprintToken: "FP_KAVIN_9M_O_POS",
    priority: "Normal",
    visits: [
      {
        date: "2026-06-10",
        hospital: "Government Mohan Kumaramangalam GH, Salem",
        doctor: "Dr. M. Geetha, DCH (Pedi)",
        vitals: {
          systolicBP: 100,
          diastolicBP: 60,
          bloodSugar: 85,
          temperature: 101.5,
          weight: 28,
          pulse: 105
        },
        clinicalNotes: "Acute tonsillitis, high-grade fever for 2 days. Throat congestion observed.",
        prescription: [
          { name: "Amoxicillin Syrup 250mg/5ml", dosage: "5ml twice daily", duration: "5 Days", status: "In Stock" },
          { name: "Paracetamol Syrup 250mg/5ml", dosage: "5ml every 6 hours if fever", duration: "5 Days", status: "In Stock" }
        ]
      }
    ]
  }
];

const MOCK_MEDICINES = [
  { name: "Metformin 500mg", genericName: "Metformin", stock: 1250, status: "In Stock", price: 1.20, category: "Diabetes", alternatives: [] },
  { name: "Glimerpiride 2mg", genericName: "Glimepiride", stock: 0, status: "Out of Stock", price: 2.50, category: "Diabetes", alternatives: ["Metformin 500mg"] },
  { name: "Amlodipine 5mg", genericName: "Amlodipine", stock: 3400, status: "In Stock", price: 0.80, category: "Hypertension", alternatives: [] },
  { name: "Losartan 50mg", genericName: "Losartan Potassium", stock: 45, status: "Low Stock", price: 3.10, category: "Hypertension", alternatives: ["Amlodipine 5mg", "Telmisartan 40mg"] },
  { name: "Telmisartan 40mg", genericName: "Telmisartan", stock: 820, status: "In Stock", price: 2.20, category: "Hypertension", alternatives: [] },
  { name: "Paracetamol 650mg", genericName: "Acetaminophen", stock: 15000, status: "In Stock", price: 0.50, category: "Analgesic / Antipyretic", alternatives: [] },
  { name: "Ibuprofen 400mg", genericName: "Ibuprofen", stock: 0, status: "Out of Stock", price: 1.10, category: "Analgesic / NSAID", alternatives: ["Paracetamol 650mg", "Aceclofenac 100mg"] },
  { name: "Aceclofenac 100mg", genericName: "Aceclofenac", stock: 4300, status: "In Stock", price: 1.80, category: "Analgesic", alternatives: [] },
  { name: "Montelukast 10mg", genericName: "Montelukast", stock: 950, status: "In Stock", price: 4.50, category: "Asthma / Allergy", alternatives: [] },
  { name: "Salbutamol Inhaler 100mcg", genericName: "Albuterol Inhaler", stock: 120, status: "In Stock", price: 15.00, category: "Asthma / Bronchodilator", alternatives: [] },
  { name: "Calcium + Vit D3", genericName: "Calcium + Vitamin D3", stock: 6800, status: "In Stock", price: 1.50, category: "Supplement", alternatives: [] },
  { name: "Iron & Folic Acid", genericName: "Ferrous Salts + Folic Acid", stock: 12000, status: "In Stock", price: 0.30, category: "Maternal Health", alternatives: [] },
  { name: "Amoxicillin Syrup 250mg/5ml", genericName: "Amoxicillin Oral Suspension", stock: 240, status: "In Stock", price: 18.00, category: "Antibiotic", alternatives: [] },
  { name: "Cefixime 200mg", genericName: "Cefixime Trihydrate", stock: 0, status: "Out of Stock", price: 12.00, category: "Antibiotic", alternatives: ["Amoxicillin Syrup 250mg/5ml"] }
];

const DISTRICT_STATS = {
  districts: ["Chennai", "Madurai", "Coimbatore", "Salem", "Trichy", "Tirunelveli"],
  dailyOPLoad: [14200, 9800, 8500, 7200, 6800, 5900],
  diseases: {
    "Diabetes": [28, 22, 24, 18, 19, 15],
    "Hypertension": [34, 30, 28, 24, 25, 22],
    "Seasonal Dengue / Viral Fever": [12, 18, 8, 22, 14, 19],
    "Asthma & COPD": [15, 10, 22, 16, 12, 11]
  },
  outbreaks: [
    { district: "Salem", disease: "Seasonal Dengue / Viral Fever", alertLevel: "High Risk", message: "Spike of 22% in viral fevers reported at primary health centers over last 14 days." },
    { district: "Tirunelveli", disease: "Seasonal Dengue / Viral Fever", alertLevel: "Moderate Risk", message: "Gradual rise of viral cases due to intermittent rains. Preventive source reduction advised." },
    { district: "Coimbatore", disease: "Asthma & COPD", alertLevel: "Info", message: "High dust and weather change triggering asthmatic cases." }
  ]
};

// Exports for browsers
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOCK_PATIENTS, MOCK_MEDICINES, DISTRICT_STATS };
} else {
  window.TN_ECARE_MOCK_DATA = { MOCK_PATIENTS, MOCK_MEDICINES, DISTRICT_STATS };
}
