let db = JSON.parse(localStorage.getItem('DT')) || [];
let user = localStorage.getItem('USER');

let alarmPlaying = false;
let currentMed = null;
let audioCtx;

// LOGIN
if(user){
document.getElementById("loginPage").style.display="none";
document.getElementById("app").style.display="block";
document.getElementById("user").innerText = user;
}

function login(){
let name = document.getElementById("username").value;
if(!name) return;
localStorage.setItem("USER",name);
location.reload();
}

// ALARM SOUND
function playAlarm(){
if(alarmPlaying) return;

alarmPlaying = true;

audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let osc = audioCtx.createOscillator();
let gain = audioCtx.createGain();

osc.frequency.value = 1000;
gain.gain.value = 0.3;

osc.connect(gain);
gain.connect(audioCtx.destination);

osc.start();

setTimeout(()=>{
osc.stop();
alarmPlaying = false;
},60000);
}

// STOP
function stopAlarm(){
alarmPlaying = false;
audioCtx.close();
document.getElementById("alarmBox").style.display="none";
}

// SNOOZE
function snooze(){
if(currentMed){
let d = new Date();
d.setMinutes(d.getMinutes()+5);

let t = d.getHours().toString().padStart(2,'0') + ":" +
        d.getMinutes().toString().padStart(2,'0');

currentMed.time = t;
save();
render();
}

stopAlarm();
}

// CLOCK
setInterval(()=>{
let now = new Date();
document.getElementById("clock").innerText = now.toLocaleTimeString();

let t = now.getHours().toString().padStart(2,'0') + ":" +
        now.getMinutes().toString().padStart(2,'0');

db.forEach(m=>{
if(m.time===t && !m.done && !alarmPlaying){
currentMed = m;
playAlarm();

document.getElementById("alarmText").innerText = "💊 Take " + m.name;
document.getElementById("alarmBox").style.display="block";
}
});

},1000);

// BASIC FUNCTIONS
function add(){
let n=document.getElementById("m-n").value;
let t=document.getElementById("m-t").value;
if(!n||!t)return;

db.push({id:Date.now(),name:n,time:t,done:false});
save();render();
}

function toggle(id){
db=db.map(m=>m.id===id?{...m,done:!m.done}:m);
save();render();
}

function del(id){
if(confirm("Delete?")){
db=db.filter(m=>m.id!==id);
save();render();
}
}

function render(){
let l=document.getElementById("list");
l.innerHTML="";
db.forEach(m=>{
let d=document.createElement("div");
d.className="card "+(m.done?"done":"");
d.innerHTML=`
<div>${m.name} (${m.time})</div>
<div>
<button onclick="toggle(${m.id})">✔</button>
<button onclick="del(${m.id})">❌</button>
</div>`;
l.appendChild(d);
});
updateUI();
}

function updateUI(){
let done=db.filter(m=>m.done).length;
let total=db.length;
let percent=total?Math.round(done/total*100):0;

document.getElementById("percent").innerText=percent+"%";
document.getElementById("bar-fill").style.width=percent+"%";
}

function save(){
localStorage.setItem("DT",JSON.stringify(db));
}

render();