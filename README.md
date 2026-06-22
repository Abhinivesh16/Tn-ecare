# TN-eCare: Fingerprint-Based Offline Digital Health Record System

An offline-first, fingerprint-authenticated digital health system designed for Government Hospitals (GH) in Tamil Nadu. The system eliminates paper-based OP sheets, prevents patient mismatches, supports doctors with a clinical decision support system (CDSS), and links families under shared household identifiers.

## Technologies Used
- **Core**: Vanilla HTML5, CSS3, ES6 JavaScript
- **Local Storage Layer**: Robust Web Storage API for local buffering (simulating IndexedDB)
- **Voice Recognition**: Native browser Web Speech API (`ta-IN` Tamil locale)
- **Design Theme**: Custom dark theme-first layout matching premium dashboard aesthetics with responsive components

---

## Key Features Built & Simulated

1. **🔐 Biometric Identity Association**: 
   - Nurses can register new fingerprints and bind them directly to a patient record.
   - Users can test scanning using pre-seeded fingerprint tokens from the mock patient database.
2. **📁 Offline-First Data Store**:
   - Toggling the **Online/Offline Status Indicator** in the header disconnects the network status.
   - When offline, patient edits, new registrations, and doctor visits write locally.
   - Reconnecting the status triggers an active sync animation and flushes the buffer to the central state database.
3. **🧠 Clinical Decision Support System (CDSS)**:
   - Evaluates vitals in real time (blood pressure, temperature, random glucose, pulse, and weight).
   - Dynamically checks family history profiles (e.g. alerts if family members have type-2 diabetes).
   - Computes weight change percentage and alerts if weight fluctuations exceed 5%.
4. **🚑 Biometric Emergency Mode**:
   - In emergency conditions, scanning a fingerprint instantly pulls up blood group, allergies, chronic conditions, and emergency contacts bypassing authentication.
5. **⏳ OP Queue System & Prioritization**:
   - Generates priority tokens (`OP-101-E` for Elderly, `OP-102-P` for Pregnant, `OP-103-EM` for Emergency, etc.).
   - Prioritizes emergency cases automatically in the consultation queue.
6. **🗣 Tamil Voice Clinical Dictation**:
   - Uses Web Speech API for Tamil voice-to-text dictation.
   - Fallback button widgets map standard spoken Tamil clinical terms (e.g., "காய்ச்சல் மற்றும் கடுமையான தலைவலி") into structured English consultation records.
7. **📦 Medicine Stock & Alternative Recommendations**:
   - Displays live inventory status (In Stock, Low Stock, Out of Stock).
   - If an out-of-stock medicine is selected, the system triggers a warning alert recommending bioequivalent alternatives.
8. **📊 State surveillance analytics**:
   - District-level filter displays OP load metrics, seasonal outbreak charts, and public health risk logs.
9. **📱 Mobile Patient Companion App**:
   - Responsive mockup containing active prescriptions, dosage schedules, QR codes, and next-visit details.

---

## Walkthrough Testing Guide

### Scenario 1: Biometric Patient Enrollment (Nurse)
1. Navigate to the **Fingerprint Enroll** tab.
2. Search for a patient (e.g., type `Muthuvel` or `PT-2026-0001`).
3. Click a mock finger profile in the selector list, then click the **biometric scanner circle** to scan.
4. Click **Link Biometric Identity**.

### Scenario 2: Doctor Consultation & Voice Dictation
1. Navigate to the **Doctor Portal** tab.
2. Click **Call Patient** on the right queue panel to bring in **Priyanka Pandian** (gestational 2nd trimester patient).
3. Review her records. Notice that the CDSS displays warning alerts for gestational sugar indicators and high BP thresholds, as well as a warning for family diabetic predisposition.
4. Click **Montelukast 10mg** in the prescription builder. Note it's in stock. Select **Glimerpiride 2mg** or **Cefixime 200mg** (Out of Stock). The system suggests alternatives.
5. Under voice dictation, click the preset button **காய்ச்சல் மற்றும் கடுமையான தலைவலி**. It will transcribe Tamil speech and append a clinical translation to your notes.
6. Click **Sign & Save Consultation Visit Record**.

### Scenario 3: Offline Registration & Central Syncing
1. Click the **Online** status indicator in the header to switch to **Offline Mode**.
2. Go to the **OP Registration** tab. Register a new patient. Note that the generated token persists locally.
3. Switch back to **Online**. Watch the background sync overlay activate, processing and syncing the offline queue to the state registry.
4. View the updated statistics under the **Analytics Dashboard** or check the security logs.

### Scenario 4: Emergency Biometric Access
1. Go to the **Emergency Lookup** tab.
2. Click one of the mock biometric cards and click the fingerprint scanner.
3. The patient's blood group, chronic asthma/diabetic conditions, and emergency numbers load instantly.
