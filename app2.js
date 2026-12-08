const https=require( "https");
const fs =require( "fs");
const fsi = require('fs/promises')
const url = require('url');
// sudo scp .env root@chatikon.ru:fact  unable to get local issuer certificate
const express = require('express');
const {ExpressPeerServer} = require('peer');
const cookieParser = require('cookie-parser');
var WebSocket = require('ws');
const crypto = require('crypto');
const passport = require("passport");
const session = require('express-session');
const mariadb = require('mariadb');
const { obid } = require('./libs/utils.js');
const fileUpload = require('express-fileupload');
const path = require('path');
const { spawn } = require('child_process')
const jwt = require('jsonwebtoken');
const jwtsecret = "igaanegoposchte";
const render = require('./libs/render.js');
const shortid = require('shortid');
const admin = require('./router/admin.js');


const stream = require('./router/stream.js');
const wallet = require('./router/wallet.js');
const games = require('./router/games.js');
const developers = require('./router/developers.js');
const rateLimit = require('express-rate-limit');

const { sendmessage, maximg } = require('./libs/maxbot.js');
const axios = require('axios').default;


const bodyParser =require('body-parser');

var cors = require('cors')
var mediasoupadmin = "no";

const onLine = new Map();

const { config } = require('dotenv');

config();



const pool = mariadb.createPool({ 
  //  host: process.env.DB_HOST, 
    user: process.env.DB_USER, 
    password: process.env.DB_PASSWORD,
    connectionLimit: 5 ,
   // trace: true,
    database:'chatikon',
    bigIntAsNumber: true
});
const app = express();

const suka = "./public";

app.use(express.static(suka));
if(process.env.DEVELOPMENT !=="yes")app.set('env','production')
//app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload());
app.use(render({root:'views', development: true}));
require('./auth/auth.js')(pool, passport);

app.use(session({
	secret:'blabla',
	resave:false,
	saveUninitialized: true,
	cookie:{
		secure:false,
		maxAge: 24 * 60 * 60 * 1000
	},
	maxAge: 24 * 60 * 60 * 1000
}))

app.use(passport.initialize());
app.use(passport.session());
app.use(async(req, res, next)=>{
	req.app.locals.user = req.user;
	let isln = req.get('Accept-Language');
	let langstr = (isln&&isln.includes('ru')? 'ru':isln&&isln.includes('zh')?'zh': 'en');
	//console.log('langstr ',langstr);
  req.app.locals.ln =  langstr;
  
  if(!req.session.suka){
	  let sess = getShortTimeId();
	  req.session.suka = sess;
  } 
  if(!req.cookies.kuk){  
	res.cookie('kuk', 'no', {
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1 день в миллисекундах
     path: '/',
     sameSite: 'lax',
    httpOnly: true,
    secure: (process.env.DEVELOPMENT=="yes"?false:true)
  });
    // console.log("kuki ",req.cookies.kuk);
     
 }else{
	// console.log("kuki2 ",req.cookies.kuk);
 }
 req.app.locals.kuk=req.cookies.kuk;
	  req.app.locals.sess = (req.user?req.user.id:req.session.suka);
		next();
	})

app.use((req, res, next)=>{
	req.db = pool;
	next();
})

app.use('/admin', admin);
app.use('/stream', stream);



 wallet(app);
 games(app);
 developers(app);

app.get('/errnotfound', async(req,res)=>{
	res.rendel('errnotfound',{});
})


function createJWT(payload, secret){
	return jwt.sign(payload, secret, {
		expiresIn:'1h',
		algorithm:'HS256'
		
	});
}


function getShortTimeId() {
  const now = new Date();
  
  // Берем часы, минуты, секунды и миллисекунды
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const ms = now.getMilliseconds().toString().padStart(3, '0');
  
  // Склеиваем в одно большое число: ЧЧММССммм
  return Number(`${hours}${minutes}${seconds}${ms}`);
}
 
app.get("/", async(req, res)=>{
	//console.log("REQ.QUERY: ", req.query);
	//console.log('headers ', req.headers['purpose']||req.headers['sec-fetch-dest']);
	if(req.headers['purpose']==='image'||req.headers['sec-fetch-dest']==='image'){
	//	console.log('ignore image');
		return res.status(404).end();
		}
	//console.log("SUKA", req.path);
	
	let token = createJWT({ mama: shortid()}, jwtsecret );
	let db = req.db;
	let ip = req.ip;
	//console.log('session ', req.session , ' and ', req.session.suka);
	
	res.rendel('main', { tok: token, lang: 'ru', uuid: crypto.randomUUID() });
})

app.post("/maxwebhook", async(req,res)=>{
	//console.log("headers: ", req.headers);
	//if (apiSecret !== process.env.MY_EXPECTED_SECRET) {return res.status(403).send('Unauthorized');}
	//console.log("body ",req.body);
	let m = req.body;
	if(m.update_type == "message_created"){
	if(m.message&&m.message.body.text == "/hello"){
		try{
		let a = await pool.query('select id, name,brole, createdAt from users order by id desc limit 5');
		if(a.length > 0)await sendmessage({format:"html", txt: getidata(a)});
	}catch(er){
		await sendmessage({txt:er.message});
	}
	}
}
	res.status(200).send({ message: "ok" });
})
function getidata(n){
	let s='';
	n.forEach(function(el,i){
		s+=`<b>${el.id})</b> ${el.name}, ${(el.brole=='admin'?'admin':'user')}, ${el.createdAt}<br>\n`;
	});
	return s;
}

app.get("/jstream", async(req, res)=>{
	let token = createJWT({ mama: shortid()}, jwtsecret );
	//botMessage('see alik');
	res.json({message:'ok'});
//	res.rendel('jstream',{ tok: token,lang:'ru' });
})

app.post("/probaD",async function(req,res){
	let txt=req.body.txt;
	if(!txt){
		return res.json({message:"not ok"});
	}
	sendmessage({format:"html",txt:txt});
	res.json({message:"ok"});
})
app.post("/setBanner",async function(req,res){
	let txt=req.body.txt;
	if(!txt){
		return res.json({message:"not ok"});
	}
	console.log("txt ", txt);
	res.cookie('kuk', txt);
	sendmessage({format:"html",txt:"cookies set "+txt});
	res.json({message:"ok"});
	})
	app.get("/privacy",async function(req,res){
		res.rendel("privacy",{});
	})
	app.get("/terms",async function(req,res){
		res.rendel("terms",{});
	})
	app.get("/consent",async function(req,res){
		res.rendel("consent",{});
	})
	app.post("/sendAbuse",async function(req,res){
		let txt=req.body.txt;
		if(!txt){
			return res.json({error:true,message:"Выберите причину"});
		}
		res.json({message:"ОК, модератор принял вашу жалобу"});
	});
app.post("/januscb", async(req,res)=>{
	//console.log('januscb',JSON.stringify(req.body));
	try{
	if(Array.isArray(req.body)){
		req.body.forEach(function(el, i){
			if(el.emitter==="MyJanusInstance"){
			if(el.event){
				if(el.event.plugin==="janus.plugin.videoroom"){
						if(el.event.data.event==="destroyed"){
							let n = el.event.data.room;
							if(n){
								if(janusonline.has(n)){
									//console.log("janusonline ", janusonline);
									//console.log("it looks like we destroying room ", n);
									janusonline.delete(n);
									broadcast_gesamt({type: "janus", subtype: "removeroom", roomid: n });
												broadcast_room({ type: "janus", subtype: "disappear2", room: "/"+n});
									//console.log("janusonline ", janusonline);
								}
							}
						}
						}
			}	
			}
		});
	}
}catch(e){
	//console.log(e);
}
	res.json({message:'ok'});
})





app.post('/api/auth', (req, res, next)=>{
	passport.authenticate("local", (err, user, info)=>{
		//console.log("err, user, info: ", err, user, info);
		if(err){
			return next(err);
		}
		if(!user){
			res.json(info);
			return;
		}
		req.logIn(user, (err)=>{
			if(err){
				return next(err);
			}
	
		res.json({ user: user });
		});
	})(req, res, next);
})
app.post('/logout', (req, res)=>{
	console.log('logout');
	req.logOut((err)=>{
		if(err){
			res.json({message:err, status:300});
			return;
		}
	});
	res.json({message: "ok", status:200 });
})


	

app.post('/setfingerprint', async(req, res)=>{
	let { str } = req.body;
	if(!str){
		return res.json({ error: true, message: 'no string' });
	}
	let a;
	try{
		a = sha1(str);
		res.json({ message: 'ok', str: a });
	}catch(e){
		res.json({ error: true, message: e});
	}
})
function sha1(str){
	return crypto.createHash('sha1').update(str).digest('hex');
}

app.get('/admin', async(req,res)=>{
	res.rendel('admin', {});
})

app.post('/api/register', (req, res, next)=>{
	passport.authenticate("local-signup", (err, user, info)=>{
		//console.log("err, user, info: ", err, user, info);
		if(err){
			return next(err);
		}
		if(!user){
			res.json(info);
			return;
		}
		req.logIn(user, (err)=>{
			if(err){
				return next(err);
			}
			//console.log("USERNAME: ", info.username);
	//	oni(info.name, " registered");
		res.json({ user: user,info:info });
		});
	})(req, res, next);
})

app.get("/dashboard", secured, isAdmin(['admin']), async(req, res)=>{
//	let db = req.db;
	
	try{
	
	}catch(err){
		//console.log(err);
	}
	res.rendel('dashboard', {  });
})


const { OAuth2Client } = require('google-auth-library');
const cl = new OAuth2Client();
app.post('/checkGoogle', async(req, res)=>{
	let { token } = req.body;
	if(!token){
		return res.json({ error: true, message: 'no token or name' });
	}
	try{
	const ticket = await cl.verifyIdToken({
		idToken: token,
		audience: "670345469807-00tg40l1deqkmqqkc9db01r76tva6ien.apps.googleusercontent.com"
	});
	const payload = ticket.getPayload();
	const userid = payload['sub'];
	const name = payload['name'];
	res.json({ userid: userid, name: name });
}catch(e){
	res.json({ error: true, message: e });
}
})


function verifyJWT(token, secret){
	try{
		return jwt.verify(token, secret);
	}catch(err){
		//console.log(err);
		return null;
	}
}
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, //15 min
	max:100
})

app.post("/turn", async(req,res)=>{
	let { tok } = req.body;
	if(!tok){
		return res.json({ username: 'valik', password: '1234'});
	}
	const decoded = verifyJWT(tok, jwtsecret);
	if(!decoded){
		return res.json({ username: 'salik', password: '1234'});
	}
	const timestamp = Math.floor(Date.now() / 1000)+3600;
	const username = `${timestamp}:chatikon.ru`;
	const password = crypto.createHmac('sha1', 'abba41,c').update(username).digest('base64');
	
	res.json({ username, password });
})
app.get("/api/getSettings", checkAuth, checkRole(['admin']), async(req, res)=>{
		res.json({ content: res.compile('settings', {})});
})

app.get('/getMessages', async(req,res)=>{
	let db = req.db;
	try{
		await db.query(`DELETE FROM chat_messages 
WHERE created_at < (
    SELECT created_at FROM (
        SELECT created_at 
        FROM chat_messages 
        ORDER BY created_at DESC 
        LIMIT 1 OFFSET 39
    ) AS tmp
);`);
		let result = await db.query('select message,fromi from chat_messages');
	

		res.json({result:result});
	}catch(e){
		res.json({error:true, error: e});
	}
})



function checkAuth(req, res, next){
	if(req.isAuthenticated()){
		return next();
	}
	return res.status(401).send({ message: 'Залогиньтесь.'});
}
function secured(req, res, next){
	if(req.isAuthenticated()){
		return next();
	}
	res.redirect('/about');
}
function checkRole(roles){
	return function(req, res, next){
		if(roles.includes(req.user.brole)){
			return next();
		}
		return res.status(401).send({ message: 'Недостаточно прав!' });
	}
}
function isAdmin(roles){
	return function(req, res, next){
		if(roles.includes(req.user.brole)){
			return next();
		}
		return res.redirect('/');
	}
}



const dkey = "/etc/letsencrypt/live/chatikon.ru/privkey.pem";
const dcert = "/etc/letsencrypt/live/chatikon.ru/fullchain.pem";

const http = require('http')
const port = 3000;
var servi;


servi=http.createServer(app);
servi.listen(port, () => {
 console.log(`Started on localhost:${port}`);
})
let serverPeer=http.createServer(app)

const ORIGINAL = "https://chatikon.ru";
//const serverPeer = http2.createSecureServer({
 //    key: fs.readFileSync(process.env.DEVELOPMENT=="yes"?"certs/privkey.pem":dkey),
 //    cert: fs.readFileSync(process.env.DEVELOPMENT=="yes"?"certs/fullchain.pem":dcert),maxVersion:'TLSv1.2',minVersion:'TLSv1.2',allowHTTP1:true
 //   },app);
const wsServer = new WebSocket.Server({server: servi, verifyClient:(info,cb)=>{
	//console.log('info.origin: ', info.origin);
if(process.env.DEVELOPMENT === "yes"){cb(true);return;}else{
if(info.origin === ORIGINAL){cb(true);return;}
cb(false);
	}
	},/*, perMessageDeflate:{zlibDeflateOptions:3},zlibInflateOptions:{chunkSize:512}, threshold: 512 */});
const peerServer = ExpressPeerServer(serverPeer, {

    proxied: true,
    debug: true,
    // allow_discovery: true,//Allow to use GET /:key/peers
    path: '/peerjs',
    
    secure: true,//process.env.DEVELOPMENT != 'yesi',
    key: 'peerjs',
  //  ssl: process.env.DEVELOPMENT != 'yesi' ? {
   //     key: fs.readFileSync(process.env.DEVELOPMENT=="yes"?"certs/privkey.pem":dkey),
    //    cert: fs.readFileSync(process.env.DEVELOPMENT=="yes"?"certs/fullchain.pem":dcert),maxVersion:'TLSv1.2',minVersion:'TLSv1.2',allowHTTP1:true
    //} : {}
});
app.use( peerServer);
//serverPeer.listen(9000, () => {
   // console.log('✅ PeerJS сервер запущен на порту 9000');
//});
peerServer.on('connection', (client) => {
	//console.log('peer connected ');
})
let waitingQueue = [];
let matchedIds = new Map();

function log (text) {
  const time = new Date()
  console.log('[' + time.toLocaleString() + '] ' + text)
}

	function noop() {}

	const interval = setInterval(function ping() {
  wsServer.clients.forEach(function each(ws){
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    ws.ping(noop);
  });
		},
 10000 * 60*3
 );
  const isdev=(process.env.DEVELOPMENT==="yes"?true:false);
 
  
	function heartbeat() {
  this.isAlive = true;
	}

var janusonline = new Map();

	wsServer.on('connection', async function (socket, req) {
	socket.isAlive = true;
  socket.on("pong", heartbeat);
 // console.log('req.url ', req.url);
  
	socket.burl = req.url;
	socket.dynamo = false;
	socket.isLogged = "no";
	
  const ip = req.socket.remoteAddress;
  
	 let ni = getJanusCount();
	if(check_fakes(req.url)) broadcast_janus_fake({ type: "fake", subtype: "januscount", count: ni });
  
  const re = /([0-9]{1,3}[\.]){3}[0-9]{1,3}/;
	if(process.env.DEVELOPMENT == "yes"){
		
		try{
	let r3 = "23.23.22.35";	
	socket.banip = r3;
	//wsend(socket, { type: "vip", vip: r3 })
}catch(e){console.log(e)}
	//console.log(r3);
	}else{
		try{
let a = ip.match(re);
let r = a[0];
socket.banip = r;
//wsend(socket, { type:'vip', vip: r })
}catch(e){
console.log(e)
}
}
  socket.id = obid();
  wsend(socket, { type: 'welcome', socketid: socket.id });
  broadcasti({ type: 'online', online: wsServer.clients.size })
  if(janusonline.size !=0)broadcast_gesamt({type:"janus", who: [...janusonline ], subtype: "all"});
  
 
  
  
  
  
  
  
  
  
  
  let msg;
  socket.on('message', async function onmsg(message)  {
	  
	  try{
     msg = JSON.parse(message)
     //if(msg.emitter=='MyJanusInstance'){
   // console.log('msg from websocket ',msg);
//}
}catch(e){return;}

  if(msg.request == 'janus'){
	if(msg.subtype == "owner"){

		maximg({ src: msg.src, txt: "Jemand enabled janus" });
	
	}
	handleJanus(socket, msg, WebSocket, wsServer, pool);
	return;
}
    switch (msg.type) {
     case "target":
     sendtotarget(msg);
     break
     
        case "helloServer":
        socket.userId = msg.userId;
        socket.nick = msg.nick;
       
        
        wsend(socket, { type: "helloServer", socketId: socket.id });
        break
        case 'introduce':
        socket.nick = msg.nick;
        break
        case 'msg':
        //console.log('msg ', msg);
        broadcast_room(msg);
        
        break
        case 'fakemsg':
        await broadcast_janus_msg(msg);
        break;
      default:
        break
    }
  })
	socket.on('error', function(e){
	console.log("ERROR ***: ", e);
	socket.terminate();
	})
  socket.on('close', (code, reason) => {
	 // console.log("websocket closed");
	  clearTimeout(this.pingTimeout);
    broadcasti({ type: 'online', online: wsServer.clients.size })
   janusclose(socket);
   if(check_fakes(socket.burl)){
	let ni = getJanusCount();
	broadcast_janus_fake({ type: "fake", subtype: "januscount", count: ni });
}
    })
})
	function wsend(ws, obj) {
  try {
   let a = JSON.stringify(obj);
    if (ws.readyState === WebSocket.OPEN) ws.send(a);
  } catch (e) {}
	}
	function broadcast(obj){
	for (let el of wsServer.clients) {
		//console.log('broadcasto3 ');
		if(el.burl=="/gesamt")wsend(el, obj);
	}
	}
	function dynamic(obj){
	for (let el of wsServer.clients) {
		//console.log('broadcasto3 ');
		if(el.dynamo)wsend(el, obj);
	}
	}

	function getSocket(id){
	for (let el of wsServer.clients) {
		//console.log("el.id == id ", el.id, ' = ', id);
		if(el.id == id){
			return el;
		}
	}
	return undefined;
	}
function broadcasti(obj){
	for (let el of wsServer.clients) {
		//console.log('broadcast', obj);
		wsend(el, obj);
	}
}
function broadcast_admin(obj){
	//console.log('brooadcast amin');
	for (let el of wsServer.clients) {
		//if(el.burl == "/administrator"){
	//	console.log('brooadcast amin' ,wsServer.clients.size);
		wsend(el, obj);
	//}
	}
}
	function broadcast_janus_fake( obj){
	for (let el of wsServer.clients) {
		let b =(el.burl == "/600000" || el.burl == "/600001" || el.burl == "/600002" || el.burl == "/600003" || el.burl == "/600004" || el.burl == "/600005")
		//console.log("what the fuck  ",el.burl,' ',b);
	if(el.burl == "/600000" || el.burl == "/600001" || el.burl == "/600002" || el.burl == "/600003" || el.burl == "/600004" || el.burl == "/600005"){
	wsend(el, obj);
		}
	}
	}
 function check_fakes(a){
	
	if(a == '/600000' || a == '/600001' || a == '/600002' || a == '/600003' || a == '/600004' || a == '/600005'){
		return true;
	}
	return false;
}
	async function broadcast_janus_msg(obj){
		broadcast_janus_fake(obj);
	let usid = obj.room;
	//console.log('obj ',obj);
	if(usid == "/600000" || usid == "/600001" || usid == "/600002" || usid == "/600003" || usid == "/600004" || usid == "/600005"){
	try{
	//	console.log('from ', obj.from,obj.txt);
	if(obj.message)	{
		//console.log("suka ",obj);
		await pool.query('insert into chat_messages(message,froma) values(?,?)', [ obj.message, obj.fromi ]);
		await sendmessage({ format: 'html', txt: '<b>' + obj.fromi + ':</b> ' + obj.message});
	}	
	await pool.query(`DELETE FROM chat_messages WHERE created_at < CURDATE() - INTERVAL 7 DAY`);
		}catch(e){
			console.log(e);
			}
		}		
	}
	
	function getJanusCount(){
	let n = 0;
	for (let el of wsServer.clients) {
		if(el.burl == "/600000" || el.burl == "/600001" || el.burl == "/600002" || el.burl == "/600003" || el.burl == "/600004" || el.burl == "/600005"){
			n++;
		}
	}
	return n;
	}
	function sendtotarget(obj){
	for (let el of wsServer.clients) {
		if(el.id == obj.target){
			wsend(el, obj);
			return;
		}
		//wsend(el, { type: "target", subtype: "notfound" });
	}
	}
function getPairsCount(){
	var kk=0;
	for (let el of wsServer.clients) {
    if (el.target) {
		//console.log("el.target **** ", el.target);
		kk++;
	}}
	return kk;
}
function deleteConnection(id){
	for (let el of wsServer.clients) {
		if(el.id == id){
			el.terminate();
			return;
		}
	}
}

function handleJanus(socket, msg, WebSocket, wsServer, pool){
	if(msg.subtype  == "owner"){
		socket.owner = true;
		socket.roomid = msg.roomid;
		socket.streamid = msg.streamid;
		if(!janusonline.has(socket.roomid)) {

	
	 janusonline.set(socket.roomid, { roomid: socket.roomid, streamid: msg.streamid, src: msg.src, nick: msg.nick, views: 0 });
	// broadcast({ type: "dynamic", sub: "add", id: socket.id, nick: socket.nick, status: 'free', camcount: onLine.size });
	let a = janusonline.get(socket.roomid);
	//console.log('a.views ', a.views);
	//console.log("add ", msg.streamid);
	broadcast_gesamt({type:'janus', subtype: 'add', roomid: msg.roomid, src:msg.src,nick:msg.nick,userid:msg.userid, streamid: msg.streamid, views: a.views}); 
}
	}else if(msg.subtype == "remove"){
		//console.log('on remove ', msg);
		janusclose(socket);
	}else if(msg.subtype=="getposter"){
		//console.log(msg);
		let a = janusonline.get(msg.streamid);
		//console.log('a ', a);
		if(!a)return;
		//console.log(a.src);
		wsend(socket,{type:"janus",subtype: msg.subtype, src:a.src});
	}else if(msg.subtype == "subscriber"){
		//console.log("subscriber");
		socket.streamid = msg.streamid;
		socket.roomid = msg.userid
		if(janusonline.has(msg.userid)){
			let a = janusonline.get(msg.userid);
			let b = Number(a.views);
			
			b = b + 1;
			a.views = b;
			broadcast_gesamt({ type: "janus", subtype: "onviews", roomid: msg.userid, views: b, userid: msg.userid, streamid: socket.streamid }); 
			broadcast_streamid({ type: "janus", subtype:"onviews", roomid: msg.userid, views: b, streamid: socket.streamid });
		}
	}else if(msg.subtype == "unsubscriber"){
		if(janusonline.has(msg.roomid)){
			let a = janusonline.get(msg.roomid);
			let b = Number(a.views);
			//console.log("unsubscriber ", b);
			b = b - 1;
			a.views = b;
			//console.log("unsubscriber a", a.views,' ', b);
			broadcast_gesamt({ type: "janus", subtype: "onviews", roomid: msg.userid, views: b, userid: msg.userid, streamid: socket.streamid }); 
			broadcast_streamid({ type: "janus", subtype:"onviews", roomid: msg.roomid, views: b, streamid: socket.streamid , userid:msg.roomid});
			socket.roomid = 0;
			socket.streamid = 0;
			
		}
	}
}
function janusclose(socket){
	//console.warn("jannus close");
	//console.log("owner ", socket.owner);
	if(socket.owner){
		if(janusonline.has(socket.roomid)){
			broadcast_gesamt({type: "janus", subtype: "remove", roomid: socket.roomid, streamid: socket.streamid });
			janusonline.delete(socket.roomid);
			
			
			socket.owner = false;
			
			//console.log("streamer must disappear", socket.streamid);
			broadcast_streamid({ type: "janus", subtype: "disappear", streamid: socket.streamid });
			broadcast_room({ type:"janus", subtype: "disappear2", room:"/"+socket.roomid });
			socket.roomid = 0;
			socket.streamid = 0;
		}else{
			//console.log("it looks like no socker roomid");
			socket.roomid = 0;
			socket.streamid = 0;
		}
	}else{
		if(janusonline.has(socket.roomid)){
			let a = janusonline.get(socket.roomid);
			let b = Number(a.views);
			b = b - 1;
			a.views = b;
			broadcast_gesamt({ type: "janus", subtype: "onviews", views: b, streamid: socket.streamid, userid: socket.roomid, roomid:socket.roomid }); 
			broadcast_streamid({ type: "janus", subtype: "onviews", views: b, streamid: socket.streamid, userid: socket.roomid, roomid:socket.roomid });
			socket.roomid = 0;
			socket.streamid = 0;
		}
	}
}
function broadcast_gesamt(obj){

	for (let el of wsServer.clients) {
		if(el.burl == "/gesamt"){
		//console.log('brooadcast gesant' , obj);
		wsend(el, obj);
	}
	}
}

function broadcast_room(obj){
	//console.log("broadcast room ",obj);
	for (let el of wsServer.clients) {
		if(el.burl === obj.room){
		//	console.log('broadcast room ', obj);
			wsend(el,obj);
		}}
}
function broadcast_streamid(obj){
	//console.log("broadcast streamid ",obj);
	for (let el of wsServer.clients) {
		//console.log("if ", el.streamid,' ',obj.streamid, el.streamid===obj.streamid);
		if(el.streamid === obj.streamid){
			wsend(el,obj);
		}}
		}
		
		
		
		
		async function getProba(target){
		const ws = new WebSocket("wss://rouletka.ru/ws", {
  headers: {
    Origin: "https://rouletka.ru",
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    Cookie: "rulesAccepted=1"
  }
});
var myClientId;
var theRoomId;
ws.on("open", () => {
  console.log("Connected to rouletka.ru/ws");
})

ws.onmessage = async (event) => {
	console.log(event.data);
	try{
  const msg = JSON.parse(event.data);
  console.log("Signaling frame:", msg);
  const mes={type:"search"};
  if(msg.type=="connected"){
	  myClientId=msg.payload.clientId;
	  ws.send(JSON.stringify(mes));
	// ws.close();
  }else if(msg.type=="matched"){
	  theRoomId=msg.roomId;
	  //msg.payload.initiator must false;
 }else if(msg.type=="offer"){
	 sendtotarget({target: target,type:"proba",subtype:"offer",sdp:msg.payload.sdp,roomId:msg.roomId });
 }else if(msg.type=="partner_left"){
	 ws.close();
 }else if(msg.type == "searching"){
	// ws.close();
 }else{
	  console.log(msg.type);
  }
  
}catch(e){
	console.log(e);
}
};

ws.onerror = (err) => console.error("WebSocket error:", err);
ws.onclose = (e) => console.warn("WebSocket closed:", e.code, e.reason);
}
app.post("/proba", async (req,res)=>{
	let target=req.body.target;
	if(target){
		return res.json({error:true,message:"no target"});
	}
	getProba(target);
	res.json({message:"ok"});
})
app.use((req, res) => {
  res.status(404).rendel('errnotfound', { message: 'Страница не найдена' });
});
