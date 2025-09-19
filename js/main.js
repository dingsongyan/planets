// 全局变量
let scene, camera, renderer, controls;
let planets = [];
let sun;
let animationId;
let isAnimating = true;
let showOrbits = true;
let loadedModels = 0;
const totalModels = 7;

// 行星数据
const planetData = {
    sun: {
        name: '太阳',
        description: '太阳是太阳系的中心恒星，是一个几乎完美的热等离子球体，通过核聚变反应产生光和热。它是地球上所有生命的能量来源。',
        diameter: '139.2万公里',
        distance: '0公里',
        period: '不适用',
        temperature: '5778K',
        scale: 2,
        orbitRadius: 0,
        orbitSpeed: 0,
        color: '#FDB813',
        model: 'sun.glb'
    },
    mercury: {
        name: '水星',
        description: '水星是距离太阳最近的行星，也是太阳系中最小的行星。由于没有大气层保护，表面温差极大。',
        diameter: '4879公里',
        distance: '5790万公里',
        period: '88天',
        temperature: '167°C/-173°C',
        scale: 0.3,
        orbitRadius: 8,
        orbitSpeed: 0.003,
        color: '#8C7853',
        model: 'mercury.glb'
    },
    venus: {
        name: '金星',
        description: '金星是太阳系中最热的行星，被厚厚的二氧化碳大气层包围，产生强烈的温室效应。它是天空中最亮的行星。',
        diameter: '12104公里',
        distance: '1.08亿公里',
        period: '225天',
        temperature: '462°C',
        scale: 0.7,
        orbitRadius: 12,
        orbitSpeed: 0.002,
        color: '#FFC649',
        model: 'venus.glb'
    },
    earth: {
        name: '地球',
        description: '地球是我们的家园，是目前已知宇宙中唯一存在生命的星球。拥有适宜的温度、液态水和大气层。',
        diameter: '12756公里',
        distance: '1.5亿公里',
        period: '365.25天',
        temperature: '15°C',
        scale: 0.8,
        orbitRadius: 16,
        orbitSpeed: 0.0015,
        color: '#6B93D6',
        model: 'earth.glb'
    },
    mars: {
        name: '火星',
        description: '火星被称为红色星球，因为其表面富含氧化铁。它拥有太阳系最大的火山和峡谷，是人类探索的重要目标。',
        diameter: '6792公里',
        distance: '2.28亿公里',
        period: '687天',
        temperature: '-65°C',
        scale: 0.5,
        orbitRadius: 20,
        orbitSpeed: 0.001,
        color: '#CD5C5C',
        model: 'mars.glb'
    },
    jupiter: {
        name: '木星',
        description: '木星是太阳系最大的行星，是一个气态巨行星。它的大红斑是一个持续了数百年的巨大风暴，比地球还大。',
        diameter: '142984公里',
        distance: '7.78亿公里',
        period: '11.9年',
        temperature: '-110°C',
        scale: 1.5,
        orbitRadius: 28,
        orbitSpeed: 0.0008,
        color: '#D8CA9D',
        model: 'jupiter.glb'
    },
    saturn: {
        name: '土星',
        description: '土星以其美丽的环系统而闻名，是一个气态巨行星。它的密度比水还小，如果有足够大的海洋，土星甚至能浮在水面上。',
        diameter: '120536公里',
        distance: '14.3亿公里',
        period: '29.5年',
        temperature: '-140°C',
        scale: 1.3,
        orbitRadius: 35,
        orbitSpeed: 0.0005,
        color: '#FAD5A5',
        model: 'saturn.glb'
    }
};

// 初始化
function init() {
    // 创建场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000511);
    
    // 创建相机
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 30, 50);
    
    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('container').appendChild(renderer.domElement);
    
    // 创建控制器
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 100;
    
    // 添加星空背景
    createStarField();
    
    // 添加光源
    createLighting();
    
    // 加载行星模型
    loadPlanets();
    
    // 添加事件监听
    addEventListeners();
    
    // 开始动画
    animate();
}

// 创建星空背景
function createStarField() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xFFFFFF,
        size: 0.5,
        sizeAttenuation: false
    });
    
    const starsVertices = [];
    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 200;
        const y = (Math.random() - 0.5) * 200;
        const z = (Math.random() - 0.5) * 200;
        starsVertices.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const starField = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(starField);
}

// 创建光源
function createLighting() {
    // 环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);
    
    // 点光源（太阳光）
    const sunLight = new THREE.PointLight(0xFDB813, 2, 100);
    sunLight.position.set(0, 0, 0);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);
}

// 加载行星模型
function loadPlanets() {
    const loader = new THREE.GLTFLoader();
    const planetNames = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn'];
    
    planetNames.forEach((planetName, index) => {
        const data = planetData[planetName];
        
        loader.load(
            `./public/${data.model}`,
            (gltf) => {
                const planet = gltf.scene;
                planet.scale.setScalar(data.scale);
                
                // 设置位置
                if (planetName === 'sun') {
                    planet.position.set(0, 0, 0);
                    sun = planet;
                    
                    // 为太阳添加发光效果
                    const sunGlow = new THREE.PointLight(0xFDB813, 1, 50);
                    planet.add(sunGlow);
                } else {
                    const angle = Math.random() * Math.PI * 2;
                    planet.position.x = Math.cos(angle) * data.orbitRadius;
                    planet.position.z = Math.sin(angle) * data.orbitRadius;
                    planet.userData = {
                        orbitRadius: data.orbitRadius,
                        orbitSpeed: data.orbitSpeed,
                        angle: angle,
                        planetData: data
                    };
                    
                    // 添加轨道线
                    createOrbit(data.orbitRadius);
                }
                
                // 添加点击事件
                planet.userData.planetName = planetName;
                planet.userData.clickable = true;
                
                // 启用阴影
                planet.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        
                        // 为行星添加发光效果
                        if (child.material) {
                            if (planetName === 'sun') {
                                // 太阳使用强烈的发光效果
                                if (Array.isArray(child.material)) {
                                    child.material.forEach(mat => {
                                        if (mat) {
                                            mat.emissive = new THREE.Color(data.color);
                                            mat.emissiveIntensity = 0.8;
                                        }
                                    });
                                } else {
                                    child.material.emissive = new THREE.Color(data.color);
                                    child.material.emissiveIntensity = 0.8;
                                }
                            } else {
                                // 其他行星使用轻微的发光效果
                                if (Array.isArray(child.material)) {
                                    child.material.forEach(mat => {
                                        if (mat) {
                                            mat.emissive = new THREE.Color(data.color);
                                            mat.emissiveIntensity = 0.2;
                                        }
                                    });
                                } else {
                                    child.material.emissive = new THREE.Color(data.color);
                                    child.material.emissiveIntensity = 0.2;
                                }
                            }
                        }
                    }
                });
                
                planets.push(planet);
                scene.add(planet);
                
                loadedModels++;
                if (loadedModels === totalModels) {
                    hideLoading();
                }
            },
            (progress) => {
                console.log(`Loading ${planetName}: ${(progress.loaded / progress.total * 100)}% loaded`);
            },
            (error) => {
                console.error(`Error loading ${planetName}:`, error);
                // 创建备用几何体
                createFallbackPlanet(planetName, data);
                loadedModels++;
                if (loadedModels === totalModels) {
                    hideLoading();
                }
            }
        );
    });
}

// 创建备用行星（当模型加载失败时）
function createFallbackPlanet(planetName, data) {
    const geometry = new THREE.SphereGeometry(data.scale, 32, 32);
    let material;
    
    if (planetName === 'sun') {
        // 太阳使用特殊的发光材质
        material = new THREE.MeshBasicMaterial({ 
            color: data.color,
            emissive: new THREE.Color(data.color),
            emissiveIntensity: 0.8
        });
    } else {
        // 其他行星使用发光材质
        material = new THREE.MeshPhongMaterial({ 
            color: data.color,
            emissive: new THREE.Color(data.color),
            emissiveIntensity: 0.2,
            shininess: 30
        });
    }
    
    const planet = new THREE.Mesh(geometry, material);
    planet.scale.setScalar(data.scale);
    
    if (planetName === 'sun') {
        planet.position.set(0, 0, 0);
        sun = planet;
        
        // 为太阳添加发光效果
        const sunGlow = new THREE.PointLight(0xFDB813, 1, 50);
        planet.add(sunGlow);
    } else {
        const angle = Math.random() * Math.PI * 2;
        planet.position.x = Math.cos(angle) * data.orbitRadius;
        planet.position.z = Math.sin(angle) * data.orbitRadius;
        planet.userData = {
            orbitRadius: data.orbitRadius,
            orbitSpeed: data.orbitSpeed,
            angle: angle,
            planetData: data
        };
        
        createOrbit(data.orbitRadius);
    }
    
    planet.userData.planetName = planetName;
    planet.userData.clickable = true;
    
    planet.castShadow = true;
    planet.receiveShadow = true;
    
    planets.push(planet);
    scene.add(planet);
}

// 创建轨道线
function createOrbit(radius) {
    const geometry = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 64);
    const material = new THREE.MeshBasicMaterial({
        color: 0x444444,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3
    });
    const orbit = new THREE.Mesh(geometry, material);
    orbit.rotation.x = -Math.PI / 2;
    orbit.userData.isOrbit = true;
    scene.add(orbit);
}

// 添加事件监听
function addEventListeners() {
    window.addEventListener('resize', onWindowResize);
    
    // 鼠标点击事件
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    renderer.domElement.addEventListener('click', (event) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(planets, true);
        
        if (intersects.length > 0) {
            let planet = intersects[0].object;
            while (planet.parent && !planet.userData.clickable) {
                planet = planet.parent;
            }
            
            if (planet.userData.clickable) {
                selectPlanet(planet.userData.planetName);
            }
        }
    });
    
    // 鼠标悬停效果
    renderer.domElement.addEventListener('mousemove', (event) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(planets, true);
        
        if (intersects.length > 0) {
            let planet = intersects[0].object;
            while (planet.parent && !planet.userData.clickable) {
                planet = planet.parent;
            }
            
            if (planet.userData.clickable) {
                renderer.domElement.style.cursor = 'pointer';
                showTooltip(event, planet.userData.planetName);
            }
        } else {
            renderer.domElement.style.cursor = 'default';
            hideTooltip();
        }
    });
    
    // 导航菜单点击事件
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const planetName = item.getAttribute('data-planet');
            selectPlanet(planetName);
            
            // 更新导航状态
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
        
        // 添加悬停提示
        item.addEventListener('mouseenter', (e) => {
            const tooltip = document.getElementById('tooltip');
            tooltip.textContent = item.getAttribute('title');
            tooltip.style.left = e.clientX + 10 + 'px';
            tooltip.style.top = e.clientY - 30 + 'px';
            tooltip.classList.add('show');
        });
        
        item.addEventListener('mouseleave', () => {
            hideTooltip();
        });
    });
    
    // 键盘快捷键
    document.addEventListener('keydown', (event) => {
        switch(event.code) {
            case 'Space':
                event.preventDefault();
                toggleAnimation();
                break;
            case 'KeyR':
                resetCamera();
                break;
            case 'KeyO':
                toggleOrbit();
                break;
            case 'Escape':
                hidePlanetInfo();
                break;
        }
    });
}

// 显示工具提示
function showTooltip(event, planetName) {
    const tooltip = document.getElementById('tooltip');
    const data = planetData[planetName];
    tooltip.textContent = data.name;
    tooltip.style.left = event.clientX + 10 + 'px';
    tooltip.style.top = event.clientY - 30 + 'px';
    tooltip.classList.add('show');
}

// 隐藏工具提示
function hideTooltip() {
    const tooltip = document.getElementById('tooltip');
    tooltip.classList.remove('show');
}

// 选择行星
function selectPlanet(planetName) {
    const data = planetData[planetName];
    
    // 更新信息面板
    document.getElementById('planet-name').textContent = data.name;
    document.getElementById('planet-description').textContent = data.description;
    document.getElementById('planet-diameter').textContent = data.diameter;
    document.getElementById('planet-distance').textContent = data.distance;
    document.getElementById('planet-period').textContent = data.period;
    document.getElementById('planet-temperature').textContent = data.temperature;
    
    // 显示信息面板
    const planetInfo = document.getElementById('planet-info');
    planetInfo.classList.add('show');
    
    // 相机聚焦到行星
    const planet = planets.find(p => p.userData.planetName === planetName);
    if (planet) {
        const targetPosition = planet.position.clone();
        targetPosition.y += 5;
        targetPosition.z += 10;
        
        // 平滑移动相机
        animateCamera(targetPosition, planet.position);
    }
}

// 相机动画
function animateCamera(targetPosition, lookAtPosition) {
    const startPosition = camera.position.clone();
    const startLookAt = controls.target.clone();
    let progress = 0;
    
    function updateCamera() {
        progress += 0.02;
        if (progress >= 1) {
            progress = 1;
        }
        
        // 平滑插值
        camera.position.lerpVectors(startPosition, targetPosition, progress);
        controls.target.lerpVectors(startLookAt, lookAtPosition, progress);
        controls.update();
        
        if (progress < 1) {
            requestAnimationFrame(updateCamera);
        }
    }
    
    updateCamera();
}

// 隐藏行星信息
function hidePlanetInfo() {
    const planetInfo = document.getElementById('planet-info');
    planetInfo.classList.remove('show');
}

// 重置相机
function resetCamera() {
    const targetPosition = new THREE.Vector3(0, 30, 50);
    const targetLookAt = new THREE.Vector3(0, 0, 0);
    animateCamera(targetPosition, targetLookAt);
}

// 切换轨道显示
function toggleOrbit() {
    showOrbits = !showOrbits;
    scene.children.forEach(child => {
        if (child.userData.isOrbit) {
            child.visible = showOrbits;
        }
    });
}

// 切换动画
function toggleAnimation() {
    isAnimating = !isAnimating;
    if (isAnimating) {
        animate();
    } else {
        cancelAnimationFrame(animationId);
    }
}

// 窗口大小改变
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 隐藏加载屏幕
function hideLoading() {
    const loading = document.getElementById('loading');
    loading.style.opacity = '0';
    setTimeout(() => {
        loading.style.display = 'none';
    }, 1000);
}

// 动画循环
function animate() {
    if (!isAnimating) return;
    
    animationId = requestAnimationFrame(animate);
    
    // 更新行星位置
    planets.forEach(planet => {
        if (planet.userData.orbitRadius) {
            planet.userData.angle += planet.userData.orbitSpeed;
            planet.position.x = Math.cos(planet.userData.angle) * planet.userData.orbitRadius;
            planet.position.z = Math.sin(planet.userData.angle) * planet.userData.orbitRadius;
        }
        
        // 行星自转
        planet.rotation.y += 0.005;
    });
    
    // 太阳自转
    if (sun) {
        sun.rotation.y += 0.002;
    }
    
    controls.update();
    renderer.render(scene, camera);
}

// 启动应用
init();