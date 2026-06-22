// TN-eCare: Core Application Logic

// Global State
let db = null;
let currentPatient = null;
let currentLanguage = 'en'; // 'en' or 'ta'
let currentRole = 'op-receiver'; // 'op-receiver', 'nurse', 'doctor', 'emergency', 'admin', 'patient-app'
let isOnline = true;
let syncQueue = [];
let recognition = null;
let isRecording = false;

// Audit Logging Helper
function addAuditLog(action, details, user = "SYSTEM") {
  const logs = JSON.parse(localStorage.getItem('tnecare_audit_logs') || '[]');
  const logEntry = {
    timestamp: new Date().toISOString(),
    action,
    details,
    user
  };
  logs.unshift(logEntry);
  localStorage.setItem('tnecare_audit_logs', JSON.stringify(logs));
  renderAuditLogs();
}

// Database Layer using LocalStorage (for bulletproof reliability & offline simulation)
const DB = {
  init() {
    if (!localStorage.getItem('tnecare_patients')) {
      localStorage.setItem('tnecare_patients', JSON.stringify(window.TN_ECARE_MOCK_DATA.MOCK_PATIENTS));
      addAuditLog("DATABASE_INIT", "Database seeded with default Tamil Nadu patient records");
    }
    if (!localStorage.getItem('tnecare_medicines')) {
      localStorage.setItem('tnecare_medicines', JSON.stringify(window.TN_ECARE_MOCK_DATA.MOCK_MEDICINES));
    }
    if (!localStorage.getItem('tnecare_queue')) {
      // Seed queue with a couple of patients
      const patients = this.getPatients();
      const initialQueue = [
        { tokenId: "OP-101-E", patientId: patients[0].id, name: patients[0].name, priority: patients[0].priority, time: "10:30 AM", status: "Waiting" },
        { tokenId: "OP-102-E", patientId: patients[1].id, name: patients[1].name, priority: patients[1].priority, time: "10:45 AM", status: "Waiting" },
        { tokenId: "OP-103-P", patientId: patients[2].id, name: patients[2].name, priority: patients[2].priority, time: "10:50 AM", status: "Waiting" }
      ];
      localStorage.setItem('tnecare_queue', JSON.stringify(initialQueue));
    }
    if (!localStorage.getItem('tnecare_sync_queue')) {
      localStorage.setItem('tnecare_sync_queue', JSON.stringify([]));
    }
  },

  getPatients() {
    return JSON.parse(localStorage.getItem('tnecare_patients') || '[]');
  },

  savePatient(patient) {
    const patients = this.getPatients();
    const index = patients.findIndex(p => p.id === patient.id);
    
    if (index !== -1) {
      patients[index] = patient;
    } else {
      patients.push(patient);
    }
    
    localStorage.setItem('tnecare_patients', JSON.stringify(patients));
    
    if (!isOnline) {
      this.addToSyncQueue('UPDATE_PATIENT', patient);
      addAuditLog("OFFLINE_SAVE", `Patient ${patient.name} record saved offline (Pending Sync)`);
    } else {
      addAuditLog("ONLINE_SAVE", `Patient ${patient.name} record saved and synced to TN Central Server`);
    }
    return patient;
  },

  getMedicines() {
    return JSON.parse(localStorage.getItem('tnecare_medicines') || '[]');
  },

  updateMedicineStock(name, quantity) {
    const meds = this.getMedicines();
    const med = meds.find(m => m.name.toLowerCase() === name.toLowerCase());
    if (med) {
      med.stock = Math.max(0, med.stock - quantity);
      if (med.stock === 0) med.status = "Out of Stock";
      else if (med.stock < 50) med.status = "Low Stock";
      localStorage.setItem('tnecare_medicines', JSON.stringify(meds));
    }
  },

  getQueue() {
    return JSON.parse(localStorage.getItem('tnecare_queue') || '[]');
  },

  addToQueue(patientId, name, priority) {
    const queue = this.getQueue();
    const prefix = "OP";
    const num = 100 + queue.length + 1;
    let suffix = "N";
    if (priority === "Pregnant") suffix = "P";
    else if (priority === "Elderly") suffix = "E";
    else if (priority === "Emergency") suffix = "EM";
    
    const tokenId = `${prefix}-${num}-${suffix}`;
    const newEntry = {
      tokenId,
      patientId,
      name,
      priority,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "Waiting"
    };

    // Sort priority: Emergency first, then Pregnant, then Elderly, then Normal
    queue.push(newEntry);
    queue.sort((a, b) => {
      const rank = { "Emergency": 4, "Pregnant": 3, "Elderly": 2, "Normal": 1 };
      return rank[b.priority] - rank[a.priority];
    });

    localStorage.setItem('tnecare_queue', JSON.stringify(queue));
    
    if (!isOnline) {
      this.addToSyncQueue('ADD_QUEUE', newEntry);
    }
    
    addAuditLog("QUEUE_GENERATE", `Generated Queue Token ${tokenId} for ${name} (${priority})`);
    return tokenId;
  },

  removeFromQueue(tokenId) {
    let queue = this.getQueue();
    queue = queue.filter(item => item.tokenId !== tokenId);
    localStorage.setItem('tnecare_queue', JSON.stringify(queue));
  },

  addToSyncQueue(action, payload) {
    const sq = JSON.parse(localStorage.getItem('tnecare_sync_queue') || '[]');
    sq.push({ id: Date.now() + Math.random(), action, payload, timestamp: new Date().toISOString() });
    localStorage.setItem('tnecare_sync_queue', JSON.stringify(sq));
    updateSyncUI();
  },

  getSyncQueue() {
    return JSON.parse(localStorage.getItem('tnecare_sync_queue') || '[]');
  },

  clearSyncQueue() {
    localStorage.setItem('tnecare_sync_queue', JSON.stringify([]));
    updateSyncUI();
  }
};

// UI Translations
const TRANSLATIONS = {
  en: {
    app_title: "TN-eCare Digital Health System",
    dept_tag: "Government of Tamil Nadu",
    role_op: "OP Registration",
    role_nurse: "Fingerprint Enroll",
    role_doctor: "Doctor Portal",
    role_emergency: "Emergency Lookup",
    role_admin: "Analytics Dashboard",
    role_patient: "Patient Summary",
    status_online: "Online",
    status_offline: "Offline Mode",
    welcome: "Welcome",
    scan_finger: "Scan Fingerprint to Access Record",
    scan_desc: "Place the patient's thumb on the biometric reader.",
    enroll_finger: "Enroll Patient Biometric Token",
    link_success: "Biometric linked to ID successfully",
    emergency_title: "🚨 Emergency Biometric Scan",
    emergency_desc: "Access critical life-saving information immediately",
    vitals_bp: "Blood Pressure",
    vitals_sugar: "Blood Sugar",
    vitals_temp: "Temperature",
    vitals_weight: "Weight",
    vitals_pulse: "Pulse Rate",
    dictate_notes: "Dictate Clinical Notes (Tamil Supported)",
    prescription: "Digital Prescription Builder",
    med_name: "Medicine Name",
    dosage: "Dosage",
    duration: "Duration",
    stock_status: "Availability",
    actions: "Actions",
    no_records: "No patient record loaded. Please scan a fingerprint.",
    prev_visits: "Previous Consultation Visits",
    sync_alert: "Pending offline updates to sync: ",
    household: "Linked Family Members (Household ID: ",
    sub_warning: "⚠️ Stock alert: Generic substitute recommended"
  },
  ta: {
    app_title: "டி.என்-இகேர் டிஜிட்டல் சுகாதார கணினி",
    dept_tag: "தமிழ்நாடு அரசு",
    role_op: "OP பதிவு",
    role_nurse: "கைரேகை பதிவு",
    role_doctor: "மருத்துவர் பக்கம்",
    role_emergency: "அவசர சிகிச்சை",
    role_admin: "சுகாதார வரைபடம்",
    role_patient: "நோயாளி சுருக்கம்",
    status_online: "இணைய தொடர்பு உள்ளது",
    status_offline: "ஆஃப்லைன் பயன்முறை",
    welcome: "வரவேற்கிறோம்",
    scan_finger: "கைரேகையை ஸ்கேன் செய்து விவரங்களை பார்க்கவும்",
    scan_desc: "பயோமெட்ரிக் ரீடரில் நோயாளியின் பெருவிரலை வைக்கவும்.",
    enroll_finger: "பயோமெட்ரிக் டோக்கன் பதிவு செய்க",
    link_success: "கைரேகை வெற்றிகரமாக இணைக்கப்பட்டது",
    emergency_title: "🚨 அவசர பயோமெட்ரிக் ஸ்கேன்",
    emergency_desc: "உயிர்காக்கும் முக்கிய தகவல்களை உடனடியாக பெறவும்",
    vitals_bp: "இரத்த அழுத்தம்",
    vitals_sugar: "இரத்த சர்க்கரை",
    vitals_temp: "உடல் வெப்பநிலை",
    vitals_weight: "உடல் எடை",
    vitals_pulse: "நாடித்துடிப்பு",
    dictate_notes: "மருத்துவ குறிப்புகளை பேசுங்கள் (தமிழ் ஆதரவு)",
    prescription: "டிஜிட்டல் மருந்து சீட்டு",
    med_name: "மருந்தின் பெயர்",
    dosage: "அளவு (dosage)",
    duration: "நாட்கள்",
    stock_status: "இருப்பு நிலை",
    actions: "செயல்கள்",
    no_records: "நோயாளி விவரம் இல்லை. கைரேகையை ஸ்கேன் செய்யவும்.",
    prev_visits: "முந்தைய மருத்துவ வருகைகள்",
    sync_alert: "ஆஃப்லைன் பதிவுகள் காப்பகத்திற்கு அனுப்பப்பட வேண்டும்: ",
    household: "இணைக்கப்பட்ட குடும்ப உறுப்பினர்கள் (குடும்ப ஐடி: ",
    sub_warning: "⚠️ மருந்து தட்டுப்பாடு: மாற்று மருந்து பரிந்துரைக்கப்படுகிறது"
  }
};

// Initial setup
document.addEventListener("DOMContentLoaded", () => {
  DB.init();
  setupLanguage();
  setupNavigation();
  setupOnlineToggle();
  setupBiometrics();
  setupQueueManagement();
  setupSpeechRecognition();
  setupPrescriptionBuilder();
  setupDistrictAnalytics();
  
  // Seed UI charts and queue boards
  renderQueueBoards();
  renderOutbreakAlerts();
  updateSyncUI();
  
  // Default to OP receiver view
  switchView('op-receiver');
});

// Setup Language dynamic translation
function setupLanguage() {
  const toggleBtn = document.getElementById("lang-btn");
  toggleBtn.addEventListener("click", () => {
    currentLanguage = currentLanguage === 'en' ? 'ta' : 'en';
    toggleBtn.textContent = currentLanguage === 'en' ? 'தமிழ்' : 'English';
    translatePage();
  });
}

function translatePage() {
  const dict = TRANSLATIONS[currentLanguage];
  
  // Select all elements with data-translate attribute
  document.querySelectorAll("[data-translate]").forEach(elem => {
    const key = elem.getAttribute("data-translate");
    if (dict[key]) {
      if (elem.tagName === "INPUT" || elem.tagName === "TEXTAREA") {
        elem.placeholder = dict[key];
      } else {
        elem.textContent = dict[key];
      }
    }
  });

  // Keep specific dynamic text translating nicely
  if (!currentPatient) {
    const defaultDoctorPatMsg = document.getElementById("doctor-patient-message");
    if (defaultDoctorPatMsg) defaultDoctorPatMsg.textContent = dict.no_records;
    const defaultPatientAppMsg = document.getElementById("patient-app-message");
    if (defaultPatientAppMsg) defaultPatientAppMsg.textContent = dict.no_records;
  }
}

// Setup View switcher navigation
function setupNavigation() {
  document.querySelectorAll(".nav-tab").forEach(tab => {
    tab.addEventListener("click", (e) => {
      const targetRole = e.currentTarget.getAttribute("data-role");
      switchView(targetRole);
    });
  });
}

function switchView(role) {
  currentRole = role;
  
  // Update nav UI
  document.querySelectorAll(".nav-tab").forEach(tab => {
    if (tab.getAttribute("data-role") === role) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });
  
  // Toggle sections
  document.querySelectorAll(".view-section").forEach(sec => {
    if (sec.id === `${role}-section`) {
      sec.classList.add("active");
    } else {
      sec.classList.remove("active");
    }
  });

  // Action hook on view change
  if (role === 'admin') {
    renderCharts("Chennai");
    renderAuditLogs();
  }

  // Auto load patient data in respective portals if loaded
  if (currentPatient) {
    loadPatientIntoUI(currentPatient);
  }
}

// Online/Offline simulation toggles
function setupOnlineToggle() {
  const toggle = document.getElementById("online-toggle");
  toggle.addEventListener("click", () => {
    isOnline = !isOnline;
    if (isOnline) {
      toggle.classList.remove("offline");
      toggle.classList.add("online");
      toggle.querySelector(".status-text").setAttribute("data-translate", "status_online");
      toggle.querySelector(".status-text").textContent = TRANSLATIONS[currentLanguage].status_online;
      
      // Sync local updates
      triggerDataSync();
    } else {
      toggle.classList.remove("online");
      toggle.classList.add("offline");
      toggle.querySelector(".status-text").setAttribute("data-translate", "status_offline");
      toggle.querySelector(".status-text").textContent = TRANSLATIONS[currentLanguage].status_offline;
      addAuditLog("OFFLINE_ENTER", "System disconnected. Operating in secure offline mode.");
    }
    translatePage();
  });
}

function updateSyncUI() {
  const syncQueueData = DB.getSyncQueue();
  const banner = document.getElementById("sync-overlay");
  
  if (syncQueueData.length > 0) {
    banner.style.display = "flex";
    document.getElementById("sync-count").textContent = syncQueueData.length;
  } else {
    banner.style.display = "none";
  }
}

function triggerDataSync() {
  const queue = DB.getSyncQueue();
  if (queue.length === 0) return;
  
  addAuditLog("SYNC_START", `Initiated background sync of ${queue.length} offline health records.`);
  
  const spinner = document.querySelector(".sync-spinner");
  spinner.style.borderColor = "rgba(255,255,255,0.2)";
  spinner.style.borderTopColor = "#10b981"; // change to green
  
  setTimeout(() => {
    // Process local queues onto central database (all mapped successfully)
    const patients = DB.getPatients();
    
    queue.forEach(item => {
      if (item.action === 'UPDATE_PATIENT') {
        const idx = patients.findIndex(p => p.id === item.payload.id);
        if (idx !== -1) patients[idx] = item.payload;
        else patients.push(item.payload);
      }
      // Log central sync confirmation
      addAuditLog("SYNC_ITEM_SUCCESS", `Synced patient ID ${item.payload.id || item.payload.patientId} to state core database.`);
    });
    
    localStorage.setItem('tnecare_patients', JSON.stringify(patients));
    DB.clearSyncQueue();
    addAuditLog("SYNC_COMPLETE", "Biometric sync completed. Central cloud database is up to date.");
    
    // Reset banner
    spinner.style.borderTopColor = "var(--primary)";
    
    // Refresh view states
    if (currentPatient) {
      currentPatient = DB.getPatients().find(p => p.id === currentPatient.id);
      loadPatientIntoUI(currentPatient);
    }
    renderQueueBoards();
  }, 2000);
}

// Biometric fingerprint scanning simulation
function setupBiometrics() {
  // Nurse enrollment panel buttons
  document.getElementById("enroll-reg-search").addEventListener("click", () => {
    const q = document.getElementById("enroll-search-input").value.trim().toLowerCase();
    const patients = DB.getPatients();
    const matched = patients.find(p => p.id.toLowerCase() === q || p.name.toLowerCase().includes(q));
    
    const statusBox = document.getElementById("enroll-search-status");
    if (matched) {
      statusBox.style.color = "var(--secondary)";
      statusBox.innerHTML = `✅ Found: <strong>${matched.name}</strong> (${matched.id}) - Ready to bind biometric key.`;
      document.getElementById("enroll-scanner-box").setAttribute("data-target-id", matched.id);
      document.getElementById("btn-enroll-fingerprint").disabled = false;
    } else {
      statusBox.style.color = "var(--danger)";
      statusBox.innerHTML = "❌ Patient record not found. Please register demographics first.";
      document.getElementById("btn-enroll-fingerprint").disabled = true;
    }
  });

  // Scanner Simulator triggers
  setupScannerAction("doctor-scanner-box", (token) => {
    // Scan match on doctor view
    const patient = matchFingerprint(token);
    if (patient) {
      currentPatient = patient;
      loadPatientIntoUI(patient);
      addAuditLog("BIOMETRIC_VERIFY", `Verified doctor portal access for ${patient.name} via fingerprint scan.`, "Dr. Ramachandran");
    } else {
      showScanError("doctor-scanner-box", "Fingerprint record mismatch. No match found on server.");
    }
  });

  setupScannerAction("nurse-scanner-box", (token) => {
    // Nurse enrollment fingerprint binding
    const targetId = document.getElementById("enroll-scanner-box").getAttribute("data-target-id");
    if (!targetId) {
      showScanError("nurse-scanner-box", "Please search and select a patient first.");
      return;
    }
    
    const patients = DB.getPatients();
    const patient = patients.find(p => p.id === targetId);
    if (patient) {
      patient.fingerprintToken = token;
      DB.savePatient(patient);
      
      const box = document.getElementById("nurse-scanner-box");
      box.classList.add("success");
      box.querySelector(".scan-status-text").innerHTML = `<span style="color:var(--secondary)">✔ Fingerprint bound to ID ${patient.id}!</span>`;
      addAuditLog("BIOMETRIC_ENROLL", `Linked secure fingerprint token ${token} to patient ${patient.name}.`);
      
      // Update enrollment selector list
      renderBiometricSelectors();
    }
  });

  setupScannerAction("emergency-scanner-box", (token) => {
    // Emergency scan
    const patient = matchFingerprint(token);
    if (patient) {
      currentPatient = patient;
      loadEmergencyPatientUI(patient);
      addAuditLog("EMERGENCY_ACCESS", `CRITICAL: Bypassed auth to access allergy/clinical profiles for ${patient.name} via biometric scan.`, "EMERGENCY_DEPT");
    } else {
      showScanError("emergency-scanner-box", "No matching biometric found. Check device connectivity.");
    }
  });

  renderBiometricSelectors();
}

// Link scanner visual states to mock finger profiles
function setupScannerAction(boxId, onSuccess) {
  const box = document.getElementById(boxId);
  const container = box.querySelector(".fingerprint-icon-container");
  
  container.addEventListener("click", () => {
    // Trigger scanning animation
    box.classList.remove("success");
    box.classList.add("scanning");
    box.querySelector(".scan-status-text").innerHTML = "Scanning fingerprint... Hold still.";
    
    // Choose selected biometric from demo profile buttons
    const activeDemoBtn = box.querySelector(".demo-user-btn.selected");
    const token = activeDemoBtn ? activeDemoBtn.getAttribute("data-token") : box.getAttribute("data-default-token");
    
    setTimeout(() => {
      box.classList.remove("scanning");
      if (token) {
        box.classList.add("success");
        box.querySelector(".scan-status-text").innerHTML = "Biometric scanned successfully!";
        onSuccess(token);
      } else {
        showScanError(boxId, "Scanning failed. Biometric template unreadable.");
      }
    }, 1500);
  });
}

function showScanError(boxId, msg) {
  const box = document.getElementById(boxId);
  box.classList.remove("scanning", "success");
  box.querySelector(".scan-status-text").innerHTML = `<span style="color:var(--danger)">❌ ${msg}</span>`;
  addAuditLog("BIOMETRIC_FAIL", `Failed fingerprint scan attempts on ${boxId}`);
}

function matchFingerprint(token) {
  const patients = DB.getPatients();
  return patients.find(p => p.fingerprintToken === token);
}

// Generate patient selection lists to test biometrics in browser mockup
function renderBiometricSelectors() {
  const patients = DB.getPatients();
  
  const doctorDemo = document.getElementById("doctor-demo-users");
  const emergencyDemo = document.getElementById("emergency-demo-users");
  const nurseDemo = document.getElementById("nurse-demo-users");
  
  const makeBtnList = (patientsList) => {
    return patientsList.map(p => {
      const hasFp = p.fingerprintToken ? "Registered" : "No Fingerprint";
      const token = p.fingerprintToken || `FP_TEMP_${p.id}`;
      return `
        <button class="demo-user-btn" data-token="${token}" onclick="selectDemoUser(this)">
          <span class="name">${p.name}</span>
          <span class="details">${p.gender}, ${p.age} • ${hasFp}</span>
        </button>
      `;
    }).join("");
  };

  if (doctorDemo) doctorDemo.innerHTML = makeBtnList(patients);
  if (emergencyDemo) emergencyDemo.innerHTML = makeBtnList(patients);
  if (nurseDemo) nurseDemo.innerHTML = makeBtnList(patients);
}

window.selectDemoUser = function(btn) {
  const parent = btn.parentElement;
  parent.querySelectorAll(".demo-user-btn").forEach(b => b.classList.remove("selected", "btn-primary"));
  btn.classList.add("selected");
  
  // Store selected token on parent scanner box
  const scannerBox = parent.closest(".glass-card").querySelector(".fingerprint-scanner-box");
  if (scannerBox) {
    scannerBox.setAttribute("data-default-token", btn.getAttribute("data-token"));
  }
};

// UI loaders for loaded Patient records
function loadPatientIntoUI(patient) {
  // Update Doctor consultation layout
  const docContainer = document.getElementById("doctor-patient-data");
  const docPlaceholder = document.getElementById("doctor-patient-message");
  
  if (docContainer) {
    docPlaceholder.style.display = "none";
    docContainer.style.display = "block";
    
    // Demographics
    document.getElementById("doc-p-name").textContent = patient.name;
    document.getElementById("doc-p-id").textContent = patient.id;
    document.getElementById("doc-p-gender").textContent = patient.gender;
    document.getElementById("doc-p-age").textContent = patient.age;
    document.getElementById("doc-p-phone").textContent = patient.phone;
    document.getElementById("doc-p-allergies").textContent = patient.allergies;
    document.getElementById("doc-p-chronic").textContent = patient.chronicIllnesses;
    
    // Check Decision Support warnings on Vitals
    runVitalsCDSS(patient);
    
    // Render Family Linking
    renderFamilyMembers(patient);
    
    // Render Previous Visits table
    renderPreviousVisits(patient);
  }

  // Update Patient App View
  const patContainer = document.getElementById("patient-app-data");
  const patPlaceholder = document.getElementById("patient-app-message");
  
  if (patContainer) {
    patPlaceholder.style.display = "none";
    patContainer.style.display = "block";
    
    document.getElementById("pat-app-name").textContent = patient.name;
    document.getElementById("pat-app-id").textContent = patient.id;
    
    // Set medicine reminders from the latest visit's prescriptions
    renderPatientReminders(patient);
  }
}

function loadEmergencyPatientUI(patient) {
  const display = document.getElementById("emergency-patient-profile");
  display.style.display = "block";
  
  document.getElementById("em-name").textContent = patient.name;
  document.getElementById("em-age-gender").textContent = `${patient.age} / ${patient.gender}`;
  document.getElementById("em-blood").textContent = patient.bloodGroup;
  document.getElementById("em-allergies").textContent = patient.allergies;
  document.getElementById("em-chronic").textContent = patient.chronicIllnesses;
  document.getElementById("em-contact").textContent = patient.emergencyContact;
}

// Queue management
function setupQueueManagement() {
  // OP register submit
  document.getElementById("op-register-form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("op-name").value.trim();
    const age = parseInt(document.getElementById("op-age").value);
    const gender = document.getElementById("op-gender").value;
    const phone = document.getElementById("op-phone").value.trim();
    const blood = document.getElementById("op-blood").value;
    const allergies = document.getElementById("op-allergies").value.trim() || "None reported";
    const chronic = document.getElementById("op-chronic").value.trim() || "None";
    const priority = document.getElementById("op-priority").value;
    const emergencyContactName = document.getElementById("op-emergency-contact").value.trim();
    
    // Check household linkage code
    const householdId = document.getElementById("op-household-id").value.trim() || "HH-" + Math.floor(1000 + Math.random() * 9000) + "-01";
    
    const patientId = "PT-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);
    
    const newPatient = {
      id: patientId,
      householdId,
      name,
      age,
      gender,
      phone,
      address: "Tamil Nadu Government Hospital Precinct",
      bloodGroup: blood,
      allergies,
      chronicIllnesses: chronic,
      emergencyContact: emergencyContactName,
      fingerprintToken: null, // to be bound by nurse
      priority,
      visits: []
    };
    
    DB.savePatient(newPatient);
    const tokenId = DB.addToQueue(patientId, name, priority);
    
    // Display print receipt
    const printArea = document.getElementById("op-print-receipt");
    printArea.style.display = "block";
    printArea.innerHTML = `
      <div style="border: 2px dashed var(--primary); padding: 1.5rem; text-align: center; border-radius: var(--radius-sm);">
        <h4 style="color:var(--primary);margin-bottom:0.5rem">தமிழ்நாடு அரசு மருத்துவமனை • Government Hospital</h4>
        <h3>OP TOKEN RECEIPT</h3>
        <div style="font-size: 2.2rem; font-weight: 800; color: var(--secondary); margin: 0.5rem 0;">${tokenId}</div>
        <p><strong>Patient Name:</strong> ${name} (${gender}, ${age})</p>
        <p><strong>Patient ID:</strong> ${patientId}</p>
        <p><strong>Queue Category:</strong> ${priority}</p>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:0.5rem">Scan receipt QR or biometric at the Doctor Consultation Desk.</p>
        <button class="btn btn-outline" style="margin-top:1rem" onclick="window.print()">🖨 Print Token Sheet</button>
      </div>
    `;
    
    // Clean form
    document.getElementById("op-register-form").reset();
    renderQueueBoards();
    renderBiometricSelectors();
  });
}

function renderQueueBoards() {
  const queue = DB.getQueue();
  const opQueueList = document.getElementById("op-queue-list");
  const docQueueList = document.getElementById("doc-queue-list");
  
  const buildQueueHtml = (items) => {
    if (items.length === 0) {
      return `<p style="color:var(--text-muted);text-align:center;padding:1rem">No patients currently in queue.</p>`;
    }
    
    return items.map(item => {
      const activeBtn = currentRole === 'doctor' ? 
        `<button class="btn btn-primary" style="padding: 0.2rem 0.5rem; font-size: 0.75rem" onclick="callQueuePatient('${item.patientId}', '${item.tokenId}')">Call Patient</button>` : 
        `<button class="btn btn-danger" style="padding: 0.2rem 0.5rem; font-size: 0.75rem" onclick="cancelQueueToken('${item.tokenId}')">Cancel</button>`;
        
      return `
        <div class="queue-item priority-${item.priority}">
          <div class="queue-details">
            <span class="queue-token">${item.tokenId}</span>
            <span class="queue-name">${item.name}</span>
          </div>
          <div style="display:flex; align-items:center; gap:0.5rem">
            <span class="queue-type-badge">${item.priority}</span>
            ${activeBtn}
          </div>
        </div>
      `;
    }).join("");
  };

  if (opQueueList) opQueueList.innerHTML = buildQueueHtml(queue);
  if (docQueueList) docQueueList.innerHTML = buildQueueHtml(queue);
}

window.callQueuePatient = function(patientId, tokenId) {
  const patient = DB.getPatients().find(p => p.id === patientId);
  if (patient) {
    currentPatient = patient;
    loadPatientIntoUI(patient);
    DB.removeFromQueue(tokenId);
    renderQueueBoards();
    addAuditLog("QUEUE_CALL", `Called patient ${patient.name} (${tokenId}) into doctor consultation cabin.`, "Dr. Ramachandran");
  }
};

window.cancelQueueToken = function(tokenId) {
  DB.removeFromQueue(tokenId);
  renderQueueBoards();
};

// Family linking lookup
function renderFamilyMembers(patient) {
  const familyList = document.getElementById("doc-family-members");
  if (!familyList) return;
  
  document.getElementById("doc-household-id").textContent = patient.householdId;
  const allPatients = DB.getPatients();
  
  // Find members sharing same householdId, excluding current patient
  const members = allPatients.filter(p => p.householdId === patient.householdId && p.id !== patient.id);
  
  if (members.length === 0) {
    familyList.innerHTML = `<p style="color:var(--text-muted);font-size:0.85rem">No other family members linked under this Household ID.</p>`;
    return;
  }
  
  familyList.innerHTML = members.map(m => {
    // Collect chronic problems of family to trace genetic risks
    const problems = m.chronicIllnesses !== 'None' ? m.chronicIllnesses : "No chronic issues";
    return `
      <div class="family-member-card">
        <div class="family-info">
          <span class="family-name">${m.name} (${m.age}/${m.gender})</span>
          <span style="font-size:0.75rem;color:var(--text-secondary)">Health: ${problems}</span>
        </div>
        <button class="btn btn-outline" style="padding: 0.15rem 0.4rem; font-size: 0.7rem;" onclick="loadAlternativeFamilyPatient('${m.id}')">View Record</button>
      </div>
    `;
  }).join("");
}

window.loadAlternativeFamilyPatient = function(id) {
  const patient = DB.getPatients().find(p => p.id === id);
  if (patient) {
    currentPatient = patient;
    loadPatientIntoUI(patient);
    addAuditLog("FAMILY_RECORD_OPEN", `Opened family member record for ${patient.name} (ID: ${patient.id})`);
  }
};

// CDSS Decision Support logic
function runVitalsCDSS(patient) {
  const vitalsForm = document.getElementById("vitals-form");
  const alertsBox = document.getElementById("cdss-alerts-container");
  
  // Fill vitals from patient's last recorded visit if any
  const lastVisit = patient.visits.length > 0 ? patient.visits[patient.visits.length - 1] : null;
  
  if (lastVisit) {
    document.getElementById("v-systolic").value = lastVisit.vitals.systolicBP;
    document.getElementById("v-diastolic").value = lastVisit.vitals.diastolicBP;
    document.getElementById("v-sugar").value = lastVisit.vitals.bloodSugar;
    document.getElementById("v-temp").value = lastVisit.vitals.temperature;
    document.getElementById("v-weight").value = lastVisit.vitals.weight;
    document.getElementById("v-pulse").value = lastVisit.vitals.pulse;
  } else {
    vitalsForm.reset();
  }

  evaluateVitals(patient);
  
  // Bind live check alerts on typing
  vitalsForm.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", () => evaluateVitals(patient));
  });
}

function evaluateVitals(patient) {
  const sys = parseInt(document.getElementById("v-systolic").value) || 120;
  const dia = parseInt(document.getElementById("v-diastolic").value) || 80;
  const sugar = parseInt(document.getElementById("v-sugar").value) || 100;
  const temp = parseFloat(document.getElementById("v-temp").value) || 98.6;
  const weight = parseFloat(document.getElementById("v-weight").value) || 70;
  const pulse = parseInt(document.getElementById("v-pulse").value) || 72;
  
  const alertsContainer = document.getElementById("cdss-alerts-container");
  alertsContainer.innerHTML = "";
  
  // Reset vital state highlights
  resetVitalCardStyles();
  
  const alertsList = [];
  
  // BP check
  if (sys > 140 || dia > 90) {
    setVitalCardState("card-sys", "danger", `BP: ${sys}/${dia}`);
    alertsList.push({
      title: "Hypertension Risk (High Blood Pressure)",
      desc: `BP of ${sys}/${dia} mmHg exceeds safe threshold of 140/90. Consider anti-hypertensive dosage modification. Check sodium restrictions.`
    });
  } else if (sys > 130 || dia > 80) {
    setVitalCardState("card-sys", "warning", `BP: ${sys}/${dia}`);
    alertsList.push({
      title: "Borderline Hypertension",
      desc: `BP is elevated at ${sys}/${dia} mmHg. Advise dietary changes and monitoring.`
    });
  }

  // Sugar check
  if (sugar > 200) {
    setVitalCardState("card-sugar", "danger", `${sugar} mg/dL`);
    alertsList.push({
      title: "Critical Hyperglycemia Alert",
      desc: `Random blood sugar of ${sugar} mg/dL is elevated. Restrict glucose load, verify insulin/metformin compliance.`
    });
  } else if (sugar > 140) {
    setVitalCardState("card-sugar", "warning", `${sugar} mg/dL`);
    alertsList.push({
      title: "Elevated Blood Glucose",
      desc: `Sugar is high at ${sugar} mg/dL. Re-test fasting glucose.`
    });
  }

  // Temperature check
  if (temp >= 100.4) {
    setVitalCardState("card-temp", "danger", `${temp}°F`);
    alertsList.push({
      title: "High Fever Alert",
      desc: `Body temperature is ${temp}°F. Screen for infection risks (e.g. malaria/dengue source alerts in region).`
    });
  } else if (temp > 99.5) {
    setVitalCardState("card-temp", "warning", `${temp}°F`);
  }

  // Pulse check
  if (pulse > 100 || pulse < 50) {
    setVitalCardState("card-pulse", "danger", `${pulse} bpm`);
    alertsList.push({
      title: "Abnormal Heart Rate (Arrhythmia Risk)",
      desc: `Pulse rate is ${pulse} bpm. Screen for dehydration, fever, or chronic cardiac conditions.`
    });
  }

  // Weight loss/gain compare to previous visit
  if (patient.visits && patient.visits.length > 0) {
    const prevWeight = patient.visits[patient.visits.length - 1].vitals.weight;
    const diff = ((weight - prevWeight) / prevWeight) * 100;
    
    if (Math.abs(diff) >= 5) {
      const state = diff > 0 ? "gain" : "loss";
      setVitalCardState("card-weight", "warning", `${weight} kg`);
      alertsList.push({
        title: `Significant Weight ${state === 'gain' ? 'Gain' : 'Loss'} Alert`,
        desc: `Weight changed by ${diff.toFixed(1)}% (${prevWeight}kg ➔ ${weight}kg) since last consultation. Review nutritional intake or potential edema indicators.`
      });
    }
  }

  // Check family-linked diabetes/hypertension risk
  const family = DB.getPatients().filter(p => p.householdId === patient.householdId && p.id !== patient.id);
  const familyHasDiabetes = family.some(m => m.chronicIllnesses.toLowerCase().includes("diabetes"));
  if (familyHasDiabetes && !patient.chronicIllnesses.toLowerCase().includes("diabetes")) {
    alertsList.push({
      title: "Family Predisposition Warning (Type-2 Diabetes)",
      desc: "Linked family member has Diabetes. Screen this patient for pre-diabetic symptoms regularly."
    });
  }

  // Check for missed follow-up appointments
  if (patient.visits && patient.visits.length > 0) {
    const lastVisitDate = new Date(patient.visits[patient.visits.length - 1].date);
    const timeDiff = Math.abs(new Date() - lastVisitDate);
    const diffDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    if (diffDays > 90) {
      alertsList.push({
        title: "Extended Gap in Follow-up Care",
        desc: `Last visit was ${diffDays} days ago (${patient.visits[patient.visits.length - 1].date}). Chronic conditions may require reassessment.`
      });
    }
  }

  // Render CDSS boxes
  if (alertsList.length > 0) {
    alertsContainer.innerHTML = alertsList.map(alert => `
      <div class="cdss-alert-box">
        <div class="cdss-alert-icon">!</div>
        <div class="cdss-alert-content">
          <h4>${alert.title}</h4>
          <p>${alert.desc}</p>
        </div>
      </div>
    `).join("");
  } else {
    alertsContainer.innerHTML = `
      <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: var(--radius-sm); padding: 1rem; color: #a7f3d0; text-align: center; font-size: 0.85rem">
        ✔ All vitals are within normal biological ranges. No CDSS alerts triggered.
      </div>
    `;
  }
  
  // Set card base values
  document.getElementById("val-sys").textContent = `${sys}/${dia}`;
  document.getElementById("val-sugar").textContent = sugar;
  document.getElementById("val-temp").textContent = temp;
  document.getElementById("val-weight").textContent = weight;
  document.getElementById("val-pulse").textContent = pulse;
}

function resetVitalCardStyles() {
  const cards = ["card-sys", "card-sugar", "card-temp", "card-pulse", "card-weight"];
  cards.forEach(c => {
    const card = document.getElementById(c);
    if (card) {
      card.classList.remove("warning-state", "danger-state");
      const sub = card.querySelector(".vital-alert-txt");
      if (sub) sub.textContent = "Normal";
    }
  });
}

function setVitalCardState(cardId, state, value) {
  const card = document.getElementById(cardId);
  if (!card) return;
  
  card.classList.add(`${state}-state`);
  const sub = card.querySelector(".vital-alert-txt");
  if (sub) {
    sub.textContent = state === 'danger' ? 'Critical Vitals' : 'Warning';
  }
}

// Tamil voice dictation logic
function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'ta-IN'; // Tamil language
    
    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      const textOutput = document.getElementById("dictated-text-output");
      if (finalTranscript) {
        textOutput.value += (textOutput.value ? ' ' : '') + finalTranscript;
        processTamilNotes(textOutput.value);
      }
    };
    
    recognition.onerror = (e) => {
      console.error("Speech recognition error", e);
      stopRecording();
    };
  }

  const micBtn = document.getElementById("doc-mic-btn");
  micBtn.addEventListener("click", () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  });
  
  // Seed Quick dictation template buttons to test speech processing locally without microphone inputs
  const templates = [
    { tamil: "காய்ச்சல் மற்றும் கடுமையான தலைவலி", english: "Patient exhibits high fever and severe headache." },
    { tamil: "இருமலும் சளியும் மூன்று நாட்களாக உள்ளது", english: "Cough and cold congestion present for the last 3 days." },
    { tamil: "இரத்த அழுத்தம் மற்றும் சர்க்கரை அளவு அதிகம்", english: "Vitals show elevated hypertension and blood glucose levels." },
    { tamil: "மூச்சுத் திணறல் இரவு நேரத்தில் அதிகம்", english: "Complains of nocturnal dyspnea and asthmatic episodes." }
  ];

  const container = document.getElementById("tamil-dictation-presets");
  if (container) {
    container.innerHTML = templates.map(t => `
      <button class="btn btn-outline" style="font-size:0.75rem; padding:0.3rem 0.6rem" onclick="simulateTamilDictation('${t.tamil}', '${t.english}')">
        🗣 ${t.tamil}
      </button>
    `).join("");
  }
}

function startRecording() {
  if (recognition) {
    recognition.start();
  }
  isRecording = true;
  document.getElementById("doc-mic-btn").classList.add("active");
  addAuditLog("VOICE_REC_START", "Activated Tamil voice-to-text dictation session");
}

function stopRecording() {
  if (recognition) {
    recognition.stop();
  }
  isRecording = false;
  document.getElementById("doc-mic-btn").classList.remove("active");
  addAuditLog("VOICE_REC_STOP", "Deactivated Tamil voice-to-text dictation session");
}

window.simulateTamilDictation = function(tamilStr, englishMapping) {
  const textOutput = document.getElementById("dictated-text-output");
  textOutput.value += (textOutput.value ? '\n' : '') + `[Tamil Dictation]: ${tamilStr}\n[Clinical Translation]: ${englishMapping}`;
  addAuditLog("DICTATION_SIMULATE", `Dictation mock triggered: "${tamilStr}"`);
};

function processTamilNotes(tamilText) {
  // Simple pattern matching to build structured notes
  const notesField = document.getElementById("clinical-notes-input");
  // Pre-seed search queries in English if matches Tamil expressions
  let trans = "";
  if (tamilText.includes("காய்ச்சல்")) trans += "Fever. ";
  if (tamilText.includes("தலைவலி")) trans += "Headache. ";
  if (tamilText.includes("இருமல்")) trans += "Coughing. ";
  if (tamilText.includes("சளி")) trans += "Cold/Congestion. ";
  if (tamilText.includes("மூச்சு")) trans += "Dyspnea/Asthma triggers. ";
  
  if (trans) {
    notesField.value = "Dictated Notes: " + trans;
  }
}

// Digital Prescription Builder & Medicine lookup
function setupPrescriptionBuilder() {
  const medSelect = document.getElementById("rx-med-name");
  const meds = DB.getMedicines();
  
  // Populate dropdown selection
  medSelect.innerHTML = `<option value="">-- Choose Medicine --</option>` + 
    meds.map(m => `<option value="${m.name}">${m.name} (${m.stock > 0 ? 'In Stock' : 'Out of Stock'})</option>`).join("");
    
  // Alert when Out of Stock medicine selected and offer alternatives
  medSelect.addEventListener("change", () => {
    const selectedName = medSelect.value;
    const alertContainer = document.getElementById("rx-substitution-alert");
    alertContainer.style.display = "none";
    
    if (!selectedName) return;
    
    const med = meds.find(m => m.name === selectedName);
    if (med && med.stock === 0) {
      // Suggest alternatives
      const altHtml = med.alternatives.map(altName => {
        const altMed = meds.find(m => m.name === altName);
        const status = altMed ? altMed.status : "Unknown";
        return `<span onclick="selectSubstitution('${altName}')">${altName} (${status})</span>`;
      }).join(", ");
      
      alertContainer.innerHTML = `
        <strong>${selectedName} is Out of Stock.</strong> Suggested Generic Alternatives: ${altHtml || 'None loaded in inventory'}
      `;
      alertContainer.style.display = "block";
    }
  });

  // Handle Add Rx item
  document.getElementById("btn-add-rx").addEventListener("click", () => {
    const name = medSelect.value;
    const dosage = document.getElementById("rx-dosage").value;
    const duration = document.getElementById("rx-duration").value;
    
    if (!name || !dosage || !duration) return;
    
    const med = meds.find(m => m.name === name);
    
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${name}</strong><br><small style="color:var(--text-muted)">${med.genericName}</small></td>
      <td>${dosage}</td>
      <td>${duration}</td>
      <td><span class="med-badge ${med.status.toLowerCase().replace(/ /g, '-')}">${med.status}</span></td>
      <td><button class="btn btn-danger" style="padding:0.2rem 0.5rem;font-size:0.75rem" onclick="this.closest('tr').remove()">Remove</button></td>
    `;
    
    document.getElementById("rx-items-body").appendChild(tr);
    
    // reset form
    medSelect.value = "";
    document.getElementById("rx-dosage").value = "1-0-1";
    document.getElementById("rx-duration").value = "10 Days";
    document.getElementById("rx-substitution-alert").style.display = "none";
  });

  // Submit visit
  document.getElementById("btn-save-consultation").addEventListener("click", () => {
    if (!currentPatient) return;
    
    const systolic = parseInt(document.getElementById("v-systolic").value) || 120;
    const diastolic = parseInt(document.getElementById("v-diastolic").value) || 80;
    const sugar = parseInt(document.getElementById("v-sugar").value) || 100;
    const temp = parseFloat(document.getElementById("v-temp").value) || 98.6;
    const weight = parseFloat(document.getElementById("v-weight").value) || 70;
    const pulse = parseInt(document.getElementById("v-pulse").value) || 72;
    
    const clinicalNotes = document.getElementById("clinical-notes-input").value.trim() + " " + document.getElementById("dictated-text-output").value.trim();
    
    // Parse Prescription list from UI table
    const prescription = [];
    document.querySelectorAll("#rx-items-body tr").forEach(tr => {
      const tds = tr.querySelectorAll("td");
      if (tds.length > 0) {
        const name = tds[0].querySelector("strong").textContent;
        const dosage = tds[1].textContent;
        const duration = tds[2].textContent;
        const status = tds[3].textContent;
        
        prescription.push({ name, dosage, duration, status });
        
        // Deduct inventory stock
        DB.updateMedicineStock(name, parseInt(duration) || 10);
      }
    });
    
    const newVisit = {
      date: new Date().toISOString().split('T')[0],
      hospital: "Tamil Nadu Government Hospital",
      doctor: "Dr. A. Ramachandran, MD",
      vitals: { systolicBP: systolic, diastolicBP: diastolic, bloodSugar: sugar, temperature: temp, weight, pulse },
      clinicalNotes,
      prescription
    };
    
    currentPatient.visits.push(newVisit);
    DB.savePatient(currentPatient);
    
    alert(`Success: Consultation saved for ${currentPatient.name}.`);
    
    // Reset view
    document.getElementById("rx-items-body").innerHTML = "";
    document.getElementById("clinical-notes-input").value = "";
    document.getElementById("dictated-text-output").value = "";
    
    loadPatientIntoUI(currentPatient);
  });
}

window.selectSubstitution = function(name) {
  document.getElementById("rx-med-name").value = name;
  document.getElementById("rx-substitution-alert").style.display = "none";
};

// Render Patient Visit History list
function renderPreviousVisits(patient) {
  const container = document.getElementById("doc-past-visits");
  if (!container) return;
  
  if (!patient.visits || patient.visits.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted);font-size:0.85rem">No past consultations recorded.</p>`;
    return;
  }
  
  container.innerHTML = patient.visits.slice().reverse().map(visit => {
    const rxHtml = visit.prescription.map(rx => `
      <li>${rx.name} - ${rx.dosage} (${rx.duration})</li>
    `).join("");
    
    return `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem; margin-bottom: 0.75rem;">
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem">
          <strong>📅 ${visit.date}</strong>
          <span style="font-size:0.75rem; color:var(--text-secondary)">${visit.hospital}</span>
        </div>
        <p style="font-size:0.85rem; margin-bottom:0.5rem"><strong>Doctor:</strong> ${visit.doctor}</p>
        <p style="font-size:0.85rem; margin-bottom:0.5rem"><strong>Vitals:</strong> BP: ${visit.vitals.systolicBP}/${visit.vitals.diastolicBP} • Sugar: ${visit.vitals.bloodSugar}mg/dL • Temp: ${visit.vitals.temperature}°F • Weight: ${visit.vitals.weight}kg</p>
        <p style="font-size:0.85rem; margin-bottom:0.5rem"><strong>Notes:</strong> ${visit.clinicalNotes}</p>
        <p style="font-size:0.85rem"><strong>Prescription:</strong></p>
        <ul style="font-size:0.8rem; margin-left:1.5rem; color:var(--text-secondary)">
          ${rxHtml || 'No medicine prescribed'}
        </ul>
      </div>
    `;
  }).join("");
}

// Render Patient Reminders in patient app view
function renderPatientReminders(patient) {
  const list = document.getElementById("patient-reminders-list");
  if (!list) return;
  
  const lastVisit = patient.visits.length > 0 ? patient.visits[patient.visits.length - 1] : null;
  const listHtml = [];
  
  if (lastVisit && lastVisit.prescription.length > 0) {
    lastVisit.prescription.forEach(rx => {
      listHtml.push(`
        <div class="reminder-item">
          <div class="reminder-icon">💊</div>
          <div class="reminder-content">
            <span class="reminder-title">${rx.name}</span>
            <span class="reminder-time">Dosage: ${rx.dosage} • Duration: ${rx.duration}</span>
          </div>
        </div>
      `);
    });
  } else {
    listHtml.push(`
      <div class="reminder-item alert">
        <div class="reminder-icon">!</div>
        <div class="reminder-content">
          <span class="reminder-title">No Active Prescriptions</span>
          <span class="reminder-time">Consult a physician for prescription details.</span>
        </div>
      </div>
    `);
  }

  // Next visit follow-up check
  listHtml.push(`
    <div class="reminder-item alert">
      <div class="reminder-icon">📅</div>
      <div class="reminder-content">
        <span class="reminder-title">Monthly Routine Follow-up</span>
        <span class="reminder-time">Next visit recommended by: 1st week of next month</span>
      </div>
    </div>
  `);

  list.innerHTML = listHtml.join("");
}

// Admin / Public Health Analytics dashboard
function setupDistrictAnalytics() {
  const selector = document.getElementById("analytics-district-select");
  if (!selector) return;
  
  selector.addEventListener("change", () => {
    renderCharts(selector.value);
  });
}

function renderCharts(districtName) {
  const stats = window.TN_ECARE_MOCK_DATA.DISTRICT_STATS;
  const distIdx = stats.districts.indexOf(districtName);
  
  if (distIdx === -1) return;
  
  // Update OP Load Stat
  document.getElementById("stat-op-load").textContent = stats.dailyOPLoad[distIdx].toLocaleString();
  
  // Render Disease Distribution Bar Graphs
  const barWrapper = document.getElementById("disease-bar-charts");
  if (!barWrapper) return;
  
  const diseases = Object.keys(stats.diseases);
  barWrapper.innerHTML = diseases.map(disease => {
    const percentage = stats.diseases[disease][distIdx];
    return `
      <div class="chart-bar-container">
        <div class="chart-bar-val">${percentage}%</div>
        <div class="chart-bar" style="height: ${percentage * 2.5}px"></div>
        <div class="chart-bar-label">${disease}</div>
      </div>
    `;
  }).join("");
}

function renderOutbreakAlerts() {
  const stats = window.TN_ECARE_MOCK_DATA.DISTRICT_STATS;
  const container = document.getElementById("outbreak-alerts-list");
  if (!container) return;
  
  container.innerHTML = stats.outbreaks.map(o => `
    <div class="outbreak-card ${o.alertLevel.replace(/ /g, '-')}">
      <div class="outbreak-title">
        <span>📍 ${o.district} - ${o.disease}</span>
        <span style="font-size:0.75rem">${o.alertLevel}</span>
      </div>
      <div class="outbreak-desc">${o.message}</div>
    </div>
  `).join("");
}

function renderAuditLogs() {
  const container = document.getElementById("audit-logs-list");
  if (!container) return;
  
  const logs = JSON.parse(localStorage.getItem('tnecare_audit_logs') || '[]');
  
  if (logs.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted);text-align:center;font-size:0.8rem">No audits registered yet.</p>`;
    return;
  }
  
  container.innerHTML = logs.map(l => `
    <div class="audit-item">
      <span><strong>[${l.action}]</strong> ${l.details} (${l.user})</span>
      <span class="audit-timestamp">${l.timestamp.split('T')[1].substring(0, 8)}</span>
    </div>
  `).join("");
}
