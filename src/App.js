import './index.css';
import './App.css';

function App() {
  const mountRef = window.React.useRef(null);
  const [selectedCity, setSelectedCity] = window.React.useState(null);
  
  // 城市数据
  const cities = [
    { 
      name: "纽约", 
      lat: 40.7128, 
      lon: -74.0060, 
      info: "纽约是美国最大的城市，也是全球重要的金融、艺术和文化中心。著名的地标包括自由女神像、时代广场和中央公园。"
    },
    { 
      name: "伦敦", 
      lat: 51.5074, 
      lon: -0.1278, 
      info: "伦敦是英国的首都，拥有悠久的历史和丰富的文化遗产。这里有大本钟、伦敦眼、白金汉宫等世界知名景点。"
    },
    { 
      name: "东京", 
      lat: 35.6762, 
      lon: 139.6503, 
      info: "东京是日本的首都，融合了现代科技与传统文化。这座城市以其繁华的街区、美食和独特的文化体验而闻名于世。"
    },
    { 
      name: "悉尼", 
      lat: -33.8688, 
      lon: 151.2093, 
      info: "悉尼是澳大利亚最大的城市，以其标志性的悉尼歌剧院和海港大桥而著称。这里气候宜人，拥有美丽的海滩和丰富的户外活动。"
    }
  ];

  window.React.useEffect(() => {
    // 创建场景
    const scene = new window.THREE.Scene();
    
    // 创建相机
    const camera = new window.THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 3;
    
    // 创建渲染器
    const renderer = new window.THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000033);
    
    // 将渲染器添加到DOM中
    mountRef.current.appendChild(renderer.domElement);
    
    // 添加星空背景
    const starsGeometry = new window.THREE.BufferGeometry();
    const starsMaterial = new window.THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
    });

    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new window.THREE.Float32BufferAttribute(starsVertices, 3));
    const starField = new window.THREE.Points(starsGeometry, starsMaterial);
    scene.add(starField);
    
    // 创建地球
    const earthGeometry = new window.THREE.SphereGeometry(1, 64, 64);
    const earthMaterial = new window.THREE.MeshPhongMaterial({
      color: 0x3366ff,
      specular: 0x222222,
      shininess: 25
    });
    const earth = new window.THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earth);
    
    // 添加大陆轮廓（简化）
    const continentsGroup = new window.THREE.Group();
    const continentMaterial = new window.THREE.MeshBasicMaterial({
      color: 0x008000,
      transparent: true,
      opacity: 0.3
    });
    
    const continentGeometry = new window.THREE.SphereGeometry(1.01, 64, 64, 0, Math.PI * 1.5, 0, Math.PI / 3);
    const continent = new window.THREE.Mesh(continentGeometry, continentMaterial);
    continent.rotation.y = Math.PI / 3;
    continentsGroup.add(continent);
    scene.add(continentsGroup);
    
    // 添加云层
    const cloudGeometry = new window.THREE.SphereGeometry(1.02, 64, 64);
    const cloudMaterial = new window.THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2
    });
    const clouds = new window.THREE.Mesh(cloudGeometry, cloudMaterial);
    scene.add(clouds);
    
    // 添加城市标记点
    const markers = [];
    cities.forEach(city => {
      // 将经纬度转换为3D坐标
      const phi = (90 - city.lat) * Math.PI / 180;
      const theta = (city.lon + 180) * Math.PI / 180;
      
      // 创建标记容器
      const markerGroup = new window.THREE.Group();
      
      // 创建标记球体
      const markerGeometry = new window.THREE.SphereGeometry(0.03, 16, 16);
      const markerMaterial = new window.THREE.MeshBasicMaterial({ 
        color: 0xff3333 
      });
      const markerSphere = new window.THREE.Mesh(markerGeometry, markerMaterial);
      markerGroup.add(markerSphere);
      
      // 创建标记发光效果
      const markerGlowGeometry = new window.THREE.SphereGeometry(0.05, 16, 16);
      const markerGlowMaterial = new window.THREE.MeshBasicMaterial({ 
        color: 0xff3333,
        transparent: true,
        opacity: 0.5
      });
      const markerGlow = new window.THREE.Mesh(markerGlowGeometry, markerGlowMaterial);
      markerGroup.add(markerGlow);
      
      // 设置标记位置
      markerGroup.position.set(
        Math.sin(phi) * Math.cos(theta) * 1.05,
        Math.cos(phi) * 1.05,
        Math.sin(phi) * Math.sin(theta) * 1.05
      );
      
      markerGroup.userData = city; // 保存城市信息
      scene.add(markerGroup);
      markers.push(markerGroup);
    });
    
    // 添加灯光
    const ambientLight = new window.THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new window.THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 2);
    scene.add(directionalLight);
    
    // 添加鼠标交互
    const raycaster = new window.THREE.Raycaster();
    const mouse = new window.THREE.Vector2();
    
    const onMouseMove = (event) => {
      // 计算鼠标位置标准化设备坐标 (-1 到 +1)
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    
    const onClick = () => {
      // 更新射线投射器
      raycaster.setFromCamera(mouse, camera);
      
      // 计算与标记的交点
      const intersects = raycaster.intersectObjects(markers);
      
      if (intersects.length > 0) {
        // 获取第一个相交的对象
        const intersected = intersects[0];
        setSelectedCity(intersected.object.userData);
      }
    };
    
    window.addEventListener('mousemove', onMouseMove, false);
    window.addEventListener('click', onClick, false);
    
    // 动画循环
    const animate = () => {
      requestAnimationFrame(animate);
      
      // 旋转地球和云层
      earth.rotation.y += 0.002;
      clouds.rotation.y += 0.003;
      continentsGroup.rotation.y += 0.002;
      
      // 标记点动画效果
      markers.forEach(marker => {
        marker.children[1].scale.x = 1 + Math.sin(Date.now() * 0.005) * 0.3;
        marker.children[1].scale.y = 1 + Math.sin(Date.now() * 0.005) * 0.3;
        marker.children[1].scale.z = 1 + Math.sin(Date.now() * 0.005) * 0.3;
        
        // 让标记面向摄像机
        marker.lookAt(camera.position);
      });
      
      renderer.render(scene, camera);
    };
    
    animate();
    
    // 处理窗口大小调整
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    // 清理函数
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const closeModal = () => {
    setSelectedCity(null);
  };

  return window.React.createElement('div', { className: 'App' },
    window.React.createElement('div', { className: 'header' },
      window.React.createElement('h1', null, 'React + Three.js 3D地球可视化'),
      window.React.createElement('p', null, '点击城市标记点查看详细信息')
    ),
    window.React.createElement('div', { 
      ref: mountRef, 
      className: 'earth-container' 
    }),
    
    // 城市信息弹窗
    selectedCity && window.React.createElement('div', { className: 'modal' },
      window.React.createElement('div', { className: 'modal-content' },
        window.React.createElement('span', { 
          className: 'close', 
          onClick: closeModal 
        }, '\u00D7'),
        window.React.createElement('h2', { className: 'city-title' }, selectedCity.name),
        window.React.createElement('p', { className: 'city-info' }, selectedCity.info)
      )
    ),
    
    window.React.createElement('div', { className: 'footer' },
      window.React.createElement('p', null, '拖拽旋转地球 | 点击城市标记点查看详情')
    )
  );
}

export default App;