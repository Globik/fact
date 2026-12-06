const { sendmessage } = require('../libs/maxbot.js');
const map = new Map();
  map.set("smash_hit",{scripts:['smash_hit.js'], css:['smash_hit.css']});
 // map.set("smash_hit_1",{scripts:['game_1.js'],css:['game.css']})
	const games = function(app){
	app.get('/games', async(req, res)=>{
	// sendmessage({format:"html", txt: "Jemand in games" });
	//console.log('games');
	res.rendel('games', {});
	});
	app.get("/games/:name", async (req, res)=>{
		try{
		let a = map.get(req.params.name);
		//sendmessage({format:"html", txt: "Jemand in " + req.params.name });
		res.rendel(req.params.name, { gamename:req.params.name,scripts:(a?a.scripts:undefined), css:(a?a.css:undefined)});
	}catch(e){
		res.json({error:true,message:e});
	}
	})
	app.get('/ar', async (req,res)=>{
		res.rendel('ar',{});
	})
	app.get('/rouletka',async(req,res)=>{
		//sendmessage({format:"html", txt: "Jemand in rouletka" });
		res.rendel('chatrul',{});
	})
	}
	module.exports = games;
