const { v4: uuidv4 } = require('uuid');
const { hashPassword } = require('../utils/passwordHash');

const sampleUsers = [
  {
    id: 'user-admin-01',
    name: 'Dr. A. R. Sharma (Hackathon Chair)',
    email: 'admin@sece.ac.in',
    password: hashPassword('admin123'),
    role: 'admin',
    college: 'Sri Eshwar College of Engineering',
    department: 'AI & Data Science Department',
    phone: '+91 98765 43210'
  },
  {
    id: 'user-eval-01',
    name: 'Prof. Meera Nair (AI Expert)',
    email: 'meera.evaluator@sece.ac.in',
    password: hashPassword('eval123'),
    role: 'evaluator',
    college: 'Sri Eshwar College of Engineering',
    department: 'Department of Computer Science',
    phone: '+91 98765 11223'
  },
  {
    id: 'user-eval-02',
    name: 'Dr. Rajesh Kumar (Cybersecurity Lead)',
    email: 'rajesh.evaluator@sece.ac.in',
    password: hashPassword('eval123'),
    role: 'evaluator',
    college: 'Sri Eshwar College of Engineering',
    department: 'Cybersecurity Wing',
    phone: '+91 98765 44332'
  },
  {
    id: 'user-student-01',
    name: 'Arjun Vikram (Team Lead)',
    email: 'arjun@sece.ac.in',
    password: hashPassword('student123'),
    role: 'student',
    college: 'Sri Eshwar College of Engineering',
    department: 'Computer Science',
    phone: '+91 91234 56789'
  },
  {
    id: 'user-student-02',
    name: 'Kungumapriyaa M',
    email: 'kungumapriyaa.m2024aids@sece.ac.in',
    password: hashPassword('123456'),
    role: 'student',
    college: 'Sri Eshwar College of Engineering',
    department: 'Department of AI & DS',
    phone: '+91 98765 00001'
  }
];

const sampleProblemStatements = [
  // ==================== 10 SOFTWARE PROBLEM STATEMENTS (SIH 2026) ====================
  {
    id: 'SIH26261',
    title: 'AI-Powered Application Validation, Document Authentication and Regulatory Compliance Verification',
    category: 'Smart Automation',
    domain_bucket: 'Software',
    organization: 'AICTE (Regulation Bureau, Ministry of Education)',
    description: 'Develop an AI-powered platform integrated with the AICTE portal to validate institutional applications and supporting documents against regulatory checklists, detect potential document alterations or anomalies using OCR and computer vision, and verify records through issuing-authority APIs, QR codes, and digital signatures.',
    desired_outcome: 'Functional prototype with OCR-based document classification and extraction, cross-document anomaly and forgery flagging, issuing-authority verification workflow, infrastructure compliance assistance, and an audit-ready regulatory dashboard.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26251',
    title: 'Indian Army - Predictive Logistics & Forward Supply Chain',
    category: 'Transportation & Logistics',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence (MoD) - Defence Services Staff College',
    description: 'Build an integrated predictive logistics management system to ensure assured and timely logistics support to forward formations across geographically dispersed and operationally challenging terrain by unifying demand forecasting, inventory levels, transport capacity, and weather/terrain streams.',
    desired_outcome: 'AI/ML-based demand forecasting engine, GIS-enabled route and logistics planner, IoT-compatible inventory tracking dashboard, and real-time supply chain optimization alerts for forward formations.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26247',
    title: 'AI-Enabled Drone & Counter-Drone Threat Simulation Trainer',
    category: 'Robotics and Drones',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence (MoD) - Defence Services Staff College',
    description: 'Develop a software-based simulation platform to train personnel in recognizing, classifying, and responding to commercial and military-grade drone and swarm threats across varied realistic scenarios including day/night operations, degraded sensors, and urban/rural terrain.',
    desired_outcome: 'Desktop or VR-capable simulator with scripted and procedurally generated single-drone and swarm attack scenarios, decision-tree scoring on detection time and engagement accuracy, and an After-Action Review (AAR) analytics dashboard.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26237',
    title: 'Cryptographic Attribution and Immutable Decryption Provenance for Multi-Recipient Encrypted Document Distribution',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence - Indian Navy (WESEE)',
    description: 'Build an offline, air-gapped document distribution system that embeds a unique, invisible forensic watermark at the moment of decryption specific to each recipient session and binds the decryption event to the recipient identity using NIST post-quantum digital signatures on an immutable ledger.',
    desired_outcome: 'Air-gapped encryption/decryption suite with dynamic session-bound invisible watermarking, post-quantum cryptographic signing, immutable DLT/blockchain audit log, and a forensic extractor that identifies the exact leaked recipient copy.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26227',
    title: 'Semantic Retrieval and Multi-Temporal Change Analysis of Satellite Imagery',
    category: 'Space Technology',
    domain_bucket: 'Software',
    organization: 'Ministry of Defence (MoD) - Indian Army (DGIS)',
    description: 'Create an on-premises Earth-observation intelligence system that makes multi-temporal, multi-spectral satellite imagery archives queryable by natural-language semantic content, image-to-image similarity, and meaningful temporal change while suppressing seasonal and atmospheric false alarms.',
    desired_outcome: 'Offline-capable geospatial retrieval and change-detection platform supporting GeoTIFF/COG ingestion, natural-language & visual similarity search, multi-temporal change classification with false-alarm suppression, and an analyst provenance workflow.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26189',
    title: 'AI-Powered Criminal Network Analysis System',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Software',
    organization: 'Ministry of Home Affairs - National Crime Records Bureau (NCRB)',
    description: 'Develop an AI, NLP, and Graph Analytics platform that ingests fragmented law enforcement data—including FIRs, Call Detail Records (CDRs), financial transactions, and surveillance reports—to automatically extract entities, uncover hidden criminal networks, and identify key kingpins.',
    desired_outcome: 'Multi-source ingestion pipeline, automated NER entity extractor, interactive graph network visualization mapping associates and financial links, centrality-based influencer ranking, and anomaly detection alerts for investigators.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26158',
    title: 'Single-Pass Drone Video to Accurate 3D Model Generation System',
    category: 'Robotics and Drones',
    domain_bucket: 'Software',
    organization: 'National Technical Research Organisation (NTRO)',
    description: 'Design and develop an AI-enabled photogrammetry and neural reconstruction pipeline capable of generating a georeferenced, metrically accurate, textured 3D model of terrain, buildings, and infrastructure using only a single-pass 1080p/4K drone video stream.',
    desired_outcome: 'Near-real-time 3D reconstruction software that processes single-pass UAV video and GPS/IMU metadata to output textured 3D meshes and point clouds suitable for distance measurement, disaster assessment, and rapid reconnaissance.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26153',
    title: 'AI-Based Network Attack Forecasting from Network Traffic Data',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Software',
    organization: 'National Technical Research Organisation (NTRO)',
    description: 'Design a proactive cyber-defence prototype using AI World Models (Temporal Transformers, LSTMs, or Graph Neural Networks) that learns evolving network state transition dynamics from NetFlow and PCAP telemetry to forecast multi-step attack progression before compromise.',
    desired_outcome: 'Offline-capable network world model and dashboard that ingests PCAP/flow telemetry, performs K-step forward simulation of infiltration probability, maps predicted trajectories to MITRE ATT&CK stages, and outputs SHAP/attention explainability.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26142',
    title: 'Deep Learning Based Super Resolution Mapping (SRM) from Medium Resolution Satellite Imageries',
    category: 'Space Technology',
    domain_bucket: 'Software',
    organization: 'National Technical Research Organisation (NTRO)',
    description: 'Develop a generative AI super-resolution framework (using Diffusion Models, GANs, or Vision Transformers) to enhance medium-resolution 10m–30m satellite imagery (such as Sentinel-2) into sub-4m high-resolution geospatial products while preserving spectral and geographic fidelity.',
    desired_outcome: 'Trained super-resolution deep learning pipeline with pre-processing, uncertainty quantification map, spectral consistency validation against high-resolution reference imagery, and analytical utility for urban and crop monitoring.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26139',
    title: 'Hybrid Quantum Machine Learning Platform for Early Disease Detection',
    category: 'MedTech / BioTech / HealthTech',
    domain_bucket: 'Software',
    organization: 'Egreen Quanta',
    description: 'Design and develop a hybrid quantum-classical machine learning software platform integrating classical biomedical feature engineering with Variational Quantum Classifiers (VQC), Quantum Neural Networks (QNN), or QSVMs to detect complex diseases early from high-dimensional clinical and genomic data.',
    desired_outcome: 'Full-stack hybrid QML platform executable on quantum simulators and NISQ hardware, complete with biomedical data ingestion, quantum circuit training, explainability module, and benchmark comparisons against classical ML baselines.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },

  // ==================== 10 HARDWARE PROBLEM STATEMENTS (SIH 2026) ====================
  {
    id: 'SIH26172',
    title: 'Low Latency and Efficient Voice Activator for Edge Devices',
    category: 'Smart Automation',
    domain_bucket: 'Hardware',
    organization: 'Indian Space Research Organisation (ISRO)',
    description: 'Build an ultra-lightweight, open-source TinyML Keyword Spotting (KWS) system running locally on a low-power microcontroller (<256KB RAM and <10% idle CPU utilization) that detects a custom wake-word and streams subsequent audio with minimal latency to a remote ASR server.',
    desired_outcome: 'Deployable embedded hardware prototype (ESP32 / Raspberry Pi Pico / Cortex-M) running a custom-trained open-source TinyML KWS pipeline with near-zero false activations and sub-millisecond wake-to-stream handover.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26050',
    title: 'High Altitude Performance Optimization and Robust Design of Anti-Drone System',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Defence Research and Development Organisation (DRDO)',
    description: 'Develop a ruggedized, high-altitude capable anti-drone hardware system engineered to maintain micro-radian pointing, tracking, stabilization, and RF/electro-optical neutralization performance under extreme sub-zero temperatures, low atmospheric pressure, and high wind loads.',
    desired_outcome: 'Environmental-hardened anti-drone hardware prototype with thermal management, adaptive stabilization control algorithms compensating for cable rigidity and wind disturbances, and validated high-altitude component selection.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26026',
    title: 'Development of Mobile (Quadruped)/Handheld Device/System for Real-Time Detection of Narcotics and Explosives across Indian Railways',
    category: 'Blockchain & Cybersecurity',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Railways (Railway Protection Force)',
    description: 'Develop an AI-enabled ruggedized robotic quadruped and lightweight handheld sensor suite for the Railway Protection Force (RPF) to perform rapid, non-intrusive real-time field detection of narcotics and explosives (RDX, TNT, PETN, synthetic drugs) across platforms, coaches, and underframes.',
    desired_outcome: 'LiDAR-guided autonomous quadruped robot for undercarriage/coach inspection and a portable multi-sensor handheld detector with GPS-tagged encrypted alerting, offline logging, and centralized RPF control room integration.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26058',
    title: 'Development of a Low-Power, Real-Time Adaptive Software-Defined Sonar Transmitter Payload for Autonomous Underwater Vehicles (AUVs)',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Earth Sciences (MoES) - National Institute of Ocean Technology (NIOT)',
    description: 'Design and prototype a physical Software-Defined Sonar Transmitter payload module using an MCU/DSP/FPGA (STM32, TI DSP, or FPGA) with DMA and custom analog conditioning that dynamically adapts LFM chirp frequency, bandwidth, and pulse duration in real time based on water depth, turbidity, and salinity.',
    desired_outcome: 'Self-contained embedded hardware prototype in an AUV payload enclosure with real-time ADC environmental sensing, DMA-driven DAC waveform synthesis, active/passive analog filtering, and clean FFT spectrogram validation.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26112',
    title: 'Design and Develop a Modular Autonomous Mobile Robot (AMR) Platform for Smart Warehouse Automation',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Autodesk',
    description: 'Research, design, and prototype a universal Autonomous Mobile Robot (AMR/AGV) base chassis and interchangeable modular functional attachments (for bin picking, pallet handling, or inventory scanning) optimized for additive manufacturing using Generative Design and Topology Optimization.',
    desired_outcome: 'Complete CAD assembly, structural simulation, and 3D-printed scaled physical prototype of the universal AMR chassis and modular attachment demonstrating high payload-to-weight ratio and rapid tool swapping.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26233',
    title: 'Inline Microbial Contamination Detection Using Hyperspectral Edge Sensors',
    category: 'Agriculture, FoodTech & Rural Development',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Food Processing Industries (MoFPI)',
    description: 'Build an inline, non-destructive Hyperspectral Imaging (HSI) hardware sensor rig positioned over industrial food conveyors that uses NIR/UV illumination and onboard edge AI processors to detect invisible bacterial biofilms and pathogens (Salmonella, Listeria, E. coli) in milliseconds.',
    desired_outcome: 'High-speed optical and hyperspectral edge sensor prototype with NIR/UV lighting array, real-time onboard spectral classification inference, and automated sorting trigger output to isolate contaminated food items.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26244',
    title: 'AI-Enabled Diagnostic and Sensing Wearables for Skilled Trades (Leak and Hazard Detection)',
    category: 'Robotics and Drones',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Skill Development and Entrepreneurship (MSDE)',
    description: 'Design a low-cost, wearable or handheld multi-sensor diagnostic device for vocational trainees in plumbing, gas-fitting, electrical maintenance, and welding that detects gas/water leaks and unsafe UV/heat/electrical exposure while delivering real-time haptic, audio, and visual cues.',
    desired_outcome: 'Functional wearable/handheld sensing prototype with acoustic, pressure, thermal, and gas sensors, onboard edge hazard classification, trainee session logging, and a trainer companion assessment dashboard.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26254',
    title: 'Development of Indigenous Leak Detection Sensor Systems for Operation & Maintenance of Water Supply Pipelines',
    category: 'Clean & Green Technology',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Jal Shakti (MoJS) - National Jal Jeevan Mission',
    description: 'Develop an affordable, indigenous, energy-efficient IoT sensor network capable of real-time acoustic/pressure-based leak detection and accurate localization across rural and urban water distribution pipelines to minimize non-revenue water loss and contamination ingress.',
    desired_outcome: 'Field-deployable low-power pipeline sensor nodes, edge signal processing firmware for leak pinpointing, LoRaWAN/cellular telemetry unit, and a GIS maintenance monitoring dashboard.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26039',
    title: 'AI-Powered Underground Mine Safety, Monitoring and Rescue System',
    category: 'Smart Automation',
    domain_bucket: 'Hardware',
    organization: 'Government of Jharkhand (Dept. of Higher & Technical Education)',
    description: 'Develop an intelligent, ruggedized underground mine safety and rescue rover/drone equipped with toxic gas sensors, thermal and night-vision cameras, environmental telemetry, and resilient wireless links to detect hazards and locate trapped miners in zero-visibility conditions.',
    desired_outcome: 'Ruggedized rover/drone hardware prototype with multi-gas sensing (CH4, CO, H2S), thermal imaging, obstacle avoidance, AI victim detection, and a surface command-and-control telemetry station.',
    complexity: 'Hard',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  },
  {
    id: 'SIH26004',
    title: 'AI-Assisted Early Detection System for Osteoarthritis (OA) Risk Markers in North Eastern Region (NER)',
    category: 'MedTech / BioTech / HealthTech',
    domain_bucket: 'Hardware',
    organization: 'Ministry of Development of North Eastern Region (MDoNER)',
    description: 'Create a portable, sensor-assisted AI screening hardware device and offline-first mobile interface for rural health camps in the North Eastern Region to detect early Osteoarthritis (OA) risk markers through gait, posture, and joint movement analysis.',
    desired_outcome: 'Portable wearable/sensor-based joint and gait assessment kit, edge AI risk stratification model, offline-capable multilingual healthcare worker app, and automated digital patient screening report generator.',
    complexity: 'Medium',
    dataset_url: 'https://sih.gov.in/sih2026PS'
  }
];

const sampleAnnouncements = [
  {
    id: 'ann-1',
    title: 'AI Agentathon 2027 · Problem statements open 18 December',
    message: 'Six challenges: four software and two hardware. Teams must have 3 or 4 members.',
    category: 'General',
    is_banner: 1
  },
  {
    id: 'ann-2',
    title: 'Round 1 submissions due 11 January 2027',
    message: 'Submit your presentation, GitHub repository, and working prototype or demo.',
    category: 'General',
    is_banner: 0
  },
  {
    id: 'ann-3',
    title: 'AI Agentathon prizes announced',
    message: '₹20,000 for first place, ₹10,000 for second, and ₹5,000 for third.',
    category: 'General',
    is_banner: 0
  }
];

module.exports = {
  sampleUsers,
  sampleProblemStatements,
  sampleAnnouncements
};
