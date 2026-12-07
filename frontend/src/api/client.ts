import axios from 'axios';
import { supabase } from './supabaseClient';
import { validateStrongPassword } from '../utils/passwordValidation';
import {
  hashPassword,
  verifyPasswordHash,
  verifyAdminPasswordClient,
  isPbkdf2Hash,
  isLegacyBcryptHash,
} from '../utils/passwordHash';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const isVercelOrRemoteWithoutBackend =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1' &&
  API_BASE_URL.includes('localhost');

let isBackendUnreachable = isVercelOrRemoteWithoutBackend;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 1800,
});

// Request interceptor to attach JWT token & short-circuit to Supabase on Vercel
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vyugam_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (isBackendUnreachable) {
      config.adapter = async (cfg) => {
        const res = await handleCloudFallback(cfg);
        if (res && res.status >= 400) {
          const err: any = new Error(res.data?.error || 'Request failed');
          err.config = cfg;
          err.response = { status: res.status, data: res.data, headers: {}, statusText: 'Error', config: cfg };
          throw err;
        }
        return {
          data: res?.data ?? { success: true },
          status: res?.status ?? 200,
          statusText: 'OK',
          headers: {},
          config: cfg,
        };
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to derive student profile from @sece.ac.in email
function deriveProfileFromEmail(email: string) {
  const localPart = email.split('@')[0] || 'student';
  const namePart = localPart
    .replace(/[0-9]+.*$/, '')
    .replace(/[._-]+/g, ' ')
    .trim();
  const formattedName = namePart
    ? namePart
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ')
    : 'SECE Student';

  const lower = localPart.toLowerCase();
  let department = 'Department of AI & DS';
  if (lower.includes('cse')) department = 'Computer Science & Engineering';
  else if (lower.includes('it')) department = 'Information Technology';
  else if (lower.includes('ece')) department = 'Electronics & Communication';
  else if (lower.includes('cyber') || lower.includes('cys')) department = 'Cyber Security';

  let role: 'student' | 'evaluator' = 'student';
  if (lower.includes('evaluator') || lower.includes('jury')) role = 'evaluator';

  return { name: formattedName, department, role };
}

const FALLBACK_PROBLEMS = [
  // ==================== 10 SOFTWARE PROBLEM STATEMENTS (SIH 2026) ====================
  {
    id: 'SIH26261',
    title: 'AI-Powered Application Validation, Document Authentication and Regulatory Compliance Verification',
    category: 'Smart Automation',
    domain_bucket: 'Software',
    organization: 'AICTE (Regulation Bureau, Ministry of Education)',
    description:
      'Develop an AI-powered platform integrated with the AICTE portal to validate institutional applications and supporting documents against regulatory checklists, detect potential document alterations or anomalies using OCR and computer vision, and verify records through issuing-authority APIs, QR codes, and digital signatures.',
    desired_outcome:
      'Functional prototype with OCR-based document classification and extraction, cross-document anomaly and forgery flagging, issuing-authority verification workflow, infrastructure compliance assistance, and an audit-ready regulatory dashboard.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 1,
    is_active: 1,
  },
  {
    id: 'SIH26251',
    title: 'Indian Army - Predictive Logistics & Forward Supply Chain',
    category: 'Transportation & Logistics',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence (MoD) - Defence Services Staff College',
    description:
      'Build an integrated predictive logistics management system to ensure assured and timely logistics support to forward formations across geographically dispersed and operationally challenging terrain by unifying demand forecasting, inventory levels, transport capacity, and weather/terrain streams.',
    desired_outcome:
      'AI/ML-based demand forecasting engine, GIS-enabled route and logistics planner, IoT-compatible inventory tracking dashboard, and real-time supply chain optimization alerts for forward formations.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26247',
    title: 'AI-Enabled Drone & Counter-Drone Threat Simulation Trainer',
    category: 'Robotics and Drones',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence (MoD) - Defence Services Staff College',
    description:
      'Develop a software-based simulation platform to train personnel in recognizing, classifying, and responding to commercial and military-grade drone and swarm threats across varied realistic scenarios including day/night operations, degraded sensors, and urban/rural terrain.',
    desired_outcome:
      'Desktop or VR-capable simulator with scripted and procedurally generated single-drone and swarm attack scenarios, decision-tree scoring on detection time and engagement accuracy, and an After-Action Review (AAR) analytics dashboard.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26237',
    title: 'Cryptographic Attribution and Immutable Decryption Provenance for Multi-Recipient Encrypted Document Distribution',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence - Indian Navy (WESEE)',
    description:
      'Build an offline, air-gapped document distribution system that embeds a unique, invisible forensic watermark at the moment of decryption specific to each recipient session and binds the decryption event to the recipient identity using NIST post-quantum digital signatures on an immutable ledger.',
    desired_outcome:
      'Air-gapped encryption/decryption suite with dynamic session-bound invisible watermarking, post-quantum cryptographic signing, immutable DLT/blockchain audit log, and a forensic extractor that identifies the exact leaked recipient copy.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26227',
    title: 'Semantic Retrieval and Multi-Temporal Change Analysis of Satellite Imagery',
    category: 'Space Technology',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence (MoD) - Indian Army (DGIS)',
    description:
      'Create an on-premises Earth-observation intelligence system that makes multi-temporal, multi-spectral satellite imagery archives queryable by natural-language semantic content, image-to-image similarity, and meaningful temporal change while suppressing seasonal and atmospheric false alarms.',
    desired_outcome:
      'Offline-capable geospatial retrieval and change-detection platform supporting GeoTIFF/COG ingestion, natural-language & visual similarity search, multi-temporal change classification with false-alarm suppression, and an analyst provenance workflow.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26189',
    title: 'AI-Powered Criminal Network Analysis System',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Software',
    organization: 'Ministry of Home Affairs - National Crime Records Bureau (NCRB)',
    description:
      'Develop an AI, NLP, and Graph Analytics platform that ingests fragmented law enforcement data—including FIRs, Call Detail Records (CDRs), financial transactions, and surveillance reports—to automatically extract entities, uncover hidden criminal networks, and identify key kingpins.',
    desired_outcome:
      'Multi-source ingestion pipeline, automated NER entity extractor, interactive graph network visualization mapping associates and financial links, centrality-based influencer ranking, and anomaly detection alerts for investigators.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26158',
    title: 'Single-Pass Drone Video to Accurate 3D Model Generation System',
    category: 'Robotics and Drones',
    domain_bucket: 'Software',
    organization: 'National Technical Research Organisation (NTRO)',
    description:
      'Design and develop an AI-enabled photogrammetry and neural reconstruction pipeline capable of generating a georeferenced, metrically accurate, textured 3D model of terrain, buildings, and infrastructure using only a single-pass 1080p/4K drone video stream.',
    desired_outcome:
      'Near-real-time 3D reconstruction software that processes single-pass UAV video and GPS/IMU metadata to output textured 3D meshes and point clouds suitable for distance measurement, disaster assessment, and rapid reconnaissance.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26153',
    title: 'AI-Based Network Attack Forecasting from Network Traffic Data',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Software',
    organization: 'National Technical Research Organisation (NTRO)',
    description:
      'Design a proactive cyber-defence prototype using AI World Models (Temporal Transformers, LSTMs, or Graph Neural Networks) that learns evolving network state transition dynamics from NetFlow and PCAP telemetry to forecast multi-step attack progression before compromise.',
    desired_outcome:
      'Offline-capable network world model and dashboard that ingests PCAP/flow telemetry, performs K-step forward simulation of infiltration probability, maps predicted trajectories to MITRE ATT&CK stages, and outputs SHAP/attention explainability.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26142',
    title: 'Deep Learning Based Super Resolution Mapping (SRM) from Medium Resolution Satellite Imageries',
    category: 'Space Technology',
    domain_bucket: 'Software',
    organization: 'National Technical Research Organisation (NTRO)',
    description:
      'Develop a generative AI super-resolution framework (using Diffusion Models, GANs, or Vision Transformers) to enhance medium-resolution 10m–30m satellite imagery (such as Sentinel-2) into sub-4m high-resolution geospatial products while preserving spectral and geographic fidelity.',
    desired_outcome:
      'Trained super-resolution deep learning pipeline with pre-processing, uncertainty quantification map, spectral consistency validation against high-resolution reference imagery, and analytical utility for urban and crop monitoring.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26139',
    title: 'Hybrid Quantum Machine Learning Platform for Early Disease Detection',
    category: 'MedTech / BioTech / HealthTech',
    domain_bucket: 'Software',
    organization: 'Egreen Quanta',
    description:
      'Design and develop a hybrid quantum-classical machine learning software platform integrating classical biomedical feature engineering with Variational Quantum Classifiers (VQC), Quantum Neural Networks (QNN), or QSVMs to detect complex diseases early from high-dimensional clinical and genomic data.',
    desired_outcome:
      'Full-stack hybrid QML platform executable on quantum simulators and NISQ hardware, complete with biomedical data ingestion, quantum circuit training, explainability module, and benchmark comparisons against classical ML baselines.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },

  // ==================== 10 HARDWARE PROBLEM STATEMENTS (SIH 2026) ====================
  {
    id: 'SIH26172',
    title: 'Low Latency and Efficient Voice Activator for Edge Devices',
    category: 'Smart Automation',
    domain_bucket: 'Hardware',
    organization: 'Indian Space Research Organisation (ISRO)',
    description:
      'Build an ultra-lightweight, open-source TinyML Keyword Spotting (KWS) system running locally on a low-power microcontroller (<256KB RAM and <10% idle CPU utilization) that detects a custom wake-word and streams subsequent audio with minimal latency to a remote ASR server.',
    desired_outcome:
      'Deployable embedded hardware prototype (ESP32 / Raspberry Pi Pico / Cortex-M) running a custom-trained open-source TinyML KWS pipeline with near-zero false activations and sub-millisecond wake-to-stream handover.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26050',
    title: 'High Altitude Performance Optimization and Robust Design of Anti-Drone System',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Defence Research and Development Organisation (DRDO)',
    description:
      'Develop a ruggedized, high-altitude capable anti-drone hardware system engineered to maintain micro-radian pointing, tracking, stabilization, and RF/electro-optical neutralization performance under extreme sub-zero temperatures, low atmospheric pressure, and high wind loads.',
    desired_outcome:
      'Environmental-hardened anti-drone hardware prototype with thermal management, adaptive stabilization control algorithms compensating for cable rigidity and wind disturbances, and validated high-altitude component selection.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26026',
    title: 'Development of Mobile (Quadruped)/Handheld Device/System for Real-Time Detection of Narcotics and Explosives across Indian Railways',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Railways (Railway Protection Force)',
    description:
      'Develop an AI-enabled ruggedized robotic quadruped and lightweight handheld sensor suite for the Railway Protection Force (RPF) to perform rapid, non-intrusive real-time field detection of narcotics and explosives (RDX, TNT, PETN, synthetic drugs) across platforms, coaches, and underframes.',
    desired_outcome:
      'LiDAR-guided autonomous quadruped robot for undercarriage/coach inspection and a portable multi-sensor handheld detector with GPS-tagged encrypted alerting, offline logging, and centralized RPF control room integration.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26058',
    title: 'Development of a Low-Power, Real-Time Adaptive Software-Defined Sonar Transmitter Payload for Autonomous Underwater Vehicles (AUVs)',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Earth Sciences (MoES) - National Institute of Ocean Technology (NIOT)',
    description:
      'Design and prototype a physical Software-Defined Sonar Transmitter payload module using an MCU/DSP/FPGA (STM32, TI DSP, or FPGA) with DMA and custom analog conditioning that dynamically adapts LFM chirp frequency, bandwidth, and pulse duration in real time based on water depth, turbidity, and salinity.',
    desired_outcome:
      'Self-contained embedded hardware prototype in an AUV payload enclosure with real-time ADC environmental sensing, DMA-driven DAC waveform synthesis, active/passive analog filtering, and clean FFT spectrogram validation.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26112',
    title: 'Design and Develop a Modular Autonomous Mobile Robot (AMR) Platform for Smart Warehouse Automation',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Autodesk',
    description:
      'Research, design, and prototype a universal Autonomous Mobile Robot (AMR/AGV) base chassis and interchangeable modular functional attachments (for bin picking, pallet handling, or inventory scanning) optimized for additive manufacturing using Generative Design and Topology Optimization.',
    desired_outcome:
      'Complete CAD assembly, structural simulation, and 3D-printed scaled physical prototype of the universal AMR chassis and modular attachment demonstrating high payload-to-weight ratio and rapid tool swapping.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26233',
    title: 'Inline Microbial Contamination Detection Using Hyperspectral Edge Sensors',
    category: 'Agriculture, FoodTech & Rural Development',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Food Processing Industries (MoFPI)',
    description:
      'Build an inline, non-destructive Hyperspectral Imaging (HSI) hardware sensor rig positioned over industrial food conveyors that uses NIR/UV illumination and onboard edge AI processors to detect invisible bacterial biofilms and pathogens (Salmonella, Listeria, E. coli) in milliseconds.',
    desired_outcome:
      'High-speed optical and hyperspectral edge sensor prototype with NIR/UV lighting array, real-time onboard spectral classification inference, and automated sorting trigger output to isolate contaminated food items.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26244',
    title: 'AI-Enabled Diagnostic and Sensing Wearables for Skilled Trades (Leak and Hazard Detection)',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Skill Development and Entrepreneurship (MSDE)',
    description:
      'Design a low-cost, wearable or handheld multi-sensor diagnostic device for vocational trainees in plumbing, gas-fitting, electrical maintenance, and welding that detects gas/water leaks and unsafe UV/heat/electrical exposure while delivering real-time haptic, audio, and visual cues.',
    desired_outcome:
      'Functional wearable/handheld sensing prototype with acoustic, pressure, thermal, and gas sensors, onboard edge hazard classification, trainee session logging, and a trainer companion assessment dashboard.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26254',
    title: 'Development of Indigenous Leak Detection Sensor Systems for Operation & Maintenance of Water Supply Pipelines',
    category: 'Clean & Green Technology',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Jal Shakti (MoJS) - National Jal Jeevan Mission',
    description:
      'Develop an affordable, indigenous, energy-efficient IoT sensor network capable of real-time acoustic/pressure-based leak detection and accurate localization across rural and urban water distribution pipelines to minimize non-revenue water loss and contamination ingress.',
    desired_outcome:
      'Field-deployable low-power pipeline sensor nodes, edge signal processing firmware for leak pinpointing, LoRaWAN/cellular telemetry unit, and a GIS maintenance monitoring dashboard.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26039',
    title: 'AI-Powered Underground Mine Safety, Monitoring and Rescue System',
    category: 'Smart Automation',
    domain_bucket: 'Hardware',
    organization: 'Government of Jharkhand (Dept. of Higher & Technical Education)',
    description:
      'Develop an intelligent, ruggedized underground mine safety and rescue rover/drone equipped with toxic gas sensors, thermal and night-vision cameras, environmental telemetry, and resilient wireless links to detect hazards and locate trapped miners in zero-visibility conditions.',
    desired_outcome:
      'Ruggedized rover/drone hardware prototype with multi-gas sensing (CH4, CO, H2S), thermal imaging, obstacle avoidance, AI victim detection, and a surface command-and-control telemetry station.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
  {
    id: 'SIH26004',
    title: 'AI-Assisted Early Detection System for Osteoarthritis (OA) Risk Markers in North Eastern Region (NER)',
    category: 'MedTech / BioTech / HealthTech',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Development of North Eastern Region (MDoNER)',
    description:
      'Create a portable, sensor-assisted AI screening hardware device and offline-first mobile interface for rural health camps in the North Eastern Region to detect early Osteoarthritis (OA) risk markers through gait, posture, and joint movement analysis.',
    desired_outcome:
      'Portable wearable/sensor-based joint and gait assessment kit, edge AI risk stratification model, offline-capable multilingual healthcare worker app, and automated digital patient screening report generator.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS',
    submissions_count: 0,
    is_active: 1,
  },
];

// Cloud Supabase + LocalStorage fallback when backend API server is unreachable (e.g. on Vercel)
async function handleCloudFallback(config: any): Promise<{ data: any; status: number } | null> {
  const rawUrl: string = config.url || '';
  const path = rawUrl.replace(/^https?:\/\/[^/]+\/api/, '');
  const method = (config.method || 'get').toLowerCase();
  const body =
    typeof config.data === 'string'
      ? (() => {
          try {
            return JSON.parse(config.data);
          } catch {
            return {};
          }
        })()
      : config.data || {};
  const params = config.params || {};

  const hasAdminAccess = (): boolean => {
    try {
      const token = localStorage.getItem('vyugam_token') || '';
      const rawUser = localStorage.getItem('vyugam_user');
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;
      return parsedUser?.role === 'admin' && token.length > 0;
    } catch {
      return false;
    }
  };

  if (
    path.startsWith('/admin') ||
    ((method === 'post' || method === 'delete') && path.startsWith('/problems'))
  ) {
    if (!hasAdminAccess()) {
      return { status: 403, data: { success: false, error: 'Forbidden: Admin authorization required.' } };
    }
  }

  // 1. POST /auth/login
  if (method === 'post' && path === '/auth/login') {
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    if (!email || !password) {
      return { status: 400, data: { success: false, error: 'Username/Email and password are required' } };
    }
    if (email === 'vyugamadmin' || email === 'vyugamadmin@sece.ac.in') {
      if (!(await verifyAdminPasswordClient(password))) {
        return { status: 401, data: { success: false, error: 'Invalid Admin password.' } };
      }
      const adminUser = {
        id: 'user-admin-01',
        name: 'VyugamAdmin',
        email: 'vyugamadmin@sece.ac.in',
        role: 'admin',
        college: 'Sri Eshwar College of Engineering',
        department: '',
        phone: '',
      };
      return {
        status: 200,
        data: {
          success: true,
          message: 'Admin login successful',
          token: `sb-jwt-admin-${Date.now()}`,
          user: adminUser,
        },
      };
    }
    if (!email.endsWith('@sece.ac.in')) {
      return {
        status: 400,
        data: { success: false, error: 'Only mail IDs with domain @sece.ac.in are allowed to login.' },
      };
    }

    let userRecord: any = null;
    try {
      const { data } = await supabase.from('users').select('*').ilike('email', email).maybeSingle();
      if (data) userRecord = data;
    } catch {
      // ignore
    }

    if (!userRecord) {
      const derived = deriveProfileFromEmail(email);
      const hashedPassword = await hashPassword(password);
      userRecord = {
        id: 'user-' + Math.random().toString(36).substring(2, 10),
        name: derived.name,
        email,
        password: hashedPassword,
        role: derived.role,
        college: 'Sri Eshwar College of Engineering',
        department: derived.department,
        phone: '',
      };
      try {
        await supabase.from('users').upsert(userRecord);
      } catch {
        // ignore
      }
    } else if (userRecord.password) {
      const stored = String(userRecord.password);
      if (isPbkdf2Hash(stored)) {
        const matched = await verifyPasswordHash(password, stored);
        if (!matched) {
          return { status: 401, data: { success: false, error: 'Invalid email or password.' } };
        }
      } else if (isLegacyBcryptHash(stored)) {
        return {
          status: 401,
          data: { success: false, error: 'Please reset your password to upgrade account security.' },
        };
      } else if (stored === 'hashed_password' || stored === password) {
        // Upgrade legacy plaintext or placeholder row to salted PBKDF2-SHA-256 hash
        const upgradedHash = await hashPassword(password);
        userRecord.password = upgradedHash;
        try {
          await supabase.from('users').update({ password: upgradedHash }).eq('id', userRecord.id);
        } catch {
          // ignore
        }
      } else {
        return { status: 401, data: { success: false, error: 'Invalid email or password.' } };
      }
    }

    const cleanUser = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role || 'student',
      college: userRecord.college || 'Sri Eshwar College of Engineering',
      department: userRecord.department || 'Department of AI & DS',
      phone: userRecord.phone || '',
    };
    const token = `sb-jwt-${cleanUser.id}-${Date.now()}`;
    return {
      status: 200,
      data: {
        success: true,
        message: 'Login successful',
        token,
        user: cleanUser,
      },
    };
  }

  // 2. POST /auth/register
  if (method === 'post' && path === '/auth/register') {
    const email = (body.email || '').trim().toLowerCase();
    const name = (body.name || '').trim();
    const password = body.password || '';
    if (
      body.role === 'admin' ||
      name.toLowerCase() === 'vyugamadmin' ||
      email === 'vyugamadmin' ||
      email === 'vyugamadmin@sece.ac.in'
    ) {
      if (name.toLowerCase() !== 'vyugamadmin' && email !== 'vyugamadmin') {
        return { status: 401, data: { success: false, error: 'Invalid Admin credentials.' } };
      }
      if (!(await verifyAdminPasswordClient(password))) {
        return { status: 401, data: { success: false, error: 'Invalid Admin credentials.' } };
      }
      const adminUser = {
        id: 'user-admin-01',
        name: 'VyugamAdmin',
        email: 'vyugamadmin@sece.ac.in',
        role: 'admin',
        college: 'Sri Eshwar College of Engineering',
        department: '',
        phone: '',
      };
      return {
        status: 200,
        data: {
          success: true,
          message: 'Admin logged in successfully',
          token: `sb-jwt-admin-${Date.now()}`,
          user: adminUser,
        },
      };
    }
    const cleanPhone = (body.phone || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!name || !email || !password) {
      return { status: 400, data: { success: false, error: 'Name, email, and password are required' } };
    }
    if (!email.endsWith('@sece.ac.in')) {
      return {
        status: 400,
        data: { success: false, error: 'Only mail IDs with domain @sece.ac.in are allowed to sign up.' },
      };
    }
    if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      return {
        status: 400,
        data: {
          success: false,
          error: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
        },
      };
    }
    const passwordErr = validateStrongPassword(password);
    if (passwordErr) {
      return {
        status: 400,
        data: { success: false, error: passwordErr },
      };
    }

    try {
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .ilike('email', email)
        .maybeSingle();
      if (existing?.id) {
        return { status: 400, data: { success: false, error: 'User with this email already exists' } };
      }
    } catch {
      // ignore lookup errors in offline mode
    }

    const hashedPassword = await hashPassword(password);
    const userRecord = {
      id: 'user-' + Math.random().toString(36).substring(2, 10),
      name,
      email,
      password: hashedPassword,
      role: 'student',
      college: body.college || 'Sri Eshwar College of Engineering',
      department: body.department || 'Department of AI & DS',
      phone: cleanPhone,
    };

    try {
      await supabase.from('users').upsert(userRecord);
    } catch {
      // ignore
    }

    const { password: _pw, ...cleanUser } = userRecord;
    const token = `sb-jwt-${cleanUser.id}-${Date.now()}`;
    return {
      status: 201,
      data: {
        success: true,
        message: 'Account created successfully',
        token,
        user: cleanUser,
      },
    };
  }

  // 3. GET /auth/me
  if (method === 'get' && path === '/auth/me') {
    const saved = localStorage.getItem('vyugam_user');
    if (saved) {
      return { status: 200, data: { success: true, user: JSON.parse(saved) } };
    }
    return { status: 401, data: { success: false, error: 'Not authenticated' } };
  }

  // 4. POST /auth/demo-switch
  if (method === 'post' && path === '/auth/demo-switch') {
    const role = body.role || 'student';
    if (role === 'admin') {
      return {
        status: 403,
        data: { success: false, error: 'Admin access requires coordinator credentials.' },
      };
    }
    const demoUsers: Record<string, any> = {
      student: {
        id: 'user-student-01',
        name: 'Arjun Vikram (Team Lead)',
        email: 'arjun@sece.ac.in',
        role: 'student',
        college: 'Sri Eshwar College of Engineering',
        department: 'Computer Science',
        phone: '+91 91234 56789',
      },
      evaluator: {
        id: 'user-eval-01',
        name: 'Prof. Meera Nair (AI Expert)',
        email: 'meera.evaluator@sece.ac.in',
        role: 'evaluator',
        college: 'Sri Eshwar College of Engineering',
        department: 'Department of Computer Science',
        phone: '+91 98765 11223',
      },
    };
    const u = demoUsers[role] || demoUsers.student;
    return {
      status: 200,
      data: {
        success: true,
        token: `sb-jwt-${u.id}-${Date.now()}`,
        user: u,
      },
    };
  }

  // 5. POST /auth/forgot-password & /auth/reset-password
  if (method === 'post' && path === '/auth/forgot-password') {
    const email = (body.email || '').trim().toLowerCase();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem(`vyugam_otp_${email}`, otp);
    return {
      status: 200,
      data: {
        success: true,
        message: `Verification code generated for ${email}. Your 6-digit OTP is: ${otp}`,
        otp,
        email,
      },
    };
  }

  if (method === 'post' && path === '/auth/reset-password') {
    const email = (body.email || '').trim().toLowerCase();
    const otp = (body.otp || '').trim();
    const newPassword = body.newPassword || '';
    const storedOtp = localStorage.getItem(`vyugam_otp_${email}`);
    if (!otp || (storedOtp && storedOtp !== otp)) {
      return {
        status: 400,
        data: { success: false, error: 'Invalid verification code. Please check your OTP or request a new one.' },
      };
    }
    const resetPasswordErr = validateStrongPassword(newPassword);
    if (resetPasswordErr) {
      return {
        status: 400,
        data: { success: false, error: resetPasswordErr },
      };
    }

    const hashedPassword = await hashPassword(newPassword);
    localStorage.removeItem(`vyugam_otp_${email}`);

    const derived = deriveProfileFromEmail(email);
    let userRecord: any = null;
    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .ilike('email', email)
        .maybeSingle();
      if (existingUser?.id) {
        await supabase.from('users').update({ password: hashedPassword }).eq('id', existingUser.id);
        userRecord = existingUser;
      } else {
        const created = {
          id: 'user-' + Math.random().toString(36).substring(2, 10),
          name: derived.name,
          email,
          password: hashedPassword,
          role: derived.role,
          college: 'Sri Eshwar College of Engineering',
          department: derived.department,
          phone: '',
        };
        await supabase.from('users').upsert(created);
        userRecord = created;
      }
    } catch {
      // ignore offline error
    }

    const user = {
      id: userRecord?.id || 'user-' + Math.random().toString(36).substring(2, 10),
      name: userRecord?.name || derived.name,
      email,
      role: userRecord?.role || derived.role,
      college: userRecord?.college || 'Sri Eshwar College of Engineering',
      department: userRecord?.department || derived.department,
      phone: userRecord?.phone || '',
    };
    return {
      status: 200,
      data: {
        success: true,
        message: 'Password reset successful!',
        token: `sb-jwt-${user.id}-${Date.now()}`,
        user,
      },
    };
  }

  // 6. GET /problems/meta/categories
  if (method === 'get' && path === '/problems/meta/categories') {
    const categories = Array.from(new Set(FALLBACK_PROBLEMS.map((p) => p.category))).sort();
    const domains = Array.from(new Set(FALLBACK_PROBLEMS.map((p) => p.domain_bucket))).sort();
    return {
      status: 200,
      data: {
        success: true,
        meta: {
          categories,
          domains,
          stats: {
            total: FALLBACK_PROBLEMS.length,
            software_count: FALLBACK_PROBLEMS.filter((p) => p.domain_bucket === 'Software').length,
            hardware_count: FALLBACK_PROBLEMS.filter((p) => p.domain_bucket === 'Hardware').length,
            both_count: FALLBACK_PROBLEMS.filter((p) => p.domain_bucket === 'Both').length,
          },
        },
      },
    };
  }

  // 7. GET /problems
  if (method === 'get' && path === '/problems') {
    let list = [...FALLBACK_PROBLEMS];
    try {
      const { data } = await supabase.from('problem_statements').select('*').order('id', { ascending: true });
      if (data && data.length > 0) list = data;
    } catch {
      // use fallback
    }
    // Merge any custom problems published from Admin Panel
    const customPsRaw = localStorage.getItem('vyugam_custom_problems');
    if (customPsRaw) {
      try {
        const customList: any[] = JSON.parse(customPsRaw);
        for (const cp of customList) {
          if (!list.some((p) => p.id === cp.id)) {
            list.push(cp);
          }
        }
      } catch {
        // ignore
      }
    }
    const deletedPsRaw = localStorage.getItem('vyugam_deleted_problems');
    if (deletedPsRaw) {
      try {
        const deletedIds: string[] = JSON.parse(deletedPsRaw);
        list = list.filter((p) => !deletedIds.includes(p.id));
      } catch {
        // ignore
      }
    }
    if (params.category && params.category !== 'All') {
      list = list.filter((p) => p.category === params.category);
    }
    if (params.domain && params.domain !== 'All') {
      list = list.filter((p) => p.domain_bucket === params.domain);
    }
    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.id.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.organization.toLowerCase().includes(q)
      );
    }
    return { status: 200, data: { success: true, count: list.length, problems: list } };
  }

  // 7b. POST /problems (Publish new problem statement from Admin Panel)
  if (method === 'post' && path === '/problems') {
    const newPs = {
      id: body.id || `VYUGAM-${Math.floor(100 + Math.random() * 900)}`,
      title: body.title,
      category: body.category || 'AI & Machine Learning',
      domain_bucket: body.domain_bucket || 'Software',
      organization: body.organization || 'Sri Eshwar College of Engineering',
      description: body.description || '',
      desired_outcome: body.desired_outcome || '',
      complexity: body.complexity || 'Medium',
      dataset_url: body.dataset_url || '',
      submissions_count: 0,
      is_active: 1,
    };
    const customPsRaw = localStorage.getItem('vyugam_custom_problems');
    const customList: any[] = customPsRaw ? JSON.parse(customPsRaw) : [];
    const filtered = customList.filter((p) => p.id !== newPs.id);
    filtered.push(newPs);
    localStorage.setItem('vyugam_custom_problems', JSON.stringify(filtered));

    supabase.from('problem_statements').upsert(newPs).then(() => {});
    return { status: 201, data: { success: true, message: 'Problem statement published', id: newPs.id, problem: newPs } };
  }

  // 7c. DELETE /problems/:id
  if (method === 'delete' && path.startsWith('/problems/')) {
    const psId = decodeURIComponent(path.replace('/problems/', ''));
    const deletedPsRaw = localStorage.getItem('vyugam_deleted_problems');
    const deletedIds: string[] = deletedPsRaw ? JSON.parse(deletedPsRaw) : [];
    if (!deletedIds.includes(psId)) deletedIds.push(psId);
    localStorage.setItem('vyugam_deleted_problems', JSON.stringify(deletedIds));

    const customPsRaw = localStorage.getItem('vyugam_custom_problems');
    if (customPsRaw) {
      const customList: any[] = JSON.parse(customPsRaw).filter((p: any) => p.id !== psId);
      localStorage.setItem('vyugam_custom_problems', JSON.stringify(customList));
    }
    supabase.from('problem_statements').delete().eq('id', psId).then(() => {});
    return { status: 200, data: { success: true, message: 'Problem statement deleted', id: psId } };
  }

  // 8. GET /teams/my-team
  if (method === 'get' && path === '/teams/my-team') {
    const savedUser = localStorage.getItem('vyugam_user');
    const currentUser = savedUser ? JSON.parse(savedUser) : null;
    if (!currentUser) {
      return { status: 200, data: { success: true, hasTeam: false, team: null } };
    }
    const savedPsRaw = localStorage.getItem('vyugam_selected_ps');
    const savedPs = savedPsRaw
      ? (() => {
          try {
            return JSON.parse(savedPsRaw);
          } catch {
            return null;
          }
        })()
      : null;

    const localTeamRaw =
      localStorage.getItem(`vyugam_team_${currentUser.email.toLowerCase()}`) ||
      localStorage.getItem(`vyugam_team_${currentUser.email}`);
    if (localTeamRaw) {
      const team = JSON.parse(localTeamRaw);
      if (savedPs?.id) {
        team.problem_statement_id = savedPs.id;
        team.problem_title = savedPs.title || team.problem_title || savedPs.id;
        team.problem_category = savedPs.category || team.problem_category || 'AI & Machine Learning';
      }
      return { status: 200, data: { success: true, hasTeam: true, team } };
    }
    try {
      const { data: team } = await supabase
        .from('teams')
        .select('*')
        .eq('leader_id', currentUser.id)
        .maybeSingle();
      if (team) {
        const { data: members } = await supabase.from('team_members').select('*').eq('team_id', team.id);
        const { data: submission } = await supabase
          .from('submissions')
          .select('*')
          .eq('team_id', team.id)
          .maybeSingle();
        const psMatch = FALLBACK_PROBLEMS.find((p) => p.id === (savedPs?.id || team.problem_statement_id));
        return {
          status: 200,
          data: {
            success: true,
            hasTeam: true,
            team: {
              ...team,
              problem_statement_id: savedPs?.id || team.problem_statement_id || null,
              problem_title: savedPs?.title || psMatch?.title || null,
              problem_category: savedPs?.category || psMatch?.category || null,
              leader_name: currentUser.name,
              members: members || [],
              submission: submission || null,
              femaleCount: (members || []).filter((m: any) => m.gender?.toLowerCase() === 'female').length,
              isCompliant: (members || []).length >= 3 && (members || []).length <= 4,
            },
          },
        };
      }
    } catch {
      // ignore
    }
    return { status: 200, data: { success: true, hasTeam: false, team: null } };
  }

  // 9. POST /teams/create
  if (method === 'post' && path === '/teams/create') {
    const savedUser = localStorage.getItem('vyugam_user');
    const currentUser = savedUser
      ? JSON.parse(savedUser)
      : { id: 'user-local', name: 'Team Leader', email: 'leader@sece.ac.in' };
    const savedPsRaw = localStorage.getItem('vyugam_selected_ps');
    const savedPs = savedPsRaw
      ? (() => {
          try {
            return JSON.parse(savedPsRaw);
          } catch {
            return null;
          }
        })()
      : null;

    if (!Array.isArray(body.members) || body.members.length < 2 || body.members.length > 3) {
      return {
        status: 400,
        data: { success: false, error: 'AI Agentathon teams must have 3 or 4 members, including the team lead.' },
      };
    }

    const teamId = 'team-' + Math.random().toString(36).substring(2, 10);
    const members = [
      {
        id: 'mem-' + Math.random().toString(36).substring(2, 10),
        team_id: teamId,
        name: currentUser.name,
        email: currentUser.email,
        role_in_team: 'Team Leader',
        gender: 'Female',
        college_id_no: '24AD001',
        year_of_study: '3rd Year',
      },
      ...(body.members || []).map((m: any) => ({
        id: 'mem-' + Math.random().toString(36).substring(2, 10),
        team_id: teamId,
        name: m.name,
        email: m.email,
        role_in_team: m.role_in_team || 'Developer',
        gender: m.gender || 'Female',
        college_id_no: m.college_id_no || '24AD001',
        year_of_study: m.year_of_study || '3rd Year',
      })),
    ];
    const teamObj: any = {
      id: teamId,
      name: body.name,
      leader_id: currentUser.id,
      leader_name: currentUser.name,
      leader_email: currentUser.email,
      college: body.college || 'Sri Eshwar College of Engineering',
      track: body.track || 'Software',
      problem_statement_id: savedPs?.id || null,
      problem_title: savedPs?.title || null,
      problem_category: savedPs?.category || null,
      status: 'forming',
      members,
      submission: null,
      femaleCount: members.filter((m) => m.gender?.toLowerCase() === 'female').length,
      isCompliant: members.length >= 3 && members.length <= 4,
    };
    localStorage.setItem(`vyugam_team_${currentUser.email.toLowerCase()}`, JSON.stringify(teamObj));
    localStorage.setItem(`vyugam_team_${currentUser.email}`, JSON.stringify(teamObj));

    // Fire-and-forget background sync to Supabase for instant response
    (async () => {
      try {
        let leaderId = currentUser.id;
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .ilike('email', currentUser.email)
          .maybeSingle();
        if (existingUser?.id) {
          leaderId = existingUser.id;
        } else {
          const placeholderHash = await hashPassword(crypto.randomUUID());
          await supabase.from('users').upsert({
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            password: placeholderHash,
            role: currentUser.role || 'student',
            college: teamObj.college,
            department: currentUser.department || 'Department of AI & DS',
            phone: currentUser.phone || '',
          });
        }
        await supabase.from('teams').upsert({
          id: teamObj.id,
          name: teamObj.name,
          leader_id: leaderId,
          college: teamObj.college,
          track: teamObj.track,
          problem_statement_id: teamObj.problem_statement_id,
          status: 'forming',
        });
        await supabase.from('team_members').upsert(members);
      } catch {
        // ignore
      }
    })();

    return { status: 201, data: { success: true, message: 'Team created successfully', teamId } };
  }

  // 10. POST /teams/select-problem
  if (method === 'post' && path === '/teams/select-problem') {
    const savedUser = localStorage.getItem('vyugam_user');
    const currentUser = savedUser ? JSON.parse(savedUser) : null;
    const ps = FALLBACK_PROBLEMS.find((p) => p.id === body.problemId);
    const resolvedTitle = body.problemTitle || ps?.title || body.problemId;
    const resolvedCategory = body.problemCategory || ps?.category || 'AI & Machine Learning';

    localStorage.setItem(
      'vyugam_selected_ps',
      JSON.stringify({
        id: body.problemId,
        title: resolvedTitle,
        category: resolvedCategory,
      })
    );

    if (currentUser?.email) {
      const emailKey = currentUser.email.toLowerCase();
      const localTeamRaw =
        localStorage.getItem(`vyugam_team_${emailKey}`) ||
        localStorage.getItem(`vyugam_team_${currentUser.email}`);
      if (localTeamRaw) {
        const team = JSON.parse(localTeamRaw);
        team.problem_statement_id = body.problemId;
        team.problem_title = resolvedTitle;
        team.problem_category = resolvedCategory;
        localStorage.setItem(`vyugam_team_${emailKey}`, JSON.stringify(team));
        localStorage.setItem(`vyugam_team_${currentUser.email}`, JSON.stringify(team));
        supabase.from('teams').update({ problem_statement_id: body.problemId }).eq('id', team.id).then(() => {});
      }
    }
    return {
      status: 200,
      data: { success: true, message: 'Problem statement mapped to team', problemId: body.problemId },
    };
  }

  // 11. POST /submissions/submit
  if (method === 'post' && path === '/submissions/submit') {
    const savedUser = localStorage.getItem('vyugam_user');
    const currentUser = savedUser ? JSON.parse(savedUser) : null;
    const subId = 'sub-' + Math.random().toString(36).substring(2, 10);
    if (currentUser?.email) {
      const emailKey = currentUser.email.toLowerCase();
      const localTeamRaw =
        localStorage.getItem(`vyugam_team_${emailKey}`) ||
        localStorage.getItem(`vyugam_team_${currentUser.email}`);
      if (localTeamRaw) {
        const team = JSON.parse(localTeamRaw);
        team.status = 'submitted';
        const subObj = {
          id: subId,
          team_id: team.id,
          problem_statement_id: team.problem_statement_id || 'SIH26261',
          idea_title: body.idea_title,
          executive_summary: body.executive_summary,
          proposed_solution: body.proposed_solution,
          tech_stack: body.tech_stack || '',
          ppt_url: body.ppt_url || '',
          github_url: body.github_url || '',
          demo_video_url: body.demo_video_url || '',
          status: 'submitted',
          submitted_at: new Date().toISOString(),
        };
        team.submission = subObj;
        localStorage.setItem(`vyugam_team_${emailKey}`, JSON.stringify(team));
        localStorage.setItem(`vyugam_team_${currentUser.email}`, JSON.stringify(team));
        supabase.from('submissions').upsert(subObj).then(() => {});
      }
    }
    return { status: 201, data: { success: true, message: 'Idea proposal submitted', submissionId: subId } };
  }

  // 12. GET /public/live-stats
  if (method === 'get' && path === '/public/live-stats') {
    try {
      const [teamsRes, usersRes, membersRes, psRes, subsRes, settingsRes] = await Promise.all([
        supabase.from('teams').select('id', { count: 'exact', head: true }),
        supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('team_members').select('id', { count: 'exact', head: true }),
        supabase.from('problem_statements').select('id', { count: 'exact', head: true }).eq('is_active', 1),
        supabase.from('submissions').select('id', { count: 'exact', head: true }),
        supabase.from('hackathon_settings').select('prize_pool').eq('id', 'default').maybeSingle(),
      ]);

      const hasCoreError = teamsRes.error || usersRes.error || membersRes.error || psRes.error;
      if (!hasCoreError) {
        const totalTeams = teamsRes.count ?? 0;
        const totalStudents = (usersRes.count ?? 0) + (membersRes.count ?? 0);
        const totalProblemStatements = psRes.count ?? 0;
        const totalSubmissions = subsRes.count ?? 0;
        const prizePool = settingsRes.data?.prize_pool ?? '0';

        return {
          status: 200,
          data: {
            success: true,
            stats: {
              totalTeams,
              totalSubmissions,
              totalStudents,
              totalProblemStatements,
              prizePool: String(prizePool),
              collegesParticipating: totalTeams > 0 ? '1' : '0',
            },
          },
        };
      }
    } catch {
      // Fallback to 0s until Supabase tables are initialized
    }

    return {
      status: 200,
      data: {
        success: true,
        stats: {
          totalTeams: 0,
          totalSubmissions: 0,
          totalStudents: 0,
          totalProblemStatements: 0,
          prizePool: '0',
          collegesParticipating: '0',
        },
      },
    };
  }

  // 13. GET /public/announcements
  if (method === 'get' && path === '/public/announcements') {
    const customAnnRaw = localStorage.getItem('vyugam_custom_announcements');
    const customAnns: any[] = customAnnRaw ? JSON.parse(customAnnRaw) : [];
    let dbAnns: any[] = [];
    try {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (data && data.length > 0) dbAnns = data;
    } catch {
      // ignore if announcements table is not initialized yet
    }
    const defaultAnns = [
      {
        id: 'ann-1',
        title: 'AI Agentathon 2027 · Problem statements open 18 December',
        message: 'Six challenges: four software and two hardware. Teams must have 3 or 4 members.',
        category: 'General',
        is_banner: 1,
      },
    ];
    const merged = [...customAnns, ...dbAnns];
    return {
      status: 200,
      data: {
        success: true,
        announcements: merged.length > 0 ? merged : defaultAnns,
      },
    };
  }

  // 14. GET /admin/stats & GET /admin/teams
  if (method === 'get' && (path === '/admin/stats' || path === '/admin/teams')) {
    const teamsMap = new Map<string, any>();
    const submissionsMap = new Map<string, any>();

    // Load from Supabase if available
    try {
      const [teamsRes, membersRes, subsRes, usersRes] = await Promise.all([
        supabase.from('teams').select('*'),
        supabase.from('team_members').select('*'),
        supabase.from('submissions').select('*'),
        supabase.from('users').select('*'),
      ]);

      const usersById = new Map<string, any>();
      (usersRes.data || []).forEach((u: any) => usersById.set(u.id, u));

      (subsRes.data || []).forEach((s: any) => submissionsMap.set(s.team_id, s));

      (teamsRes.data || []).forEach((t: any) => {
        const leader = usersById.get(t.leader_id);
        const members = (membersRes.data || []).filter((m: any) => m.team_id === t.id);
        const ps = FALLBACK_PROBLEMS.find((p) => p.id === t.problem_statement_id);
        const sub = submissionsMap.get(t.id) || null;
        teamsMap.set(t.id, {
          ...t,
          leader_name: leader?.name || t.leader_name || members[0]?.name || 'Team Lead',
          leader_email: leader?.email || t.leader_email || members[0]?.email || '',
          problem_title: ps?.title || t.problem_title || null,
          problem_category: ps?.category || t.problem_category || null,
          members,
          member_count: members.length,
          submission: sub,
        });
      });
    } catch {
      // ignore
    }

    // Merge all localStorage teams so current browser's teams always appear immediately
    const savedPsRaw = localStorage.getItem('vyugam_selected_ps');
    const savedPs = savedPsRaw
      ? (() => {
          try {
            return JSON.parse(savedPsRaw);
          } catch {
            return null;
          }
        })()
      : null;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('vyugam_team_')) {
        try {
          const lt = JSON.parse(localStorage.getItem(key) || '{}');
          if (lt && lt.id) {
            if (savedPs?.id && !lt.problem_statement_id) {
              lt.problem_statement_id = savedPs.id;
              lt.problem_title = savedPs.title;
              lt.problem_category = savedPs.category;
            }
            const ps = FALLBACK_PROBLEMS.find((p) => p.id === lt.problem_statement_id);
            const enriched = {
              ...lt,
              leader_name: lt.leader_name || lt.members?.[0]?.name || 'Team Lead',
              leader_email: lt.leader_email || lt.members?.[0]?.email || '',
              problem_title: lt.problem_title || ps?.title || null,
              problem_category: lt.problem_category || ps?.category || null,
              members: lt.members || [],
              member_count: (lt.members || []).length,
            };
            teamsMap.set(lt.id, enriched);
            if (lt.submission) {
              submissionsMap.set(lt.id, lt.submission);
            }
          }
        } catch {
          // ignore
        }
      }
    }

    // Add default demo team if no teams exist at all
    if (teamsMap.size === 0) {
      const demoTeam = {
        id: 'team-neural-01',
        name: 'Team Neural Nexus',
        leader_id: 'user-student-01',
        leader_name: 'Arjun Vikram',
        leader_email: 'arjun@sece.ac.in',
        college: 'Sri Eshwar College of Engineering',
        track: 'Software',
        problem_statement_id: 'SIH26261',
        problem_title: 'AI-Powered Application Validation, Document Authentication and Regulatory Compliance Verification',
        problem_category: 'Smart Automation',
        status: 'submitted',
        member_count: 4,
        members: [
          { id: 'm1', name: 'Arjun Vikram', email: 'arjun@sece.ac.in', role_in_team: 'Team Leader', gender: 'Male', college_id_no: '24AD001' },
          { id: 'm2', name: 'Priya Dharshini', email: 'priya@sece.ac.in', role_in_team: 'ML Engineer', gender: 'Female', college_id_no: '24AD002' },
          { id: 'm3', name: 'Karthik Raja', email: 'karthik@sece.ac.in', role_in_team: 'Full Stack Dev', gender: 'Male', college_id_no: '24AD003' },
          { id: 'm4', name: 'Divya Bharathi', email: 'divya@sece.ac.in', role_in_team: 'UI/UX Architect', gender: 'Female', college_id_no: '24AD004' },
        ],
        submission: {
          id: 'sub-demo-01',
          team_id: 'team-neural-01',
          problem_statement_id: 'SIH26261',
          idea_title: 'OmniFlow: Self-Healing Multi-Agent DAG Engine',
          executive_summary: 'Deterministic multi-agent orchestration framework with LangGraph and automated rollback recovery.',
          proposed_solution: 'Stateful supervisor-worker agent mesh with real-time token telemetry and tool sandboxing.',
          tech_stack: 'Python, LangGraph, FastAPI, React, PostgreSQL',
          ppt_url: 'https://docs.google.com/presentation/d/vyugam-demo-deck',
          github_url: 'https://github.com/vyugam-ai/omniflow-agent',
          demo_video_url: 'https://youtu.be/vyugam-demo',
          status: 'submitted',
          submitted_at: new Date().toISOString(),
        },
      };
      teamsMap.set(demoTeam.id, demoTeam);
      submissionsMap.set(demoTeam.id, demoTeam.submission);
    }

    const teams = Array.from(teamsMap.values());
    const customScoresRaw = localStorage.getItem('vyugam_admin_scores');
    const customScores: Record<string, { score: number; feedback: string }> = customScoresRaw ? JSON.parse(customScoresRaw) : {};

    const submissions = Array.from(submissionsMap.values()).map((s: any) => {
      const t = teamsMap.get(s.team_id);
      const ps = FALLBACK_PROBLEMS.find((p) => p.id === s.problem_statement_id);
      const customEval = customScores[s.id];
      return {
        ...s,
        team_name: t?.name || 'Hackathon Team',
        team_track: t?.track || 'Software',
        college: t?.college || 'Sri Eshwar College of Engineering',
        problem_title: ps?.title || t?.problem_title || s.problem_statement_id,
        avg_score: customEval ? customEval.score : s.avg_score || 91,
        feedback_remarks: customEval?.feedback || 'Strong technical architecture and clear execution plan.',
      };
    });

    const topTeams = submissions
      .map((s: any) => ({
        team_id: s.team_id,
        team_name: s.team_name,
        college: s.college,
        track: s.team_track,
        submission_id: s.id,
        idea_title: s.idea_title,
        problem_statement_id: s.problem_statement_id,
        ps_title: s.problem_title,
        avg_score: s.avg_score || 90,
        eval_count: 1,
      }))
      .sort((a, b) => b.avg_score - a.avg_score);

    const customPsRaw = localStorage.getItem('vyugam_custom_problems');
    const customPsCount = customPsRaw ? JSON.parse(customPsRaw).length : 0;

    const customAnnRaw = localStorage.getItem('vyugam_custom_announcements');
    const customAnns: any[] = customAnnRaw ? JSON.parse(customAnnRaw) : [];
    const announcements = [
      ...customAnns,
      {
        id: 'ann-1',
        title: 'AI Agentathon 2027 · Problem statements open 18 December',
        message: 'Six challenges: four software and two hardware. Teams must have 3 or 4 members.',
        category: 'General',
        is_banner: 1,
      },
    ];

    const totalParticipants = teams.reduce((acc, t) => acc + (t.members?.length || 4), 0);

    return {
      status: 200,
      data: {
        success: true,
        count: teams.length,
        teams,
        submissions,
        topTeams,
        announcements,
        stats: {
          totalUsers: totalParticipants + 4,
          totalStudents: totalParticipants,
          totalEvaluators: 3,
          totalTeams: teams.length,
          totalSubmissions: submissions.length,
          totalEvaluated: topTeams.length,
          totalProblemStatements: FALLBACK_PROBLEMS.length + customPsCount,
        },
      },
    };
  }

  // 15. PATCH /admin/teams/:id/status
  if (method === 'patch' && path.startsWith('/admin/teams/') && path.endsWith('/status')) {
    const teamId = path.replace('/admin/teams/', '').replace('/status', '');
    const newStatus = body.status || 'shortlisted';
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('vyugam_team_')) {
        try {
          const lt = JSON.parse(localStorage.getItem(key) || '{}');
          if (lt && lt.id === teamId) {
            lt.status = newStatus;
            localStorage.setItem(key, JSON.stringify(lt));
          }
        } catch {
          // ignore
        }
      }
    }
    supabase.from('teams').update({ status: newStatus }).eq('id', teamId).then(() => {});
    return { status: 200, data: { success: true, message: `Team status updated to ${newStatus}`, id: teamId, status: newStatus } };
  }

  // 16. DELETE /admin/teams/:id
  if (method === 'delete' && path.startsWith('/admin/teams/')) {
    const teamId = path.replace('/admin/teams/', '');
    const keysToDelete: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('vyugam_team_')) {
        try {
          const lt = JSON.parse(localStorage.getItem(key) || '{}');
          if (lt && lt.id === teamId) keysToDelete.push(key);
        } catch {
          // ignore
        }
      }
    }
    keysToDelete.forEach((k) => localStorage.removeItem(k));
    supabase.from('teams').delete().eq('id', teamId).then(() => {});
    return { status: 200, data: { success: true, message: 'Team removed', id: teamId } };
  }

  // 17. POST /admin/evaluate
  if (method === 'post' && path === '/admin/evaluate') {
    const { submission_id, score, feedback } = body;
    const customScoresRaw = localStorage.getItem('vyugam_admin_scores');
    const customScores: Record<string, { score: number; feedback: string }> = customScoresRaw ? JSON.parse(customScoresRaw) : {};
    customScores[submission_id] = { score: Number(score), feedback: feedback || 'Evaluated by Admin Panel' };
    localStorage.setItem('vyugam_admin_scores', JSON.stringify(customScores));
    return { status: 200, data: { success: true, message: 'Evaluation score saved', submission_id, score: Number(score) } };
  }

  // 18. POST /admin/announcements
  if (method === 'post' && path === '/admin/announcements') {
    const newAnn = {
      id: 'ann-' + Math.random().toString(36).substring(2, 8),
      title: body.title,
      message: body.message,
      category: body.category || 'General',
      is_banner: 1,
      created_at: new Date().toISOString(),
    };
    const customAnnRaw = localStorage.getItem('vyugam_custom_announcements');
    const customAnns: any[] = customAnnRaw ? JSON.parse(customAnnRaw) : [];
    customAnns.unshift(newAnn);
    localStorage.setItem('vyugam_custom_announcements', JSON.stringify(customAnns));
    supabase.from('announcements').upsert(newAnn).then(() => {});
    return { status: 201, data: { success: true, message: 'Announcement broadcasted', announcement: newAnn } };
  }

  // 19. DELETE /admin/announcements/:id
  if (method === 'delete' && path.startsWith('/admin/announcements/')) {
    const annId = path.replace('/admin/announcements/', '');
    const customAnnRaw = localStorage.getItem('vyugam_custom_announcements');
    if (customAnnRaw) {
      const filtered = JSON.parse(customAnnRaw).filter((a: any) => a.id !== annId);
      localStorage.setItem('vyugam_custom_announcements', JSON.stringify(filtered));
    }
    supabase.from('announcements').delete().eq('id', annId).then(() => {});
    return { status: 200, data: { success: true, message: 'Announcement removed', id: annId } };
  }

  // 20. POST /public/contact
  if (method === 'post' && path === '/public/contact') {
    if (!body.name || !body.email || !body.message) {
      return { status: 400, data: { success: false, error: 'Name, email, and message are required' } };
    }
    const contactMsg = {
      id: 'msg-' + Math.random().toString(36).substring(2, 10),
      name: String(body.name).trim(),
      email: String(body.email).trim(),
      subject: String(body.subject || 'General Query').trim(),
      message: String(body.message).trim(),
    };
    try {
      await supabase.from('contact_messages').upsert(contactMsg);
    } catch {
      // ignore
    }
    return { status: 201, data: { success: true, message: 'Message sent successfully. Our team will get back to you.' } };
  }

  return null;
}

// Response interceptor for error handling & seamless Cloud/Supabase fallback
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Only fall back to Cloud Supabase when backend is unreachable, route is missing (404), or server 5xx fails;
    // preserve explicit 401/403 authentication rejections from the Express server.
    if (error.config && (!error.response || error.response.status === 404 || error.response.status >= 500)) {
      if (!error.response) {
        isBackendUnreachable = true;
      }
      const fallbackResponse = await handleCloudFallback(error.config);
      if (fallbackResponse) {
        if (fallbackResponse.status >= 400) {
          return Promise.reject({
            ...error,
            response: {
              status: fallbackResponse.status,
              data: fallbackResponse.data,
            },
          });
        }
        return {
          data: fallbackResponse.data,
          status: fallbackResponse.status,
          statusText: 'OK',
          headers: {},
          config: error.config,
        };
      }
    }

    return Promise.reject(error);
  }
);
