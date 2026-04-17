const API = "https://your-backend-url.onrender.com/api";

let balance = 0;
let userId = localStorage.getItem("userId") || "demo";

function add(msg,type="bot"){
const chat=document.getElementById("chat");
if(!chat) return;
const div=document.createElement("div");
div.innerText=msg;
div.className=type;
chat.appendChild(div);
}

function sendMessage(){
const input=document.getElementById("input");
add(input.value,"user");
handle(input.value);
input.value="";
}

function handle(text){
text=text.toLowerCase();

if(text.includes("buy")){
let network=text.includes("mtn")?"MTN":"Telecel";
let phone=text.match(/\d{10}/)?.[0];
if(!phone){add("Enter phone");return;}
buy(network,5,phone);
}
else{
ai(text);
}
}

async function buy(network,amount,phone){
add("Processing...");

const res=await fetch(API+"/data/buy",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({userId,network,phone})
});

const data=await res.json();
if(res.ok){
balance=data.balance;
document.getElementById("balance").innerText="GHS "+balance;
add("Success");
loadTx();
}else add("Failed");
}

async function loadTx(){
const res=await fetch(API+"/transactions/"+userId);
const data=await res.json();

const table=document.getElementById("txTable");
if(!table) return;

table.innerHTML=data.map(t=>
`<tr><td>${t.network}</td><td>${t.amount}</td><td>${t.status}</td></tr>`
).join("");
}

function quickBuy(n,p){
let phone=prompt("Phone:");
buy(n,p,phone);
}

async function ai(msg){
const res=await fetch(API+"/chat",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({message:msg})
});

const d=await res.json();
add(d.reply);
}

function setMode(mode){
localStorage.setItem("mode",mode);
document.getElementById("onboard").classList.add("hidden");
}

function init(){
setTimeout(()=>document.getElementById("onboard")?.classList.remove("hidden"),500);
loadTx();
setInterval(()=>loadTx(),5000);
}

init();
