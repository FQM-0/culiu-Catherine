(() => {
  "use strict";

  const AXIAL_TILT_EARTH = -23.44;
  const SUN_DIRECTION = new THREE.Vector3(4.2, 1.6, 2.6);

  const container = document.getElementById("scene");
  const loading = document.getElementById("loading");
  const panel = document.getElementById("info-panel");
  const panelBody = document.getElementById("panel-body");
  const quizStart = document.getElementById("quiz-start");
  const quizRefresh = document.getElementById("quiz-refresh");
  const quizCard = document.getElementById("quiz-card");
  const quizTopic = document.getElementById("quiz-topic");
  const quizQuestion = document.getElementById("quiz-question");
  const quizOptions = document.getElementById("quiz-options");
  const quizFeedback = document.getElementById("quiz-feedback");
  const quizClose = document.getElementById("quiz-close");
  const quizNext = document.getElementById("quiz-next");
  const quizSetStart = document.getElementById("quiz-set-start");
  const levelName = document.getElementById("level-name");
  const levelFill = document.getElementById("level-fill");
  const levelProgress = document.getElementById("level-progress");
  const unknownUniverseToggle = document.getElementById("unknown-universe-toggle");
  const unknownPicker = document.getElementById("unknown-picker");
  const unknownClose = document.getElementById("unknown-close");
  const unknownGrid = document.getElementById("unknown-grid");
  const unknownTabs = document.querySelectorAll(".unknown-tabs button");
  const adminUnlockBtn = document.getElementById("admin-unlock-btn");
  const adminModal = document.getElementById("admin-modal");
  const adminClose = document.getElementById("admin-close");
  const adminForm = document.getElementById("admin-form");
  const adminPassword = document.getElementById("admin-password");
  const adminError = document.getElementById("admin-error");
  const adminSubmit = document.getElementById("admin-submit");
  const daylightToggle = document.getElementById("daylight-toggle");
  const daylightModal = document.getElementById("daylight-modal");
  const daylightClose = document.getElementById("daylight-close");
  const daylightTitle = document.getElementById("daylight-title");
  const daylightSub = document.getElementById("daylight-sub");
  const daylightDay = document.getElementById("daylight-day");
  const daylightDayNote = document.getElementById("daylight-day-note");
  const daylightSidereal = document.getElementById("daylight-sidereal");
  const daylightTilt = document.getElementById("daylight-tilt");
  const daylightPeriod = document.getElementById("daylight-period");
  const daylightSeasons = document.getElementById("daylight-seasons");
  const daylightChart = document.getElementById("daylight-chart");
  const daylightLat = document.getElementById("daylight-lat");
  const daylightLatLabel = document.getElementById("daylight-lat-label");
  const daylightContent = document.getElementById("daylight-content");
  const daylightEmpty = document.getElementById("daylight-empty");
  const constellationPicker = document.getElementById("constellation-picker");
  const constellationClose = document.getElementById("constellation-close");
  const constellationGrid = document.getElementById("constellation-grid");
  const constellationSearch = document.getElementById("constellation-search");
  const constellationTabs = document.querySelectorAll(".con-tabs button");
  const constellationToggle = document.getElementById("constellation-toggle");
  const zodiacHud = document.getElementById("zodiac-hud");
  const zodiacHudGlyph = document.getElementById("zodiac-hud-glyph");
  const zodiacHudName = document.getElementById("zodiac-hud-name");
  const blackholePicker = document.getElementById("blackhole-picker");
  const blackholeClose = document.getElementById("blackhole-close");
  const blackholeGrid = document.getElementById("blackhole-grid");
  const blackholeSearch = document.getElementById("blackhole-search");
  const blackholeTabs = document.querySelectorAll(".bh-tabs button");
  const starPicker = document.getElementById("star-picker");
  const starClose = document.getElementById("star-close");
  const starGrid = document.getElementById("star-grid");
  const starSearch = document.getElementById("star-search");
  const starTabs = document.querySelectorAll(".star-tabs button");
  const dock = document.getElementById("planet-dock");
  const dockScroll = document.getElementById("dock-scroll");
  const moonDock = document.getElementById("moon-dock");
  const labelLayer = document.getElementById("moon-labels");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const searchSubmit = document.getElementById("search-submit");
  const answerPanel = document.getElementById("answer-panel");
  const answerLog = document.getElementById("answer-log");
  const answerClose = document.getElementById("answer-close");
  const logoutButton = document.getElementById("logout-btn");

  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      logoutButton.disabled = true;
      logoutButton.textContent = "退出中…";
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch (error) {
        // 即使请求失败也回到登录页，避免停留在已登录界面。
      }
      window.location.href = "/login";
    });
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.02, 4000);
  camera.position.set(0, 2.15, 4.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.rotateSpeed = 0.45;
  controls.zoomSpeed = 0.7;
  controls.enablePan = false;
  controls.minDistance = 1.55;
  controls.maxDistance = 16;
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = Math.PI - 0.18;
  controls.target.set(0, 0, 0);

  // ---------- starfield ----------
  function createStarSprite() {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.22, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.28)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  const starSprite = createStarSprite();
  const starGroup = new THREE.Group();
  scene.add(starGroup);

  const STAR_TINTS = [
    [1.0, 1.0, 1.0],
    [0.82, 0.9, 1.0],
    [0.68, 0.8, 1.0],
    [1.0, 0.94, 0.82],
    [1.0, 0.85, 0.7]
  ];

  function buildStarLayer(count, radiusMin, radiusMax, size, opacity) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const radius = radiusMin + Math.random() * (radiusMax - radiusMin);

      positions[i * 3] = Math.cos(theta) * r * radius;
      positions[i * 3 + 1] = u * radius;
      positions[i * 3 + 2] = Math.sin(theta) * r * radius;

      const tint = STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)];
      const brightness = 0.45 + Math.random() * 0.55;
      colors[i * 3] = tint[0] * brightness;
      colors[i * 3 + 1] = tint[1] * brightness;
      colors[i * 3 + 2] = tint[2] * brightness;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      map: starSprite,
      size: size,
      sizeAttenuation: true,
      transparent: true,
      opacity: opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });

    starGroup.add(new THREE.Points(geometry, material));
  }

  buildStarLayer(4200, 300, 900, 1.5, 0.85);
  buildStarLayer(650, 220, 700, 3.1, 0.95);

  function buildGalacticBand(count) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const bandNormal = new THREE.Vector3(0.32, 0.86, 0.4).normalize();
    const helper = new THREE.Vector3(1, 0, 0);
    const axisA = new THREE.Vector3().crossVectors(bandNormal, helper).normalize();
    const axisB = new THREE.Vector3().crossVectors(bandNormal, axisA).normalize();

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spread = (Math.random() + Math.random() + Math.random() - 1.5) * 0.17;
      const radius = 500 + Math.random() * 320;

      const dir = new THREE.Vector3()
        .addScaledVector(axisA, Math.cos(angle))
        .addScaledVector(axisB, Math.sin(angle))
        .addScaledVector(bandNormal, spread)
        .normalize()
        .multiplyScalar(radius);

      positions[i * 3] = dir.x;
      positions[i * 3 + 1] = dir.y;
      positions[i * 3 + 2] = dir.z;

      const tint = STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)];
      const brightness = 0.16 + Math.random() * 0.3;
      colors[i * 3] = tint[0] * brightness;
      colors[i * 3 + 1] = tint[1] * brightness;
      colors[i * 3 + 2] = tint[2] * brightness;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      map: starSprite,
      size: 2.4,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });

    starGroup.add(new THREE.Points(geometry, material));
  }

  buildGalacticBand(2600);

  // ---------- textures ----------
  const manager = new THREE.LoadingManager();
  manager.onLoad = () => {
    loading.classList.add("hidden");
    setTimeout(() => loading.remove(), 1000);
  };
  manager.onError = (url) => {
    console.warn("纹理加载失败：", url);
  };

  const textureLoader = new THREE.TextureLoader(manager);
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const textureCache = new Map();

  function getTexture(file, srgb = true) {
    if (textureCache.has(file)) return textureCache.get(file);
    const texture = textureLoader.load(`/static/textures/${file}`);
    if (srgb) texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = Math.min(8, maxAnisotropy);
    textureCache.set(file, texture);
    return texture;
  }

  setTimeout(() => {
    if (document.body.contains(loading)) {
      loading.classList.add("hidden");
      setTimeout(() => loading.remove(), 1000);
    }
  }, 12000);

  // ---------- planet data ----------
  const PLANETS = [
    {
      id: "mercury",
      num: "P-01",
      name: "水星",
      en: "Mercury",
      desc: "离太阳最近、体积最小的行星，几乎没有大气，昼夜温差极端。",
      texture: "mercury.jpg",
      tilt: 0.03,
      spin: 0.008,
      moonTotal: 0,
      moons: [],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "4,879 km"],
            ["质量", "3.301 × 10²³ kg"],
            ["平均密度", "5.43 g/cm³"],
            ["表面重力", "3.70 m/s²"],
            ["逃逸速度", "4.25 km/s"],
            ["卫星数量", "0 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "58.6 天"],
            ["公转周期", "88.0 天"],
            ["轴倾角", "0.03°"],
            ["轨道速度", "47.87 km/s"],
            ["会合周期", "115.9 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["平均表面温度", "167 °C"],
            ["温度范围", "−173 ~ 427 °C"],
            ["大气", "几乎没有（稀薄外逸层）"],
            ["表面气压", "≈ 0"],
            ["显著特征", "昼夜温差全太阳系最大"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "0.387 AU · 5,791 万 km"],
            ["近日点", "4,600 万 km"],
            ["远日点", "6,982 万 km"],
            ["轨道离心率", "0.2056"],
            ["轨道倾角", "7.00°"]
          ]
        }
      ]
    },
    {
      id: "venus",
      num: "P-02",
      name: "金星",
      en: "Venus",
      desc: "被浓厚二氧化碳大气包裹，温室效应让表面热到足以熔化铅。",
      texture: "venus.jpg?v=2",
      tilt: 177.4,
      spin: -0.006,
      moonTotal: 0,
      moons: [],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "12,104 km"],
            ["质量", "4.867 × 10²⁴ kg"],
            ["平均密度", "5.24 g/cm³"],
            ["表面重力", "8.87 m/s²"],
            ["逃逸速度", "10.36 km/s"],
            ["卫星数量", "0 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "243 天（逆向）"],
            ["公转周期", "224.7 天"],
            ["轴倾角", "177.4°"],
            ["轨道速度", "35.02 km/s"],
            ["会合周期", "583.9 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["平均表面温度", "464 °C"],
            ["温度范围", "约 420 ~ 480 °C"],
            ["大气", "96.5% 二氧化碳 · 3.5% 氮"],
            ["表面气压", "约 92 atm"],
            ["风速", "最高约 360 km/h"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "0.723 AU · 1.082 亿 km"],
            ["近日点", "1.075 亿 km"],
            ["远日点", "1.089 亿 km"],
            ["轨道离心率", "0.0068"],
            ["轨道倾角", "3.39°"]
          ]
        }
      ],
      credit: "金星影像：Solar System Scope / NASA（CC BY 4.0）"
    },
    {
      id: "earth",
      num: "P-03",
      name: "地球",
      en: "Earth",
      desc: "目前已知唯一存在生命的行星。以下数值均为平均值或常用近似值。",
      texture: "earth.jpg",
      cloudTexture: "earth_clouds.png",
      atmosphere: true,
      tilt: AXIAL_TILT_EARTH,
      spin: 0.028,
      moonTotal: 1,
      moons: [
        {
          id: "moon",
          name: "月球",
          en: "Moon",
          texture: "moon.jpg",
          size: 0.2725,
          orbit: 2.05,
          speed: 0.055,
          incline: 0,
          node: 0,
          startAngle: -52
        }
      ],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "12,756 km"],
            ["质量", "5.972 × 10²⁴ kg"],
            ["平均密度", "5.51 g/cm³"],
            ["表面重力", "9.81 m/s²"],
            ["表面积", "5.10 × 10⁸ km²"],
            ["逃逸速度", "11.19 km/s"],
            ["卫星数量", "1 颗（月球）"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["恒星日（自转）", "23h 56m 04s"],
            ["太阳日（昼夜）", "24h 00m 00s"],
            ["恒星年（公转）", "365.256 天"],
            ["轴倾角", "23.44°"],
            ["岁差周期", "25,772 年"],
            ["公转速度", "29.78 km/s"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["平均表面温度", "15 °C / 288 K"],
            ["温度极值", "−89.2 ~ 56.7 °C"],
            ["海平面气压", "1,013.25 hPa"],
            ["液态水覆盖", "约 71%"],
            ["表面磁场强度", "25 ~ 65 μT"],
            ["大气组成", "78.08% 氮 · 20.95% 氧 · 0.93% 氩 · 0.04% 二氧化碳"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["日地平均距离", "1 AU · 1.496 亿 km"],
            ["近日点", "1.471 亿 km"],
            ["远日点", "1.521 亿 km"],
            ["轨道离心率", "0.0167"],
            ["轨道倾角", "0°（黄道基准面）"],
            ["地月平均距离", "384,400 km"],
            ["银河系位置", "猎户臂 · 距银心约 2.6 万光年"]
          ]
        }
      ],
      disasters: [
        {
          when: "约 45.1 亿年前",
          title: "忒伊亚撞击",
          text: "一颗火星大小的天体撞上原始地球，抛出的碎片最终聚合成月球。"
        },
        {
          when: "约 41 ~ 38 亿年前",
          title: "后期重轰炸",
          text: "大量小行星与彗星密集撞击内太阳系，塑造了月面与早期地表。"
        },
        {
          when: "约 24 ~ 20 亿年前",
          title: "大氧化事件",
          text: "蓝细菌持续产氧，大气成分剧变，大量厌氧生物灭绝。"
        },
        {
          when: "约 7.2 ~ 6.35 亿年前",
          title: "雪球地球",
          text: "全球性冰川覆盖，冰期反复，生命退守到海底热液等避难所。"
        },
        {
          when: "约 4.45 亿年前",
          title: "奥陶纪末大灭绝",
          text: "冰期与海平面剧变，约 85% 的海洋物种消失。"
        },
        {
          when: "约 2.52 亿年前",
          title: "二叠纪末大灭绝",
          text: "西伯利亚大规模火山喷发，约 90% 以上海洋物种灭绝，被称为“大死亡”。"
        },
        {
          when: "约 6,600 万年前",
          title: "希克苏鲁伯撞击",
          text: "直径约 10 km 的小行星撞击今墨西哥尤卡坦半岛，非鸟恐龙灭绝。"
        },
        {
          when: "约 7.4 万年前",
          title: "多巴超级火山",
          text: "超级喷发引发火山冬天，人类祖先种群经历严重瓶颈。"
        }
      ]
    },
    {
      id: "mars",
      num: "P-04",
      name: "火星",
      en: "Mars",
      desc: "红色沙漠世界，拥有太阳系最高的火山与最长的峡谷，是探索重点。",
      texture: "mars.jpg",
      tilt: 25.19,
      spin: 0.026,
      moonTotal: 2,
      moons: [
        {
          id: "phobos",
          name: "火卫一",
          en: "Phobos",
          texture: "phobos.jpg?v=2",
          shape: [1.2, 0.98, 0.8],
          size: 0.055,
          orbit: 1.65,
          speed: 0.11,
          incline: 1.5,
          node: 20,
          startAngle: 20
        },
        {
          id: "deimos",
          name: "火卫二",
          en: "Deimos",
          texture: "deimos.jpg?v=2",
          shape: [1.21, 0.98, 0.89],
          size: 0.04,
          orbit: 2.05,
          speed: 0.06,
          incline: 2.5,
          node: 70,
          startAngle: 130
        }
      ],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "6,779 km"],
            ["质量", "6.417 × 10²³ kg"],
            ["平均密度", "3.93 g/cm³"],
            ["表面重力", "3.71 m/s²"],
            ["逃逸速度", "5.03 km/s"],
            ["卫星数量", "2 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "24h 37m"],
            ["公转周期", "687 天"],
            ["轴倾角", "25.19°"],
            ["轨道速度", "24.07 km/s"],
            ["会合周期", "779.9 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["平均表面温度", "−63 °C"],
            ["温度范围", "−143 ~ 35 °C"],
            ["大气", "95% 二氧化碳 · 2.6% 氮 · 1.9% 氩"],
            ["表面气压", "6.36 hPa"],
            ["显著特征", "沙尘暴可笼罩全球"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "1.524 AU · 2.279 亿 km"],
            ["近日点", "2.066 亿 km"],
            ["远日点", "2.492 亿 km"],
            ["轨道离心率", "0.0934"],
            ["轨道倾角", "1.85°"]
          ]
        }
      ]
    },
    {
      id: "jupiter",
      num: "P-05",
      name: "木星",
      en: "Jupiter",
      desc: "太阳系最大的行星，条纹云带与大红斑是它的标志。",
      texture: "jupiter.jpg",
      tilt: 3.13,
      spin: 0.06,
      moonTotal: 95,
      moons: [
        {
          id: "io",
          name: "木卫一",
          en: "Io",
          texture: "io.jpg",
          size: 0.055,
          orbit: 1.5,
          speed: 0.12,
          incline: 0.6,
          node: 0,
          startAngle: 10
        },
        {
          id: "europa",
          name: "木卫二",
          en: "Europa",
          texture: "europa.jpg",
          size: 0.05,
          orbit: 1.85,
          speed: 0.085,
          incline: 1.1,
          node: 40,
          startAngle: 95
        },
        {
          id: "ganymede",
          name: "木卫三",
          en: "Ganymede",
          texture: "ganymede.jpg",
          size: 0.07,
          orbit: 2.2,
          speed: 0.065,
          incline: 1.6,
          node: 90,
          startAngle: 190
        },
        {
          id: "callisto",
          name: "木卫四",
          en: "Callisto",
          texture: "callisto.jpg",
          size: 0.065,
          orbit: 2.55,
          speed: 0.05,
          incline: 2.1,
          node: 140,
          startAngle: 280
        }
      ],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "139,820 km"],
            ["质量", "1.898 × 10²⁷ kg"],
            ["平均密度", "1.33 g/cm³"],
            ["表面重力", "24.79 m/s²"],
            ["逃逸速度", "59.5 km/s"],
            ["卫星数量", "95 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "9h 56m"],
            ["公转周期", "11.86 年"],
            ["轴倾角", "3.13°"],
            ["轨道速度", "13.07 km/s"],
            ["会合周期", "398.9 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["云顶温度", "−108 °C"],
            ["大气", "90% 氢 · 10% 氦 · 微量甲烷"],
            ["表面", "无固体表面（气态巨行星）"],
            ["风速", "500 km/h 以上"],
            ["显著特征", "大红斑巨型风暴"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "5.203 AU · 7.785 亿 km"],
            ["近日点", "7.405 亿 km"],
            ["远日点", "8.166 亿 km"],
            ["轨道离心率", "0.0489"],
            ["轨道倾角", "1.30°"]
          ]
        }
      ]
    },
    {
      id: "saturn",
      num: "P-06",
      name: "土星",
      en: "Saturn",
      desc: "拥有最壮观行星环的气态巨行星，卫星数量众多。",
      texture: "saturn.jpg",
      tilt: 26.73,
      spin: 0.055,
      rings: { inner: 1.28, outer: 1.95 },
      moonTotal: 146,
      moons: [
        {
          id: "mimas",
          name: "土卫一",
          en: "Mimas",
          texture: "mimas.jpg?v=2",
          size: 0.03,
          orbit: 2.1,
          speed: 0.11,
          incline: 0.4,
          node: 0,
          startAngle: 15
        },
        {
          id: "enceladus",
          name: "土卫二",
          en: "Enceladus",
          texture: "enceladus.jpg",
          size: 0.035,
          orbit: 2.23,
          speed: 0.095,
          incline: 0.8,
          node: 30,
          startAngle: 65
        },
        {
          id: "tethys",
          name: "土卫三",
          en: "Tethys",
          texture: "tethys.jpg",
          size: 0.04,
          orbit: 2.36,
          speed: 0.085,
          incline: 1.2,
          node: 60,
          startAngle: 120
        },
        {
          id: "dione",
          name: "土卫四",
          en: "Dione",
          texture: "dione.jpg",
          size: 0.04,
          orbit: 2.5,
          speed: 0.075,
          incline: 1.6,
          node: 90,
          startAngle: 175
        },
        {
          id: "rhea",
          name: "土卫五",
          en: "Rhea",
          texture: "rhea.jpg",
          size: 0.045,
          orbit: 2.65,
          speed: 0.065,
          incline: 2,
          node: 120,
          startAngle: 225
        },
        {
          id: "titan",
          name: "土卫六",
          en: "Titan",
          texture: "titan.jpg",
          size: 0.075,
          orbit: 2.85,
          speed: 0.05,
          incline: 2.4,
          node: 150,
          startAngle: 285
        },
        {
          id: "iapetus",
          name: "土卫八",
          en: "Iapetus",
          texture: "iapetus.jpg",
          size: 0.04,
          orbit: 3.05,
          speed: 0.04,
          incline: 2.8,
          node: 180,
          startAngle: 335
        }
      ],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "116,460 km"],
            ["质量", "5.683 × 10²⁶ kg"],
            ["平均密度", "0.687 g/cm³"],
            ["表面重力", "10.44 m/s²"],
            ["逃逸速度", "35.5 km/s"],
            ["卫星数量", "146 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "10h 33m"],
            ["公转周期", "29.45 年"],
            ["轴倾角", "26.73°"],
            ["轨道速度", "9.68 km/s"],
            ["会合周期", "378.1 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["云顶温度", "−139 °C"],
            ["大气", "96% 氢 · 3% 氦 · 微量甲烷"],
            ["表面", "无固体表面（气态巨行星）"],
            ["风速", "最高约 1,800 km/h"],
            ["显著特征", "壮观的冰环系统"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "9.537 AU · 14.34 亿 km"],
            ["近日点", "13.53 亿 km"],
            ["远日点", "15.14 亿 km"],
            ["轨道离心率", "0.0565"],
            ["轨道倾角", "2.49°"]
          ]
        }
      ]
    },
    {
      id: "uranus",
      num: "P-07",
      name: "天王星",
      en: "Uranus",
      desc: "几乎躺着自转的冰巨星，四季极端而漫长。",
      texture: "uranus.jpg",
      tilt: 97.77,
      spin: -0.04,
      moonTotal: 28,
      moons: [
        {
          id: "miranda",
          name: "天卫五",
          en: "Miranda",
          texture: "miranda.jpg",
          size: 0.03,
          orbit: 1.25,
          speed: 0.08,
          incline: 1,
          node: 0,
          startAngle: 20
        },
        {
          id: "ariel",
          name: "天卫一",
          en: "Ariel",
          texture: "ariel.jpg",
          size: 0.038,
          orbit: 1.45,
          speed: 0.07,
          incline: 2,
          node: 50,
          startAngle: 90
        },
        {
          id: "umbriel",
          name: "天卫二",
          en: "Umbriel",
          texture: "umbriel.jpg",
          size: 0.038,
          orbit: 1.6,
          speed: 0.06,
          incline: 3,
          node: 100,
          startAngle: 160
        },
        {
          id: "titania",
          name: "天卫三",
          en: "Titania",
          texture: "titania.jpg",
          size: 0.045,
          orbit: 1.78,
          speed: 0.05,
          incline: 4,
          node: 150,
          startAngle: 230
        },
        {
          id: "oberon",
          name: "天卫四",
          en: "Oberon",
          texture: "oberon.jpg",
          size: 0.043,
          orbit: 1.95,
          speed: 0.04,
          incline: 5,
          node: 200,
          startAngle: 300
        }
      ],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "50,724 km"],
            ["质量", "8.681 × 10²⁵ kg"],
            ["平均密度", "1.27 g/cm³"],
            ["表面重力", "8.69 m/s²"],
            ["逃逸速度", "21.3 km/s"],
            ["卫星数量", "28 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "17h 14m（逆向）"],
            ["公转周期", "84.0 年"],
            ["轴倾角", "97.77°"],
            ["轨道速度", "6.80 km/s"],
            ["会合周期", "369.7 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["云顶温度", "−195 °C"],
            ["大气", "83% 氢 · 15% 氦 · 2% 甲烷"],
            ["表面", "无固体表面（冰巨星）"],
            ["风速", "最高约 900 km/h"],
            ["显著特征", "极端轴倾角，几乎躺着自转"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "19.19 AU · 28.71 亿 km"],
            ["近日点", "27.35 亿 km"],
            ["远日点", "30.06 亿 km"],
            ["轨道离心率", "0.0457"],
            ["轨道倾角", "0.77°"]
          ]
        }
      ]
    },
    {
      id: "neptune",
      num: "P-08",
      name: "海王星",
      en: "Neptune",
      desc: "最遥远的行星，风暴速度冠绝太阳系。",
      texture: "neptune.jpg",
      tilt: 28.32,
      spin: 0.045,
      moonTotal: 16,
      moons: [
        {
          id: "triton",
          name: "海卫一",
          en: "Triton",
          texture: "triton.jpg",
          size: 0.06,
          orbit: 2.1,
          speed: -0.05,
          incline: 20,
          node: 30,
          startAngle: 60
        }
      ],
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "49,244 km"],
            ["质量", "1.024 × 10²⁶ kg"],
            ["平均密度", "1.64 g/cm³"],
            ["表面重力", "11.15 m/s²"],
            ["逃逸速度", "23.5 km/s"],
            ["卫星数量", "16 颗"]
          ]
        },
        {
          title: "时间参数",
          rows: [
            ["自转周期", "16h 06m"],
            ["公转周期", "164.8 年"],
            ["轴倾角", "28.32°"],
            ["轨道速度", "5.43 km/s"],
            ["会合周期", "367.5 天"]
          ]
        },
        {
          title: "环境参数",
          rows: [
            ["云顶温度", "−201 °C"],
            ["大气", "80% 氢 · 19% 氦 · 1.5% 甲烷"],
            ["表面", "无固体表面（冰巨星）"],
            ["风速", "最高约 2,100 km/h"],
            ["显著特征", "大暗斑与超音速风暴"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距日平均距离", "30.07 AU · 44.95 亿 km"],
            ["近日点", "44.59 亿 km"],
            ["远日点", "45.37 亿 km"],
            ["轨道离心率", "0.0113"],
            ["轨道倾角", "1.77°"]
          ]
        }
      ]
    }
  ];

  // ---------- moon details ----------
  const MOON_DETAILS = {
    moon: {
      num: "M-01",
      desc: "地球唯一的天然卫星，也是人类唯一亲身登陆过的地外天体。它稳定了地球自转轴，并驱动潮汐。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "3,474.8 km"],
            ["质量", "7.342 × 10²² kg"],
            ["平均密度", "3.344 g/cm³"],
            ["表面重力", "1.62 m/s²"],
            ["逃逸速度", "2.38 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "地球"],
            ["平均轨道半径", "384,400 km"],
            ["恒星周期", "27.32 天"],
            ["会合周期", "29.53 天"],
            ["轨道倾角", "5.15°"],
            ["自转", "潮汐锁定（同步自转）"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "−173 ~ 127 °C"],
            ["大气", "几乎没有（稀薄外逸层）"],
            ["主要特征", "月海、环形山与月壤"],
            ["发现", "史前时代已肉眼可见"],
            ["代表探测", "阿波罗 11 号（1969）、嫦娥四号（2019）"]
          ]
        }
      ]
    },
    phobos: {
      num: "M-02",
      desc: "火星两颗卫星中较大的一颗，形状不规则，正以每年约 1.8 厘米的速度向火星坠落。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "22.5 km"],
            ["尺寸", "27 × 22 × 18 km"],
            ["质量", "1.066 × 10¹⁶ kg"],
            ["平均密度", "1.876 g/cm³"],
            ["表面重力", "0.0057 m/s²"],
            ["逃逸速度", "11.4 m/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "火星"],
            ["平均轨道半径", "9,376 km（距火星中心）"],
            ["公转周期", "7 小时 39 分"],
            ["轨道倾角", "1.08°"],
            ["自转", "潮汐锁定"],
            ["轨道演化", "每年约下降 1.8 cm"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["平均表面温度", "约 −40 °C"],
            ["主要特征", "Stickney 撞击坑，直径约 9 km"],
            ["成分", "碳质球粒陨石类物质"],
            ["发现", "1877 年 · 阿萨夫·霍尔"],
            ["探测", "火星快车、火卫一·土壤号、MMX（计划）"]
          ]
        }
      ],
      credit: "火卫一影像：NASA / JPL / USGS / Phil Stooke（公有领域）"
    },
    deimos: {
      num: "M-03",
      desc: "火星较小的卫星，表面覆盖厚层风化层，地形比火卫一平滑得多。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "12.4 km"],
            ["尺寸", "15 × 12.2 × 11 km"],
            ["质量", "1.476 × 10¹⁵ kg"],
            ["平均密度", "1.471 g/cm³"],
            ["表面重力", "0.003 m/s²"],
            ["逃逸速度", "5.6 m/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "火星"],
            ["平均轨道半径", "23,463 km（距火星中心）"],
            ["公转周期", "30.3 小时"],
            ["轨道倾角", "1.79°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["平均表面温度", "约 −40 °C"],
            ["主要特征", "厚层风化层覆盖，地形平滑"],
            ["成分", "碳质球粒陨石类物质"],
            ["发现", "1877 年 · 阿萨夫·霍尔"],
            ["探测", "海盗号、火星快车、希望号（2023）"]
          ]
        }
      ],
      credit: "火卫二影像：Askaniy Anpilogov & John van Vliet，CC BY-SA 3.0（基于 NASA/JPL 数据）"
    },
    io: {
      num: "M-04",
      desc: "木星最内侧的伽利略卫星，也是太阳系火山活动最剧烈的天体，表面被硫磺化合物染成黄橙色。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "3,643.2 km"],
            ["质量", "8.932 × 10²² kg"],
            ["平均密度", "3.528 g/cm³"],
            ["表面重力", "1.796 m/s²"],
            ["逃逸速度", "2.558 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "木星"],
            ["平均轨道半径", "421,700 km"],
            ["公转周期", "1.769 天"],
            ["轨道倾角", "0.05°"],
            ["自转", "潮汐锁定"],
            ["轨道共振", "与木卫二、木卫三呈 1:2:4 共振"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["平均表面温度", "约 −143 °C（热点可达约 1,600 K）"],
            ["火山活动", "400 多座活火山，持续喷发"],
            ["大气", "稀薄二氧化硫"],
            ["主要特征", "硫磺色火山平原与熔岩湖"],
            ["发现", "1610 年 · 伽利略"],
            ["探测", "旅行者号、伽利略号、朱诺号、JUICE"]
          ]
        }
      ]
    },
    europa: {
      num: "M-05",
      desc: "冰壳之下藏有全球性液态水海洋，是太阳系中最有希望寻找地外生命的地点之一。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "3,121.6 km"],
            ["质量", "4.800 × 10²² kg"],
            ["平均密度", "3.013 g/cm³"],
            ["表面重力", "1.314 m/s²"],
            ["逃逸速度", "2.025 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "木星"],
            ["平均轨道半径", "670,900 km"],
            ["公转周期", "3.551 天"],
            ["轨道倾角", "0.47°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −160 °C"],
            ["冰壳厚度", "约 15 ~ 25 km"],
            ["地下海洋", "深约 60 ~ 150 km，可能含盐"],
            ["主要特征", "纵横交错的冰裂纹与混沌地形"],
            ["发现", "1610 年 · 伽利略"],
            ["探测", "伽利略号、欧罗巴快船（2024 发射）、JUICE"]
          ]
        }
      ]
    },
    ganymede: {
      num: "M-06",
      desc: "太阳系最大的卫星，直径超过水星，也是唯一拥有自身磁场、并存在冰下海洋的卫星。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "5,268.2 km"],
            ["质量", "1.4819 × 10²³ kg"],
            ["平均密度", "1.936 g/cm³"],
            ["表面重力", "1.428 m/s²"],
            ["逃逸速度", "2.741 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "木星"],
            ["平均轨道半径", "1,070,400 km"],
            ["公转周期", "7.155 天"],
            ["轨道倾角", "0.2°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −163 °C"],
            ["主要特征", "太阳系最大卫星，表面有沟槽与极光"],
            ["磁场", "拥有内生磁场与磁层"],
            ["内部", "冰壳下存在咸水海洋"],
            ["发现", "1610 年 · 伽利略"],
            ["探测", "旅行者号、伽利略号、朱诺号、JUICE"]
          ]
        }
      ]
    },
    callisto: {
      num: "M-07",
      desc: "木星系统中最外侧的伽利略卫星，表面古老而布满撞击坑，被认为保存着太阳系早期的记录。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "4,820.6 km"],
            ["质量", "1.0759 × 10²³ kg"],
            ["平均密度", "1.834 g/cm³"],
            ["表面重力", "1.235 m/s²"],
            ["逃逸速度", "2.44 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "木星"],
            ["平均轨道半径", "1,882,700 km"],
            ["公转周期", "16.689 天"],
            ["轨道倾角", "0.192°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −139 °C"],
            ["主要特征", "太阳系撞击坑最密集的表面之一"],
            ["内部", "可能存在冰下海洋"],
            ["发现", "1610 年 · 伽利略"],
            ["探测", "伽利略号、JUICE 多次飞越"]
          ]
        }
      ]
    },
    mimas: {
      num: "M-08",
      desc: "土星内侧的小型冰卫星，巨大的 Herschel 撞击坑让它看起来像“死星”。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "396.4 km"],
            ["质量", "3.749 × 10¹⁹ kg"],
            ["平均密度", "1.147 g/cm³"],
            ["表面重力", "0.064 m/s²"],
            ["逃逸速度", "0.159 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "185,540 km"],
            ["公转周期", "0.942 天"],
            ["轨道倾角", "1.57°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −209 °C"],
            ["主要特征", "Herschel 撞击坑，直径约 139 km"],
            ["内部", "2024 年研究推测可能存在年轻地下海洋"],
            ["发现", "1789 年 · 威廉·赫歇尔"],
            ["探测", "卡西尼号"]
          ]
        }
      ],
      credit: "土卫一影像：NASA / JPL-Caltech / Space Science Institute（公有领域）"
    },
    enceladus: {
      num: "M-09",
      desc: "土星的小型冰卫星，南极裂缝持续喷出冰粒与水汽，是土星 E 环的主要来源。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "504.2 km"],
            ["质量", "1.08 × 10²⁰ kg"],
            ["平均密度", "1.609 g/cm³"],
            ["表面重力", "0.113 m/s²"],
            ["逃逸速度", "0.239 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "238,040 km"],
            ["公转周期", "1.370 天"],
            ["轨道倾角", "0.009°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −198 °C"],
            ["主要特征", "南极“虎纹”裂缝与冰喷泉"],
            ["内部", "全球性冰下海洋"],
            ["反照率", "0.99，太阳系最亮的卫星表面之一"],
            ["发现", "1789 年 · 威廉·赫歇尔"],
            ["探测", "卡西尼号"]
          ]
        }
      ]
    },
    tethys: {
      num: "M-10",
      desc: "土星的中型冰卫星，表面被巨大的 Ithaca Chasma 峡谷与 Odysseus 撞击坑塑造。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,062 km"],
            ["质量", "6.174 × 10²⁰ kg"],
            ["平均密度", "0.984 g/cm³"],
            ["表面重力", "0.146 m/s²"],
            ["逃逸速度", "0.394 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "294,670 km"],
            ["公转周期", "1.888 天"],
            ["轨道倾角", "1.12°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −187 °C"],
            ["主要特征", "Ithaca Chasma 峡谷长约 2,000 km"],
            ["撞击坑", "Odysseus 撞击坑直径约 450 km"],
            ["发现", "1684 年 · 卡西尼"],
            ["探测", "卡西尼号"]
          ]
        }
      ]
    },
    dione: {
      num: "M-11",
      desc: "土星的中型冰卫星，表面有明亮的冰崖与“细纹”地形，内部可能存在冰下海洋。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,122.8 km"],
            ["质量", "1.095 × 10²¹ kg"],
            ["平均密度", "1.478 g/cm³"],
            ["表面重力", "0.232 m/s²"],
            ["逃逸速度", "0.51 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "377,420 km"],
            ["公转周期", "2.737 天"],
            ["轨道倾角", "0.019°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −186 °C"],
            ["主要特征", "明亮冰崖与“细纹”地形"],
            ["内部", "可能存在冰下海洋"],
            ["发现", "1684 年 · 卡西尼"],
            ["探测", "卡西尼号"]
          ]
        }
      ]
    },
    rhea: {
      num: "M-12",
      desc: "土星第二大卫星，表面古老且布满撞击坑，2023 年的研究推测它可能拥有稀薄环系。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,527.6 km"],
            ["质量", "2.306 × 10²¹ kg"],
            ["平均密度", "1.236 g/cm³"],
            ["表面重力", "0.264 m/s²"],
            ["逃逸速度", "0.635 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "527,070 km"],
            ["公转周期", "4.518 天"],
            ["轨道倾角", "0.345°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −174 °C"],
            ["主要特征", "布满撞击坑的古老冰面"],
            ["可能环系", "2023 年研究推测存在稀薄环"],
            ["发现", "1672 年 · 卡西尼"],
            ["探测", "卡西尼号"]
          ]
        }
      ]
    },
    titan: {
      num: "M-13",
      desc: "土星最大的卫星，拥有浓厚氮气大气、甲烷湖海与有机雾霾，是太阳系中最像行星的卫星。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["赤道直径", "5,149.5 km"],
            ["质量", "1.3452 × 10²³ kg"],
            ["平均密度", "1.882 g/cm³"],
            ["表面重力", "1.352 m/s²"],
            ["逃逸速度", "2.64 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "1,221,870 km"],
            ["公转周期", "15.945 天"],
            ["轨道倾角", "0.348°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −179 °C"],
            ["大气", "约 95% 氮 · 5% 甲烷，地表气压约 1.45 atm"],
            ["主要特征", "甲烷湖海、沙丘与有机雾霾"],
            ["发现", "1655 年 · 惠更斯"],
            ["探测", "惠更斯号着陆（2005）、蜻蜓号（计划）"]
          ]
        }
      ]
    },
    iapetus: {
      num: "M-14",
      desc: "土星的大型卫星，一面亮如白雪、一面暗如煤灰，赤道还环绕着一条神秘的高大山脊。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,468.6 km"],
            ["质量", "1.805 × 10²¹ kg"],
            ["平均密度", "1.088 g/cm³"],
            ["表面重力", "0.223 m/s²"],
            ["逃逸速度", "0.573 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "土星"],
            ["平均轨道半径", "3,560,820 km"],
            ["公转周期", "79.32 天"],
            ["轨道倾角", "15.47°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −143 °C"],
            ["主要特征", "黑白双色表面与赤道山脊"],
            ["赤道山脊", "高约 20 km、长约 1,300 km"],
            ["发现", "1671 年 · 卡西尼"],
            ["探测", "卡西尼号"]
          ]
        }
      ]
    },
    miranda: {
      num: "M-15",
      desc: "天王星的小型卫星，表面由峡谷、悬崖与拼凑状地形组成，拥有太阳系最高的已知悬崖之一。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "471.6 km"],
            ["质量", "6.59 × 10¹⁹ kg"],
            ["平均密度", "1.214 g/cm³"],
            ["表面重力", "0.079 m/s²"],
            ["逃逸速度", "0.193 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "天王星"],
            ["平均轨道半径", "129,390 km"],
            ["公转周期", "1.413 天"],
            ["轨道倾角", "4.232°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −187 °C"],
            ["主要特征", "Verona Rupes 悬崖，高约 20 km"],
            ["地形", "拼凑状峡谷、悬崖与撞击坑"],
            ["发现", "1948 年 · 柯伊伯"],
            ["探测", "旅行者 2 号"]
          ]
        }
      ]
    },
    ariel: {
      num: "M-16",
      desc: "天王星最明亮的卫星，表面分布着纵横交错的峡谷与年轻冰面。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,157.8 km"],
            ["质量", "1.353 × 10²¹ kg"],
            ["平均密度", "1.592 g/cm³"],
            ["表面重力", "0.269 m/s²"],
            ["逃逸速度", "0.558 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "天王星"],
            ["平均轨道半径", "190,900 km"],
            ["公转周期", "2.520 天"],
            ["轨道倾角", "0.26°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −213 °C"],
            ["主要特征", "明亮冰面与纵横峡谷"],
            ["内部", "可能存在冰下海洋"],
            ["发现", "1851 年 · 拉塞尔"],
            ["探测", "旅行者 2 号"]
          ]
        }
      ]
    },
    umbriel: {
      num: "M-17",
      desc: "天王星系统中最暗的卫星，表面古老而幽暗，Wunda 撞击坑底部有一圈醒目的亮环。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,169.4 km"],
            ["质量", "1.172 × 10²¹ kg"],
            ["平均密度", "1.459 g/cm³"],
            ["表面重力", "0.234 m/s²"],
            ["逃逸速度", "0.52 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "天王星"],
            ["平均轨道半径", "266,000 km"],
            ["公转周期", "4.144 天"],
            ["轨道倾角", "0.128°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −198 °C"],
            ["主要特征", "天王星系统中最暗的卫星"],
            ["Wunda 撞击坑", "坑底存在明亮环状物质"],
            ["发现", "1851 年 · 拉塞尔"],
            ["探测", "旅行者 2 号"]
          ]
        }
      ]
    },
    titania: {
      num: "M-18",
      desc: "天王星最大的卫星，表面有巨大的峡谷系统，内部可能曾经存在地下海洋。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,577.8 km"],
            ["质量", "3.4 × 10²¹ kg"],
            ["平均密度", "1.711 g/cm³"],
            ["表面重力", "0.379 m/s²"],
            ["逃逸速度", "0.773 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "天王星"],
            ["平均轨道半径", "435,900 km"],
            ["公转周期", "8.706 天"],
            ["轨道倾角", "0.34°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −203 °C"],
            ["主要特征", "天王星最大卫星，Messina Chasma 大峡谷"],
            ["内部", "可能曾存在地下海洋"],
            ["发现", "1787 年 · 威廉·赫歇尔"],
            ["探测", "旅行者 2 号"]
          ]
        }
      ]
    },
    oberon: {
      num: "M-19",
      desc: "天王星最外侧的大型卫星，表面古老、撞击坑密布，并覆盖着暗色物质沉积。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "1,523.4 km"],
            ["质量", "3.014 × 10²¹ kg"],
            ["平均密度", "1.63 g/cm³"],
            ["表面重力", "0.346 m/s²"],
            ["逃逸速度", "0.726 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "天王星"],
            ["平均轨道半径", "583,500 km"],
            ["公转周期", "13.463 天"],
            ["轨道倾角", "0.058°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −203 °C"],
            ["主要特征", "古老撞击坑与暗色物质沉积"],
            ["发现", "1787 年 · 威廉·赫歇尔"],
            ["探测", "旅行者 2 号"]
          ]
        }
      ]
    },
    triton: {
      num: "M-20",
      desc: "海王星最大的卫星，沿逆行轨道运行，被认为是被海王星捕获的柯伊伯带天体。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["平均直径", "2,706.8 km"],
            ["质量", "2.139 × 10²² kg"],
            ["平均密度", "2.059 g/cm³"],
            ["表面重力", "0.779 m/s²"],
            ["逃逸速度", "1.455 km/s"]
          ]
        },
        {
          title: "轨道参数",
          rows: [
            ["母行星", "海王星"],
            ["平均轨道半径", "354,759 km"],
            ["公转周期", "5.877 天（逆行）"],
            ["轨道倾角", "156.885°"],
            ["自转", "潮汐锁定"]
          ]
        },
        {
          title: "表面与探索",
          rows: [
            ["表面温度", "约 −235 °C"],
            ["主要特征", "氮气冰火山与“哈密瓜皮”地形"],
            ["大气", "稀薄氮气"],
            ["发现", "1846 年 · 拉塞尔"],
            ["探测", "旅行者 2 号（1989）"]
          ]
        }
      ]
    }
  };

  // ---------- sun, nebulae and galaxies ----------
  const SUN = {
    id: "sun",
    num: "P-00",
    name: "太阳",
    en: "Sun",
    kind: "sun",
    texture: "sun.jpg?v=2",
    desc: "太阳系中心的恒星，占太阳系总质量的 99.86%，是几乎所有能量的来源。",
    credit: "太阳表面纹理：Solar System Scope · 4096×2048（CC BY 4.0）",
    tilt: 7.25,
    spin: 0.012,
    thumbStyle:
      "background: radial-gradient(circle at 35% 35%, #fff8c4, #ffc93c 38%, #ff7a18 70%, #7c1d00 100%)",
    systemLabel: "行星系统",
    systemTip: "点击行星名称或画面中的标注，即可进入该行星。",
    hideMoonDock: true,
    moonTotal: 8,
    moons: [],
    sections: [
      {
        title: "基本参数",
        rows: [
          ["直径", "1,392,700 km（约 109 个地球）"],
          ["质量", "1.989 × 10³⁰ kg"],
          ["平均密度", "1.41 g/cm³"],
          ["表面重力", "274 m/s²"],
          ["逃逸速度", "617.7 km/s"],
          ["行星数量", "8 颗"]
        ]
      },
      {
        title: "时间参数",
        rows: [
          ["自转周期", "25.4 天（赤道）"],
          ["银河年（公转）", "约 2.3 亿年"],
          ["轴倾角", "7.25°"],
          ["年龄", "约 46 亿年"],
          ["表面温度", "约 5,500 °C"]
        ]
      },
      {
        title: "环境参数",
        rows: [
          ["核心温度", "约 1,500 万 °C"],
          ["主要成分", "73% 氢 · 25% 氦 · 2% 其他"],
          ["能量来源", "氢核聚变"],
          ["太阳风速度", "400 ~ 800 km/s"],
          ["显著特征", "日冕、黑子与耀斑"]
        ]
      },
      {
        title: "位置参数",
        rows: [
          ["距地球平均距离", "1 AU · 1.496 亿 km"],
          ["距银心", "约 2.6 万光年"],
          ["银河系位置", "猎户臂"],
          ["光谱类型", "G2V（黄矮星）"],
          ["在太阳系中的角色", "引力中心"]
        ]
      }
    ]
  };

  SUN.moons = PLANETS.map((planet, index) => ({
    id: planet.id,
    name: planet.name,
    en: planet.en,
    texture: planet.texture,
    size: [0.06, 0.085, 0.09, 0.07, 0.16, 0.145, 0.11, 0.11][index],
    orbit: [1.8, 2.12, 2.44, 2.76, 3.35, 3.8, 4.25, 4.68][index],
    speed: [0.16, 0.12, 0.1, 0.085, 0.055, 0.042, 0.03, 0.024][index],
    incline: [0.8, 1.4, 1.9, 2.3, 1.1, 1.8, 2.4, 1.5][index],
    node: [0, 25, 55, 90, 130, 170, 210, 250][index],
    startAngle: [15, 70, 120, 175, 225, 285, 340, 45][index],
    linkPlanetId: planet.id
  }));

  const NEBULAE = [
    {
      id: "orion-nebula",
      num: "N-01",
      name: "猎户座大星云",
      en: "Orion Nebula",
      dockName: "猎户星云",
      kind: "nebula",
      desc: "银河系中最明亮的恒星形成区之一，北半球冬季肉眼可见。",
      palette: ["#ff4f9a", "#4f8dff", "#ff86c8", "#45d6ff"],
      thumbStyle:
        "background: radial-gradient(circle at 40% 40%, #ffd1e8, #ff6fa8 35%, #6f9dff 72%, #080d18 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "发射星云 / 恒星形成区"],
            ["直径", "约 24 光年"],
            ["质量", "约 2,000 个太阳质量"],
            ["年龄", "约 300 万年"],
            ["编号", "M42 / NGC 1976"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "4.0"],
            ["视直径", "65′ × 60′"],
            ["所在星座", "猎户座"],
            ["可见性", "肉眼可见"],
            ["最佳观测", "北半球冬季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "氢、氦、氧"],
            ["电离区温度", "约 10,000 K"],
            ["能量来源", "梯形星团紫外辐射"],
            ["恒星形成", "非常活跃"],
            ["显著特征", "四边形星团"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 1,344 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "猎户臂"],
            ["赤经", "05h 35m"],
            ["赤纬", "−05° 23′"]
          ]
        }
      ]
    },
    {
      id: "eagle-nebula",
      num: "N-02",
      name: "鹰状星云",
      en: "Eagle Nebula",
      dockName: "鹰状星云",
      kind: "nebula",
      desc: "因“创生之柱”闻名的恒星形成区，柱体高达数光年。",
      palette: ["#4fe0a0", "#ffc54a", "#a77bff", "#4fb4ff"],
      thumbStyle:
        "background: radial-gradient(circle at 42% 42%, #e9ffe9, #7fe0b0 30%, #ffd37a 58%, #2a2350 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "发射星云 / 疏散星团"],
            ["直径", "约 70 光年"],
            ["质量", "约 10,000 个太阳质量"],
            ["年龄", "约 550 万年"],
            ["编号", "M16 / NGC 6611"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "6.0"],
            ["视直径", "35′ × 28′"],
            ["所在星座", "巨蛇座"],
            ["可见性", "需小型望远镜"],
            ["最佳观测", "北半球夏季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "氢、氦、氧"],
            ["标志结构", "创生之柱"],
            ["柱体高度", "约 4 光年"],
            ["恒星形成", "活跃"],
            ["辐射源", "年轻疏散星团"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 5,700 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "人马臂"],
            ["赤经", "18h 18m"],
            ["赤纬", "−13° 49′"]
          ]
        }
      ]
    },
    {
      id: "crab-nebula",
      num: "N-03",
      name: "蟹状星云",
      en: "Crab Nebula",
      dockName: "蟹状星云",
      kind: "nebula",
      desc: "公元 1054 年超新星爆发留下的遗迹，中心有一颗高速自转的脉冲星。",
      palette: ["#ff7a3d", "#3fc0ff", "#ffc27a", "#8a5bff"],
      thumbStyle:
        "background: radial-gradient(circle at 45% 45%, #ffe9c9, #ff9a5a 32%, #5fc8ff 65%, #101528 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超新星遗迹 / 脉冲星风云"],
            ["直径", "约 11 光年"],
            ["质量", "约 5 个太阳质量"],
            ["年龄", "约 970 年"],
            ["编号", "M1 / NGC 1952"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "8.4"],
            ["视直径", "6′ × 4′"],
            ["所在星座", "金牛座"],
            ["可见性", "需小型望远镜"],
            ["最佳观测", "北半球冬季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["中心天体", "蟹状星云脉冲星"],
            ["脉冲周期", "约 33 毫秒"],
            ["膨胀速度", "约 1,500 km/s"],
            ["辐射范围", "射电到伽马射线"],
            ["能量来源", "脉冲星自转减速"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 6,500 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "猎户臂"],
            ["赤经", "05h 34m"],
            ["赤纬", "+22° 01′"]
          ]
        }
      ]
    },
    {
      id: "rosette-nebula",
      num: "N-04",
      name: "玫瑰星云",
      en: "Rosette Nebula",
      dockName: "玫瑰星云",
      kind: "nebula",
      desc: "一个巨大的发射星云，中心星团吹出的恒星风在气体中形成玫瑰状空腔。",
      palette: ["#ff4d7d", "#ff8fb0", "#b84dff", "#4d9dff"],
      thumbStyle:
        "background: radial-gradient(circle at 42% 42%, #ffe0eb, #ff4d7d 34%, #b84dff 68%, #0a0d1a 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "发射星云 / 疏散星团"],
            ["直径", "约 130 光年"],
            ["质量", "约 10,000 个太阳质量"],
            ["距离", "约 5,200 光年"],
            ["编号", "NGC 2237"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "9.0"],
            ["视直径", "约 80′"],
            ["所在星座", "麒麟座"],
            ["可见性", "需望远镜"],
            ["最佳观测", "北半球冬季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "氢、氦、氧"],
            ["中心星团", "NGC 2244"],
            ["空腔成因", "恒星风与紫外辐射"],
            ["恒星形成", "活跃"],
            ["显著特征", "玫瑰状红色发射区"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 5,200 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "猎户臂"],
            ["赤经", "06h 31m"],
            ["赤纬", "+05° 03′"]
          ]
        }
      ]
    },
    {
      id: "lagoon-nebula",
      num: "N-05",
      name: "礁湖星云",
      en: "Lagoon Nebula",
      dockName: "礁湖星云",
      kind: "nebula",
      desc: "人马座方向的巨大发射星云，内部有年轻星团和被暗尘埃带分割的亮区。",
      palette: ["#ff5a8a", "#ff9f6b", "#4fd6e0", "#8a6bff"],
      thumbStyle:
        "background: radial-gradient(circle at 44% 44%, #ffe3d6, #ff5a8a 30%, #4fd6e0 66%, #0a1020 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "发射星云"],
            ["直径", "约 110 光年"],
            ["质量", "约 10 万个太阳质量"],
            ["距离", "约 4,100 光年"],
            ["编号", "M8 / NGC 6523"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "6.0"],
            ["视直径", "90′ × 40′"],
            ["所在星座", "人马座"],
            ["可见性", "黑暗环境肉眼可见"],
            ["最佳观测", "北半球夏季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "氢、氦、尘埃"],
            ["电离源", "年轻炽热恒星"],
            ["暗尘埃带", "将亮区分割"],
            ["恒星形成", "非常活跃"],
            ["显著特征", "礁湖状亮区"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 4,100 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "人马臂"],
            ["赤经", "18h 03m"],
            ["赤纬", "−24° 23′"]
          ]
        }
      ]
    },
    {
      id: "trifid-nebula",
      num: "N-06",
      name: "三叶星云",
      en: "Trifid Nebula",
      dockName: "三叶星云",
      kind: "nebula",
      desc: "发射星云与反射星云共存的复合星云，被暗尘埃带分割成三叶状。",
      palette: ["#ff6fa8", "#5f8dff", "#ffb36b", "#45e0c8"],
      thumbStyle:
        "background: radial-gradient(circle at 46% 42%, #ffe6f0, #ff6fa8 30%, #5f8dff 62%, #0a1020 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "发射星云 + 反射星云"],
            ["直径", "约 40 光年"],
            ["质量", "约 10,000 个太阳质量"],
            ["距离", "约 5,200 光年"],
            ["编号", "M20 / NGC 6514"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "6.3"],
            ["视直径", "约 28′"],
            ["所在星座", "人马座"],
            ["可见性", "需小型望远镜"],
            ["最佳观测", "北半球夏季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "氢、尘埃"],
            ["颜色来源", "红色发射 + 蓝色反射"],
            ["暗尘埃带", "分割成三叶结构"],
            ["恒星形成", "存在年轻恒星"],
            ["显著特征", "三叶状外观"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 5,200 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "人马臂"],
            ["赤经", "18h 02m"],
            ["赤纬", "−23° 02′"]
          ]
        }
      ]
    },
    {
      id: "ring-nebula",
      num: "N-07",
      name: "环状星云",
      en: "Ring Nebula",
      dockName: "环状星云",
      kind: "nebula",
      desc: "类太阳恒星死亡后抛出的气体壳层，中心留下一颗白矮星。",
      palette: ["#4fffc8", "#5f9fff", "#ff7a7a", "#c8ff8a"],
      thumbStyle:
        "background: radial-gradient(circle at 50% 50%, #0a1020 18%, #4fffc8 34%, #5f9fff 58%, #0a1020 100%)",
      systemRadius: 4.6,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "行星状星云"],
            ["直径", "约 1.3 光年"],
            ["质量", "约 0.2 个太阳质量"],
            ["距离", "约 2,570 光年"],
            ["编号", "M57 / NGC 6720"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["视星等", "8.8"],
            ["视直径", "1.4′ × 1′"],
            ["所在星座", "天琴座"],
            ["可见性", "需小型望远镜"],
            ["最佳观测", "北半球夏季"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["中心天体", "白矮星"],
            ["膨胀速度", "约 20 ~ 30 km/s"],
            ["主要成分", "氢、氦、氧"],
            ["年龄", "约 7,000 年"],
            ["显著特征", "甜甜圈状壳层"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 2,570 光年"],
            ["所在星系", "银河系"],
            ["银道位置", "猎户臂"],
            ["赤经", "18h 53m"],
            ["赤纬", "+33° 02′"]
          ]
        }
      ]
    }
  ];

  const GALAXIES = [
    {
      id: "milky-way",
      num: "G-01",
      name: "银河系",
      en: "Milky Way",
      dockName: "银河系",
      kind: "galaxy",
      desc: "我们所在的棒旋星系，太阳位于猎户臂，距银心约 2.6 万光年。",
      thumbStyle:
        "background: radial-gradient(ellipse at 45% 45%, #fff5d6 0%, #ffd27a 18%, #8fb8ff 45%, #2a3a66 70%, #05070d 100%)",
      systemRadius: 4.8,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "棒旋星系"],
            ["直径", "约 10 万光年"],
            ["恒星数量", "1,000 ~ 4,000 亿颗"],
            ["质量", "约 1.5 万亿太阳质量"],
            ["年龄", "约 136 亿年"]
          ]
        },
        {
          title: "结构与运动",
          rows: [
            ["主要结构", "银核、银盘、银晕"],
            ["旋臂", "4 条主旋臂"],
            ["中心天体", "人马座 A*"],
            ["太阳公转周期", "约 2.3 亿年"],
            ["太阳公转速度", "约 230 km/s"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["中心黑洞质量", "约 400 万太阳质量"],
            ["主要成分", "恒星、气体、尘埃、暗物质"],
            ["恒星形成率", "每年约 1 ~ 2 个太阳质量"],
            ["显著特征", "中央棒状结构"],
            ["活动状态", "相对平静"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["太阳距银心", "约 2.6 万光年"],
            ["本星系群地位", "第二大成员"],
            ["与仙女座距离", "约 254 万光年"],
            ["所在超星系团", "拉尼亚凯亚"]
          ]
        }
      ]
    },
    {
      id: "andromeda",
      num: "G-02",
      name: "仙女座星系",
      en: "Andromeda Galaxy",
      dockName: "仙女星系",
      kind: "galaxy",
      desc: "距离银河系最近的大型旋涡星系，约 45 亿年后将与银河系相遇。",
      thumbStyle:
        "background: radial-gradient(ellipse at 45% 45%, #ffffff 0%, #cfe2ff 16%, #8fb8ff 42%, #3a4d80 70%, #05070d 100%)",
      systemRadius: 4.8,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "旋涡星系"],
            ["直径", "约 22 万光年"],
            ["恒星数量", "约 1 万亿颗"],
            ["质量", "约 1.5 万亿太阳质量"],
            ["编号", "M31 / NGC 224"]
          ]
        },
        {
          title: "结构与运动",
          rows: [
            ["卫星星系", "M32、M110 等"],
            ["中心黑洞质量", "约 1 亿太阳质量"],
            ["自转方向", "与银河系类似"],
            ["与银河系相对速度", "约 110 km/s"],
            ["碰撞时间", "约 45 亿年后"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "恒星、尘埃、气体"],
            ["恒星形成率", "较低"],
            ["显著特征", "巨大旋臂与尘埃带"],
            ["视星等", "3.4"],
            ["可见性", "黑暗环境下肉眼可见"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 254 万光年"],
            ["所在星系群", "本星系群"],
            ["所在超星系团", "拉尼亚凯亚"],
            ["赤经", "00h 42m"],
            ["赤纬", "+41° 16′"]
          ]
        }
      ]
    },
    {
      id: "triangulum",
      num: "G-03",
      name: "三角座星系",
      en: "Triangulum Galaxy",
      dockName: "三角星系",
      kind: "galaxy",
      desc: "本星系群第三大星系，拥有大量明亮的恒星形成区。",
      galaxyStyle: {
        arms: 2,
        tilt: 0.55,
        rotation: 0.2,
        core: "255, 244, 214",
        mid: "170, 200, 255",
        outer: "100, 140, 240"
      },
      thumbStyle:
        "background: radial-gradient(ellipse at 45% 45%, #fffdf0 0%, #ffe7b8 16%, #9fc4ff 44%, #34497a 72%, #05070d 100%)",
      systemRadius: 4.8,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "旋涡星系"],
            ["直径", "约 6 万光年"],
            ["恒星数量", "约 400 亿颗"],
            ["质量", "约 500 亿太阳质量"],
            ["编号", "M33 / NGC 598"]
          ]
        },
        {
          title: "结构与运动",
          rows: [
            ["本星系群地位", "第三大成员"],
            ["与银河系距离", "约 273 万光年"],
            ["与仙女座距离", "约 75 万光年"],
            ["中心黑洞", "质量较小"],
            ["卫星星系", "数量很少"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "恒星、气体、尘埃"],
            ["恒星形成率", "较高"],
            ["显著特征", "大量 HII 区"],
            ["视星等", "5.7"],
            ["可见性", "极暗环境下可见"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 273 万光年"],
            ["所在星系群", "本星系群"],
            ["所在超星系团", "拉尼亚凯亚"],
            ["赤经", "01h 33m"],
            ["赤纬", "+30° 39′"]
          ]
        }
      ]
    },
    {
      id: "whirlpool",
      num: "G-04",
      name: "涡状星系",
      en: "Whirlpool Galaxy",
      dockName: "涡状星系",
      kind: "galaxy",
      desc: "与伴星系相互作用的经典旋涡星系，旋臂结构非常清晰。",
      galaxyStyle: {
        arms: 2,
        tilt: 0.35,
        rotation: 0.85,
        core: "255, 240, 200",
        mid: "190, 215, 255",
        outer: "110, 150, 250"
      },
      thumbStyle:
        "background: radial-gradient(ellipse at 45% 45%, #fffbe8 0%, #ffe2a8 18%, #a8c8ff 48%, #2e4374 74%, #05070d 100%)",
      systemRadius: 4.8,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "旋涡星系"],
            ["直径", "约 7.6 万光年"],
            ["恒星数量", "约 1,000 亿颗"],
            ["质量", "约 1,600 亿太阳质量"],
            ["编号", "M51 / NGC 5194"]
          ]
        },
        {
          title: "结构与运动",
          rows: [
            ["伴星系", "NGC 5195"],
            ["与伴星系距离", "约 2.4 万光年"],
            ["相互作用", "正在发生"],
            ["与地球距离", "约 2,300 万光年"],
            ["星系群", "本星系群之外"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "恒星、气体、尘埃"],
            ["恒星形成", "活跃"],
            ["显著特征", "清晰旋臂与尘埃带"],
            ["视星等", "8.4"],
            ["可见性", "需小型望远镜"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 2,300 万光年"],
            ["所在星座", "猎犬座"],
            ["所在星系群", "M51 星系群"],
            ["赤经", "13h 29m"],
            ["赤纬", "+47° 12′"]
          ]
        }
      ]
    },
    {
      id: "sombrero",
      num: "G-05",
      name: "草帽星系",
      en: "Sombrero Galaxy",
      dockName: "草帽星系",
      kind: "galaxy",
      desc: "以清晰尘埃带和巨大中央核球闻名的透镜状星系，几乎以侧面对着我们。",
      galaxyStyle: {
        arms: 0,
        tilt: 0.12,
        rotation: 0.1,
        core: "255, 238, 200",
        mid: "225, 210, 180",
        outer: "160, 150, 140"
      },
      thumbStyle:
        "background: radial-gradient(ellipse at 50% 50%, #fff6d8 0%, #ffe0a8 20%, #b8a888 50%, #2a2430 78%, #05070d 100%)",
      systemRadius: 4.8,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "透镜状 / 旋涡星系"],
            ["直径", "约 5 万光年"],
            ["恒星数量", "约 1,000 亿颗"],
            ["质量", "约 8,000 亿太阳质量"],
            ["编号", "M104 / NGC 4594"]
          ]
        },
        {
          title: "结构与运动",
          rows: [
            ["中央黑洞质量", "约 10 亿太阳质量"],
            ["尘埃带", "环绕星系盘"],
            ["与地球距离", "约 3,100 万光年"],
            ["卫星星系", "数量较少"],
            ["观测视角", "几乎侧视"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "恒星、尘埃"],
            ["中央核球", "巨大而明亮"],
            ["恒星形成", "较低"],
            ["显著特征", "草帽状轮廓"],
            ["视星等", "8.0"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 3,100 万光年"],
            ["所在星座", "室女座"],
            ["所在星系群", "本星系群之外"],
            ["赤经", "12h 40m"],
            ["赤纬", "−11° 37′"]
          ]
        }
      ]
    },
    {
      id: "large-magellanic-cloud",
      num: "G-06",
      name: "大麦哲伦星系",
      en: "Large Magellanic Cloud",
      dockName: "大麦哲伦",
      kind: "galaxy",
      desc: "银河系最大的卫星星系，南半球肉眼可见，内部有著名的蜘蛛星云。",
      galaxyStyle: {
        arms: 0,
        irregular: true,
        tilt: 0.7,
        rotation: 0.4,
        core: "255, 248, 225",
        mid: "190, 215, 255",
        outer: "120, 160, 240"
      },
      thumbStyle:
        "background: radial-gradient(ellipse at 45% 45%, #fffdf2 0%, #dce8ff 24%, #8fb8ff 58%, #2a3a66 84%, #05070d 100%)",
      systemRadius: 4.8,
      hideMoonSection: true,
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "不规则矮星系"],
            ["直径", "约 1.4 万光年"],
            ["恒星数量", "约 300 亿颗"],
            ["质量", "约 100 亿太阳质量"],
            ["编号", "LMC"]
          ]
        },
        {
          title: "结构与运动",
          rows: [
            ["与银河系距离", "约 16.3 万光年"],
            ["身份", "银河系卫星星系"],
            ["伴星系", "小麦哲伦星系"],
            ["相互作用", "受银河系潮汐影响"],
            ["可见性", "南半球肉眼可见"]
          ]
        },
        {
          title: "物理特征",
          rows: [
            ["主要成分", "恒星、气体、尘埃"],
            ["恒星形成", "活跃"],
            ["显著特征", "蜘蛛星云"],
            ["视星等", "0.9"],
            ["形状", "不规则"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["距离地球", "约 16.3 万光年"],
            ["所在星系群", "本星系群"],
            ["所在超星系团", "拉尼亚凯亚"],
            ["赤经", "05h 23m"],
            ["赤纬", "−69° 45′"]
          ]
        }
      ]
    }
  ];

  function buildConstellationSections(item) {
    const sections = [
      {
        title: "基本参数",
        rows: [
          ["中文名", item.name],
          ["拉丁名", item.la],
          ["英文名", item.en],
          ["IAU 缩写", item.abbr],
          ["主要恒星", `${item.starCount} 颗`],
          ["连线", `${item.lineCount} 条`]
        ]
      },
      {
        title: "观测参数",
        rows: [
          ["午夜中天", `约 ${item.bestMonth} 月`],
          ["可见天区", item.hemisphere],
          ["中心赤经", item.raCenterText],
          ["中心赤纬", item.decCenterText],
          ["黄道星座", item.zodiac ? "是（黄道十二星座之一）" : "否"]
        ]
      },
      {
        title: "位置参数",
        rows: [
          ["赤经范围", item.raRangeText],
          ["赤纬范围", item.decRangeText],
          ["银河系位置", "银河系内"],
          ["IAU 编号", `IAU ${item.abbr}`]
        ]
      }
    ];

    if (item.zodiac && item.zodiacDates) {
      sections[1].rows.push(["黄道日期", item.zodiacDates]);
    }

    return sections;
  }

  const ZODIAC_SYMBOLS = {
    Ari: "♈\uFE0E",
    Tau: "♉\uFE0E",
    Gem: "♊\uFE0E",
    Cnc: "♋\uFE0E",
    Leo: "♌\uFE0E",
    Vir: "♍\uFE0E",
    Lib: "♎\uFE0E",
    Sco: "♏\uFE0E",
    Sgr: "♐\uFE0E",
    Cap: "♑\uFE0E",
    Aqr: "♒\uFE0E",
    Psc: "♓\uFE0E"
  };

  const CONSTELLATION_OBJECTS = (window.CONSTELLATIONS || []).map((item) => ({
    ...item,
    kind: "constellation",
    credit: "星图依据真实赤经赤纬与 IAU 星座连线数据生成。",
    zodiacSymbol: item.zodiac ? ZODIAC_SYMBOLS[item.abbr] : null,
    moonTotal: 0,
    moons: [],
    hideMoonSection: true,
    sections: buildConstellationSections(item)
  }));

  const BLACK_HOLES = [
    {
      id: "bh-sgr-a",
      num: "BH-01",
      name: "人马座 A*",
      en: "Sagittarius A*",
      type: "supermassive",
      typeLabel: "超大质量",
      massShort: "430 万 M☉",
      hostShort: "银河系中心",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "eht",
      ringColor: "#ffb066",
      diskColor: "#ff8a3d",
      jetColor: "#ffb066",
      jet: false,
      systemRadius: 3.2,
      desc: "银河系中心的超大质量黑洞，周围有少量炽热气体，2022 年由事件视界望远镜首次成像。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超大质量黑洞"],
            ["质量", "约 430 万 M☉"],
            ["史瓦西半径", "约 1,270 万 km"],
            ["自转", "尚未精确测定"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "1974 年（射电源）"],
            ["首次成像", "2022 年 5 月（EHT）"],
            ["观测手段", "射电干涉、红外"],
            ["距离", "约 26,996 光年"],
            ["视界角直径", "约 52 微角秒"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "银河系"],
            ["所在星座", "人马座"],
            ["赤经", "17h 45m 40s"],
            ["赤纬", "−29° 00′ 28″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "微弱"],
            ["周围恒星", "S2 等恒星绕行"],
            ["最近恒星周期", "约 16 年"],
            ["喷流", "未发现明显喷流"],
            ["特征", "银河系中心黑洞"]
          ]
        }
      ]
    },
    {
      id: "bh-m87",
      num: "BH-02",
      name: "M87*",
      en: "M87* / Pōwehi",
      type: "supermassive",
      typeLabel: "超大质量",
      massShort: "65 亿 M☉",
      hostShort: "M87 星系",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "eht",
      ringColor: "#ffd08a",
      diskColor: "#ff9a4a",
      jetColor: "#ffd7a0",
      jet: true,
      systemRadius: 3.8,
      desc: "室女 A 星系中心的超大质量黑洞，2019 年成为人类首次拍到事件视界图像的黑洞。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超大质量黑洞"],
            ["质量", "约 65 亿 M☉"],
            ["史瓦西半径", "约 128 AU"],
            ["自转", "高速旋转"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["首次成像", "2019 年 4 月（EHT）"],
            ["观测手段", "毫米波射电干涉"],
            ["距离", "约 5,350 万光年"],
            ["视界角直径", "约 42 微角秒"],
            ["喷流", "有相对论喷流"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "M87（室女 A）"],
            ["所在星座", "室女座"],
            ["赤经", "12h 30m 49s"],
            ["赤纬", "+12° 23′ 28″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "低吸积率"],
            ["喷流长度", "约 5,000 光年"],
            ["星系团", "室女座星系团"],
            ["特征", "首张黑洞照片"],
            ["亮度", "事件视界附近明亮"]
          ]
        }
      ]
    },
    {
      id: "bh-cyg-x1",
      num: "BH-03",
      name: "天鹅座 X-1",
      en: "Cygnus X-1",
      type: "stellar",
      typeLabel: "恒星级",
      massShort: "21.2 M☉",
      hostShort: "银河系",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "disk",
      ringColor: "#cfe6ff",
      diskColor: "#8fbfe8",
      jetColor: "#9fd6ff",
      jet: true,
      systemRadius: 3.8,
      desc: "第一个被确认的恒星级黑洞，位于天鹅座，正在吸积伴星物质并发出强烈 X 射线。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "恒星级黑洞"],
            ["质量", "约 21.2 M☉"],
            ["史瓦西半径", "约 63 km"],
            ["自转", "极高（>95% c）"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "1964 年（X 射线源）"],
            ["确认", "1971 年后"],
            ["观测手段", "X 射线、射电"],
            ["距离", "约 7,200 光年"],
            ["伴星", "HDE 226868"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "银河系"],
            ["所在星座", "天鹅座"],
            ["赤经", "19h 58m 21.7s"],
            ["赤纬", "+35° 12′ 06″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "强"],
            ["X 射线", "明亮且变化"],
            ["喷流", "有微弱射电喷流"],
            ["特征", "首个确认的黑洞"],
            ["系统", "高能 X 射线双星"]
          ]
        }
      ]
    },
    {
      id: "bh-v404-cyg",
      num: "BH-04",
      name: "天鹅座 V404",
      en: "V404 Cygni",
      type: "stellar",
      typeLabel: "恒星级",
      massShort: "9 M☉",
      hostShort: "银河系",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "disk",
      ringColor: "#ffc08a",
      diskColor: "#ff9040",
      jetColor: "#ffb070",
      jet: true,
      systemRadius: 3.6,
      desc: "一个会周期性爆发 X 射线闪光的恒星级黑洞，2015 年出现了罕见的高强度爆发。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "恒星级黑洞"],
            ["质量", "约 9 M☉"],
            ["史瓦西半径", "约 27 km"],
            ["自转", "中等"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "1989 年爆发"],
            ["观测手段", "X 射线、光学"],
            ["距离", "约 7,800 光年"],
            ["伴星", "G 型星"],
            ["爆发", "2015 年强爆发"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "银河系"],
            ["所在星座", "天鹅座"],
            ["赤经", "20h 24m 04s"],
            ["赤纬", "+33° 52′ 02″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "间歇性爆发"],
            ["喷流", "有射电喷流"],
            ["X 射线", "爆发时极亮"],
            ["特征", "微类星体"],
            ["轨道周期", "约 6.5 天"]
          ]
        }
      ]
    },
    {
      id: "bh-grs-1915",
      num: "BH-05",
      name: "GRS 1915+105",
      en: "GRS 1915+105",
      type: "stellar",
      typeLabel: "恒星级",
      massShort: "12.4 M☉",
      hostShort: "银河系",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "disk",
      ringColor: "#bff2ff",
      diskColor: "#6fd6e0",
      jetColor: "#8fe8ff",
      jet: true,
      systemRadius: 4.0,
      desc: "著名的微类星体，拥有接近光速的喷流，是研究黑洞吸积与喷流的重要目标。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "恒星级黑洞"],
            ["质量", "约 12.4 M☉"],
            ["史瓦西半径", "约 37 km"],
            ["自转", "接近最大"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "1992 年"],
            ["观测手段", "X 射线、射电"],
            ["距离", "约 36,000 光年"],
            ["伴星", "低质量恒星"],
            ["喷流速度", "接近光速"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "银河系"],
            ["所在星座", "天鹰座"],
            ["赤经", "19h 15m 12s"],
            ["赤纬", "+10° 56′ 45″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "强烈且不稳定"],
            ["喷流", "超光速视运动"],
            ["X 射线", "频繁爆发"],
            ["特征", "微类星体"],
            ["研究价值", "吸积—喷流耦合"]
          ]
        }
      ]
    },
    {
      id: "bh-a0620",
      num: "BH-06",
      name: "A0620-00",
      en: "A0620-00 / V616 Mon",
      type: "stellar",
      typeLabel: "恒星级",
      massShort: "6.6 M☉",
      hostShort: "银河系",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "disk",
      ringColor: "#ffd0a0",
      diskColor: "#ff9a50",
      jetColor: "#ffc080",
      jet: false,
      systemRadius: 3.2,
      desc: "最早的恒星级黑洞候选体之一，位于麒麟座，是一个经典的 X 射线双星。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "恒星级黑洞"],
            ["质量", "约 6.6 M☉"],
            ["史瓦西半径", "约 20 km"],
            ["自转", "较低"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "1975 年 X 射线爆发"],
            ["观测手段", "X 射线、光学"],
            ["距离", "约 3,400 光年"],
            ["伴星", "K 型星"],
            ["特征", "经典黑洞候选体"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "银河系"],
            ["所在星座", "麒麟座"],
            ["赤经", "06h 22m 45s"],
            ["赤纬", "−00° 20′ 45″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "间歇"],
            ["X 射线", "爆发式"],
            ["喷流", "未发现明显喷流"],
            ["系统", "X 射线双星"],
            ["研究价值", "黑洞质量测量"]
          ]
        }
      ]
    },
    {
      id: "bh-hlx-1",
      num: "BH-07",
      name: "HLX-1",
      en: "HLX-1",
      type: "intermediate",
      typeLabel: "中等质量",
      massShort: "约 2 万 M☉",
      hostShort: "ESO 243-49",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "disk",
      ringColor: "#dbe8ff",
      diskColor: "#a8c8ff",
      jetColor: "#cfe0ff",
      jet: false,
      systemRadius: 3.4,
      desc: "目前最受关注的中等质量黑洞候选体之一，位于星系 ESO 243-49 的外围。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "中等质量黑洞候选体"],
            ["质量", "约 2 万 M☉"],
            ["史瓦西半径", "约 5.9 万 km"],
            ["自转", "未知"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "2009 年"],
            ["观测手段", "X 射线"],
            ["距离", "约 2.9 亿光年"],
            ["宿主", "ESO 243-49"],
            ["特征", "超亮 X 射线源"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "ESO 243-49"],
            ["所在星座", "凤凰座"],
            ["赤经", "01h 10m 28s"],
            ["赤纬", "−46° 04′ 22″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "明亮且变化"],
            ["X 射线", "超亮 X 射线源"],
            ["喷流", "未确认"],
            ["特征", "中等质量黑洞线索"],
            ["研究价值", "黑洞质量谱缺口"]
          ]
        }
      ]
    },
    {
      id: "bh-ton618",
      num: "BH-08",
      name: "TON 618",
      en: "TON 618",
      type: "supermassive",
      typeLabel: "超大质量",
      massShort: "660 亿 M☉",
      hostShort: "类星体",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "quasar",
      ringColor: "#e8f4ff",
      diskColor: "#a8d8ff",
      jetColor: "#bfe4ff",
      jet: true,
      systemRadius: 4.0,
      desc: "已知最巨大的黑洞之一，位于遥远类星体 TON 618 中心，吸积盘极其明亮。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超大质量黑洞"],
            ["质量", "约 660 亿 M☉"],
            ["史瓦西半径", "约 1,300 AU"],
            ["自转", "未知"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["发现", "1957 年（类星体）"],
            ["观测手段", "光学、射电"],
            ["距离", "约 104 亿光年"],
            ["亮度", "极亮类星体"],
            ["特征", "超大质量黑洞"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主", "TON 618 类星体"],
            ["所在星座", "猎犬座"],
            ["赤经", "12h 28m 25s"],
            ["赤纬", "+31° 28′ 38″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "极强"],
            ["吸积盘", "明亮类星体盘"],
            ["喷流", "可能有喷流"],
            ["特征", "已知最重黑洞之一"],
            ["研究价值", "黑洞生长上限"]
          ]
        }
      ]
    },
    {
      id: "bh-ngc1277",
      num: "BH-09",
      name: "NGC 1277 中心黑洞",
      en: "NGC 1277 Black Hole",
      type: "supermassive",
      typeLabel: "超大质量",
      massShort: "170 亿 M☉",
      hostShort: "NGC 1277",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "quiescent",
      ringColor: "#d8b890",
      diskColor: "#ffb070",
      jetColor: "#ffd0a0",
      jet: false,
      systemRadius: 3.0,
      desc: "位于透镜状星系 NGC 1277 中心，黑洞质量占宿主星系核球质量的很大比例。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超大质量黑洞"],
            ["质量", "约 170 亿 M☉"],
            ["史瓦西半径", "约 335 AU"],
            ["自转", "未知"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["质量测定", "2012 年"],
            ["观测手段", "光学光谱、动力学"],
            ["距离", "约 2.2 亿光年"],
            ["宿主", "NGC 1277"],
            ["特征", "超大质量比例"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "NGC 1277"],
            ["所在星座", "英仙座"],
            ["赤经", "03h 19m 52s"],
            ["赤纬", "+41° 34′ 24″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "微弱"],
            ["喷流", "未发现明显喷流"],
            ["星系类型", "透镜状星系"],
            ["特征", "黑洞质量占比极高"],
            ["研究价值", "星系—黑洞共同演化"]
          ]
        }
      ]
    },
    {
      id: "bh-cen-a",
      num: "BH-10",
      name: "半人马座 A*",
      en: "Centaurus A*",
      type: "supermassive",
      typeLabel: "超大质量",
      massShort: "5,500 万 M☉",
      hostShort: "半人马座 A",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "disk",
      ringColor: "#ffc890",
      diskColor: "#ff8a40",
      jetColor: "#ffd0a0",
      jet: true,
      systemRadius: 4.0,
      desc: "半人马座 A 星系中心的活跃超大质量黑洞，拥有横跨百万光年的壮观喷流。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超大质量黑洞"],
            ["质量", "约 5,500 万 M☉"],
            ["史瓦西半径", "约 1.1 AU"],
            ["自转", "较高"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["观测手段", "射电、X 射线"],
            ["距离", "约 1,300 万光年"],
            ["宿主", "半人马座 A"],
            ["喷流", "射电喷流显著"],
            ["特征", "最近的活跃星系核之一"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "半人马座 A（NGC 5128）"],
            ["所在星座", "半人马座"],
            ["赤经", "13h 25m 28s"],
            ["赤纬", "−43° 01′ 09″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "活跃"],
            ["喷流长度", "约 100 万光年"],
            ["星系类型", "椭圆星系"],
            ["特征", "明亮射电瓣"],
            ["研究价值", "活动星系核"]
          ]
        }
      ]
    },
    {
      id: "bh-m31",
      num: "BH-11",
      name: "仙女座星系中心黑洞",
      en: "M31*",
      type: "supermassive",
      typeLabel: "超大质量",
      massShort: "1.4 亿 M☉",
      hostShort: "仙女座星系",
      kind: "blackhole",
      hideMoonSection: true,
      moonTotal: 0,
      moons: [],
      sceneStyle: "quiescent",
      ringColor: "#ffe0a8",
      diskColor: "#ffb070",
      jetColor: "#ffe0a8",
      jet: false,
      systemRadius: 3.0,
      desc: "仙女座星系中心的超大质量黑洞，目前处于相对安静的状态，吸积活动很弱。",
      sections: [
        {
          title: "基本参数",
          rows: [
            ["类型", "超大质量黑洞"],
            ["质量", "约 1.4 亿 M☉"],
            ["史瓦西半径", "约 2.75 AU"],
            ["自转", "未知"],
            ["电荷", "近似中性"]
          ]
        },
        {
          title: "观测参数",
          rows: [
            ["观测手段", "光学、X 射线"],
            ["距离", "约 250 万光年"],
            ["宿主", "仙女座星系（M31）"],
            ["吸积", "极弱"],
            ["特征", "最近的大型星系黑洞"]
          ]
        },
        {
          title: "位置参数",
          rows: [
            ["宿主星系", "仙女座星系"],
            ["所在星座", "仙女座"],
            ["赤经", "00h 42m 44s"],
            ["赤纬", "+41° 16′ 09″"]
          ]
        },
        {
          title: "环境与特征",
          rows: [
            ["吸积状态", "安静"],
            ["喷流", "未发现明显喷流"],
            ["星系类型", "旋涡星系"],
            ["特征", "本星系群最大黑洞"],
            ["研究价值", "与银河系对比"]
          ]
        }
      ]
    }
  ];

  // ---------- star catalog ----------
  function buildStarSections(star) {
    return [
      {
        title: "基本参数",
        rows: [
          ["光谱型", star.spectral],
          ["恒星类型", star.typeLabel],
          ["质量", star.mass],
          ["半径", star.radius],
          ["光度", star.luminosity],
          ["表面温度", star.temp],
          ["年龄", star.age]
        ]
      },
      {
        title: "观测参数",
        rows: [
          ["视星等", star.mag],
          ["绝对星等", star.absMag],
          ["距离", star.distance],
          ["所在星座", star.constellation],
          ["赤经", star.ra],
          ["赤纬", star.dec]
        ]
      },
      {
        title: "物理特征",
        rows: [
          ["自转与活动", star.feature],
          ["伴星与行星", star.companions],
          ["演化结局", star.evolution],
          ["显著特征", star.note]
        ]
      }
    ];
  }

  const STARS = [
    {
      id: "star-sirius",
      num: "S-02",
      name: "天狼星",
      en: "Sirius",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "夜空中最亮的恒星，位于大犬座，是一个由主序星与白矮星组成的双星系统。",
      photo: "textures/stars/sirius.jpg",
      photoCredit: "NASA / ESA / H. Bond（STScI）/ M. Barstow",
      spectral: "A1 V",
      typeLabel: "A 型主序星",
      mass: "2.06 M☉",
      radius: "1.71 R☉",
      luminosity: "25.4 L☉",
      temp: "9,940 K",
      age: "约 2.4 亿年",
      mag: "−1.46",
      absMag: "1.42",
      distance: "8.6 光年",
      constellation: "大犬座",
      ra: "06h 45m 09s",
      dec: "−16° 42′ 58″",
      feature: "快速自转，是目视双星",
      companions: "天狼星 B（白矮星）",
      evolution: "主星最终演化为白矮星",
      note: "全天最亮恒星，冬季夜空的标志",
      starColor: "#c3d4ff",
      glowColor: "#8fb4ff",
      spin: 0.035
    },
    {
      id: "star-procyon",
      num: "S-03",
      name: "南河三",
      en: "Procyon",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "小犬座最亮星，距离地球约 11.5 光年，与天狼星一样拥有白矮星伴星。",
      photo: "textures/stars/procyon.jpg",
      photoCredit: "Giuseppe Donatiello（CC0）",
      spectral: "F5 IV-V",
      typeLabel: "F 型次巨星",
      mass: "1.50 M☉",
      radius: "2.05 R☉",
      luminosity: "6.9 L☉",
      temp: "6,530 K",
      age: "约 17 亿年",
      mag: "0.34",
      absMag: "2.66",
      distance: "11.46 光年",
      constellation: "小犬座",
      ra: "07h 39m 18s",
      dec: "+05° 13′ 30″",
      feature: "接近主序末期的次巨星",
      companions: "南河三 B（白矮星）",
      evolution: "将膨胀为红巨星，最终留下白矮星",
      note: "冬季大三角成员",
      starColor: "#f2f6ff",
      glowColor: "#dbe8ff",
      spin: 0.03
    },
    {
      id: "star-betelgeuse",
      num: "S-04",
      name: "参宿四",
      en: "Betelgeuse",
      kind: "star",
      category: "supergiant",
      categoryLabel: "超巨星",
      desc: "猎户座肩部的红超巨星，体积巨大且亮度变化明显，未来将以超新星爆发结束一生。",
      photo: "textures/stars/betelgeuse.jpg",
      photoCredit: "ALMA（ESO/NAOJ/NRAO）/ E. O’Gorman / P. Kervella（CC BY 4.0）",
      spectral: "M1-2 Ia-ab",
      typeLabel: "红超巨星",
      mass: "约 16.5 ~ 19 M☉",
      radius: "约 764 R☉",
      luminosity: "约 100,000 L☉",
      temp: "约 3,600 K",
      age: "约 800 ~ 1,000 万年",
      mag: "0.0 ~ 1.6（变星）",
      absMag: "−5.85",
      distance: "约 548 光年",
      constellation: "猎户座",
      ra: "05h 55m 10s",
      dec: "+07° 24′ 25″",
      feature: "半规则变星，表面存在巨大对流胞",
      companions: "可能有伴星",
      evolution: "未来数十万年内可能发生超新星爆发",
      note: "猎户座“右肩”，红超巨星代表",
      starColor: "#ff6b3d",
      glowColor: "#ff4b1f",
      spin: 0.012
    },
    {
      id: "star-rigel",
      num: "S-05",
      name: "参宿七",
      en: "Rigel",
      kind: "star",
      category: "supergiant",
      categoryLabel: "超巨星",
      desc: "猎户座最亮的蓝超巨星，表面温度极高、光度惊人，是银河系中质量最大的恒星之一。",
      photo: "textures/stars/rigel.jpg",
      photoCredit: "GellértEde（CC BY-SA 4.0）",
      spectral: "B8 Ia",
      typeLabel: "蓝超巨星",
      mass: "约 21 M☉",
      radius: "约 78.9 R☉",
      luminosity: "约 120,000 L☉",
      temp: "约 12,100 K",
      age: "约 800 万年",
      mag: "0.13",
      absMag: "−7.84",
      distance: "约 860 光年",
      constellation: "猎户座",
      ra: "05h 14m 32s",
      dec: "−08° 12′ 06″",
      feature: "蓝超巨星，光度极高",
      companions: "多星系统",
      evolution: "最终以超新星爆发结束",
      note: "猎户座“左脚”，全天第七亮星",
      starColor: "#9bb8ff",
      glowColor: "#6f97ff",
      spin: 0.018
    },
    {
      id: "star-vega",
      num: "S-06",
      name: "织女星",
      en: "Vega",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "天琴座最亮星，距离地球约 25 光年，周围存在尘埃盘，曾长期作为光度标准星。",
      photo: "textures/stars/vega.jpg",
      photoCredit: "NASA / JPL-Caltech / University of Arizona",
      spectral: "A0 V",
      typeLabel: "A 型主序星",
      mass: "2.14 M☉",
      radius: "2.36 R☉",
      luminosity: "40.1 L☉",
      temp: "9,602 K",
      age: "约 4.55 亿年",
      mag: "0.03",
      absMag: "0.58",
      distance: "25.0 光年",
      constellation: "天琴座",
      ra: "18h 36m 56s",
      dec: "+38° 47′ 01″",
      feature: "快速自转，赤道明显鼓起",
      companions: "疑似尘埃盘与行星系统",
      evolution: "最终演化为白矮星",
      note: "夏季大三角成员，曾经的北极星",
      starColor: "#cfe0ff",
      glowColor: "#a9c6ff",
      spin: 0.04
    },
    {
      id: "star-arcturus",
      num: "S-07",
      name: "大角星",
      en: "Arcturus",
      kind: "star",
      category: "giant",
      categoryLabel: "巨星",
      desc: "牧夫座最亮星，一颗橙红色巨星，也是北半球夜空中最亮的恒星之一。",
      photo: "textures/stars/arcturus.jpg",
      photoCredit: "AlexbroPA（署名）",
      spectral: "K1.5 III",
      typeLabel: "K 型红巨星",
      mass: "1.08 M☉",
      radius: "25.4 R☉",
      luminosity: "170 L☉",
      temp: "4,286 K",
      age: "约 71 亿年",
      mag: "−0.05",
      absMag: "−0.30",
      distance: "36.7 光年",
      constellation: "牧夫座",
      ra: "14h 15m 40s",
      dec: "+19° 10′ 56″",
      feature: "高速自行，正在远离银道面",
      companions: "暂无确认伴星",
      evolution: "最终演化为白矮星",
      note: "北半球最亮恒星之一，橙色巨星代表",
      starColor: "#ffb066",
      glowColor: "#ff8c3a",
      spin: 0.016
    },
    {
      id: "star-aldebaran",
      num: "S-08",
      name: "毕宿五",
      en: "Aldebaran",
      kind: "star",
      category: "giant",
      categoryLabel: "巨星",
      desc: "金牛座最亮星，位于毕星团前方，是一颗橙红色巨星，被称为“金牛之眼”。",
      photo: "textures/stars/aldebaran.jpg",
      photoCredit: "NASA / ESA / STScI（CC BY-SA 4.0）",
      spectral: "K5 III",
      typeLabel: "K 型红巨星",
      mass: "1.16 M☉",
      radius: "44 R☉",
      luminosity: "439 L☉",
      temp: "3,910 K",
      age: "约 64 亿年",
      mag: "0.86",
      absMag: "−0.64",
      distance: "65 光年",
      constellation: "金牛座",
      ra: "04h 35m 55s",
      dec: "+16° 30′ 33″",
      feature: "缓慢自转",
      companions: "疑似行星系统",
      evolution: "最终演化为白矮星",
      note: "毕星团前景星，金牛座“眼睛”",
      starColor: "#ff9a4d",
      glowColor: "#ff7a2f",
      spin: 0.014
    },
    {
      id: "star-antares",
      num: "S-09",
      name: "心宿二",
      en: "Antares",
      kind: "star",
      category: "supergiant",
      categoryLabel: "超巨星",
      desc: "天蝎座最亮星，一颗红超巨星，与参宿四并称夜空中最显眼的红色巨星。",
      photo: "textures/stars/antares.jpg",
      photoCredit: "ESO / K. Ohnaka（CC BY 4.0）",
      spectral: "M1.5 Iab-Ib",
      typeLabel: "红超巨星",
      mass: "约 12 M☉",
      radius: "约 680 R☉",
      luminosity: "约 75,900 L☉",
      temp: "约 3,660 K",
      age: "约 1,200 万年",
      mag: "0.6 ~ 1.6（变星）",
      absMag: "−5.28",
      distance: "约 550 光年",
      constellation: "天蝎座",
      ra: "16h 29m 24s",
      dec: "−26° 25′ 55″",
      feature: "半规则变星，表面存在复杂对流",
      companions: "天蝎座 α B",
      evolution: "最终发生超新星爆发",
      note: "天蝎座“心脏”，与火星颜色相近",
      starColor: "#ff5a3c",
      glowColor: "#ff3b1f",
      spin: 0.013
    },
    {
      id: "star-polaris",
      num: "S-10",
      name: "北极星",
      en: "Polaris",
      kind: "star",
      category: "supergiant",
      categoryLabel: "超巨星",
      desc: "当前最靠近北天极的亮星，是一颗黄白色超巨星，也是经典的造父变星。",
      photo: "textures/stars/polaris.jpg",
      photoCredit: "Heyzeuss（CC BY-SA 3.0）",
      spectral: "F7 Ib",
      typeLabel: "黄白超巨星",
      mass: "5.4 M☉",
      radius: "37.5 R☉",
      luminosity: "1,260 L☉",
      temp: "6,015 K",
      age: "约 7,000 万年",
      mag: "1.98",
      absMag: "−3.6",
      distance: "约 433 光年",
      constellation: "小熊座",
      ra: "02h 31m 49s",
      dec: "+89° 15′ 51″",
      feature: "造父变星，亮度周期性变化",
      companions: "北极星 Ab 等伴星",
      evolution: "最终演化为白矮星",
      note: "当前北天极的标志星，用于辨别方向",
      starColor: "#fff0c4",
      glowColor: "#ffe08a",
      spin: 0.02
    },
    {
      id: "star-altair",
      num: "S-11",
      name: "牛郎星",
      en: "Altair",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "天鹰座最亮星，距离地球约 16.7 光年，自转极快，是夏季大三角的成员。",
      photo: "textures/stars/altair.jpg",
      photoCredit: "NASA / JPL-Caltech / Steve Golden",
      spectral: "A7 V",
      typeLabel: "A 型主序星",
      mass: "1.86 M☉",
      radius: "1.63 R☉",
      luminosity: "10.6 L☉",
      temp: "7,700 K",
      age: "约 12 亿年",
      mag: "0.76",
      absMag: "2.22",
      distance: "16.7 光年",
      constellation: "天鹰座",
      ra: "19h 50m 47s",
      dec: "+08° 52′ 06″",
      feature: "自转极快，赤道线速度约 286 km/s",
      companions: "暂无确认伴星",
      evolution: "最终演化为白矮星",
      note: "夏季大三角成员，与织女星隔河相望",
      starColor: "#f5f8ff",
      glowColor: "#d6e4ff",
      spin: 0.045
    },
    {
      id: "star-spica",
      num: "S-12",
      name: "角宿一",
      en: "Spica",
      kind: "star",
      category: "supergiant",
      categoryLabel: "巨星",
      desc: "室女座最亮星，是一对密近双星，主星为高温蓝色巨星，表面温度超过 2 万 K。",
      photo: "textures/stars/spica.jpg?v=2",
      photoCredit: "Roberto Mura / Digitized Sky Survey（CC BY-SA 4.0）",
      spectral: "B1 III-IV + B2 V",
      typeLabel: "蓝巨星双星",
      mass: "11.43 M☉",
      radius: "7.47 R☉",
      luminosity: "20,500 L☉",
      temp: "25,000 K",
      age: "约 1,250 万年",
      mag: "0.97",
      absMag: "−3.55",
      distance: "约 250 光年",
      constellation: "室女座",
      ra: "13h 25m 11s",
      dec: "−11° 09′ 41″",
      feature: "密近双星，两颗恒星相互绕转",
      companions: "角宿一 B",
      evolution: "最终以超新星爆发结束",
      note: "室女座最亮星，春季夜空的重要标志",
      starColor: "#aac4ff",
      glowColor: "#7fa3ff",
      spin: 0.022
    },
    {
      id: "star-deneb",
      num: "S-13",
      name: "天津四",
      en: "Deneb",
      kind: "star",
      category: "supergiant",
      categoryLabel: "超巨星",
      desc: "天鹅座最亮星，一颗极端明亮的蓝白超巨星，是夏季大三角中距离最远的成员。",
      photo: "textures/stars/deneb.jpg",
      photoCredit: "ESO（CC BY 4.0）",
      spectral: "A2 Ia",
      typeLabel: "蓝白超巨星",
      mass: "约 19 M☉",
      radius: "约 203 R☉",
      luminosity: "约 196,000 L☉",
      temp: "约 8,525 K",
      age: "约 1,200 万年",
      mag: "1.25",
      absMag: "−8.38",
      distance: "约 2,615 光年",
      constellation: "天鹅座",
      ra: "20h 41m 26s",
      dec: "+45° 16′ 49″",
      feature: "极强的恒星风与质量损失",
      companions: "暂无确认伴星",
      evolution: "最终以超新星爆发结束",
      note: "夏季大三角最远成员，银河系最亮恒星之一",
      starColor: "#c6d8ff",
      glowColor: "#9db8ff",
      spin: 0.015
    },
    {
      id: "star-fomalhaut",
      num: "S-14",
      name: "北落师门",
      en: "Fomalhaut",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "南鱼座最亮星，距离地球约 25 光年，周围拥有著名的尘埃环与可能的行星系统。",
      photo: "textures/stars/fomalhaut.jpg",
      photoCredit: "NASA / ESA / CSA / STScI（公有领域）",
      spectral: "A3 V",
      typeLabel: "A 型主序星",
      mass: "1.92 M☉",
      radius: "1.84 R☉",
      luminosity: "16.6 L☉",
      temp: "8,590 K",
      age: "约 4.4 亿年",
      mag: "1.16",
      absMag: "1.72",
      distance: "25.1 光年",
      constellation: "南鱼座",
      ra: "22h 57m 39s",
      dec: "−29° 37′ 20″",
      feature: "快速自转，拥有尘埃盘",
      companions: "北落师门 b（存在争议）",
      evolution: "最终演化为白矮星",
      note: "拥有著名尘埃环，是行星系统研究重点",
      starColor: "#e8f0ff",
      glowColor: "#c2d6ff",
      spin: 0.038
    },
    {
      id: "star-capella",
      num: "S-15",
      name: "五车二",
      en: "Capella",
      kind: "star",
      category: "giant",
      categoryLabel: "巨星",
      desc: "御夫座最亮星，由两颗黄色巨星组成的双星系统，是北半球夜空中第六亮星。",
      photo: "textures/stars/capella.jpg?v=3",
      photoCredit: "Roberto Mura / Digitized Sky Survey（CC BY-SA 4.0）",
      spectral: "G8 III + G0 III",
      typeLabel: "黄巨星双星",
      mass: "2.57 M☉",
      radius: "11.98 R☉",
      luminosity: "78.7 L☉",
      temp: "约 5,700 K",
      age: "约 5.9 亿年",
      mag: "0.08",
      absMag: "−0.52",
      distance: "42.9 光年",
      constellation: "御夫座",
      ra: "05h 16m 41s",
      dec: "+45° 59′ 53″",
      feature: "两颗黄色巨星相互绕转",
      companions: "五车二 B 及更远伴星",
      evolution: "最终演化为白矮星",
      note: "北半球第六亮星，冬季夜空醒目",
      starColor: "#ffe3a3",
      glowColor: "#ffd06a",
      spin: 0.018
    },
    {
      id: "star-regulus",
      num: "S-16",
      name: "轩辕十四",
      en: "Regulus",
      kind: "star",
      category: "special",
      categoryLabel: "特殊恒星",
      desc: "狮子座最亮星，一颗高速自转的蓝白色次巨星，因接近黄道而常被月球掩食。",
      photo: "textures/stars/regulus.jpg",
      photoCredit: "Stanley Joseph（CC BY 4.0）",
      spectral: "B8 IVn",
      typeLabel: "B 型次巨星",
      mass: "3.8 M☉",
      radius: "3.1 R☉",
      luminosity: "316 L☉",
      temp: "12,460 K",
      age: "约 3 亿年",
      mag: "1.35",
      absMag: "−0.57",
      distance: "79 光年",
      constellation: "狮子座",
      ra: "10h 08m 22s",
      dec: "+11° 58′ 02″",
      feature: "自转极快，呈明显扁球状",
      companions: "轩辕十四 B",
      evolution: "最终演化为白矮星",
      note: "狮子座“心脏”，黄道附近亮星",
      starColor: "#bcd2ff",
      glowColor: "#8fb0ff",
      spin: 0.05
    },
    {
      id: "star-canopus",
      num: "S-17",
      name: "老人星",
      en: "Canopus",
      kind: "star",
      category: "supergiant",
      categoryLabel: "巨星",
      desc: "船底座最亮星，全天第二亮星，是一颗黄白色亮巨星，主要在南半球可见。",
      photo: "textures/stars/canopus.jpg",
      photoCredit: "NASA（公有领域）",
      spectral: "A9 II",
      typeLabel: "亮巨星",
      mass: "约 8 M☉",
      radius: "约 71 R☉",
      luminosity: "约 10,700 L☉",
      temp: "约 7,400 K",
      age: "约 3,100 万年",
      mag: "−0.74",
      absMag: "−5.71",
      distance: "约 310 光年",
      constellation: "船底座",
      ra: "06h 23m 57s",
      dec: "−52° 41′ 44″",
      feature: "黄白色亮巨星",
      companions: "暂无确认伴星",
      evolution: "最终演化为白矮星",
      note: "全天第二亮星，南天航海导航星",
      starColor: "#fff2cf",
      glowColor: "#ffe6a0",
      spin: 0.019
    },
    {
      id: "star-alpha-centauri",
      num: "S-18",
      name: "南门二",
      en: "Alpha Centauri",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "距离太阳最近的恒星系统，由南门二 A、B 两颗类太阳恒星与比邻星组成。",
      photo: "textures/stars/alpha-centauri.jpg",
      photoCredit: "ESA / Hubble / NASA（CC BY 4.0）",
      spectral: "G2 V + K1 V",
      typeLabel: "类太阳双星",
      mass: "1.1 M☉（A 星）",
      radius: "1.22 R☉（A 星）",
      luminosity: "1.52 L☉（A 星）",
      temp: "5,790 K（A 星）",
      age: "约 53 亿年",
      mag: "−0.01",
      absMag: "4.38",
      distance: "4.37 光年",
      constellation: "半人马座",
      ra: "14h 39m 36s",
      dec: "−60° 50′ 02″",
      feature: "三合星系统，A、B 两颗恒星相互绕转",
      companions: "南门二 B、比邻星",
      evolution: "类太阳演化路径，最终形成白矮星",
      note: "距离太阳最近的恒星系统",
      starColor: "#fff3d0",
      glowColor: "#ffe9a8",
      spin: 0.026
    },
    {
      id: "star-proxima",
      num: "S-19",
      name: "比邻星",
      en: "Proxima Centauri",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "距离太阳最近的恒星，一颗活跃的红矮星，拥有位于宜居带附近的系外行星比邻星 b。",
      photo: "textures/stars/proxima.jpg",
      photoCredit: "ESA / Hubble / NASA（CC BY 4.0）",
      spectral: "M5.5 Ve",
      typeLabel: "红矮星（耀星）",
      mass: "0.122 M☉",
      radius: "0.154 R☉",
      luminosity: "0.0017 L☉",
      temp: "3,042 K",
      age: "约 48.5 亿年",
      mag: "11.13",
      absMag: "15.6",
      distance: "4.24 光年",
      constellation: "半人马座",
      ra: "14h 29m 43s",
      dec: "−62° 40′ 46″",
      feature: "耀星，会突然增亮",
      companions: "比邻星 b、c、d",
      evolution: "红矮星可稳定燃烧数万亿年",
      note: "距离太阳最近的恒星",
      starColor: "#ff7a5c",
      glowColor: "#ff4f2f",
      spin: 0.02
    },
    {
      id: "star-barnards",
      num: "S-20",
      name: "巴纳德星",
      en: "Barnard's Star",
      kind: "star",
      category: "nearby",
      categoryLabel: "近邻恒星",
      desc: "蛇夫座的一颗红矮星，距离地球约 6 光年，是已知自行速度最快的恒星之一。",
      photo: "textures/stars/barnards-star.jpg",
      photoCredit: "Steve Quirk（公有领域）",
      spectral: "M4.0 V",
      typeLabel: "红矮星",
      mass: "0.144 M☉",
      radius: "0.196 R☉",
      luminosity: "0.0035 L☉",
      temp: "3,134 K",
      age: "约 100 亿年",
      mag: "9.51",
      absMag: "13.2",
      distance: "5.96 光年",
      constellation: "蛇夫座",
      ra: "17h 57m 48s",
      dec: "+04° 41′ 36″",
      feature: "每年约 10.3 角秒的极高自行",
      companions: "暂无确认伴星",
      evolution: "长期稳定的红矮星",
      note: "自行最快的恒星之一，距离太阳很近",
      starColor: "#ff8a63",
      glowColor: "#ff5f35",
      spin: 0.022
    }
  ];

  const SUN_STAR = {
    id: "star-sun",
    num: "S-01",
    name: "太阳",
    en: "Sun",
    kind: "star",
    category: "special",
    categoryLabel: "我们的恒星",
    desc: "太阳是太阳系的中心恒星，一颗 G 型主序星，为地球提供光和热。",
    photo: "textures/stars/sun.jpg",
    photoCredit: "NASA / 太阳动力学天文台（SDO）",
    spectral: "G2 V",
    typeLabel: "G 型主序星",
    mass: "1 M☉",
    radius: "1 R☉",
    luminosity: "1 L☉",
    temp: "5,772 K",
    age: "约 46 亿年",
    mag: "−26.74",
    absMag: "4.83",
    distance: "0（太阳系中心）",
    constellation: "无（太阳系）",
    ra: "—",
    dec: "—",
    feature: "约 11 年的太阳活动周期",
    companions: "八大行星及数百颗卫星",
    evolution: "约 50 亿年后膨胀为红巨星，最终留下白矮星",
    note: "太阳系的中心恒星，地球生命的能量来源",
    starColor: "#ffe9b0",
    glowColor: "#ffcf6a",
    spin: 0.018
  };

  const STAR_CATALOG = [SUN_STAR, ...STARS];

  STAR_CATALOG.forEach((star) => {
    star.sections = buildStarSections(star);
    star.hideMoonSection = true;
    star.hideMoonDock = true;
    star.systemRadius = 1.8;
  });

  const OBJECTS = [
    SUN,
    ...PLANETS,
    ...NEBULAE,
    ...GALAXIES,
    ...CONSTELLATION_OBJECTS,
    ...BLACK_HOLES,
    ...STAR_CATALOG
  ];

  // preload every texture so switching planets is instant
  const textureFiles = new Set();
  if (SUN.texture) textureFiles.add(SUN.texture);
  PLANETS.forEach((planet) => {
    textureFiles.add(planet.texture);
    if (planet.cloudTexture) textureFiles.add(planet.cloudTexture);
    planet.moons.forEach((moon) => textureFiles.add(moon.texture));
  });
  textureFiles.forEach((file) => getTexture(file));
  getTexture("earth_normal.jpg", false);
  getTexture("earth_specular.jpg", false);

  // ---------- lighting ----------
  const sunLight = new THREE.DirectionalLight(0xfff4e6, 2.15);
  sunLight.position.copy(SUN_DIRECTION).normalize().multiplyScalar(10);
  scene.add(sunLight);

  const ambientLight = new THREE.AmbientLight(0x1b2a44, 0.55);
  scene.add(ambientLight);

  const sunPointLight = new THREE.PointLight(0xffd2a0, 4.5, 0, 1);
  sunPointLight.visible = false;
  scene.add(sunPointLight);

  // ---------- builders ----------
  function createRingTexture() {
    const width = 1024;
    const height = 16;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, width, 0);

    gradient.addColorStop(0.0, "rgba(150, 132, 104, 0)");
    gradient.addColorStop(0.05, "rgba(196, 178, 146, 0.75)");
    gradient.addColorStop(0.3, "rgba(214, 198, 168, 0.92)");
    gradient.addColorStop(0.4, "rgba(220, 205, 176, 0.95)");
    gradient.addColorStop(0.44, "rgba(96, 84, 66, 0.18)");
    gradient.addColorStop(0.49, "rgba(208, 192, 162, 0.9)");
    gradient.addColorStop(0.67, "rgba(192, 176, 146, 0.85)");
    gradient.addColorStop(0.72, "rgba(90, 80, 64, 0.22)");
    gradient.addColorStop(0.8, "rgba(178, 162, 134, 0.7)");
    gradient.addColorStop(0.92, "rgba(160, 145, 120, 0.45)");
    gradient.addColorStop(1.0, "rgba(140, 126, 102, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = Math.min(8, maxAnisotropy);
    return texture;
  }

  const ringTexture = createRingTexture();

  function createRingMesh(rings) {
    const geometry = new THREE.RingGeometry(rings.inner, rings.outer, 160, 1);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    const range = rings.outer - rings.inner;

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const radius = Math.sqrt(x * x + y * y);
      uv.setXY(i, (radius - rings.inner) / range, 0.5);
    }

    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: ringTexture,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }

  const atmosphereVertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewPosition = mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const atmosphereFragmentShader = `
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vec3 viewDir = normalize(-vViewPosition);
      float rim = 1.0 - abs(dot(vNormal, viewDir));
      float intensity = pow(rim, 3.4);
      gl_FragColor = vec4(uColor * intensity * 0.9, intensity);
    }
  `;

  function buildMoonsForGroup(config, group) {
    const moons = [];

    config.moons.forEach((moonConfig) => {
      const plane = new THREE.Group();
      plane.rotation.x = THREE.MathUtils.degToRad(moonConfig.incline || 0);
      plane.rotation.y = THREE.MathUtils.degToRad(moonConfig.node || 0);
      group.add(plane);

      const orbitPoints = [];
      const segments = 180;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        orbitPoints.push(
          new THREE.Vector3(
            Math.cos(angle) * moonConfig.orbit,
            0,
            Math.sin(angle) * moonConfig.orbit
          )
        );
      }

      plane.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(orbitPoints),
          new THREE.LineBasicMaterial({
            color: 0x6f9fdc,
            transparent: true,
            opacity: 0.24,
            depthWrite: false
          })
        )
      );

      const pivot = new THREE.Group();
      pivot.rotation.y = THREE.MathUtils.degToRad(moonConfig.startAngle || 0);
      plane.add(pivot);

      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(moonConfig.size, 48, 32),
        new THREE.MeshPhongMaterial({
          map: getTexture(moonConfig.texture),
          specular: new THREE.Color(0x0b0b0b),
          shininess: 2
        })
      );
      moonMesh.position.set(moonConfig.orbit, 0, 0);
      if (moonConfig.shape) {
        moonMesh.scale.set(moonConfig.shape[0], moonConfig.shape[1], moonConfig.shape[2]);
      }
      pivot.add(moonMesh);

      const radius = moonConfig.shape
        ? moonConfig.size * Math.max(...moonConfig.shape)
        : moonConfig.size;
      const moon = { ...moonConfig, radius, pivot, mesh: moonMesh };
      moons.push(moon);

      const labelEl = document.createElement("button");
      labelEl.type = "button";
      labelEl.className = "moon-label";
      labelEl.textContent = moonConfig.name;
      labelEl.style.display = "none";
      labelEl.addEventListener("click", () => focusMoon(moon));
      labelLayer.appendChild(labelEl);
      moon.labelEl = labelEl;
    });

    const maxOrbit = moons.reduce((max, moon) => Math.max(max, moon.orbit + moon.size), 0);
    return { moons, maxOrbit };
  }

  function hexToRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function createGlowTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.18, "rgba(255,244,210,0.95)");
    gradient.addColorStop(0.45, "rgba(255,180,80,0.45)");
    gradient.addColorStop(1, "rgba(255,120,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  const glowTexture = createGlowTexture();

  function createNebulaTexture(palette) {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const center = size / 2;

    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < 110; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.pow(Math.random(), 0.6) * size * 0.33;
      const x = center + Math.cos(angle) * distance + (Math.random() - 0.5) * 130;
      const y = center + Math.sin(angle) * distance * 0.78 + (Math.random() - 0.5) * 130;
      const radius = 26 + Math.random() * 150;
      const color = palette[Math.floor(Math.random() * palette.length)];
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, hexToRgba(color, 0.12 + Math.random() * 0.12));
      gradient.addColorStop(0.55, hexToRgba(color, 0.04));
      gradient.addColorStop(1, hexToRgba(color, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 240; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = Math.random() * 1.7;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.6})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function createGalaxyTexture(style = {}) {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const center = size / 2;

    const arms = style.arms === undefined ? 2 : style.arms;
    const core = style.core || "255, 244, 210";
    const mid = style.mid || "160, 190, 255";
    const outer = style.outer || "90, 120, 220";
    const irregular = Boolean(style.irregular);

    ctx.globalCompositeOperation = "lighter";

    const disk = ctx.createRadialGradient(center, center, 0, center, center, size * 0.5);
    disk.addColorStop(0, `rgba(${core}, 0.95)`);
    disk.addColorStop(0.05, `rgba(${core}, 0.8)`);
    disk.addColorStop(0.22, `rgba(${mid}, 0.32)`);
    disk.addColorStop(0.55, `rgba(${outer}, 0.12)`);
    disk.addColorStop(1, "rgba(20, 30, 60, 0)");
    ctx.fillStyle = disk;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 5200; i++) {
      const t = Math.pow(Math.random(), 0.85);
      const radius = 18 + t * 465;
      let x;
      let y;

      if (arms > 0 && !irregular) {
        const arm = Math.floor(Math.random() * arms);
        const angle =
          arm * ((Math.PI * 2) / arms) + t * 6.4 + (Math.random() - 0.5) * 0.55;
        x = center + Math.cos(angle) * radius + (Math.random() - 0.5) * 22;
        y = center + Math.sin(angle) * radius * 0.92 + (Math.random() - 0.5) * 22;
      } else {
        const angle = Math.random() * Math.PI * 2;
        x = center + Math.cos(angle) * radius + (Math.random() - 0.5) * 40;
        y =
          center +
          Math.sin(angle) * radius * (irregular ? 0.72 : 0.58) +
          (Math.random() - 0.5) * 40;
      }

      const color =
        t < 0.32
          ? `rgba(${core}, ${0.4 + Math.random() * 0.5})`
          : t < 0.68
          ? `rgba(${mid}, ${0.3 + Math.random() * 0.45})`
          : `rgba(${outer}, ${0.22 + Math.random() * 0.4})`;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + Math.random() * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 160; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.4})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.random() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function addLocalStars(group, count, minRadius, maxRadius) {
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const radius = minRadius + Math.random() * (maxRadius - minRadius);

      positions[i * 3] = Math.cos(theta) * r * radius;
      positions[i * 3 + 1] = u * radius;
      positions[i * 3 + 2] = Math.sin(theta) * r * radius;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      map: starSprite,
      size: 0.09,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    group.add(new THREE.Points(geometry, material));
  }

  function buildSunScene(config) {
    const group = new THREE.Group();
    group.rotation.z = THREE.MathUtils.degToRad(config.tilt);

    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 64),
      new THREE.MeshBasicMaterial({ map: getTexture(config.texture), toneMapped: true })
    );
    group.add(sunMesh);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffb347,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.85
      })
    );
    glow.scale.set(3.0, 3.0, 1);
    group.add(glow);

    const { moons, maxOrbit } = buildMoonsForGroup(config, group);
    const systemRadius = Math.max(maxOrbit, 1.5);

    return {
      config,
      group,
      planet: sunMesh,
      clouds: null,
      moons,
      systemRadius,
      labelEls: moons.map((moon) => moon.labelEl),
      updaters: []
    };
  }

  function createStarSurfaceTexture(color, options = {}) {
    const width = 1024;
    const height = 512;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const base = new THREE.Color(color);
    const contrast = options.contrast === undefined ? 0.22 : options.contrast;
    const large = options.large === undefined ? 0.42 : options.large;
    const spotCount = options.spots === undefined ? 8 : options.spots;

    const makeGrid = (res) => {
      const grid = new Float32Array(res * res);
      for (let i = 0; i < grid.length; i++) grid[i] = Math.random();
      return grid;
    };

    const octaves = [
      { res: 8, amp: large, grid: makeGrid(8) },
      { res: 24, amp: (1 - large) * 0.58, grid: makeGrid(24) },
      { res: 80, amp: (1 - large) * 0.42, grid: makeGrid(80) }
    ];

    const sampleGrid = (entry, gx, gy) => {
      const res = entry.res;
      const grid = entry.grid;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const tx = gx - x0;
      const ty = gy - y0;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const xa = ((x0 % res) + res) % res;
      const xb = (xa + 1) % res;
      const ya = Math.min(Math.max(y0, 0), res - 1);
      const yb = Math.min(ya + 1, res - 1);
      const v00 = grid[ya * res + xa];
      const v10 = grid[ya * res + xb];
      const v01 = grid[yb * res + xa];
      const v11 = grid[yb * res + xb];
      return (
        v00 * (1 - sx) * (1 - sy) +
        v10 * sx * (1 - sy) +
        v01 * (1 - sx) * sy +
        v11 * sx * sy
      );
    };

    const image = ctx.createImageData(width, height);
    const data = image.data;
    const baseR = base.r * 255;
    const baseG = base.g * 255;
    const baseB = base.b * 255;

    for (let y = 0; y < height; y++) {
      const v = y / height;
      for (let x = 0; x < width; x++) {
        const u = x / width;
        let noise = 0;
        for (let i = 0; i < octaves.length; i++) {
          const entry = octaves[i];
          noise += entry.amp * sampleGrid(entry, u * entry.res, v * entry.res);
        }

        const shade = (noise - 0.5) * contrast * 2;
        const index = (y * width + x) * 4;
        data[index] = Math.max(0, Math.min(255, baseR * (1 + shade)));
        data[index + 1] = Math.max(0, Math.min(255, baseG * (1 + shade * 0.92)));
        data[index + 2] = Math.max(0, Math.min(255, baseB * (1 + shade * 0.85)));
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(image, 0, 0);

    for (let i = 0; i < spotCount; i++) {
      const x = Math.random() * width;
      const y = height * (0.12 + Math.random() * 0.76);
      const radius = 8 + Math.random() * (options.spotSize || 18);
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, "rgba(28, 12, 8, 0.34)");
      gradient.addColorStop(0.7, "rgba(28, 12, 8, 0.16)");
      gradient.addColorStop(1, "rgba(28, 12, 8, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, maxAnisotropy);
    return texture;
  }

  const starSurfaceVertexShader = `
    varying vec3 vPosition;
    varying vec3 vNormalView;
    varying vec3 vViewPosition;
    void main() {
      vPosition = position;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vNormalView = normalize(normalMatrix * normal);
      vViewPosition = mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const starSurfaceFragmentShader = `
    uniform vec3 uColor;
    uniform vec3 uHotColor;
    uniform float uScale;
    uniform float uContrast;
    uniform float uLane;
    uniform float uSpot;
    uniform float uLimb;
    uniform float uTime;
    varying vec3 vPosition;
    varying vec3 vNormalView;
    varying vec3 vViewPosition;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
            mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
        mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
            mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
        f.z
      );
    }

    float fbm(vec3 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 4; i++) {
        value += amplitude * noise(p);
        p = p * 2.03 + vec3(1.7, 9.2, 3.1);
        amplitude *= 0.5;
      }
      return value;
    }

    void main() {
      vec3 p = normalize(vPosition);
      float t = uTime * 0.022;
      float cells = fbm(p * uScale + vec3(0.0, t, 0.0));
      float fine = fbm(p * uScale * 3.2 + vec3(3.1, t * 1.6, 1.7));
      float micro = fbm(p * uScale * 7.0 + vec3(7.4, -t * 2.1, 2.3));
      float n = cells * 0.5 + fine * 0.34 + micro * 0.16;

      float shade = (n - 0.5) * uContrast;
      vec3 color = uColor * (1.0 + shade);
      color = mix(color, uHotColor, smoothstep(0.62, 0.9, n) * 0.3);
      color *= 1.0 - smoothstep(0.36, 0.1, n) * uLane;

      float spotNoise = fbm(p * 3.1 + vec3(11.0, 5.0, 7.0));
      color *= 1.0 - smoothstep(0.62, 0.74, spotNoise) * uSpot;

      float ndv = clamp(dot(normalize(vNormalView), normalize(-vViewPosition)), 0.0, 1.0);
      float limb = mix(1.0, pow(ndv, 0.55), uLimb);
      limb = max(limb, 0.6);
      vec3 limbTint = mix(vec3(1.0), vec3(1.0, 0.72, 0.54), (1.0 - ndv) * 0.3);
      gl_FragColor = vec4(color * limb * limbTint, 1.0);
    }
  `;

  const starRimVertexShader = `
    varying vec3 vNormalView;
    varying vec3 vViewPosition;
    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vNormalView = normalize(normalMatrix * normal);
      vViewPosition = mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const starRimFragmentShader = `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying vec3 vNormalView;
    varying vec3 vViewPosition;
    void main() {
      float rim = pow(1.0 - abs(dot(normalize(vNormalView), normalize(-vViewPosition))), 2.4);
      gl_FragColor = vec4(uColor * rim * 1.5, rim * uOpacity);
    }
  `;

  function createWhiteGlowTexture() {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.16, "rgba(255,255,255,0.85)");
    gradient.addColorStop(0.42, "rgba(255,255,255,0.25)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  const starGlowTexture = createWhiteGlowTexture();

  function buildStarScene(config) {
    const group = new THREE.Group();
    const temp = parseInt(String(config.temp || "").replace(/[^\d]/g, ""), 10) || 6000;
    const isCool = temp < 5000;
    const isHot = temp > 9000;
    const isGiant = /超巨星|巨星/.test(config.typeLabel || "");
    const baseColor = new THREE.Color(config.starColor);
    const hotColor = baseColor.clone().offsetHSL(0, -0.04, 0.22);
    const profile = {
      scale: isGiant ? 3.2 : isHot ? 8.0 : 6.0,
      contrast: isGiant ? 0.46 : isHot ? 0.14 : 0.28,
      lane: isGiant ? 0.16 : isHot ? 0.04 : 0.09,
      spot: isHot ? 0 : isCool ? (isGiant ? 0.26 : 0.3) : 0.12,
      limb: isGiant ? 0.68 : isHot ? 0.34 : 0.5
    };
    const isOblate = ["star-vega", "star-altair", "star-regulus"].includes(config.id);

    const surface = new THREE.Mesh(
      new THREE.SphereGeometry(1, 160, 120),
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: baseColor },
          uHotColor: { value: hotColor },
          uScale: { value: profile.scale },
          uContrast: { value: profile.contrast },
          uLane: { value: profile.lane },
          uSpot: { value: profile.spot },
          uLimb: { value: profile.limb },
          uTime: { value: 0 }
        },
        vertexShader: starSurfaceVertexShader,
        fragmentShader: starSurfaceFragmentShader
      })
    );
    if (isOblate) surface.scale.set(1.1, 0.92, 1.1);
    group.add(surface);

    const rim = new THREE.Mesh(
      new THREE.SphereGeometry(1.012, 96, 64),
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(config.glowColor || config.starColor) },
          uOpacity: { value: 0.6 }
        },
        vertexShader: starRimVertexShader,
        fragmentShader: starRimFragmentShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    if (isOblate) rim.scale.set(1.1, 0.92, 1.1);
    group.add(rim);

    const innerGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starGlowTexture,
        color: new THREE.Color(config.starColor),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.78
      })
    );
    innerGlow.scale.set(2.2, 2.2, 1);
    group.add(innerGlow);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starGlowTexture,
        color: new THREE.Color(config.glowColor || config.starColor),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.52
      })
    );
    glow.scale.set(4.4, 4.4, 1);
    group.add(glow);

    const outerGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starGlowTexture,
        color: new THREE.Color(config.starColor),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.16
      })
    );
    outerGlow.scale.set(8.2, 8.2, 1);
    group.add(outerGlow);

    let elapsed = 0;
    const updaters = [
      (delta) => {
        elapsed += delta;
        surface.rotation.y += delta * (config.spin || 0.02);
        surface.material.uniforms.uTime.value = elapsed;
        innerGlow.material.opacity = 0.74 + Math.sin(elapsed * 0.9) * 0.05;
        glow.material.opacity = 0.5 + Math.sin(elapsed * 0.7 + 1.2) * 0.05;
        outerGlow.material.opacity = 0.15 + Math.sin(elapsed * 0.55 + 2.1) * 0.02;
        rim.material.uniforms.uOpacity.value =
          0.56 + Math.sin(elapsed * 0.8 + 0.6) * 0.06;
      }
    ];

    return {
      config,
      group,
      planet: surface,
      clouds: null,
      moons: [],
      systemRadius: 1.8,
      labelEls: [],
      updaters
    };
  }

  function buildNebulaScene(config) {
    const group = new THREE.Group();
    const texture = createNebulaTexture(config.palette);
    const updaters = [];

    const layers = [
      { scale: 7.2, opacity: 0.9, rotation: 0.25, x: 0, y: 0.2, z: 0 },
      { scale: 5.2, opacity: 0.8, rotation: 1.1, x: 0.9, y: -0.5, z: -1.2 },
      { scale: 3.6, opacity: 0.95, rotation: 2.3, x: -0.8, y: 0.6, z: 0.9 }
    ];

    layers.forEach((layer, index) => {
      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: layer.opacity,
        depthWrite: false
      });
      material.rotation = layer.rotation;

      const sprite = new THREE.Sprite(material);
      sprite.position.set(layer.x, layer.y, layer.z);
      sprite.scale.set(layer.scale, layer.scale, 1);
      group.add(sprite);

      updaters.push((delta) => {
        material.rotation += delta * (0.008 + index * 0.005);
      });
    });

    addLocalStars(group, 260, 3.2, 6.8);

    return {
      config,
      group,
      planet: null,
      clouds: null,
      moons: [],
      systemRadius: config.systemRadius || 4.6,
      labelEls: [],
      updaters
    };
  }

  function buildGalaxyScene(config) {
    const group = new THREE.Group();
    const style = config.galaxyStyle || {};
    const holder = new THREE.Group();
    holder.rotation.x = -Math.PI / 2 + (style.tilt === undefined ? 0.5 : style.tilt);
    group.add(holder);

    const disk = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8),
      new THREE.MeshBasicMaterial({
        map: createGalaxyTexture(style),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    disk.rotation.z = style.rotation === undefined ? 0.5 : style.rotation;
    holder.add(disk);

    const core = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffe6b8,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.9
      })
    );
    core.scale.set(1.5, 1.5, 1);
    group.add(core);

    addLocalStars(group, 260, 3.8, 7.4);

    return {
      config,
      group,
      planet: null,
      clouds: null,
      moons: [],
      systemRadius: config.systemRadius || 4.8,
      labelEls: [],
      updaters: [(delta) => {
        disk.rotation.z += delta * 0.02;
      }]
    };
  }

  let brightStarTexture = null;

  function getBrightStarTexture() {
    if (brightStarTexture) return brightStarTexture;

    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const glow = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.03, "rgba(255,255,255,0.98)");
    glow.addColorStop(0.1, "rgba(240,248,255,0.55)");
    glow.addColorStop(0.28, "rgba(190,220,255,0.16)");
    glow.addColorStop(1, "rgba(140,180,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(205,228,255,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, 18);
    ctx.lineTo(128, 238);
    ctx.moveTo(18, 128);
    ctx.lineTo(238, 128);
    ctx.stroke();

    ctx.strokeStyle = "rgba(180,210,255,0.1)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(56, 56);
    ctx.lineTo(200, 200);
    ctx.moveTo(200, 56);
    ctx.lineTo(56, 200);
    ctx.stroke();

    brightStarTexture = new THREE.CanvasTexture(canvas);
    brightStarTexture.encoding = THREE.sRGBEncoding;
    return brightStarTexture;
  }

  let constellationHazeTexture = null;

  function getConstellationHazeTexture() {
    if (!constellationHazeTexture) {
      constellationHazeTexture = createNebulaTexture([
        "#7f9fd0",
        "#b9d0ee",
        "#5f7fae",
        "#d6e4ff"
      ]);
    }
    return constellationHazeTexture;
  }

  function addConstellationSky(group) {
    const palette = [0xcfe2ff, 0xffffff, 0xfff0d0, 0xffd6ad, 0xb9d0ff];
    const layers = [
      { count: 1600, size: 0.018, opacity: 0.55 },
      { count: 320, size: 0.032, opacity: 0.5 }
    ];

    layers.forEach((layer) => {
      const positions = new Float32Array(layer.count * 3);
      const colors = new Float32Array(layer.count * 3);

      for (let i = 0; i < layer.count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 2] = -2.6 + Math.random() * 2.2;

        const tint = new THREE.Color(
          palette[Math.floor(Math.random() * palette.length)]
        );
        const brightness = 0.18 + Math.random() * 0.55;
        colors[i * 3] = tint.r * brightness;
        colors[i * 3 + 1] = tint.g * brightness;
        colors[i * 3 + 2] = tint.b * brightness;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      group.add(
        new THREE.Points(
          geometry,
          new THREE.PointsMaterial({
            map: starSprite,
            size: layer.size,
            sizeAttenuation: true,
            vertexColors: true,
            transparent: true,
            opacity: layer.opacity,
            depthWrite: false,
            blending: THREE.AdditiveBlending
          })
        )
      );
    });
  }

  function orientConstellation(group) {
    const direction = camera.position.clone().sub(controls.target).normalize();
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
  }

  function buildConstellationScene(config) {
    const group = new THREE.Group();

    const haze = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getConstellationHazeTexture(),
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    haze.scale.set(10, 8, 1);
    haze.position.set(0, -0.3, -3.5);
    group.add(haze);

    const positions = new Float32Array(config.lines.length * 6);
    config.lines.forEach((line, index) => {
      positions[index * 6] = line[0];
      positions[index * 6 + 1] = line[1];
      positions[index * 6 + 2] = 0;
      positions[index * 6 + 3] = line[2];
      positions[index * 6 + 4] = line[3];
      positions[index * 6 + 5] = 0;
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    group.add(
      new THREE.LineSegments(
        geometry,
        new THREE.LineBasicMaterial({
          color: 0x7fa9e0,
          transparent: true,
          opacity: 0.38,
          depthWrite: false
        })
      )
    );

    const starColors = [0xcfe2ff, 0xffffff, 0xfff0d0, 0xffd6ad, 0xb9d0ff];
    const twinkles = [];

    config.stars.forEach((star, index) => {
      const color = new THREE.Color(
        starColors[(index * 3) % starColors.length]
      );

      const haloMaterial = new THREE.SpriteMaterial({
        map: getBrightStarTexture(),
        color,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Sprite(haloMaterial);
      halo.position.set(star.x, star.y, -0.01);
      halo.scale.set(star.s * 4.6, star.s * 4.6, 1);
      group.add(halo);

      twinkles.push({
        material: haloMaterial,
        phase: star.p,
        speed: 0.6 + (index % 4) * 0.22,
        base: 0.44
      });

      const coreMaterial = new THREE.SpriteMaterial({
        map: starSprite,
        color,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const core = new THREE.Sprite(coreMaterial);
      core.position.set(star.x, star.y, 0);
      core.scale.set(star.s * 1.6, star.s * 1.6, 1);
      group.add(core);
    });

    addConstellationSky(group);

    let elapsed = 0;
    const updaters = [
      (delta) => {
        elapsed += delta;
        twinkles.forEach((star) => {
          star.material.opacity =
            star.base + Math.sin(elapsed * star.speed + star.phase) * 0.08;
        });
      }
    ];

    return {
      config,
      group,
      planet: null,
      clouds: null,
      moons: [],
      systemRadius: config.systemRadius,
      labelEls: [],
      updaters
    };
  }

  function hexToRgb(hex) {
    const value = parseInt(hex.replace("#", ""), 16);
    return [
      (value >> 16) & 255,
      (value >> 8) & 255,
      value & 255
    ].join(", ");
  }

  function createEhtRingTexture(color) {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rgb = hexToRgb(color);
    const center = size / 2;

    ctx.globalCompositeOperation = "lighter";

    const halo = ctx.createRadialGradient(center, center, 70, center, center, 250);
    halo.addColorStop(0, `rgba(${rgb}, 0)`);
    halo.addColorStop(0.55, `rgba(${rgb}, 0.04)`);
    halo.addColorStop(0.68, `rgba(${rgb}, 0.16)`);
    halo.addColorStop(0.78, `rgba(${rgb}, 0.05)`);
    halo.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(center, center, 250, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 180; i++) {
      const angle = (i / 180) * Math.PI * 2;
      const brightness = 0.22 + 0.78 * Math.pow((Math.sin(angle - 1.1) + 1) / 2, 1.6);
      ctx.beginPath();
      ctx.arc(center, center, 168, angle, angle + 0.055);
      ctx.strokeStyle = `rgba(${rgb}, ${0.04 + 0.16 * brightness})`;
      ctx.lineWidth = 36 + 16 * brightness;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(center, center, 158, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${rgb}, 0.5)`;
    ctx.lineWidth = 6;
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function createAccretionDiskTexture(color) {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rgb = hexToRgb(color);
    const center = size / 2;

    ctx.translate(center, center);
    ctx.globalCompositeOperation = "lighter";

    const gradient = ctx.createRadialGradient(0, 0, 120, 0, 0, 500);
    gradient.addColorStop(0, `rgba(${rgb}, 0)`);
    gradient.addColorStop(0.26, `rgba(${rgb}, 0.12)`);
    gradient.addColorStop(0.42, `rgba(${rgb}, 0.6)`);
    gradient.addColorStop(0.58, `rgba(${rgb}, 0.26)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, 500, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 900; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 150 + Math.random() * 320;
      ctx.beginPath();
      ctx.arc(0, 0, radius, angle, angle + 0.015 + Math.random() * 0.06);
      ctx.strokeStyle = `rgba(255, 244, 226, ${0.02 + Math.random() * 0.09})`;
      ctx.lineWidth = 0.8 + Math.random() * 2.4;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 178, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${rgb}, 0.55)`;
    ctx.lineWidth = 4;
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function createBlackHoleGlowTexture(color) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rgb = hexToRgb(color);
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, `rgba(${rgb}, 0.55)`);
    gradient.addColorStop(0.3, `rgba(${rgb}, 0.18)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function buildBlackHoleScene(config) {
    const group = new THREE.Group();
    const ringColor = new THREE.Color(config.ringColor);

    const hole = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    group.add(hole);

    const rim = new THREE.Mesh(
      new THREE.SphereGeometry(1.018, 64, 64),
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: ringColor } },
        vertexShader: `
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalView = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            float rim = pow(1.0 - abs(dot(vNormalView, vViewDir)), 3.0);
            gl_FragColor = vec4(uColor, rim * 0.85);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide
      })
    );
    group.add(rim);

    const ringSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createEhtRingTexture(config.ringColor),
        transparent: true,
        opacity: config.sceneStyle === "quiescent" ? 0.55 : 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    const ringScale = config.sceneStyle === "eht" ? 3.6 : 3.0;
    ringSprite.scale.set(ringScale, ringScale, 1);
    ringSprite.position.z = 0.02;
    group.add(ringSprite);

    const diskGroup = new THREE.Group();
    diskGroup.rotation.x =
      -Math.PI / 2 + (config.sceneStyle === "eht" ? 0.82 : 0.62);
    const disk = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshBasicMaterial({
        map: createAccretionDiskTexture(config.diskColor),
        transparent: true,
        opacity: config.sceneStyle === "quiescent" ? 0.24 : 0.82,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    diskGroup.add(disk);
    group.add(diskGroup);

    const jets = [];
    if (config.jet) {
      const jetGeometry = new THREE.CylinderGeometry(0.38, 0.04, 3.0, 24, 1, true);
      const topJet = new THREE.Mesh(
        jetGeometry,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(config.jetColor),
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      topJet.position.y = 1.55;
      group.add(topJet);
      jets.push(topJet);

      const bottomJet = new THREE.Mesh(
        jetGeometry,
        topJet.material.clone()
      );
      bottomJet.position.y = -1.55;
      bottomJet.rotation.z = Math.PI;
      group.add(bottomJet);
      jets.push(bottomJet);
    }

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createBlackHoleGlowTexture(config.ringColor),
        transparent: true,
        opacity: config.sceneStyle === "quiescent" ? 0.1 : 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    glow.scale.set(5.4, 5.4, 1);
    glow.position.z = -0.6;
    group.add(glow);

    addLocalStars(group, 150, 3.2, 6.2);

    const baseRingOpacity = config.sceneStyle === "quiescent" ? 0.55 : 0.95;
    let elapsed = 0;
    const updaters = [
      (delta) => {
        elapsed += delta;
        disk.rotation.z += delta * 0.18;
        ringSprite.material.opacity =
          baseRingOpacity + Math.sin(elapsed * 1.1) * 0.05;
        jets.forEach((jet, index) => {
          jet.material.opacity =
            0.12 + (Math.sin(elapsed * 1.6 + index * 1.7) + 1) * 0.035;
        });
      }
    ];

    return {
      config,
      group,
      planet: null,
      clouds: null,
      moons: [],
      systemRadius: config.systemRadius,
      labelEls: [],
      updaters
    };
  }

  function buildScene(config) {
    if (config.kind === "sun") return buildSunScene(config);
    if (config.kind === "nebula") return buildNebulaScene(config);
    if (config.kind === "galaxy") return buildGalaxyScene(config);
    if (config.kind === "constellation") return buildConstellationScene(config);
    if (config.kind === "blackhole") return buildBlackHoleScene(config);
    if (config.kind === "star") return buildStarScene(config);
    return buildPlanetScene(config);
  }

  function buildPlanetScene(config) {
    const group = new THREE.Group();
    group.rotation.z = THREE.MathUtils.degToRad(config.tilt);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 64),
      new THREE.MeshPhongMaterial({
        map: getTexture(config.texture),
        specular: new THREE.Color(0x1c2028),
        shininess: 8
      })
    );
    group.add(planet);

    let clouds = null;
    if (config.cloudTexture) {
      clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.012, 96, 64),
        new THREE.MeshPhongMaterial({
          map: getTexture(config.cloudTexture),
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
          shininess: 4,
          specular: new THREE.Color(0x222222)
        })
      );
      group.add(clouds);
    }

    if (config.atmosphere) {
      group.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(1.17, 96, 64),
          new THREE.ShaderMaterial({
            uniforms: { uColor: { value: new THREE.Color(0x3f8cff) } },
            vertexShader: atmosphereVertexShader,
            fragmentShader: atmosphereFragmentShader,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
          })
        )
      );
    }

    if (config.rings) {
      group.add(createRingMesh(config.rings));
    }

    const { moons, maxOrbit } = buildMoonsForGroup(config, group);
    const systemRadius = Math.max(maxOrbit, config.rings ? config.rings.outer : 0, 1.2);

    return {
      config,
      group,
      planet,
      clouds,
      moons,
      systemRadius,
      labelEls: moons.map((moon) => moon.labelEl),
      updaters: []
    };
  }

  // ---------- panel ----------
  function pad(number) {
    return String(number).padStart(2, "0");
  }

  function renderRows(rows) {
    return `<dl class="rows">${rows
      .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`)
      .join("")}</dl>`;
  }

  function renderPanel(sceneEntry) {
    const config = sceneEntry.config;
    let index = 1;
    const fileLabel =
      config.kind === "sun"
        ? "STAR FILE"
        : config.kind === "nebula"
        ? "NEBULA FILE"
        : config.kind === "galaxy"
        ? "GALAXY FILE"
        : config.kind === "constellation"
        ? "CONSTELLATION FILE"
        : config.kind === "blackhole"
        ? "BLACK HOLE FILE"
        : config.kind === "star"
        ? "STAR FILE"
        : "PLANET FILE";

    let html = `<div class="panel-head">
      <p class="kicker">${fileLabel} · ${config.num}</p>
      <h2>${config.name} <em>${config.en}</em></h2>
      <p class="sub">${config.desc}</p>
    </div>`;

    if (config.kind === "constellation" && config.zodiacSymbol) {
      html += `<div class="zodiac-badge">
        <span class="zodiac-glyph">${config.zodiacSymbol}</span>
        <div class="zodiac-meta">
          <strong>黄道十二宫</strong>
          <em>${config.name}${config.zodiacDates ? ` · ${config.zodiacDates}` : ""}</em>
        </div>
      </div>`;
    }

    if (config.photo) {
      html += `<figure class="star-photo">
        <img src="/static/${config.photo}" alt="${config.name} 真实影像" loading="lazy" />
        <figcaption>${config.photoCredit || "真实天文影像"}</figcaption>
      </figure>`;
    }

    config.sections.forEach((section) => {
      html += `<section class="block"><h3><i>${pad(index++)}</i>${section.title}</h3>${renderRows(section.rows)}</section>`;
    });

    if (!config.hideMoonSection) {
      const systemLabel = config.systemLabel || "卫星系统";
      let countText;

      if (config.systemLabel) {
        countText = `${config.moonTotal} 颗行星`;
      } else {
        countText = config.moonTotal === 0 ? "无天然卫星" : `${config.moonTotal} 颗卫星`;
      }

      html += `<section class="block"><h3><i>${pad(index++)}</i>${systemLabel} <span class="count">${countText}</span></h3>`;

      if (config.moons.length > 0) {
        html += `<p class="tip">${config.systemTip || "点击卫星名称或画面中的标注，即可聚焦观察。"}</p>`;
        html += `<div class="moon-list">${config.moons
          .map((moon) => `<button class="moon-chip" data-moon="${moon.id}">${moon.name}<em>${moon.en}</em></button>`)
          .join("")}</div>`;

        if (!config.systemLabel && config.moons.length < config.moonTotal) {
          html += `<p class="tip">仅展示主要卫星（${config.moons.length} / ${config.moonTotal}）。</p>`;
        }
      } else {
        html += `<p class="tip">这是一颗没有天然卫星的行星。</p>`;
      }

      html += `</section>`;
    }

    if (config.disasters) {
      html += `<section class="block"><h3><i>${pad(index++)}</i>历史灾难 <span class="count">${config.disasters.length} 次重大事件</span></h3><ol class="timeline">`;
      config.disasters.forEach((disaster) => {
        html += `<li><span class="when">${disaster.when}</span><strong>${disaster.title}</strong><p>${disaster.text}</p></li>`;
      });
      html += `</ol></section>`;
    }

    html += `<p class="footnote">数值为常用平均值或近似值，不同来源可能有差异。</p>`;
    if (config.credit) {
      html += `<p class="footnote">${config.credit}</p>`;
    }
    panelBody.innerHTML = html;

    panelBody.querySelectorAll(".moon-chip").forEach((button) => {
      button.addEventListener("click", () => {
        const moon = sceneEntry.moons.find((item) => item.id === button.dataset.moon);
        if (moon) focusMoon(moon);
      });
    });
  }

  function renderMoonPanel(moon) {
    if (!currentScene) return;

    const parent = currentScene.config;
    const detail = MOON_DETAILS[moon.id] || {
      desc: `${moon.name} 是 ${parent.name} 的一颗天然卫星。`,
      sections: []
    };
    const moonIndex = parent.moons.findIndex((item) => item.id === moon.id) + 1;
    const num = detail.num || `M-${pad(moonIndex)}`;
    let index = 1;

    let html = `<div class="panel-head">
      <p class="kicker">MOON FILE · ${parent.name} 卫星 · ${num}</p>
      <h2>${moon.name} <em>${moon.en}</em></h2>
      <p class="sub">${detail.desc}</p>
      <button type="button" class="moon-back" data-planet="${parent.id}">← 返回 ${parent.name}</button>
    </div>`;

    detail.sections.forEach((section) => {
      html += `<section class="block"><h3><i>${pad(index++)}</i>${section.title}</h3>${renderRows(section.rows)}</section>`;
    });

    if (parent.moons.length > 1) {
      html += `<section class="block"><h3><i>${pad(index++)}</i>同一卫星系统 <span class="count">${parent.moons.length} 颗主要卫星</span></h3>`;
      html += `<p class="tip">点击其他卫星，可以直接查看它的资料并聚焦观察。</p>`;
      html += `<div class="moon-list">${parent.moons
        .map(
          (item) =>
            `<button class="moon-chip" data-moon="${item.id}">${item.name}<em>${item.en}</em></button>`
        )
        .join("")}</div></section>`;
    }

    html += `<p class="footnote">数值为常用平均值或近似值，不同来源可能有差异。</p>`;
    if (detail.credit) {
      html += `<p class="footnote">${detail.credit}</p>`;
    }

    panelBody.innerHTML = html;
    panelBody.scrollTop = 0;

    panelBody.querySelectorAll(".moon-chip").forEach((button) => {
      button.addEventListener("click", () => {
        const target = currentScene.moons.find((item) => item.id === button.dataset.moon);
        if (target) focusMoon(target);
      });
    });

    panelBody.querySelector(".moon-back").addEventListener("click", () => {
      selectPlanet(parent.id);
    });
  }

  // ---------- exploration progress ----------
  let explorationProgress = {
    level: 1,
    level_name: "太阳系探索者",
    passed_sets: 0,
    sets_per_level: 5,
    set_size: 10,
    pass_score: 7,
    max_level: 3,
    universe_unlocked: false,
    admin_unlocked: false
  };
  const DEEP_SKY_IDS = new Set([...NEBULAE, ...GALAXIES].map((item) => item.id));

  function applyUniverseGating(unlocked) {
    dockScroll.querySelectorAll(".planet-btn").forEach((button) => {
      if (DEEP_SKY_IDS.has(button.dataset.id)) {
        button.classList.toggle("hidden", !unlocked);
      }
    });
    dockScroll.querySelectorAll(".dock-sep").forEach((separator) => {
      separator.classList.toggle("hidden", !unlocked);
    });
    if (blackholeButton) blackholeButton.classList.toggle("hidden", !unlocked);
    if (starButton) starButton.classList.toggle("hidden", !unlocked);
    constellationToggle.classList.toggle("hidden", !unlocked);
    unknownUniverseToggle.classList.toggle("hidden", !unlocked);
  }

  function applyProgress(progress) {
    explorationProgress = { ...explorationProgress, ...progress };
    const level = explorationProgress.level || 1;
    const maxLevel = explorationProgress.max_level || 3;
    const setsPerLevel = explorationProgress.sets_per_level || 5;
    const passedSets = explorationProgress.passed_sets || 0;
    const unlocked = Boolean(explorationProgress.universe_unlocked);

    levelName.textContent = `Lv.${level} ${explorationProgress.level_name || ""}`;
    levelFill.style.width =
      level >= maxLevel
        ? "100%"
        : `${Math.min(100, (passedSets / setsPerLevel) * 100)}%`;

    if (unlocked) {
      levelProgress.textContent = explorationProgress.admin_unlocked
        ? "密钥已解锁 · 全部宇宙内容可见"
        : "最高等级已达成 · 未知宇宙已解锁";
    } else {
      levelProgress.textContent =
        `已通过 ${passedSets}/${setsPerLevel} 套 · 每套 ${explorationProgress.set_size || 10} 分，答对 7 分（70%）通过`;
    }

    if (adminUnlockBtn) {
      adminUnlockBtn.textContent = explorationProgress.admin_unlocked ? "已解锁" : "密钥";
      adminUnlockBtn.disabled = Boolean(explorationProgress.admin_unlocked);
    }
    applyUniverseGating(unlocked);
  }

  async function loadProgress() {
    try {
      const response = await fetch("/api/progress");
      if (!response.ok) return;
      const data = await response.json();
      applyProgress(data);
    } catch (error) {
      // 进度加载失败时保持初始等级，不阻断太阳系浏览。
    }
  }

  function openAdminModal() {
    adminModal.classList.remove("hidden");
    adminError.classList.add("hidden");
    adminError.textContent = "";
    adminPassword.value = "";
    setTimeout(() => adminPassword.focus(), 40);
  }

  function closeAdminModal() {
    adminModal.classList.add("hidden");
  }

  adminUnlockBtn.addEventListener("click", () => {
    if (explorationProgress.admin_unlocked) return;
    openAdminModal();
  });
  adminClose.addEventListener("click", closeAdminModal);

  adminForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = adminPassword.value.trim();
    if (!password) {
      adminError.textContent = "请输入密钥";
      adminError.classList.remove("hidden");
      return;
    }

    adminSubmit.disabled = true;
    adminSubmit.textContent = "正在验证…";
    adminError.classList.add("hidden");

    try {
      const response = await fetch("/api/auth/admin-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "密钥错误");
      }

      applyProgress(data);
      closeAdminModal();
    } catch (error) {
      adminError.textContent = error.message || "密钥错误";
      adminError.classList.remove("hidden");
      adminPassword.select();
    } finally {
      adminSubmit.disabled = false;
      adminSubmit.textContent = "解锁全部内容";
    }
  });

  // ---------- dock ----------
  function buildDockButton(item) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "planet-btn";
    button.dataset.id = item.id;

    const orbStyle = item.thumbStyle
      ? item.thumbStyle
      : `background-image:url('/static/textures/${item.texture}')`;

    button.innerHTML = `<span class="orb" style="${orbStyle}"></span><span>${item.dockName || item.name}</span>`;
    button.addEventListener("click", () => selectPlanet(item.id));
    dockScroll.appendChild(button);
  }

  function buildDock() {
    [SUN, ...PLANETS].forEach(buildDockButton);

    const planetSeparator = document.createElement("span");
    planetSeparator.className = "dock-sep";
    dockScroll.appendChild(planetSeparator);

    NEBULAE.forEach(buildDockButton);

    const galaxySeparator = document.createElement("span");
    galaxySeparator.className = "dock-sep";
    dockScroll.appendChild(galaxySeparator);

    GALAXIES.forEach(buildDockButton);

    blackholeButton = document.createElement("button");
    blackholeButton.type = "button";
    blackholeButton.id = "blackhole-entry";
    blackholeButton.className = "planet-btn";
    blackholeButton.title = "打开黑洞库（11 个代表性黑洞）";
    blackholeButton.innerHTML =
      '<span class="orb" style="background: radial-gradient(circle, #000 38%, #000 42%, rgba(255,176,102,.9) 48%, #ff7a2f 55%, rgba(255,122,47,.15) 66%, #05070d 100%)"></span><span>黑洞库</span>';
    blackholeButton.addEventListener("click", openBlackHolePicker);
    dock.appendChild(blackholeButton);

    starButton = document.createElement("button");
    starButton.type = "button";
    starButton.id = "star-entry";
    starButton.className = "planet-btn";
    starButton.title = "打开恒星库（20 颗著名恒星）";
    starButton.innerHTML =
      '<span class="orb" style="background: radial-gradient(circle, #fff 0%, #ffe9a8 34%, rgba(255,200,90,.45) 58%, #05070d 100%)"></span><span>恒星库</span>';
    starButton.addEventListener("click", openStarPicker);
    dock.appendChild(starButton);
  }

  function updateDock(activeId) {
    dock.querySelectorAll(".planet-btn").forEach((button) => {
      button.classList.toggle("active", button.dataset.id === activeId);
    });

    if (blackholeButton) {
      blackholeButton.classList.toggle("active", activeId.startsWith("bh-"));
    }

    if (starButton) {
      starButton.classList.toggle("active", activeId.startsWith("star-"));
    }
  }

  let blackholeButton = null;
  let starButton = null;
  let blackholePickerBuilt = false;
  let starPickerBuilt = false;
  let constellationPickerBuilt = false;

  function buildConstellationPicker() {
    if (constellationPickerBuilt) return;

    CONSTELLATION_OBJECTS.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "con-item";
      button.dataset.id = item.id;
      button.dataset.zodiac = item.zodiac ? "1" : "0";
      button.dataset.search = `${item.name} ${item.en} ${item.la} ${item.abbr}`.toLowerCase();
      button.innerHTML = `<svg viewBox="0 0 64 44" aria-hidden="true"><path d="${item.preview}"/></svg><span>${item.name}</span><em>${item.en} · ${item.abbr}</em>`;
      button.addEventListener("click", () => {
        selectPlanet(item.id);
        closeConstellationPicker();
      });
      constellationGrid.appendChild(button);
    });

    constellationPickerBuilt = true;
  }

  function updateConstellationActive() {
    constellationGrid.querySelectorAll(".con-item").forEach((button) => {
      button.classList.toggle(
        "active",
        Boolean(currentScene) && currentScene.config.id === button.dataset.id
      );
    });
  }

  function updateZodiacHud(config) {
    if (config.kind === "constellation" && config.zodiacSymbol) {
      zodiacHud.classList.remove("hidden");
      zodiacHudGlyph.textContent = config.zodiacSymbol;
      zodiacHudName.textContent =
        `${config.name}${config.zodiacDates ? ` · ${config.zodiacDates}` : ""}`;
    } else {
      zodiacHud.classList.add("hidden");
    }
  }

  function applyConstellationFilter() {
    const query = constellationSearch.value.trim().toLowerCase();
    const activeTab = constellationPicker.querySelector(".con-tabs button.active");
    const tab = activeTab ? activeTab.dataset.tab : "all";

    constellationGrid.querySelectorAll(".con-item").forEach((button) => {
      const tabMatch = tab === "all" || button.dataset.zodiac === "1";
      const queryMatch = !query || button.dataset.search.includes(query);
      button.style.display = tabMatch && queryMatch ? "flex" : "none";
    });

    updateConstellationActive();
  }

  function openConstellationPicker() {
    buildConstellationPicker();
    constellationPicker.classList.remove("hidden");
    constellationSearch.value = "";
    constellationTabs.forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === "all");
    });
    applyConstellationFilter();

    const active = constellationGrid.querySelector(".con-item.active");
    if (active) active.scrollIntoView({ block: "nearest" });

    setTimeout(() => constellationSearch.focus(), 40);
  }

  function closeConstellationPicker() {
    constellationPicker.classList.add("hidden");
  }

  constellationClose.addEventListener("click", closeConstellationPicker);
  constellationToggle.addEventListener("click", openConstellationPicker);
  constellationSearch.addEventListener("input", applyConstellationFilter);
  constellationTabs.forEach((button) => {
    button.addEventListener("click", () => {
      constellationTabs.forEach((item) => {
        item.classList.toggle("active", item === button);
      });
      applyConstellationFilter();
    });
  });

  function buildBlackHolePicker() {
    if (blackholePickerBuilt) return;

    BLACK_HOLES.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bh-item";
      button.dataset.id = item.id;
      button.dataset.type = item.type;
      button.dataset.search =
        `${item.name} ${item.en} ${item.typeLabel}`.toLowerCase();
      button.innerHTML = `<span class="bh-orb"></span>
        <div>
          <strong>${item.name}</strong>
          <em>${item.typeLabel} · ${item.massShort}</em>
          <small>${item.hostShort}</small>
        </div>`;
      button.addEventListener("click", () => {
        selectPlanet(item.id);
        closeBlackHolePicker();
      });
      blackholeGrid.appendChild(button);
    });

    blackholePickerBuilt = true;
  }

  function updateBlackHoleActive() {
    blackholeGrid.querySelectorAll(".bh-item").forEach((button) => {
      button.classList.toggle(
        "active",
        Boolean(currentScene) && currentScene.config.id === button.dataset.id
      );
    });
  }

  function applyBlackHoleFilter() {
    const query = blackholeSearch.value.trim().toLowerCase();
    const activeTab = blackholePicker.querySelector(".bh-tabs button.active");
    const tab = activeTab ? activeTab.dataset.tab : "all";

    blackholeGrid.querySelectorAll(".bh-item").forEach((button) => {
      const tabMatch = tab === "all" || button.dataset.type === tab;
      const queryMatch = !query || button.dataset.search.includes(query);
      button.style.display = tabMatch && queryMatch ? "flex" : "none";
    });

    updateBlackHoleActive();
  }

  function openBlackHolePicker() {
    buildBlackHolePicker();
    blackholePicker.classList.remove("hidden");
    blackholeSearch.value = "";
    blackholeTabs.forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === "all");
    });
    applyBlackHoleFilter();

    const active = blackholeGrid.querySelector(".bh-item.active");
    if (active) active.scrollIntoView({ block: "nearest" });

    setTimeout(() => blackholeSearch.focus(), 40);
  }

  function closeBlackHolePicker() {
    blackholePicker.classList.add("hidden");
  }

  blackholeClose.addEventListener("click", closeBlackHolePicker);
  blackholeSearch.addEventListener("input", applyBlackHoleFilter);
  blackholeTabs.forEach((button) => {
    button.addEventListener("click", () => {
      blackholeTabs.forEach((item) => {
        item.classList.toggle("active", item === button);
      });
      applyBlackHoleFilter();
    });
  });

  function buildStarPicker() {
    if (starPickerBuilt) return;

    STAR_CATALOG.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "star-item";
      button.dataset.id = item.id;
      button.dataset.category = item.category;
      if (item.linkObjectId) button.dataset.link = item.linkObjectId;
      button.dataset.search =
        `${item.name} ${item.en} ${item.spectral || ""} ${item.typeLabel || ""}`.toLowerCase();
      button.innerHTML = `<span class="star-thumb"><img src="/static/${item.photo}" alt="${item.name}" loading="lazy" /></span>
        <span class="star-meta">
          <strong>${item.name}</strong>
          <em>${item.spectral || item.typeLabel} · ${item.distance}</em>
          <small>${item.categoryLabel}</small>
        </span>`;
      button.addEventListener("click", () => {
        selectPlanet(item.linkObjectId || item.id);
        closeStarPicker();
      });
      starGrid.appendChild(button);
    });

    starPickerBuilt = true;
  }

  function updateStarActive() {
    const currentId = currentScene ? currentScene.config.id : null;
    starGrid.querySelectorAll(".star-item").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.id === currentId || button.dataset.link === currentId
      );
    });
  }

  function applyStarFilter() {
    const query = starSearch.value.trim().toLowerCase();
    const activeTab = starPicker.querySelector(".star-tabs button.active");
    const tab = activeTab ? activeTab.dataset.tab : "all";

    starGrid.querySelectorAll(".star-item").forEach((button) => {
      const tabMatch = tab === "all" || button.dataset.category === tab;
      const queryMatch = !query || button.dataset.search.includes(query);
      button.style.display = tabMatch && queryMatch ? "flex" : "none";
    });

    updateStarActive();
  }

  function openStarPicker() {
    buildStarPicker();
    starPicker.classList.remove("hidden");
    starSearch.value = "";
    starTabs.forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === "all");
    });
    applyStarFilter();

    const active = starGrid.querySelector(".star-item.active");
    if (active) active.scrollIntoView({ block: "nearest" });

    setTimeout(() => starSearch.focus(), 40);
  }

  function closeStarPicker() {
    starPicker.classList.add("hidden");
  }

  starClose.addEventListener("click", closeStarPicker);
  starSearch.addEventListener("input", applyStarFilter);
  starTabs.forEach((button) => {
    button.addEventListener("click", () => {
      starTabs.forEach((item) => {
        item.classList.toggle("active", item === button);
      });
      applyStarFilter();
    });
  });

  let unknownPickerBuilt = false;
  const UNKNOWN_GROUPS = [
    { key: "nebula", label: "星云", items: NEBULAE },
    { key: "galaxy", label: "星系", items: GALAXIES },
    { key: "blackhole", label: "黑洞", items: BLACK_HOLES },
    { key: "star", label: "恒星", items: STAR_CATALOG },
    { key: "constellation", label: "星座", items: CONSTELLATION_OBJECTS }
  ];

  function unknownThumb(group, item) {
    if (group === "nebula" || group === "galaxy") {
      return `<span class="unknown-thumb" style="${item.thumbStyle || ""}"></span>`;
    }
    if (group === "star") {
      return `<span class="unknown-thumb"><img src="/static/${item.photo}" alt="${item.name}" loading="lazy" /></span>`;
    }
    if (group === "constellation") {
      return `<span class="unknown-thumb"><svg viewBox="0 0 64 44" aria-hidden="true"><path d="${item.preview}"/></svg></span>`;
    }
    return `<span class="unknown-thumb" style="background: radial-gradient(circle, #000 30%, #000 38%, ${item.ringColor || "#ff9a4d"} 46%, ${item.diskColor || "#ff6b2f"} 58%, #05070d 100%)"></span>`;
  }

  function unknownMeta(group, item) {
    if (group === "star") return `${item.spectral} · ${item.distance}`;
    if (group === "constellation") return `${item.en} · ${item.abbr}`;
    if (group === "blackhole") return `${item.typeLabel} · ${item.massShort}`;
    return `${item.typeLabel || item.kind || ""} · ${item.distance || ""}`.replace(/ · $/, "");
  }

  function buildUnknownPicker() {
    if (unknownPickerBuilt) return;

    UNKNOWN_GROUPS.forEach((group) => {
      group.items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "unknown-item";
        button.dataset.group = group.key;
        button.innerHTML = `${unknownThumb(group.key, item)}
          <span class="unknown-meta">
            <strong>${item.name}</strong>
            <em>${unknownMeta(group.key, item)}</em>
          </span>`;
        button.addEventListener("click", () => {
          selectPlanet(item.id);
          closeUnknownPicker();
        });
        unknownGrid.appendChild(button);
      });
    });

    unknownPickerBuilt = true;
  }

  function applyUnknownTab(tab) {
    unknownGrid.querySelectorAll(".unknown-item").forEach((button) => {
      button.classList.toggle("hidden", button.dataset.group !== tab);
    });
    unknownTabs.forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === tab);
    });
  }

  function openUnknownPicker() {
    if (!explorationProgress.universe_unlocked) return;
    buildUnknownPicker();
    unknownPicker.classList.remove("hidden");
    applyUnknownTab("nebula");
  }

  function closeUnknownPicker() {
    unknownPicker.classList.add("hidden");
  }

  unknownUniverseToggle.addEventListener("click", openUnknownPicker);
  unknownClose.addEventListener("click", closeUnknownPicker);
  unknownTabs.forEach((button) => {
    button.addEventListener("click", () => applyUnknownTab(button.dataset.tab));
  });

  function renderMoonDock(sceneEntry) {
    moonDock.innerHTML = "";
    moonDock.scrollLeft = 0;

    if (sceneEntry.config.hideMoonDock || sceneEntry.moons.length === 0) {
      moonDock.classList.remove("visible");
      return;
    }

    sceneEntry.moons.forEach((moon) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "moon-pick";
      button.dataset.moon = moon.id;
      button.innerHTML = `<span class="orb" style="background-image:url('/static/textures/${moon.texture}')"></span><span>${moon.name}</span>`;
      button.addEventListener("click", () => focusMoon(moon));
      moonDock.appendChild(button);
    });

    moonDock.classList.add("visible");
  }

  // ---------- state ----------
  const sceneCache = new Map();
  let currentScene = null;
  let focusMoonRef = null;
  let pointerStart = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const prevFocusPosition = new THREE.Vector3();
  const moonWorld = new THREE.Vector3();
  const tempVector = new THREE.Vector3();
  const tempVector2 = new THREE.Vector3();
  const cameraForward = new THREE.Vector3();

  function setMoonUI(moon) {
    panel.querySelectorAll(".moon-chip").forEach((button) => {
      button.classList.toggle("active", Boolean(moon) && button.dataset.moon === moon.id);
    });

    moonDock.querySelectorAll(".moon-pick").forEach((button) => {
      button.classList.toggle("active", Boolean(moon) && button.dataset.moon === moon.id);
    });

    if (!currentScene) return;

    currentScene.labelEls.forEach((label) => label.classList.remove("active"));
    if (moon) moon.labelEl.classList.add("active");
  }

  const cameraDirection = new THREE.Vector3(0, 0.49, 1).normalize();
  const tweenTarget = new THREE.Vector3();
  let cameraTween = null;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function startCameraTween(moon, toDistance, duration, minDistanceAfter) {
    let direction = camera.position.clone().sub(controls.target);
    if (direction.lengthSq() < 1e-6) direction.copy(cameraDirection);
    direction.normalize();

    cameraTween = {
      moon,
      fromTarget: controls.target.clone(),
      fromDistance: camera.position.distanceTo(controls.target),
      toDistance,
      direction,
      elapsed: 0,
      duration: duration || 0.85,
      minDistanceAfter: minDistanceAfter || null
    };
  }

  function cancelCameraTween() {
    if (cameraTween && cameraTween.moon === null && cameraTween.minDistanceAfter !== null) {
      controls.minDistance = cameraTween.minDistanceAfter;
    }
    cameraTween = null;
  }

  function focusPlanet(refit) {
    const hadMoonPanel = Boolean(focusMoonRef);
    focusMoonRef = null;
    setMoonUI(null);

    if (hadMoonPanel && currentScene) {
      renderPanel(currentScene);
      panelBody.scrollTop = 0;
    }

    if (refit) {
      controls.minDistance = 0.04;
      startCameraTween(null, computeFitDistance(), 0.8, 1.55);
      return;
    }

    cameraTween = null;
    controls.minDistance = 1.55;
    controls.target.set(0, 0, 0);
    if (camera.position.length() < 1.65) camera.position.setLength(1.8);
    controls.update();
  }

  function focusMoon(moon) {
    if (moon.linkPlanetId) {
      selectPlanet(moon.linkPlanetId);
      return;
    }

    focusMoonRef = moon;
    moon.mesh.updateWorldMatrix(true, false);
    moon.mesh.getWorldPosition(prevFocusPosition);
    const radius = moon.radius || moon.size;
    controls.minDistance = Math.max(0.04, radius * 1.35);
    renderMoonPanel(moon);
    setMoonUI(moon);
    startCameraTween(moon, radius * 4, 0.9);
    controls.update();
  }

  function calculateFitDistance(freeWidth, height) {
    const systemRadius = currentScene ? currentScene.systemRadius : 2.3;
    const tilt = currentScene ? Math.abs(currentScene.config.tilt) : 0;
    const tanHalfVertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const tanHalfHorizontal = tanHalfVertical * (window.innerWidth / height);

    // Uranus orbits almost perpendicular to the screen, so cap its width too.
    const targetRadiusPx =
      tilt > 60
        ? Math.min(freeWidth * 0.46, height * 0.32)
        : freeWidth * 0.46;

    const distanceForSystem =
      (systemRadius * window.innerWidth) / (2 * targetRadiusPx * tanHalfHorizontal);

    const usableHeight = height - 108;
    const verticalFraction = Math.min(0.95, (usableHeight * 0.46) / (height / 2));
    const distanceForPlanet =
      1 / Math.sin(Math.atan(tanHalfVertical * verticalFraction));

    return Math.max(distanceForSystem, distanceForPlanet);
  }

  function computeFitDistance() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    let freeWidth = width;

    if (width > 700) {
      const panelRight = panel.offsetLeft + panel.offsetWidth;
      freeWidth = width - panelRight - 24;
    }

    return calculateFitDistance(freeWidth, height);
  }

  function layoutScene() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    renderer.setSize(width, height);
    camera.aspect = width / height;

    let freeWidth = width;

    if (width > 700) {
      const panelRight = panel.offsetLeft + panel.offsetWidth;
      freeWidth = width - panelRight - 24;
      camera.setViewOffset(width, height, -panelRight / 2, 0, width, height);
    } else {
      camera.clearViewOffset();
    }

    const direction = camera.position.clone().sub(controls.target);
    if (direction.lengthSq() < 1e-6) direction.copy(cameraDirection);
    direction.normalize();

    let distance;

    if (focusMoonRef) {
      const wasTweening = Boolean(cameraTween);
      cancelCameraTween();
      focusMoonRef.mesh.updateWorldMatrix(true, false);
      focusMoonRef.mesh.getWorldPosition(controls.target);

      const currentDistance = camera.position.distanceTo(controls.target);
      distance = wasTweening ? focusMoonRef.size * 4 : currentDistance;
      distance = Math.max(focusMoonRef.size * 1.4, distance);
      controls.minDistance = Math.max(0.04, focusMoonRef.size * 1.35);
    } else {
      cancelCameraTween();
      controls.minDistance = 1.55;
      controls.target.set(0, 0, 0);
      distance = calculateFitDistance(freeWidth, height);
    }

    camera.position.copy(controls.target).addScaledVector(direction, distance);
    camera.updateProjectionMatrix();
  }

  // ---------- labels ----------
  function updateLabels() {
    if (!currentScene) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.getWorldDirection(cameraForward);

    currentScene.moons.forEach((moon) => {
      moon.mesh.getWorldPosition(moonWorld);

      tempVector.copy(moonWorld).sub(camera.position);
      if (tempVector.dot(cameraForward) <= 0) {
        moon.labelEl.style.display = "none";
        return;
      }

      const lengthSq = tempVector.lengthSq();
      const t = -camera.position.dot(tempVector) / lengthSq;
      let occluded = false;

      if (t > 0 && t < 1) {
        tempVector2.copy(camera.position).addScaledVector(tempVector, t);
        occluded = tempVector2.lengthSq() < 0.96;
      }

      if (occluded) {
        moon.labelEl.style.display = "none";
        return;
      }

      const projected = tempVector2.copy(moonWorld).project(camera);
      if (projected.z > 1) {
        moon.labelEl.style.display = "none";
        return;
      }

      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;

      moon.labelEl.style.display = "block";
      moon.labelEl.style.transform = `translate(-50%, -100%) translate(${x}px, ${y - 12}px)`;
    });
  }

  // ---------- planet switching ----------
  function selectPlanet(id) {
    const config = OBJECTS.find((item) => item.id === id);
    if (!config) return;

    if (currentScene && currentScene.config.id === id) {
      focusPlanet(true);
      return;
    }

    if (currentScene) {
      scene.remove(currentScene.group);
      currentScene.labelEls.forEach((label) => {
        label.style.display = "none";
        label.classList.remove("active");
      });
    }

    let entry = sceneCache.get(id);
    if (!entry) {
      entry = buildScene(config);
      sceneCache.set(id, entry);
    }

    currentScene = entry;
    focusMoonRef = null;
    cameraTween = null;
    sunPointLight.visible = config.kind === "sun";
    scene.add(entry.group);

    controls.target.set(0, 0, 0);
    controls.minDistance = config.kind === "nebula" || config.kind === "galaxy" ? 1.2 : 1.55;

    renderPanel(entry);
    renderMoonDock(entry);
    updateDock(id);
    updateDaylightButton(config);
    constellationToggle.classList.toggle("active", config.kind === "constellation");
    constellationToggle.innerHTML =
      config.kind === "constellation"
        ? `星座图鉴<em>${config.name}</em>`
        : "星座图鉴<em>全部 88 个</em>";
    updateZodiacHud(config);
    panelBody.scrollTop = 0;

    layoutScene();
    if (config.kind === "constellation") {
      orientConstellation(entry.group);
    }
    updateConstellationActive();
    updateBlackHoleActive();
    updateStarActive();
    controls.update();
  }

  // ---------- pointer interaction ----------
  renderer.domElement.addEventListener("pointerdown", (event) => {
    cancelCameraTween();
    pointerStart = { x: event.clientX, y: event.clientY };
  });

  renderer.domElement.addEventListener(
    "wheel",
    () => {
      cancelCameraTween();
    },
    { passive: true }
  );

  renderer.domElement.addEventListener("pointerup", (event) => {
    if (!pointerStart) return;

    const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
    pointerStart = null;
    if (moved > 6 || !currentScene) return;

    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [];
    if (currentScene.planet) targets.push(currentScene.planet);
    currentScene.moons.forEach((moon) => targets.push(moon.mesh));
    if (targets.length === 0) return;

    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length === 0) return;

    if (hits[0].object === currentScene.planet) {
      focusPlanet(true);
      return;
    }

    const moon = currentScene.moons.find((item) => item.mesh === hits[0].object);
    if (moon) focusMoon(moon);
  });

  window.addEventListener("resize", layoutScene);

  // ---------- animation ----------
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    if (currentScene) {
      if (currentScene.planet) {
        currentScene.planet.rotation.y += delta * currentScene.config.spin;
      }

      if (currentScene.clouds) {
        currentScene.clouds.rotation.y += delta * currentScene.config.spin * 1.15;
      }

      currentScene.moons.forEach((moon) => {
        moon.pivot.rotation.y += delta * moon.speed;
      });

      if (currentScene.updaters) {
        currentScene.updaters.forEach((update) => update(delta));
      }

      if (cameraTween) {
        cameraTween.elapsed += delta;
        const progress = Math.min(1, cameraTween.elapsed / cameraTween.duration);
        const eased = easeInOutCubic(progress);

        if (cameraTween.moon) {
          cameraTween.moon.mesh.updateWorldMatrix(true, false);
          cameraTween.moon.mesh.getWorldPosition(tweenTarget);
        } else {
          tweenTarget.set(0, 0, 0);
        }

        controls.target.lerpVectors(cameraTween.fromTarget, tweenTarget, eased);
        const distance =
          cameraTween.fromDistance +
          (cameraTween.toDistance - cameraTween.fromDistance) * eased;
        camera.position.copy(controls.target).addScaledVector(cameraTween.direction, distance);

        if (progress >= 1) {
          if (cameraTween.moon) prevFocusPosition.copy(tweenTarget);
          if (cameraTween.minDistanceAfter !== null) {
            controls.minDistance = cameraTween.minDistanceAfter;
          }
          cameraTween = null;
        }
      } else if (focusMoonRef) {
        focusMoonRef.mesh.updateWorldMatrix(true, false);
        focusMoonRef.mesh.getWorldPosition(moonWorld);

        const shiftX = moonWorld.x - prevFocusPosition.x;
        const shiftY = moonWorld.y - prevFocusPosition.y;
        const shiftZ = moonWorld.z - prevFocusPosition.z;

        controls.target.x += shiftX;
        controls.target.y += shiftY;
        controls.target.z += shiftZ;
        camera.position.x += shiftX;
        camera.position.y += shiftY;
        camera.position.z += shiftZ;

        prevFocusPosition.copy(moonWorld);
      }

      updateLabels();
    }

    starGroup.rotation.y += delta * 0.0016;

    controls.update();
    renderer.render(scene, camera);
  }

  // ---------- daylight module ----------
  const PLANET_DAYLIGHT = {
    mercury: {
      solarDay: 4222.6,
      siderealDay: 1407.6,
      tilt: 0.034,
      period: 87.97,
      note: "约 175.9 个地球日"
    },
    venus: {
      solarDay: 2802.0,
      siderealDay: 5832.5,
      tilt: 177.4,
      period: 224.7,
      note: "约 116.8 个地球日（逆向自转）"
    },
    earth: {
      solarDay: 24.0,
      siderealDay: 23.934,
      tilt: 23.44,
      period: 365.256,
      note: "标准 24 小时"
    },
    mars: {
      solarDay: 24.6597,
      siderealDay: 24.623,
      tilt: 25.19,
      period: 686.98,
      note: "24 小时 39 分 35 秒"
    },
    jupiter: {
      solarDay: 9.925,
      siderealDay: 9.925,
      tilt: 3.13,
      period: 4332.59,
      note: "约 9 小时 55 分"
    },
    saturn: {
      solarDay: 10.656,
      siderealDay: 10.656,
      tilt: 26.73,
      period: 10759.22,
      note: "约 10 小时 39 分"
    },
    uranus: {
      solarDay: 17.24,
      siderealDay: 17.24,
      tilt: 97.77,
      period: 30688.5,
      note: "约 17 小时 14 分"
    },
    neptune: {
      solarDay: 16.11,
      siderealDay: 16.11,
      tilt: 28.32,
      period: 60182,
      note: "约 16 小时 6 分"
    }
  };

  function effectiveTilt(tilt) {
    const normalized = Math.abs(((tilt % 180) + 180) % 180);
    return Math.min(normalized, 180 - normalized);
  }

  function daylightFraction(latitudeDeg, declinationDeg) {
    const latitude = THREE.MathUtils.degToRad(latitudeDeg);
    const declination = THREE.MathUtils.degToRad(declinationDeg);

    if (Math.abs(latitudeDeg) >= 89.999) {
      if (Math.abs(declinationDeg) < 1e-9) return 0.5;
      return latitudeDeg > 0 === declinationDeg > 0 ? 1 : 0;
    }

    const cosHourAngle = -Math.tan(latitude) * Math.tan(declination);
    if (cosHourAngle <= -1) return 1;
    if (cosHourAngle >= 1) return 0;
    return Math.acos(cosHourAngle) / Math.PI;
  }

  function formatHours(hours) {
    return `${hours.toLocaleString("zh-CN", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    })} h`;
  }

  function formatAxisHours(hours) {
    if (hours >= 1000) return Math.round(hours).toLocaleString("zh-CN");
    if (hours >= 10) return hours.toFixed(0);
    return hours.toFixed(1);
  }

  function formatPeriod(days) {
    if (days >= 1000) {
      return `${days.toLocaleString("zh-CN", { maximumFractionDigits: 0 })} 天`;
    }
    if (days >= 100) {
      return `${days.toLocaleString("zh-CN", { maximumFractionDigits: 2 })} 天`;
    }
    return `${days.toFixed(1)} 天`;
  }

  function latitudeLabel(value) {
    if (value === 0) return "0° 赤道";
    return `${Math.abs(value)}°${value > 0 ? "N" : "S"}`;
  }

  function seasonHint(t, hours, solarDay, latitude) {
    if (hours >= solarDay - 1e-6) return "极昼";
    if (hours <= 1e-6) return "极夜";
    if (Math.abs(latitude) < 1) return "昼夜平分";
    if (Math.abs(t - 0.25) < 1e-6) return latitude > 0 ? "白昼最长" : "白昼最短";
    if (Math.abs(t - 0.75) < 1e-6) return latitude > 0 ? "白昼最短" : "白昼最长";
    return "昼夜平分";
  }

  function buildDaylightChart(data, latitude, tilt) {
    const width = 560;
    const height = 250;
    const left = 58;
    const right = 14;
    const top = 22;
    const bottom = 38;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const maxHours = data.solarDay;
    const sampleCount = 180;
    const points = [];

    for (let i = 0; i <= sampleCount; i++) {
      const t = i / sampleCount;
      const declination = tilt * Math.sin(t * Math.PI * 2);
      const hours = daylightFraction(latitude, declination) * maxHours;
      points.push([
        left + t * plotWidth,
        top + plotHeight - (hours / maxHours) * plotHeight
      ]);
    }

    const linePath = points
      .map((point, index) => `${index === 0 ? "M" : "L"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L ${left + plotWidth} ${top + plotHeight} L ${left} ${top + plotHeight} Z`;

    const grid = [0, 0.25, 0.5, 0.75, 1]
      .map((fraction) => {
        const y = top + plotHeight - fraction * plotHeight;
        return `<line x1="${left}" y1="${y}" x2="${left + plotWidth}" y2="${y}" stroke="rgba(122,160,214,0.12)" stroke-width="1"/>
          <text x="${left - 8}" y="${y + 3}" text-anchor="end" font-size="9" fill="#5f7294">${formatAxisHours(maxHours * fraction)}</text>`;
      })
      .join("");

    const verticals = [0.25, 0.5, 0.75]
      .map((fraction) => {
        const x = left + fraction * plotWidth;
        return `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + plotHeight}" stroke="rgba(122,160,214,0.12)" stroke-width="1" stroke-dasharray="3 4"/>`;
      })
      .join("");

    const seasonLabels = [
      { t: 0, label: "春分", anchor: "start" },
      { t: 0.25, label: "夏至", anchor: "middle" },
      { t: 0.5, label: "秋分", anchor: "middle" },
      { t: 0.75, label: "冬至", anchor: "middle" },
      { t: 1, label: "年末", anchor: "end" }
    ]
      .map((item) => {
        const x = left + item.t * plotWidth;
        return `<text x="${x}" y="${top + plotHeight + 20}" text-anchor="${item.anchor}" font-size="9" fill="#5f7294" letter-spacing="1">${item.label}</text>`;
      })
      .join("");

    const solsticeDots = [0.25, 0.75]
      .map((fraction) => {
        const index = Math.round(fraction * sampleCount);
        const [x, y] = points[index];
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#0a1220" stroke="#9fc4ff" stroke-width="1.5"/>`;
      })
      .join("");

    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="全年日照时长曲线">
      <defs>
        <linearGradient id="daylight-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#6f9ede" stop-opacity="0.35"/>
          <stop offset="1" stop-color="#6f9ede" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <text x="${left}" y="12" font-size="9" fill="#5f7294" letter-spacing="1">日照时长 / 小时</text>
      ${grid}
      ${verticals}
      <line x1="${left}" y1="${top + plotHeight / 2}" x2="${left + plotWidth}" y2="${top + plotHeight / 2}" stroke="rgba(159,196,255,0.24)" stroke-width="1" stroke-dasharray="5 5"/>
      <path d="${areaPath}" fill="url(#daylight-fill)"/>
      <path d="${linePath}" fill="none" stroke="#9fc4ff" stroke-width="2" stroke-linejoin="round"/>
      ${solsticeDots}
      ${seasonLabels}
    </svg>`;
  }

  function renderDaylight() {
    if (!currentScene) return;

    const config = currentScene.config;
    const data = config.kind ? null : PLANET_DAYLIGHT[config.id];
    if (!data) {
      renderDaylightEmpty();
      return;
    }

    daylightContent.classList.remove("hidden");
    daylightEmpty.classList.add("hidden");

    const latitude = Number(daylightLat.value);
    const tilt = effectiveTilt(data.tilt);

    daylightTitle.textContent = `${config.name} · 日照档案`;
    daylightSub.textContent = `${config.en} · 参考纬度 ${latitudeLabel(latitude)}`;
    daylightDay.textContent = formatHours(data.solarDay);
    daylightDayNote.textContent = data.note;
    daylightSidereal.textContent = formatHours(data.siderealDay);
    daylightTilt.textContent = `${data.tilt.toFixed(2)}°`;
    daylightPeriod.textContent = formatPeriod(data.period);
    daylightLatLabel.textContent = latitudeLabel(latitude);

    const seasons = [
      { name: "春分", t: 0 },
      { name: "夏至", t: 0.25 },
      { name: "秋分", t: 0.5 },
      { name: "冬至", t: 0.75 }
    ];

    daylightSeasons.innerHTML = seasons
      .map((season) => {
        const declination = tilt * Math.sin(season.t * Math.PI * 2);
        const hours = daylightFraction(latitude, declination) * data.solarDay;
        const hint = seasonHint(season.t, hours, data.solarDay, latitude);
        return `<div class="season-card">
          <span>${season.name}</span>
          <strong>${formatHours(hours)}</strong>
          <em>${hint}</em>
        </div>`;
      })
      .join("");

    daylightChart.innerHTML = buildDaylightChart(data, latitude, tilt);
  }

  function renderDaylightEmpty() {
    const config = currentScene ? currentScene.config : null;
    daylightTitle.textContent = "日照模块";
    daylightSub.textContent = config
      ? `${config.name} 不是行星，日照模块只对行星开放`
      : "日照模块只对行星开放";
    daylightContent.classList.add("hidden");
    daylightEmpty.classList.remove("hidden");
  }

  function updateDaylightButton(config) {
    const data = config && !config.kind ? PLANET_DAYLIGHT[config.id] : null;
    daylightToggle.classList.toggle("muted", !data);
    daylightToggle.title = data ? "查看一天与全年日照" : "请先选择一颗行星";
    daylightToggle.innerHTML = data
      ? "日照模块<em>一天与一年</em>"
      : "日照模块<em>仅行星可用</em>";

    if (!daylightModal.classList.contains("hidden")) {
      if (data) renderDaylight();
      else renderDaylightEmpty();
    }
  }

  daylightToggle.addEventListener("click", () => {
    daylightModal.classList.remove("hidden");
    if (currentScene && !currentScene.config.kind && PLANET_DAYLIGHT[currentScene.config.id]) {
      renderDaylight();
    } else {
      renderDaylightEmpty();
    }
  });

  daylightClose.addEventListener("click", () => {
    daylightModal.classList.add("hidden");
  });

  daylightLat.addEventListener("input", () => {
    renderDaylight();
  });

  // ---------- search agent ----------
  const chatHistory = [];

  function formatAnswer(text) {
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    return escaped
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/^###\s+(.+)$/gm, "<strong>$1</strong>")
      .replace(/^##\s+(.+)$/gm, "<strong>$1</strong>");
  }

  function appendMessage(role, text) {
    const item = document.createElement("div");
    item.className = `answer-item ${role}`;

    if (role === "assistant") {
      item.innerHTML = `<span class="q">AI 回答</span><div class="text">${formatAnswer(text)}</div>`;
    } else {
      const label = role === "error" ? "出错了" : "你的问题";
      item.innerHTML = `<span class="q">${label}</span><div class="text"></div>`;
      item.querySelector(".text").textContent = text;
    }

    answerLog.appendChild(item);
    answerPanel.scrollTop = answerPanel.scrollHeight;
    return item;
  }

  function appendLoading() {
    const item = document.createElement("div");
    item.className = "answer-loading";
    item.textContent = "AI 正在思考…";
    answerLog.appendChild(item);
    answerPanel.scrollTop = answerPanel.scrollHeight;
    return item;
  }

  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const question = searchInput.value.trim();
    if (!question || searchSubmit.disabled) return;

    searchInput.value = "";
    answerPanel.classList.remove("hidden");
    appendMessage("user", question);
    chatHistory.push({ role: "user", content: question });

    const loading = appendLoading();
    searchSubmit.disabled = true;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: chatHistory })
      });

      const data = await response.json();
      loading.remove();

      if (!response.ok || data.error) {
        appendMessage("error", data.error || "请求失败，请稍后重试。");
      } else {
        appendMessage("assistant", data.reply);
        chatHistory.push({ role: "assistant", content: data.reply });
      }
    } catch (error) {
      loading.remove();
      appendMessage("error", "网络请求失败，请确认后端服务正在运行。");
    } finally {
      searchSubmit.disabled = false;
      searchInput.focus();
    }
  });

  answerClose.addEventListener("click", () => {
    answerPanel.classList.add("hidden");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      answerPanel.classList.add("hidden");
      daylightModal.classList.add("hidden");
      constellationPicker.classList.add("hidden");
      blackholePicker.classList.add("hidden");
      starPicker.classList.add("hidden");
      unknownPicker.classList.add("hidden");
      adminModal.classList.add("hidden");
    }
  });

  // ---------- knowledge quiz ----------
  let quizData = null;
  let quizLoading = false;
  let quizAnswered = false;
  let quizTopicName = "";
  let quizSet = null;

  const QUIZ_SET_BANK = [
    {
      question: "太阳系中体积最大的行星是？",
      options: ["木星", "土星", "海王星", "地球"],
      answer: 0,
      explanation: "木星是太阳系中体积和质量最大的行星。"
    },
    {
      question: "离太阳最近的行星是？",
      options: ["水星", "金星", "地球", "火星"],
      answer: 0,
      explanation: "水星的平均轨道距离太阳最近。"
    },
    {
      question: "地球唯一的天然卫星是？",
      options: ["月球", "火卫一", "木卫二", "土卫六"],
      answer: 0,
      explanation: "月球是地球唯一的天然卫星。"
    },
    {
      question: "以壮观行星环闻名的是哪颗行星？",
      options: ["木星", "土星", "天王星", "海王星"],
      answer: 1,
      explanation: "土星拥有太阳系中最显眼的行星环。"
    },
    {
      question: "火星有几颗已确认的天然卫星？",
      options: ["0 颗", "1 颗", "2 颗", "4 颗"],
      answer: 2,
      explanation: "火星拥有火卫一和火卫二两颗卫星。"
    },
    {
      question: "金星表面极端高温的主要原因是？",
      options: ["火山活动", "强烈温室效应", "距离太阳最近", "自转太快"],
      answer: 1,
      explanation: "浓厚的二氧化碳大气造成强烈温室效应。"
    },
    {
      question: "木星最大的卫星是？",
      options: ["木卫一", "木卫二", "木卫三", "木卫四"],
      answer: 2,
      explanation: "木卫三是太阳系中体积最大的卫星。"
    },
    {
      question: "天王星的自转轴倾角约为？",
      options: ["23°", "45°", "98°", "180°"],
      answer: 2,
      explanation: "天王星几乎躺着自转，轴倾角约为 98°。"
    },
    {
      question: "太阳的主要成分是？",
      options: ["氢和氦", "氧和氮", "铁和镍", "岩石和冰"],
      answer: 0,
      explanation: "太阳主要由氢和氦组成。"
    },
    {
      question: "太阳光到达地球大约需要？",
      options: ["1 秒", "8 分 20 秒", "1 小时", "1 天"],
      answer: 1,
      explanation: "日地平均距离约 1.5 亿公里，光需约 8 分 20 秒。"
    },
    {
      question: "太阳系的年龄约为？",
      options: ["1 亿年", "10 亿年", "46 亿年", "100 亿年"],
      answer: 2,
      explanation: "太阳系形成于约 46 亿年前。"
    },
    {
      question: "哪颗行星的平均密度小于水？",
      options: ["木星", "土星", "海王星", "金星"],
      answer: 1,
      explanation: "土星的平均密度约为 0.69 g/cm³，小于水。"
    },
    {
      question: "木星大红斑本质上是什么？",
      options: ["巨型风暴", "火山口", "陨石坑", "冰湖"],
      answer: 0,
      explanation: "大红斑是木星大气中的巨大反气旋风暴。"
    },
    {
      question: "小行星带主要位于哪两颗行星之间？",
      options: ["地球和火星", "金星和地球", "火星和木星", "木星和土星"],
      answer: 2,
      explanation: "小行星带位于火星轨道与木星轨道之间。"
    },
    {
      question: "冥王星现在被归类为？",
      options: ["行星", "矮行星", "卫星", "彗星"],
      answer: 1,
      explanation: "2006 年国际天文学联合会将冥王星归为矮行星。"
    },
    {
      question: "哪颗行星的自转方向与大多数行星相反？",
      options: ["金星", "火星", "木星", "海王星"],
      answer: 0,
      explanation: "金星是逆向自转，自转方向与大多数行星相反。"
    },
    {
      question: "地球大气中含量最多的气体是？",
      options: ["氧气", "二氧化碳", "氮气", "氩气"],
      answer: 2,
      explanation: "氮气约占地球大气的 78%。"
    },
    {
      question: "日食发生时，三者的顺序是？",
      options: ["太阳—月球—地球", "太阳—地球—月球", "月球—太阳—地球", "地球—太阳—月球"],
      answer: 0,
      explanation: "月球运行到太阳和地球之间时发生日食。"
    },
    {
      question: "月食发生时，三者的顺序是？",
      options: ["太阳—月球—地球", "太阳—地球—月球", "月球—太阳—地球", "地球—太阳—月球"],
      answer: 1,
      explanation: "地球运行到太阳和月球之间时发生月食。"
    },
    {
      question: "太阳黑子出现在太阳的哪一层？",
      options: ["光球层", "色球层", "日冕层", "对流层"],
      answer: 0,
      explanation: "太阳黑子出现在光球层，是强磁场区域。"
    },
    {
      question: "太阳活动周期平均约为？",
      options: ["1 年", "5 年", "11 年", "100 年"],
      answer: 2,
      explanation: "太阳黑子活动呈现约 11 年的周期变化。"
    },
    {
      question: "太阳最终会演化成？",
      options: ["黑洞", "白矮星", "中子星", "超新星"],
      answer: 1,
      explanation: "太阳质量不足以形成中子星或黑洞，最终会成为白矮星。"
    },
    {
      question: "以下哪颗不是木星的伽利略卫星？",
      options: ["木卫一", "木卫二", "木卫三", "土卫六"],
      answer: 3,
      explanation: "土卫六是土星的卫星，不属于木星系统。"
    },
    {
      question: "土星最大的卫星是？",
      options: ["土卫一", "土卫六", "土卫二", "土卫八"],
      answer: 1,
      explanation: "土卫六是土星最大的卫星，拥有浓厚大气。"
    },
    {
      question: "海王星最初是通过什么方式被发现的？",
      options: ["肉眼观测", "数学计算预测", "望远镜偶然发现", "太空探测器发现"],
      answer: 1,
      explanation: "海王星的位置先由数学计算预测，随后被望远镜确认。"
    },
    {
      question: "火星天空通常呈现什么颜色？",
      options: ["橙红色", "蓝色", "绿色", "纯黑色"],
      answer: 0,
      explanation: "火星大气中的尘埃散射使天空呈现橙红色。"
    },
    {
      question: "地球到太阳的平均距离约为？",
      options: ["38 万公里", "1.5 亿公里", "5 亿公里", "1 光年"],
      answer: 1,
      explanation: "日地平均距离约为 1.5 亿公里，即 1 个天文单位。"
    },
    {
      question: "太阳系中质量最大的天体是？",
      options: ["太阳", "木星", "地球", "土星"],
      answer: 0,
      explanation: "太阳集中了太阳系约 99.86% 的质量。"
    },
    {
      question: "哪颗行星拥有太阳系中最强的行星磁场？",
      options: ["地球", "木星", "土星", "海王星"],
      answer: 1,
      explanation: "木星拥有太阳系行星中最强的磁场。"
    },
    {
      question: "月球表面的暗色区域通常被称为？",
      options: ["月海", "月陆", "环形山", "月谷"],
      answer: 0,
      explanation: "月球表面的暗色玄武岩平原被称为月海。"
    },
    {
      question: "土星环主要由什么组成？",
      options: ["液态水", "铁和镍", "冰粒和岩石", "尘埃和气体"],
      answer: 2,
      explanation: "土星环主要由水冰颗粒和岩石碎屑组成。"
    },
    {
      question: "太阳的能量主要来自？",
      options: ["核聚变", "核裂变", "化学燃烧", "引力收缩"],
      answer: 0,
      explanation: "太阳核心的氢核聚变释放巨大能量。"
    },
    {
      question: "与光球层相比，日冕的温度通常？",
      options: ["更高", "更低", "相同", "无法比较"],
      answer: 0,
      explanation: "日冕温度可达百万开尔文，远高于光球层。"
    },
    {
      question: "地球自转轴相对公转轨道面的倾角约为？",
      options: ["0°", "23.44°", "45°", "90°"],
      answer: 1,
      explanation: "地球轴倾角约为 23.44°，形成了四季变化。"
    },
    {
      question: "哪颗卫星拥有浓厚的氮气大气？",
      options: ["土卫二", "土卫六", "木卫二", "海卫一"],
      answer: 1,
      explanation: "土卫六拥有以氮气为主的浓厚大气层。"
    }
  ];

  function buildQuizSet() {
    const pool = QUIZ_SET_BANK.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 10);
  }

  function currentTopicName() {
    return currentScene ? currentScene.config.name : "太阳";
  }

  function refreshQuizButtons() {
    const busy = quizLoading || Boolean(quizSet);
    quizStart.disabled = busy;
    quizRefresh.disabled = busy;
    quizSetStart.disabled = busy;
    quizSetStart.textContent = quizSet ? "考核进行中…" : "开始 10 题考核";
  }

  function setQuizBusy(busy) {
    quizLoading = busy;
    refreshQuizButtons();
  }

  function optionKey(index) {
    return String.fromCharCode(65 + index);
  }

  function renderQuiz(data) {
    quizData = data;
    quizAnswered = false;
    quizCard.classList.remove("hidden");
    quizQuestion.classList.remove("loading");
    quizQuestion.textContent = data.question;
    quizOptions.innerHTML = "";
    quizFeedback.className = "hidden";
    quizFeedback.textContent = "";
    quizNext.classList.add("hidden");

    data.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";

      const key = document.createElement("span");
      key.className = "opt-key";
      key.textContent = optionKey(index);

      const text = document.createElement("span");
      text.className = "opt-text";
      text.textContent = option;

      button.appendChild(key);
      button.appendChild(text);
      button.addEventListener("click", () => answerQuiz(index));
      quizOptions.appendChild(button);
    });
  }

  function answerQuiz(index) {
    if (!quizData || quizAnswered) return;
    quizAnswered = true;

    const correctIndex = quizData.answer;
    Array.from(quizOptions.children).forEach((button, optionIndex) => {
      button.classList.add("locked");
      if (optionIndex === correctIndex) button.classList.add("correct");
      if (optionIndex === index && optionIndex !== correctIndex) button.classList.add("wrong");
    });

    const isCorrect = index === correctIndex;
    quizFeedback.classList.remove("hidden");
    quizFeedback.className = isCorrect ? "correct" : "wrong";
    quizFeedback.textContent = isCorrect
      ? `回答正确。${quizData.explanation || ""}`
      : `回答错误，正确答案是 ${optionKey(correctIndex)}。${quizData.explanation || ""}`;

    if (quizSet) {
      if (isCorrect) quizSet.score += 1;
      quizTopic.textContent =
        `等级考核 · 第 ${quizSet.index + 1}/${quizSet.questions.length} 题 · 得分 ${quizSet.score}`;
      quizNext.textContent =
        quizSet.index === quizSet.questions.length - 1 ? "查看考核结果" : "下一题";
      quizNext.classList.remove("hidden");
    }
  }

  async function generateQuiz(force) {
    if (quizLoading || quizSet) return;

    const topic = currentTopicName();

    if (!force && quizData && quizTopicName === topic) {
      quizCard.classList.remove("hidden");
      return;
    }

    const previous = quizData ? quizData.question : "";
    quizData = null;
    quizCard.classList.remove("hidden");
    quizTopicName = topic;
    quizTopic.textContent = `主题 · ${topic}`;
    quizQuestion.classList.add("loading");
    quizQuestion.textContent = "正在出题…";
    quizOptions.innerHTML = "";
    quizFeedback.className = "hidden";
    quizFeedback.textContent = "";
    quizNext.classList.add("hidden");
    quizAnswered = false;
    setQuizBusy(true);

    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, previous })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        quizQuestion.classList.remove("loading");
        quizQuestion.textContent = data.error || "出题失败，请再试一次。";
        return;
      }

      renderQuiz(data);
    } catch (error) {
      quizQuestion.classList.remove("loading");
      quizQuestion.textContent = "网络请求失败，请确认后端服务正在运行。";
    } finally {
      setQuizBusy(false);
    }
  }

  function renderSetQuestion() {
    if (!quizSet) return;
    const item = quizSet.questions[quizSet.index];
    quizData = {
      question: item.question,
      options: item.options,
      answer: item.answer,
      explanation: item.explanation
    };
    quizAnswered = false;
    quizCard.classList.remove("hidden");
    quizTopic.textContent =
      `等级考核 · 第 ${quizSet.index + 1}/${quizSet.questions.length} 题 · 得分 ${quizSet.score}`;
    quizQuestion.classList.remove("loading");
    quizQuestion.textContent = item.question;
    quizOptions.innerHTML = "";
    quizFeedback.className = "hidden";
    quizFeedback.textContent = "";
    quizNext.classList.add("hidden");

    item.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";

      const key = document.createElement("span");
      key.className = "opt-key";
      key.textContent = optionKey(index);

      const text = document.createElement("span");
      text.className = "opt-text";
      text.textContent = option;

      button.appendChild(key);
      button.appendChild(text);
      button.addEventListener("click", () => answerQuiz(index));
      quizOptions.appendChild(button);
    });
  }

  function startQuizSet() {
    if (quizLoading || quizSet) return;
    quizSet = {
      questions: buildQuizSet(),
      index: 0,
      score: 0
    };
    quizData = null;
    quizAnswered = false;
    refreshQuizButtons();
    renderSetQuestion();
  }

  async function finishQuizSet() {
    if (!quizSet) return;

    const score = quizSet.score;
    const total = quizSet.questions.length;
    const previouslyUnlocked = Boolean(explorationProgress.universe_unlocked);

    quizOptions.innerHTML = "";
    quizNext.classList.add("hidden");
    quizFeedback.classList.add("hidden");
    quizTopic.textContent = "考核结算";
    quizQuestion.classList.remove("loading");
    quizQuestion.textContent = "正在提交本套成绩…";

    try {
      const response = await fetch("/api/progress/complete-set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score, total })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "成绩提交失败");
      }

      applyProgress(data);

      quizTopic.textContent = `考核结算 · ${score}/${total}`;
      quizQuestion.textContent = data.passed
        ? `本套考核通过：${score}/${total}`
        : `本套考核未通过：${score}/${total}`;

      let tips = data.passed
        ? "答对率达到 70%，本套成绩已记入等级进度。"
        : "答对率未达到 70%，本套不计入通过次数，可以再来一套。";
      if (data.leveled_up) {
        tips += ` 等级提升至 Lv.${data.level} ${data.level_name}！`;
      }
      if (data.universe_unlocked && !previouslyUnlocked) {
        tips += " 未知宇宙已解锁，点击左侧「去探索未知宇宙」。";
      }

      quizFeedback.className = data.passed ? "correct" : "wrong";
      quizFeedback.textContent = tips;
      quizFeedback.classList.remove("hidden");
    } catch (error) {
      quizTopic.textContent = "考核结算";
      quizQuestion.textContent = error.message || "成绩提交失败，请稍后重试。";
      quizFeedback.className = "wrong";
      quizFeedback.textContent = "本套成绩没有保存成功，请检查服务后重新开始。";
      quizFeedback.classList.remove("hidden");
    } finally {
      quizSet = null;
      refreshQuizButtons();
    }
  }

  quizStart.addEventListener("click", () => generateQuiz(false));
  quizRefresh.addEventListener("click", () => generateQuiz(true));
  quizSetStart.addEventListener("click", startQuizSet);

  quizNext.addEventListener("click", () => {
    if (!quizSet) return;
    if (quizSet.index < quizSet.questions.length - 1) {
      quizSet.index += 1;
      renderSetQuestion();
    } else {
      finishQuizSet();
    }
  });

  quizClose.addEventListener("click", () => {
    quizCard.classList.add("hidden");
    if (quizSet) {
      quizSet = null;
      refreshQuizButtons();
    }
  });

  // ---------- start ----------
  buildDock();
  applyUniverseGating(false);
  loadProgress();
  selectPlanet("sun");

  animate();
})();
