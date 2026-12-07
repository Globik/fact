function openClaim(el){
	let l=document.forms.reportform;
	//alert(l);
	if(l){
		l.addEventListener('submit',sendAbuse);
	window.location.href="#abuse";
    }
}
async function sendAbuse(ev){
	ev.preventDefault();
	//alert(ev.target.reason.value);
	if(!ev.target.reason.value){
		note({content:"Выберите причину",type:"warn",time:5});
		return;
	}
	try{
		let a=await fetch("/sendAbuse", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
      },
    body: JSON.stringify({txt:ev.target.reason.value})
    });
    
    if(a.ok){
		let b=await a.json();
		if(b.error){
			note({content:b.message,type:"warn",time:5});
			return;
		}
		note({content:b.message,type:"info",time:5});
	}
	}catch(e){
		note({content:e,type:"error",time:5});
	}finally{
		window.location.href="#";
	}
}
