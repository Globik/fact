let animationId;
let startTime = null;
let levelFinished = false;
let globalTexture = null;
const smash_url="/games/smash_hit/segments/basic/basic/";
const ROOM_LIBRARY = {
    'start':   { url: smash_url+'start_level.glb', depth: 32 },
    'chasms':  { url: smash_url+'chasms_level.glb',  depth: 16 },
    'chasms2': { url: smash_url+'chasms2_level.glb', depth: 16 },
    'stairs':  { url: smash_url+'stairs_level.glb',  depth: 16 },
    'stairs2': { url: smash_url+'stairs2_level.glb', depth: 16 },
    'door':    { url: smash_url+'door_level.glb',    depth: 16 }
};
const loadedGeometries = {};
let isMoving=false;
// Fog Settings
//const FOG_COLOR2 = [0.88, 0.84, 0.93, 1.0]; // Light purple/grey fog
const FOG_UPPER = [.0,1.,.0,1.];
const FOG_LOWER = [1.,0.,0.,1.];
const FOG_MIDDLE = [1.,1.,1.,1.];


const LEVEL_TARGET_LENGTH = 120;//300;
const MAX_LEVEL_TIME = 35; 

// Camera State
let camPos = [0, 1, 8];
let camYaw = 0;
let camPitch = 0;
const MOVE_SPEED = 0.2;
const ROTATE_SPEED = 0.003;
let then = 0;
let activeRooms = [];
let currentLevelLength = 0;
let USE_TEXTURE = true;

// Dynamic Objects (Crystals)
const glassObjects = [];
let crystalVAO = null;
let crystalIndexCount = 0;
let crystalProgram = null;
let crystalLoc = {};

// Keyboard Input
const keysPressed = {};
 let abba=false;
 let saka=false;
	window.addEventListener('keydown', (e) => {  
		keysPressed[e.code] = true; 
		
		console.log('down') ;
		if(e.code==='ArrowUp'){
			abba=true;
			saka=false;
		//	isMoving=true;
		if(!animationId){
			animationId=requestAnimationFrame(render);
		}
		e.preventDefault();
		}
		
		});
	window.addEventListener('keyup', (e) => { 
		 keysPressed[e.code] = false;  
		 if(e.code==='ArrowUp'){
			 abba=false;
			 saka=true;
			// isMoving=false;
		 }
		 console.log('up');
		 });
		 window.addEventListener('blur',function(){
			 abba=false;
			 saka=false;
			 isMoving=false;
		 })
  /*
	function handleKeyboardInput(b) {
		if(abba){
			console.log('return')
		//return;
		}
		
	
 
   // const speed = 0.15;
    //const fx = Math.sin(camYaw);
    //const fz = Math.cos(camYaw);

    if (keysPressed['ArrowUp'] || keysPressed['KeyW']) {
		abba=true;
		isMoving=true;
      // camPos[0] += fx * speed;
      //  camPos[2] += fz * speed;
    }
    if (keysPressed['ArrowDown'] || keysPressed['KeyS']) {
		console.log('somedown')
		isMoving=false;
       // camPos[0] -= fx * speed;
      // camPos[2] -= fz * speed;
    }
   // if (keysPressed['ArrowLeft'] || keysPressed['KeyA']) camYaw += 0.03;
   // if (keysPressed['ArrowRight'] || keysPressed['KeyD']) camYaw -= 0.03;
}
*/
function fu(el){
		//console.log(el.value);
	}



async function loadGLB(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${url}`);

    const buffer = await res.arrayBuffer();
    const view = new DataView(buffer);

    if (view.getUint32(0, true) !== 0x46546C67) throw new Error("Not a valid GLB file");

    const jsonLength = view.getUint32(12, true);
    const jsonString = new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength));
    const gltf = JSON.parse(jsonString);

    const binOffset = 20 + jsonLength;
    const binLength = view.getUint32(binOffset, true);
    const binDataStart = binOffset + 8;
    const binData = new Uint8Array(buffer, binDataStart, binLength);

    const vertexBV = gltf.bufferViews[0];
    const indexBV = gltf.bufferViews[1];

    const vertexRawData = binData.slice(vertexBV.byteOffset || 0, (vertexBV.byteOffset || 0) + vertexBV.byteLength);
    const indexRawData  = binData.slice(indexBV.byteOffset  || 0, (indexBV.byteOffset  || 0) + indexBV.byteLength);

    // Layout: Pos(3f), Norm(3f), UV(2f), Col(4f) -> 12 floats per vertex (48 bytes)
    const stride = 48;
    const numVertices = vertexBV.byteLength / stride;
    const vertexFloats = new Float32Array(vertexRawData.buffer);

    const positions = new Float32Array(numVertices * 3);
    const normals = new Float32Array(numVertices * 3);
    const uvs       = new Float32Array(numVertices * 2);
    const colors    = new Float32Array(numVertices * 4);

    for (let i = 0; i < numVertices; i++) {
        const baseIdx = i * 12;
        positions[i*3+0] = vertexFloats[baseIdx + 0];
        positions[i*3+1] = vertexFloats[baseIdx + 1];
        positions[i*3+2] = vertexFloats[baseIdx + 2];
         // Normal (NX, NY, NZ)
        normals[i*3+0] = vertexFloats[baseIdx + 3];
        normals[i*3+1] = vertexFloats[baseIdx + 4];
        normals[i*3+2] = vertexFloats[baseIdx + 5];
        uvs[i*2+0] = vertexFloats[baseIdx + 6];
        uvs[i*2+1] = vertexFloats[baseIdx + 7];
        colors[i*4+0] = vertexFloats[baseIdx + 8];
        colors[i*4+1] = vertexFloats[baseIdx + 9];
        colors[i*4+2] = vertexFloats[baseIdx + 10];
        colors[i*4+3] = vertexFloats[baseIdx + 11];
    }

    let rawIndices;
    const primitive = gltf.meshes[0].primitives[0];
    const indexAccessorDef = gltf.accessors[primitive.indices];

    if (indexAccessorDef.componentType === 5123) {
        rawIndices = new Uint16Array(indexRawData.buffer);
    } else {
        rawIndices = new Uint32Array(indexRawData.buffer);
    }

    let minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < positions.length; i += 3) {
        const z = positions[i+2];
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
    }


    return {
        positions, uvs, colors,normals,
        indices: rawIndices,
        meta: { depth: maxZ - minZ, zShift: -minZ }
    };
}

async function initRoomLibrary() {
    console.log("Loading Assets...");
    const keys = Object.keys(ROOM_LIBRARY);
    await Promise.all(keys.map(async key => {
        try {
            const geoData = await loadGLB(ROOM_LIBRARY[key].url);
            loadedGeometries[key] = geoData;
            console.log(`Loaded: ${key} (Depth: ${geoData.meta.depth.toFixed(2)})`);
        } catch (err) {
            console.error(`Failed to load asset ${key}:`, err);
        }
    }));
    console.log("All assets ready.");
}

// ============================================================================
// LEVEL GENERATOR
// ============================================================================
function addRoomToScene(name) {
    if (!loadedGeometries[name]) return;
    const geo = loadedGeometries[name];
    activeRooms.push({
        name,
        zOffset: currentLevelLength,
        geometry: geo,
        depth: geo.meta.depth
    });
    currentLevelLength += geo.meta.depth;
}

function generateFullLevel() {
    activeRooms = [];
    currentLevelLength = 0;

    if (loadedGeometries['start']) addRoomToScene('start');

    const middlePool = Object.keys(loadedGeometries).filter(k => k !== 'start');
    if (middlePool.length === 0) return;

  //  while (currentLevelLength < 140/*LEVEL_TARGET_LENGTH*/) {
        const selectedKey = middlePool[Math.floor(Math.random() * middlePool.length)];
        console.log('selectedKey',selectedKey)
      //  const selectedKey=["chasms","chasms2",'stairs','stairs2','door']
      addRoomToScene('stairs');
      addRoomToScene('stairs2');
      addRoomToScene('chasms2');
      addRoomToScene('chasms');
      addRoomToScene('door');
       // addRoomToScene(selectedKey);
   // }
    console.log(`✅ Level Generated. Total Length: ${currentLevelLength.toFixed(2)} units.`);
}

// ============================================================================
// CRYSTAL GEOMETRY LOGIC
// ============================================================================

// Helper: Calculate normal for a triangle
function calcNormal2(a, b, c) {
    const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
    const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    let nx = uy*vz - uz*vy;
    let ny = uz*vx - ux*vz;
    let nz = ux*vy - uy*vx;
    const len = Math.hypot(nx,ny,nz)||1;
    return [nx/len, ny/len, nz/len];
}

// Create pyramid vertices (Local Space: Center at 0,0,0, Base at Y=0)

function createSquarePyramidGeometry2(size = 0.5, height = 1.5) {
    const s = size;
    const h = height;

    const apex = [0, h, 0];
    const b0 = [-s, 0, -s];
    const b1 = [ s, 0, -s];
    const b2 = [ s, 0,  s];
    const b3 = [-s, 0,  s];

    const triangles = [
        [apex, b1, b0], // Front
        [apex, b2, b1], // Right
        [apex, b3, b2], // Back
        [apex, b0, b3], // Left
        [b0, b1, b2],   // Bottom 1
        [b0, b2, b3]    // Bottom 2
    ];

    const positions = [];
    const normals = [];
    const colors = [];
    const indices = [];
    let vertexOffset = 0;

    for (const tri of triangles) {
        const normal = calcNormal(tri[0], tri[1], tri[2]);
        
        for (const p of tri) {
            positions.push(p[0], p[1], p[2]);
            normals.push(normal[0], normal[1], normal[2]);
            // Blueish Crystal Color, Alpha 1.0 (Opaque)
            colors.push(0.22, 0.26, 1.0, 1.0); 
            indices.push(vertexOffset++);
        }
    }

    return {
        positions: new Float32Array(positions),
        normals: new Float32Array(normals),
        colors: new Float32Array(colors),
        indices: new Uint16Array(indices)
    };
}

// Upload Crystal Geometry to GPU (One-time setup)
function initCrystalGeometry(gl) {
    const data = createSquarePyramidGeometry(0.25, 1.0); // Size matches roughly 1.5x1.5 footprint
    
    crystalVAO = gl.createVertexArray();
    gl.bindVertexArray(crystalVAO);

    // Position Buffer (Location 0)
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    // Normal Buffer (Location 1)
    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    // Color Buffer (Location 2)
    const colBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.colors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);

    // Index Buffer
    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
    
    crystalIndexCount = data.indices.length;

    gl.bindVertexArray(null);
    console.log("Crystal Geometry Initialized");
}

// Spawn Crystals based on XML Decal Coordinates
function spawnDebugCrystals4() {
    glassObjects.length = 0;

    const startRoom = activeRooms.find(room => room.name === "start");
    if (!startRoom) return;

    const geo = startRoom.geometry;
    const zShift = geo.meta.zShift || 0;

    // Расчет Z как раньше
    const xml_Z = -22.0625;
    const glb_Local_Z = -xml_Z; 
    const finalWorldZ = glb_Local_Z + zShift;

    console.log(`Calculated World Z: ${finalWorldZ}`);

    // ВАЖНОЕ ИСПРАВЛЕНИЕ ДЛЯ Y:
    // Если пирамиды "вгрызаются" в пол или стену, попробуй поднять их по Y.
    // Обычно в SM пол на y=0. Если твоя геометрия начинается с y=0, то pos.y=0.
    // Но если они уходят в землю, попробуй pos.y = 0.5 или 1.0
    
    const floorY = 0; // Попробуй изменить на 0.5 или 1.0, если они тонут в полу

    glassObjects.push({
        pos: [-2.4375, floorY, finalWorldZ],
        rotationY: 0,
        scale: [1, 1, 1],
        alive: true
    });

    glassObjects.push({
        pos: [2.8125, floorY, finalWorldZ],
        rotationY: Math.PI / 2,
        scale: [1, 1, 1],
        alive: true
    });
}
// ============================================================================
// CRYSTAL GEOMETRY LOGIC
// ============================================================================

// Helper: Calculate normal for a triangle
function calcNormal(a, b, c) {
    const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
    const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    let nx = uy*vz - uz*vy;
    let ny = uz*vx - ux*vz;
    let nz = ux*vy - uy*vx;
    const len = Math.hypot(nx,ny,nz)||1;
    return [nx/len, ny/len, nz/len];
}

// Create pyramid vertices (Local Space: Center at 0,0,0, Base at Y=0)
// size - половина ширины основания
// height - высота пирамиды
function createSquarePyramidGeometry(size = 0.5, height = 1.5) {
    const s = size;
    const h = height;

    const apex = [0, h, 0];
    const b0 = [-s, 0, -s];
    const b1 = [ s, 0, -s];
    const b2 = [ s, 0,  s];
    const b3 = [-s, 0,  s];

    const triangles = [
        [apex, b1, b0], // Front
        [apex, b2, b1], // Right
        [apex, b3, b2], // Back
        [apex, b0, b3], // Left
        [b0, b1, b2],   // Bottom 1
        [b0, b2, b3]    // Bottom 2
    ];

    const positions = [];
    const normals = [];
    const colors = [];
    const indices = [];
    let vertexOffset = 0;

    for (const tri of triangles) {
        const normal = calcNormal(tri[0], tri[1], tri[2]);
        
        for (const p of tri) {
            positions.push(p[0], p[1], p[2]);
            normals.push(normal[0], normal[1], normal[2]);
            // Blueish Crystal Color, Alpha 1.0 (Opaque)
            colors.push(0.22, 0.26, 1.0, 1.0); 
            indices.push(vertexOffset++);
        }
    }

    return {
        positions: new Float32Array(positions),
        normals: new Float32Array(normals),
        colors: new Float32Array(colors),
        indices: new Uint16Array(indices)
    };
}

// Upload Crystal Geometry to GPU (One-time setup)
function initCrystalGeometry(gl) {
    // --- НАСТРОЙКИ ПРОПОРЦИЙ ПИРАМИДЫ ---
    // baseWidthHalf: Половина ширины основания. 
    //   0.4 => Полная ширина 0.8 (узкое основание)
    //   0.5 => Полная ширина 1.0 (среднее)
    //   0.75 => Полная ширина 1.5 (широкое)
    
    // pyramidHeight: Высота от пола до вершины.
    //   1.5 => Стандартная
    //   2.0 => Высокая/стройная
    
    const baseWidthHalf = 0.2; // Очень узкое основание
    const pyramidHeight = 0.7;  // Высокая пирамида

    const data = createSquarePyramidGeometry(baseWidthHalf, pyramidHeight); 
    
    crystalVAO = gl.createVertexArray();
    gl.bindVertexArray(crystalVAO);

    // Position Buffer (Location 0)
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    // Normal Buffer (Location 1)
    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    // Color Buffer (Location 2)
    const colBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.colors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);

    // Index Buffer
    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
    
    crystalIndexCount = data.indices.length;

    gl.bindVertexArray(null);
    console.log(`Crystal Geometry Initialized: Width=${baseWidthHalf*2}, Height=${pyramidHeight}`);
}

// Spawn Crystals based on XML Decal Coordinates
function spawnDebugCrystals111() {
    glassObjects.length = 0;

    const startRoom = activeRooms.find(room => room.name === "start");
    if (!startRoom) return;

    const geo = startRoom.geometry;
    const zShift = geo.meta.zShift || 0; 

    // ==========================================
    // ДАННЫЕ ИЗ XML (Hardcoded для теста)
    // ==========================================
    
    // Постамет 1 (Правый кристалл)
    // <box size="0.5 1.1875 0.5" pos="-1.5 1.1875 -21.5" .../>
    const pedestal1_centerX = -1.5;
    const pedestal1_centerY = 1.1875;
    const pedestal1_centerZ = -21.5;
    const pedestal1_sizeY = 1.1875;
    
    // Кристалл 1 должен стоять на этом постаменте.
    // Обычно декаль имеет свой собственный offset относительно бокса, 
    // но для простоты поставим его в центр бокса сверху.
    const crystal1_x = pedestal1_centerX; 
    const crystal1_y_top = pedestal1_centerY + (pedestal1_sizeY / 2); // Верх бокса
    const crystal1_z_local = pedestal1_centerZ; // Или Z декаля -22.0625, если он смещен
    
    // Постамет 2 (Левый кристалл)
    // <box size="0.5 1.6875 0.5" pos="1.5 3.3125 -21.5" .../>
    const pedestal2_centerX = 1.5;
    const pedestal2_centerY = 3.3125;
    const pedestal2_centerZ = -21.5;
    const pedestal2_sizeY = 1.6875;

    const crystal2_x = pedestal2_centerX;
    const crystal2_y_top = pedestal2_centerY + (pedestal2_sizeY / 2);
    const crystal2_z_local = pedestal2_centerZ;


    // ==========================================
    // КОНВЕРТАЦИЯ В МИРОВЫЕ КООРДИНАТЫ WEBGL
    // ==========================================

    // 1. Инверсия Z (Python pack '<fff', x, y, -z)
    // Локальный Z из XML -> GLB Local Z
    const glbZ1 = -crystal1_z_local; 
    const glbZ2 = -crystal2_z_local;

    // 2. Мировая Z после сдвига комнаты
    const worldZ1 = glbZ1 + zShift; 
    const worldZ2 = glbZ2 + zShift;

    console.log(`Pedestal 1 Top Y: ${crystal1_y_top}, World Z: ${worldZ1}`);
    console.log(`Pedestal 2 Top Y: ${crystal2_y_top}, World Z: ${worldZ2}`);

    // Масштаб кристалла
    // Геометрия создана с baseWidthHalf=0.35, height=2.2
    // Чтобы он выглядел пропорционально постаменту (ширина 0.5), 
    // можно масштабировать его по X/Z до 0.5/0.7 = ~0.7, а высоту оставить или тоже уменьшить.
    // Для начала оставим scale 1.0, посмотрим как выглядит.
    const crystalScale = [1.0, 1.0, 1.0]; 

    // ==========================================
    // СОЗДАНИЕ ОБЪЕКТОВ
    // ==========================================

    // Кристалл 1 (на правом постаменте)
    glassObjects.push({
        pos: [crystal1_x, crystal1_y_top, worldZ1], // Ставим точно на верх бокса
        rotationY: 0,
        scale: crystalScale,
        alive: true
    });

    // Кристалл 2 (на левом постаменте)
    glassObjects.push({
        pos: [crystal2_x, crystal2_y_top, worldZ2],
        rotationY: Math.PI / 4, // Повернем немного для красоты
        scale: crystalScale,
        alive: true
    });
}
function spawnDebugCrystals() {
    glassObjects.length = 0;

    const startRoom = activeRooms.find(room => room.name === "start");
    if (!startRoom) return;

    const geo = startRoom.geometry;
    const zShift = geo.meta.zShift || 0; 
    const depth1=16;
    
    const figa = 13.4375;
    const h1 = 0.42;
		const x1=-0.5;
		const y1=h1;
		const z_xml_1 = -15.9375-figa;
    const x2 = 0.5;        
    const y2 = h1;
    const z_xml_2 = -15.9375-figa;
    const glbZ1 = -z_xml_1; 
    const glbZ2 = -z_xml_2;

    // 2. Мировая Z после сдвига комнаты (как это делает рендер стен)
    const worldZ1 = glbZ1 + zShift; 
    const worldZ2 = glbZ2 + zShift;

    console.log(`Crystal  World Pos: [${x1.toFixed(2)}, ${y1.toFixed(2)}, ${worldZ1.toFixed(2)}]`);
    console.log(`Crystal 2 W1orld Pos: [${x2.toFixed(2)}, ${y2.toFixed(2)}, ${worldZ2.toFixed(2)}]`);
    const crystalScale = [1.0, 1.0, 1.0]; 
   
    const x3 = 1.4625;   
    const y3 = h1;                
    const z_xml_3 = - figa -23.95;
    const glbZ3=-z_xml_3;
    const worldZ3=glbZ3+zShift;
    
	const x4 = -1.5;
    const y4 = h1;
    const z_xml_4 = -figa - 27.95;
    const glbZ4=-z_xml_4;
    const worldZ4=glbZ4+zShift;
    const x5 = -0.5;
    const y5 = 0.3;            
    const z_xml_5 = -figa-27.95;
    const glbZ5=-z_xml_5;
    const worldZ5=glbZ5+zShift;
    //chasms2 ?
	 const x6 = 0.5;
    const y6 = h1;            
    const z_xml_6 = -figa-(2*depth1)-12.05;
    const glbZ6=-z_xml_6;
    const worldZ6=glbZ6+zShift;
    const x7 = 1.5;
    const y7 = 0.52;            
    const z_xml_7 = -figa-(2*depth1)-12.05;
    const glbZ7=-z_xml_7;
    const worldZ7=glbZ7+zShift;
    //chasms?
	const x8 = 0.5-0.1;
    const y8 = 0.2;            
    const z_xml_8 = -figa-(3*depth1)-13.85;
    const glbZ8=-z_xml_8;
    const worldZ8=glbZ8+zShift;
    const x9 = 1.5-0.1;      
    const y9 = 0.3;            
    const z_xml_9 = -figa-(3*depth1)-13.85;
    const glbZ9=-z_xml_9;
    const worldZ9=glbZ9+zShift;
    const x10 = 1.5-0.1;
    const y10 = 0.3;            
    const z_xml_10 = -figa-(4*depth1)-3.85;//-figa-(3*depth1)-19.85;//3.85
    const glbZ10=-z_xml_10;
    const worldZ10=glbZ10+zShift;
    const x11 = -1.4;      
    const y11 = 0.3;            
    const z_xml_11 = -figa-(4*depth1)-3.85;// -figa-(3*depth1)-19.85;
    const glbZ11=-z_xml_11;
    const worldZ11=glbZ11+zShift;
    const x12 = 2.5;       // Смещение по X lefts
    const y12 = 0.5;            
    const z_xml_12 = -figa-(4*depth1)-14.05;//-figa-(4*depth1) -7.25-0.7-4-0.2-0.2-1.5-0.2;// ;//-13.4375 - 7.25-16.7-4-16.2-16.2-1.5-5-5-5-1.2;
    const glbZ12=-z_xml_12;
    const worldZ12=glbZ12+zShift;
    //door
     const x13 = -1.5;       // Смещение по X rights
    const y13 = 0.2;            
    const z_xml_13 = -figa-(5*depth1)-16.05;//-figa-(5*depth1)-7.25-0.7-4-0.2-0.2-1.5-0.2-2;//-13.4375 - 7.25-16.7-4-16.2-16.2-1.5-5-5-5-1.2-16-2;
    const glbZ13=-z_xml_13;
    const worldZ13=glbZ13+zShift;
    const x14 = 1.5;       // Смещение по X lefts
    const y14 = 0.2;            
    const z_xml_14 = -figa-(5*depth1)-16.05;//-13.4375 - 7.25-16.7-4-16.2-16.2-1.5-5-5-5-1.2-16-2;
    const glbZ14=-z_xml_14;
    const worldZ14=glbZ14+zShift;
    // Кристалл 1 //80+32=112
    glassObjects.push({
        pos: [x1, y1, worldZ1], 
        rotationY: 0,
        scale: crystalScale,
        alive: true
    });

    // Кристалл 2
    glassObjects.push({
        pos: [x2, y2, worldZ2], 
        rotationY: Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
     glassObjects.push({
        pos: [x3, y3, worldZ3], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x4, y4, worldZ4], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x5, y5, worldZ5], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x6, y6, worldZ6], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x7, y7, worldZ7], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x8, y8, worldZ8], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x9, y9, worldZ9], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x10, y10, worldZ10], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x11, y11, worldZ11], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x12, y12, worldZ12], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x13, y13, worldZ13], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
    glassObjects.push({
        pos: [x14, y14, worldZ14], 
        rotationY: 0,//Math.PI / 2,
        scale: crystalScale,
        alive: true
    });
}

// ============================================================================
// WEBGL SETUP
// ============================================================================
const canvas = document.getElementById('glcanvas');
const gl = canvas.getContext('webgl2', { antialias: true });
if (!gl) { alert("WebGL2 not supported!"); throw new Error("No WebGL2"); }
 
function resize() {
	/*
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
   // alert(canvas.width)
    gl.viewport(0, 0, canvas.width, canvas.height);
    */
    checkMediaState();
    updateCanvasSize();
}
window.addEventListener('resize', resize);
checkMediaState();
updateCanvasSize();
	const resizeObserver=new ResizeObserver(function(){
		updateCanvasSize();
	})
	resizeObserver.observe(canvas);
	window.addEventListener('orientationchange', function(){
		setTimeout(function(){
			checkMediaState();
			updateCanvasSize();
		},100);
	});
	function checkMediaState(){
		const mobileLandscapeQuery=window.matchMedia("(max-width:801px) and orientation: landscape)");//???
		if(mobileLandscapeQuery.matches){
			console.log('landscape')
		}else{
			console.log('pc');
		}
	}
	function updateCanvasSize(){
		const cssWidth=canvas.clientWidth;
		const cssHeight=canvas.clientHeight;
		const dpr=window.devicePixelRatio || 1;
		const webglWidth=Math.floor(cssWidth*dpr);
		const webglHeight=Math.floor(cssHeight*dpr);
		if(canvas.width !==webglWidth || canvas.height !==webglHeight){
			canvas.width=webglWidth;
			canvas.height=webglHeight;
		}
		gl.viewport(0,0,canvas.width,canvas.height);
		//updateProjectionMatrix(cssWidth,cssHeight);
		return {cssWidth,cssHeight,webglWidth,webglHeight}
	}
// 1. Room Shader (Existing Logic)

const VS_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec2 aTexCoordIn;
layout(location = 2) in vec4 aColor;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

out vec4 vColor;
out vec2 vTexCoord;
out float vShadow;

out float vViewZ;
out float vViewY;
out vec4 vFog;
out float vh;
out vec4 cli;
void main(void)
{
    vec4 viewPos = uModelViewMatrix * vec4(aPosition, 1.0);
    gl_Position = uProjectionMatrix * viewPos;
     vh=(aPosition.z-0.)/12.;
     cli=vec4(.0,0.,0.,1.);
    vViewZ = -viewPos.z;
    vViewY = viewPos.y;

    vColor = aColor;
  
   vShadow = 1.0 - aColor.a;
   
    vTexCoord = aTexCoordIn;
}
`;

/*
float hash21(vec2 p)
{
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}
*/
	
	const FS_SRC = `#version 300 es
precision highp float;
in float vh;
in vec4 vColor;
in vec2 vTexCoord;
in float vShadow;
in float vViewZ;
in float vViewY;
in vec4 vFog;
in vec4 cli;
uniform sampler2D uTexture0;
uniform bool uUseTexture;
uniform vec4 uLowerFog;
	uniform vec4 uMiddleFog;
uniform vec4 uUpperFog;


out vec4 fragColor;
uniform float fuck; 
	uniform float uFogStart;
	uniform float uFogEnd;

void main(void)
{
    vec4 white = vec4(1., 1., 1., 1.);
    vec4 red=vec4(1.0,0.,0.,.7);
    vec4 green=vec4(0.,1.,0.,.1);
    float light = 1.0 - vShadow * vShadow;
	vec3 baseColor = vColor.rgb * light;
	if (uUseTexture)
    {
        baseColor *= texture(uTexture0, vTexCoord).rgb;
    }
   float nearPlane = .05;
	//vec4 upperFog = vec4(1.0,0.0,0.0,1.0);//uUpperFog;
	//vec4 lowerFog = vec4(0.0,1.0,0.0,1.0);//uLowerFog;

   float t = .88*1.29*.5+2.83*vViewY / (-vViewZ+nearPlane) * 0.5+ 0.5;
	t=clamp(t,0.0,1.0);
	float t2 = .9-5.84*vViewY / (-vViewZ+nearPlane) * 0.5+ 0.5;
	t2=clamp(t2,0.0,1.0);
      float fogi = clamp(0.04*2.15 * (-5.0 + vViewZ), 0.0, 1.);
     
    vec4 col2 = mix(uUpperFog,uMiddleFog, t);
     vec4 fogColor2=mix(uLowerFog,col2,t2);
   vec4 vColor2 = vec4(baseColor.rgb, 0.5) * (2.0 * (1.0 - (fogi*fogi)));
   vec4 vFog2 = fogColor2 * fogi;
    vec4 modifiedColor = vec4(baseColor.rgb, 1.) * vColor2.a + vFog2;
    fragColor=modifiedColor;
}`;


// 2. Crystal Shader (New Dedicated Material)
const CRYSTAL_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aColor;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

out vec3 vNormal;
out vec3 vViewPos;
out vec3 vBaseColor;
out vec3 ulightpos;
out vec3 vsurface;
void main(void) {
	ulightpos=vec3(20.,30.,50.);
    vec4 viewPos = uModelViewMatrix * vec4(aPosition, 1.0);
    gl_Position = uProjectionMatrix * viewPos;
    
    // Transform normal to view space
    vNormal = normalize(mat3(uModelViewMatrix) * aNormal);
    vViewPos = viewPos.xyz;
    vBaseColor = aColor.rgb;
  //  vec3 swp=vec3(uModelViewMatrix*aPosition).xyz;
}`;

const CRYSTAL_FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vViewPos;
in vec3 vBaseColor;

uniform vec3 uFogColor;
uniform float uFogClearDistance;
uniform float uFogDensity;
uniform float fuck;
out vec4 fragColor;

void main(void) {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vViewPos); // View direction in view space

    // Simple Lighting
    vec3 L = normalize(vec3(0.35, 0.75, 0.55)); // Light direction
    float diffuse = max(dot(N, L), 0.0);
    float ambient = 0.3;
    
    // Specular Highlight (Shiny Crystal)
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0) * 0.8;
    
    // Fresnel Rim Effect
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 3.0);

    vec3 color = vBaseColor * (ambient + diffuse * 0.8);
    color += vec3(0.75, 0.9, 1.0) * fresnel * 0.5; // Blueish rim
    color += vec3(1.0) * spec; // White sparkle

    // Distance Fog
    float depth = max(-vViewPos.z, 0.0);
    float dist = max(depth - uFogClearDistance, 0.0);
    float fog = 1.0 - exp(-dist * dist * uFogDensity * uFogDensity);
    fog = clamp(fog, 0.0, 1.0);

    color = mix(color, uFogColor, fog);
;
    // Dither to prevent banding
    vec2 d = fract(gl_FragCoord.xy * vec2(123.34, 456.21));
    d += dot(d, d + 45.32);
    float noise = fract(d.x * d.y);
    color += (noise - 0.5) * 0.01;

    fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

// Compile Helpers
function compileShader(src, type) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        return null;
    }
    return shader;
}

function createProgram(vsSrc, fsSrc) {
    const vs = compileShader(vsSrc, gl.VERTEX_SHADER);
    const fs = compileShader(fsSrc, gl.FRAGMENT_SHADER);
    if (!vs || !fs) throw new Error("Shader compilation failed");
    
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(prog));
        throw new Error("Link error");
    }
    return prog;
}

// Initialize Programs
const program = createProgram(VS_SRC, FS_SRC);
crystalProgram = createProgram(CRYSTAL_VS, CRYSTAL_FS);

// Get Uniform Locations
const locUniformTex        = gl.getUniformLocation(program, "uTexture0");
const locUniformUseTexture = gl.getUniformLocation(program, "uUseTexture");
const locUniformLowerFog   = gl.getUniformLocation(program, "uLowerFog");
const locUniformUpperFog   = gl.getUniformLocation(program, "uUpperFog");
const locUniformMiddleFog = gl.getUniformLocation(program, "uMiddleFog");
const locUniformModelView  = gl.getUniformLocation(program, "uModelViewMatrix");
const locUniformProjection = gl.getUniformLocation(program, "uProjectionMatrix");
const locUniformFogStart   = gl.getUniformLocation(program, "uFogStart");
const locUniformFogEnd     = gl.getUniformLocation(program, "uFogEnd");

crystalLoc.modelView      = gl.getUniformLocation(crystalProgram, "uModelViewMatrix");
crystalLoc.projection     = gl.getUniformLocation(crystalProgram, "uProjectionMatrix");
crystalLoc.fogColor       = gl.getUniformLocation(crystalProgram, "uFogColor");
crystalLoc.fogClearDist   = gl.getUniformLocation(crystalProgram, "uFogClearDistance");
crystalLoc.fogDensity     = gl.getUniformLocation(crystalProgram, "uFogDensity");
crystalLoc.fogfuck = gl.getUniformLocation(crystalProgram,"fuck");

// ============================================================================
// MATH HELPERS
// ============================================================================
function perspective(fovY, aspect, near, far) {
    const f = 1.0 / Math.tan(fovY / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
        f/aspect,0,0,0,
        0,f,0,0,
        0,0,(far+near)*nf,-1,
        0,0,2*far*near*nf,0
    ]);
}

function lookAt(eye, center, up) {
    let x0,x1,x2,y0,y1,y2,z0,z1,z2,len;
    const ux=up[0],uy=up[1],uz=up[2];
    const ex=eye[0],ey=eye[1],ez=eye[2];
    const cx=center[0],cy=center[1],cz=center[2];

    z0=ex-cx; z1=ey-cy; z2=ez-cz;
    len=1/Math.hypot(z0,z1,z2); z0*=len; z1*=len; z2*=len;

    x0=uy*z2-uz*z1; x1=uz*z0-ux*z2; x2=ux*z1-uy*z0;
    len=Math.hypot(x0,x1,x2);
    if(!len){x0=0;x1=0;x2=0;} else {len=1/len; x0*=len; x1*=len; x2*=len;}

    y0=z1*x2-z2*x1; y1=z2*x0-z0*x2; y2=z0*x1-z1*x0;
    len=Math.hypot(y0,y1,y2);
    if(!len){y0=0;y1=0;y2=0;} else {len=1/len; y0*=len; y1*=len; y2*=len;}

    return new Float32Array([
        x0,y0,z0,0,
        x1,y1,z1,0,
        x2,y2,z2,0,
        -(x0*ex+x1*ey+x2*ez),
        -(y0*ex+y1*ey+y2*ez),
        -(z0*ex+z1*ey+z2*ez),
        1
    ]);
}

function multiplyMatrices(a, b) {
    const out = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            out[i * 4 + j] =
                a[0*4+j]*b[i*4+0] +
                a[1*4+j]*b[i*4+1] +
                a[2*4+j]*b[i*4+2] +
                a[3*4+j]*b[i*4+3];
        }
    }
    return out;
}

function createTranslationZ(z) {
    return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, z, 1
    ]);
}

function composeTRS(pos, yaw, scale) {
    const sx = scale[0];
    const sy = scale[1];
    const sz = scale[2];
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    return new Float32Array([
        c * sx,  0,   s * sx,  0,
        0,       sy,  0,       0,
       -s * sz,  0,   c * sz,  0,
        pos[0],  pos[1], pos[2], 1
    ]);
}

// ============================================================================
// GPU UPLOAD FOR ROOMS
// ============================================================================
function uploadGeometryToGPU(geoData) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, geoData.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, geoData.uvs, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);

    const colBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
    gl.bufferData(gl.ARRAY_BUFFER, geoData.colors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geoData.indices, gl.STATIC_DRAW);

    gl.bindVertexArray(null);

    return {
        vao,
        idxCount: geoData.indices.length,
        idxType: geoData.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
    };
}

// ============================================================================
// MOUSE CONTROL
// ============================================================================
let isDragging = false;
let lastMouseX = 0, lastMouseY = 0;

canvas.addEventListener('mousedown', e => { isDragging = true; lastMouseX = e.clientX; lastMouseY = e.clientY; });
window.addEventListener('mouseup', () => isDragging = false);
window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    camYaw   -= dx * ROTATE_SPEED;
    camPitch -= dy * ROTATE_SPEED;
    camPitch = Math.max(-Math.PI/2+0.1, Math.min(Math.PI/2-0.1, camPitch));
    lastMouseX = e.clientX; lastMouseY = e.clientY;
});

canvas.addEventListener('wheel', e => {
	return;
    e.preventDefault();
    const dirX = Math.sin(camYaw) * Math.cos(camPitch);
    const dirZ = Math.cos(camYaw) * Math.cos(camPitch);
    const delta = e.deltaY > 0 ? MOVE_SPEED : -MOVE_SPEED;
    camPos[0] += dirX * delta;
    camPos[2] += dirZ * delta;
}, { passive: false });

document.getElementById('toggleTexBtn').onclick = () => {
    USE_TEXTURE = !USE_TEXTURE;
};

document.getElementById('resetBtn').onclick = () => {
    camPos = [0, 1, 8];
    camYaw = 0;
    camPitch = 0;
    startTime = performance.now();
    levelFinished = false;
    generateFullLevel();
    spawnDebugCrystals(); // Respawn after regen
    if(!animationId)animationId=requestAnimationFrame(loop);
   
};

// ============================================================================
// MAIN LOOP
// ============================================================================


async function binit() {
    try {
        document.getElementById('info').innerText = "Loading Assets...";
        await initRoomLibrary();

        // Load Texture
        const texImg = new Image();
        texImg.crossOrigin = "anonymous";
        texImg.onload = () => {
            globalTexture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, globalTexture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texImg);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.generateMipmap(gl.TEXTURE_2D);
            
            finishInit();
        };
        texImg.onerror = () => {
            // Dummy white texture
            globalTexture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, globalTexture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255,255,255,255]));
            finishInit();
        };
        texImg.src = '/games/smash_hit/tiles.jpg';

    } catch (e) {
        console.error("Fatal Error:", e);
        alert(e);
        document.getElementById('info').innerText = "Error: " + e.message;
    }
}

function finishInit() {
    // 1. Generate Level Structure
    generateFullLevel();
    
    // 2. Initialize Crystal Geometry (VAO/Buffers)
    initCrystalGeometry(gl);
    
    // 3. Spawn Crystal Instances (Positions)
    spawnDebugCrystals();
    
    document.getElementById('info').innerText = `Ready! Level: ${currentLevelLength.toFixed(1)}. Crystals: ${glassObjects.length}.`;
    
    // Start Render Loop
   animationId = requestAnimationFrame(loop);
  // render();
}
  const camrad=0.5;
  const camera={prevdist:0,distance:0,speed:3};
  const player={prevx:0,prevy:0,x:0,y:0};
	const FIXED_STEP=1/60;
	let accum=0;
	let lastTime=null;
	let shaderTime=0;
	const prevcampos=new Float32Array(3);
	const rendercampos=new Float32Array(3);
	
	document.addEventListener('visibilitychange',function(){
		if(!document.hidden){
			lastTime=null;
			accum=0;
		}
	})
	const speed = 0.15;
    const fx = Math.sin(camYaw);
    const fz = Math.cos(camYaw);
function loop(time) {
	//time*=0.001;
	//time*=1000.0;
    if (lastTime===null){
		lastTime=time;
		if(animationId)animationId=requestAnimationFrame(loop);
		return;
	} 
   // const elapsedSeconds =  (time - startTime) / 10000*10;
    //then=time;
 
     let frameTime=(time-lastTime)/1000;
     lastTime=time;
     if(frameTime > 0.25) frameTime=0.25;
     accum+=frameTime;
     shaderTime+=frameTime;
     while(accum>=FIXED_STEP){
		 updatePhysics(FIXED_STEP)
		 accum -=FIXED_STEP;
	 }
	 const alp=accum/FIXED_STEP;
    //  console.log('cam ',camPos[2])
    render(alp,time/1000);
 /*
  if(isMoving || abba){
        camPos[0] += fx*elapsedSeconds;
        camPos[2] += fz*elapsedSeconds;
	}
	//else if(isMoving || saka){
	  //   camPos[0] -= fx * speed;
      //   camPos[2] -= fz * speed;
		
	//}
   
   if(camPos[2] >= 116.0){
	   console.log('stoping');
	   if(animationId) {
		   cancelAnimationFrame(animationId);
		   animationId=null;
	  }
   }
    if (!levelFinished && (elapsedSeconds > MAX_LEVEL_TIME || camPos[2] > currentLevelLength - 5)) {
        document.getElementById('info').innerText = "LEVEL COMPLETE! Press Reset.";
        // levelFinished = true; // Optional stop
    }
 */
 
 /*
    gl.clearColor(FOG_MIDDLE[0], FOG_MIDDLE[1], FOG_MIDDLE[2], FOG_MIDDLE[3]);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE); // Draw both sides for debugging/simplicity
    gl.disable(gl.BLEND);     // Opaque pass only

    if (activeRooms.length > 0) {
        const targetX = camPos[0] + Math.sin(camYaw) * Math.cos(camPitch);
        const targetY = camPos[1] + Math.sin(camPitch);
        const targetZ = camPos[2] + Math.cos(camYaw) * Math.cos(camPitch);

        const viewMatrix = lookAt(camPos, [targetX, targetY, targetZ], [0, 1, 0]);
        const projMatrix = perspective(Math.PI / 3, canvas.width / canvas.height, 0.1, 500.0);

        // --- PASS 1: DRAW ROOMS ---
        gl.useProgram(program);
        gl.uniformMatrix4fv(locUniformProjection, false, projMatrix);
       // gl.uniform1f(locUniformFogStart, 10.0);
       // gl.uniform1f(locUniformFogEnd, 15.0);
        gl.uniform4fv(locUniformLowerFog, new Float32Array(FOG_LOWER));
        gl.uniform4fv(locUniformMiddleFog, new Float32Array(FOG_MIDDLE));
        gl.uniform4fv(locUniformUpperFog, new Float32Array(FOG_UPPER));
        
        if (globalTexture) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, globalTexture);
            gl.uniform1i(locUniformTex, 0);
        }
        gl.uniform1i(locUniformUseTexture, USE_TEXTURE ? 1 : 0);

        for (const room of activeRooms) {
            if (!room.geometry.gpuBuffers) {
                room.geometry.gpuBuffers = uploadGeometryToGPU(room.geometry);
            }
            const bufs = room.geometry.gpuBuffers;
            const shift = room.geometry.meta.zShift || 0;
            const finalZOffset = room.zOffset + shift;

            const modelMatrix = createTranslationZ(finalZOffset);
            const modelViewMatrix = multiplyMatrices(viewMatrix, modelMatrix);

            gl.bindVertexArray(bufs.vao);
            gl.uniformMatrix4fv(locUniformModelView, false, modelViewMatrix);
            gl.drawElements(gl.TRIANGLES, bufs.idxCount, bufs.idxType, 0);
        }
        gl.bindVertexArray(null);

        // --- PASS 2: DRAW CRYSTALS ---
        if (crystalVAO && glassObjects.length > 0) {
            gl.useProgram(crystalProgram);
            gl.uniformMatrix4fv(crystalLoc.projection, false, projMatrix);
            
            const fogRGB = new Float32Array([FOG_MIDDLE[0], FOG_MIDDLE[1], FOG_MIDDLE[2]]);
            gl.uniform3fv(crystalLoc.fogColor, fogRGB);
            gl.uniform1f(crystalLoc.fogClearDist, 10.);//10.
            gl.uniform1f(crystalLoc.fogDensity, .28);//.05 .48
          //  gl.uniform1f(crystalLoc.fogfuck, Number(fuck3.value));

            gl.bindVertexArray(crystalVAO);

            for (const obj of glassObjects) {
                if (!obj.alive) continue;
                
                const modelMatrix = composeTRS(obj.pos, obj.rotationY, obj.scale);
                const modelViewMatrix = multiplyMatrices(viewMatrix, modelMatrix);
                
                gl.uniformMatrix4fv(crystalLoc.modelView, false, modelViewMatrix);
                gl.drawElements(gl.TRIANGLES, crystalIndexCount, gl.UNSIGNED_SHORT, 0);
            }
            gl.bindVertexArray(null);
        }
    }

  */
  if(animationId)animationId=requestAnimationFrame(loop);
}
	function render(alp, timeSeconds){
		const renderdist=camera.prevdist+(camera.distance-camera.prevdist)*alp;
		//rendercampos[0]=renderdist;//camPos[0];
		rendercampos[0]=prevcampos[0]+(camPos[0]-prevcampos[0])*alp;
		//rendercampos[0]=camPos[0]+(camPos[0]+prevcampos[0])*alp;
		rendercampos[1]=camPos[1];
		//rendercampos[2]=camPos[0]+(prevcampos[0]-camPos[0])*alp;
		rendercampos[2]=prevcampos[2]+(camPos[2]-prevcampos[2])*alp;
		gl.clearColor(FOG_MIDDLE[0], FOG_MIDDLE[1], FOG_MIDDLE[2], FOG_MIDDLE[3]);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE); // Draw both sides for debugging/simplicity
    gl.disable(gl.BLEND);     // Opaque pass only

    if (activeRooms.length > 0) {
        //const targetX = camPos[0] + Math.sin(camYaw) * Math.cos(camPitch);
        //const targetY = camPos[1] + Math.sin(camPitch);
       // const targetZ = camPos[2] + Math.cos(camYaw) * Math.cos(camPitch);
		const targetX=rendercampos[0]+ Math.sin(camYaw) * Math.cos(camPitch);;
		const targetY=rendercampos[1] + Math.sin(camPitch);
		const targetZ=rendercampos[2]+Math.cos(camYaw) * Math.cos(camPitch);
        const viewMatrix = lookAt(camPos, [targetX, targetY, targetZ], [0, 1, 0]);
        const projMatrix = perspective(Math.PI / 3, canvas.width / canvas.height, 0.1, 500.0);

        // --- PASS 1: DRAW ROOMS ---
        gl.useProgram(program);
        gl.uniformMatrix4fv(locUniformProjection, false, projMatrix);
       // gl.uniform1f(locUniformFogStart, 10.0);
       // gl.uniform1f(locUniformFogEnd, 15.0);
        gl.uniform4fv(locUniformLowerFog, new Float32Array(FOG_LOWER));
        gl.uniform4fv(locUniformMiddleFog, new Float32Array(FOG_MIDDLE));
        gl.uniform4fv(locUniformUpperFog, new Float32Array(FOG_UPPER));
        
        if (globalTexture) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, globalTexture);
            gl.uniform1i(locUniformTex, 0);
        }
        gl.uniform1i(locUniformUseTexture, USE_TEXTURE ? 1 : 0);

        for (const room of activeRooms) {
            if (!room.geometry.gpuBuffers) {
                room.geometry.gpuBuffers = uploadGeometryToGPU(room.geometry);
            }
            const bufs = room.geometry.gpuBuffers;
            const shift = room.geometry.meta.zShift || 0;
            const finalZOffset = room.zOffset + shift;

            const modelMatrix = createTranslationZ(finalZOffset);
            const modelViewMatrix = multiplyMatrices(viewMatrix, modelMatrix);

            gl.bindVertexArray(bufs.vao);
            gl.uniformMatrix4fv(locUniformModelView, false, modelViewMatrix);
            gl.drawElements(gl.TRIANGLES, bufs.idxCount, bufs.idxType, 0);
        }
        gl.bindVertexArray(null);

        // --- PASS 2: DRAW CRYSTALS ---
        if (crystalVAO && glassObjects.length > 0) {
            gl.useProgram(crystalProgram);
            gl.uniformMatrix4fv(crystalLoc.projection, false, projMatrix);
            
            const fogRGB = new Float32Array([FOG_MIDDLE[0], FOG_MIDDLE[1], FOG_MIDDLE[2]]);
            gl.uniform3fv(crystalLoc.fogColor, fogRGB);
            gl.uniform1f(crystalLoc.fogClearDist, 10.);//10.
            gl.uniform1f(crystalLoc.fogDensity, .28);//.05 .48
          //  gl.uniform1f(crystalLoc.fogfuck, Number(fuck3.value));

            gl.bindVertexArray(crystalVAO);

            for (const obj of glassObjects) {
                if (!obj.alive) continue;
                
                const modelMatrix = composeTRS(obj.pos, obj.rotationY, obj.scale);
                const modelViewMatrix = multiplyMatrices(viewMatrix, modelMatrix);
                
                gl.uniformMatrix4fv(crystalLoc.modelView, false, modelViewMatrix);
                gl.drawElements(gl.TRIANGLES, crystalIndexCount, gl.UNSIGNED_SHORT, 0);
            }
            gl.bindVertexArray(null);
        }
    }

		
	}
	let spee=6;
	function updatePhysics(dt){
		
		let bu=116.0;
		/*
		let corlen=12*5*32*1;
		camera.prevdist=camera.distance;
		let nextdistance=camera.distance+camera.speed*dt;
		//console.warn("nextdistance ",nextdistance);
		if(nextdistance > corlen){
			nextdistance=corlen;
		}
		
		//for(const obstacle of obstacles){
			//if(!obstacle.enabled || obstacle.depth)continue;
		const obstart=bu;
		const obend=bu+0.1;
		const camstart=camera.prevdist-camrad;
		const camend=nextdistance+camrad;
		if(camend >= obstart && camstart <= obend ){
			//obstacle.hit=true;
			nextdistance=obstart-camrad;
			camera.speed=0;
			onobsthit();
			//break;
		}
	//	if(isMoving || abba){
     //   camPos[0] += fx*elapsedSeconds;
     //   camPos[2] += fz*elapsedSeconds;
	//}
	//}
	camera.distance=nextdistance;
	*/
	if(isMoving){
	prevcampos[0]=camPos[0];
	prevcampos[2]=camPos[2];
	camPos[0]+=fx*spee*dt;
	let nextdist=camPos[2]+=fz*spee*dt;
	const obstart=bu;
		const obend=bu+0.1;
		const camstart=prevcampos[2]-camrad;
		const camend=nextdist+camrad;
		if(camend >= obstart && camstart <= obend ){
			//obstacle.hit=true;
			nextdist=obstart-camrad;
			//camera.speed=0;
			//onobsthit();
			isMoving=false;
			spee=0;
			alert("yes")
			//break;
		}
	//console.log('z ',prevcampos[2])//114.59
}
 
	}
	


window.addEventListener('load',binit);

function dostart(){
	
	console.log('anim ',animationId)
	isMoving=!isMoving;
		if(!animationId)animationId = requestAnimationFrame(loop);
		
	//}
}
