const STORAGE_KEY = "nkust_exchange_redesign_v1";
const SESSION_KEY = "nkust_exchange_session_v1";
const seedBooks = [
 {id:"B001",title:"工程數學",author:"Erwin Kreyszig",isbn:"978-986-",category:"數學",price:350,condition:"良好",campus:"建工校區",note:"少量筆記，內容完整",owner:"demo@nkust.edu.tw",ownerName:"示範同學",status:"可交換",queue:[]},
 {id:"B002",title:"電路學",author:"James W. Nilsson",isbn:"978-986-",category:"電機・電子",price:280,condition:"普通",campus:"建工校區",note:"有部分螢光筆標記",owner:"demo@nkust.edu.tw",ownerName:"示範同學",status:"可交換",queue:[]},
 {id:"B003",title:"電子學",author:"Sedra / Smith",isbn:"978-986-",category:"電機・電子",price:320,condition:"近全新",campus:"燕巢校區",note:"保存良好",owner:"demo2@nkust.edu.tw",ownerName:"電機系同學",status:"可交換",queue:[]},
 {id:"B004",title:"Python 程式設計",author:"Eric Matthes",isbn:"978-986-",category:"資訊・程式設計",price:250,condition:"良好",campus:"建工校區",note:"適合初學者",owner:"demo3@nkust.edu.tw",ownerName:"資工系同學",status:"可交換",queue:[]},
 {id:"B005",title:"資料結構",author:"林偉",isbn:"978-986-",category:"資訊・程式設計",price:400,condition:"有筆記／劃線",campus:"第一校區",note:"章節重點有整理",owner:"demo4@nkust.edu.tw",ownerName:"同學 A",status:"洽談中",queue:[]},
 {id:"B006",title:"普通物理",author:"Halliday",isbn:"978-986-",category:"物理",price:0,condition:"良好",campus:"建工校區",note:"希望送給有需要的同學",owner:"demo5@nkust.edu.tw",ownerName:"同學 B",status:"可交換",queue:[]}
];
let state = loadState();
let currentUser = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
let selectedCategory = "全部教科書";
let selectedStatus = "全部";
let authMode = "login";
let toastTimer;

function loadState(){try{const s=JSON.parse(localStorage.getItem(STORAGE_KEY));if(s&&Array.isArray(s.books))return s;}catch(e){}return {books:seedBooks,users:[]};}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function saveSession(){if(currentUser)localStorage.setItem(SESSION_KEY,JSON.stringify(currentUser));else localStorage.removeItem(SESSION_KEY);renderHeader();}
function escapeHTML(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
function openModal(id){document.getElementById(id).classList.remove("hidden");}
function closeModal(id){document.getElementById(id).classList.add("hidden");}
function requireLogin(){if(!currentUser){openAuth("login");toast("請先登入展示帳戶");return false;}return true;}
function renderHeader(){const greeting=document.getElementById("userGreeting"),login=document.getElementById("loginOpenBtn"),logout=document.getElementById("logoutBtn");if(currentUser){greeting.textContent=`嗨，${currentUser.name}`;login.classList.add("hidden");logout.classList.remove("hidden");}else{greeting.textContent="";login.classList.remove("hidden");logout.classList.add("hidden");}}
function renderBooks(){
 const q=document.getElementById("searchInput").value.trim().toLowerCase();
 let books=state.books.filter(b=>{
  const text=[b.title,b.author,b.isbn,b.category,b.campus].join(" ").toLowerCase();
  return (!q||text.includes(q))&&(selectedCategory==="全部教科書"||b.category===selectedCategory)&&(selectedStatus==="全部"||b.status===selectedStatus);
 });
 const sort=document.getElementById("sortSelect").value;
 if(sort==="priceLow")books.sort((a,b)=>a.price-b.price);else if(sort==="priceHigh")books.sort((a,b)=>b.price-a.price);else books.sort((a,b)=>b.id.localeCompare(a.id));
 document.getElementById("allCount").textContent=state.books.length;
 document.getElementById("resultCount").textContent=`目前 ${books.length} 本教科書`;
 const grid=document.getElementById("bookGrid");grid.innerHTML="";
 document.getElementById("emptyState").classList.toggle("hidden",books.length!==0);
 books.forEach((b,i)=>{
  const card=document.createElement("article");card.className="book-card";
  const palette=["#315846","#c87950","#7b8060","#555e78","#a28c65"];
  const color=palette[i%palette.length];
  card.innerHTML=`<div class="book-visual" style="--book-color:${color}"><span>${escapeHTML(b.title)}</span><small class="book-status">${escapeHTML(b.status)}</small></div>
   <div class="book-body"><span class="book-category">${escapeHTML(b.category)}</span><h3>${escapeHTML(b.title)}</h3><span class="book-author">${escapeHTML(b.author||"作者未填")} · ${escapeHTML(b.condition)}</span>
   <div class="book-meta"><span>${escapeHTML(b.campus)}</span><span>刊登者：${escapeHTML(b.ownerName)}</span></div>
   <div class="book-price">${b.price===0?"免費":`NT$ ${Number(b.price).toLocaleString("zh-TW")}`}</div>
   <div class="book-actions"><button class="primary" data-action="queue" data-id="${b.id}" ${b.status==="已交換"?"disabled":""}>提出交換意願</button><button data-action="detail" data-id="${b.id}">書籍資訊</button></div></div>`;
  grid.appendChild(card);
 });
}
function openAuth(mode){authMode=mode;document.getElementById("authTitle").textContent=mode==="login"?"歡迎回來。":"建立你的帳戶。";document.getElementById("authIntro").textContent=mode==="login"?"使用你的高科大信箱登入展示平台。":"建立一個課堂展示用帳戶，開始交換教科書。";document.getElementById("authName").classList.toggle("hidden",mode==="login");document.getElementById("authName").required=mode==="register";document.getElementById("authSubmit").textContent=mode==="login"?"登入平台 ↗":"建立帳戶 ↗";document.getElementById("switchAuthBtn").textContent=mode==="login"?"還沒有帳戶？建立展示帳戶":"已經有帳戶？返回登入";openModal("authModal");}
function handleAuth(e){e.preventDefault();const name=document.getElementById("authName").value.trim();const email=document.getElementById("authEmail").value.trim().toLowerCase();const password=document.getElementById("authPassword").value;if(!/@nkust\.edu\.tw$/i.test(email)){toast("請使用 @nkust.edu.tw 結尾的信箱格式");return;}if(password.length<4){toast("密碼至少需要 4 個字元");return;}
 if(authMode==="register"){if(state.users.some(u=>u.email===email)){toast("這個信箱已建立帳戶，請直接登入");return;}const user={name,email,password};state.users.push(user);saveState();currentUser={name,email};}
 else{const user=state.users.find(u=>u.email===email&&u.password===password);if(!user){toast("帳號或密碼不正確，若尚未註冊請先建立帳戶");return;}currentUser={name:user.name,email:user.email};}
 saveSession();closeModal("authModal");document.getElementById("authForm").reset();toast(`歡迎加入，高科大同學 ${currentUser.name}！`);
}
function addBook(e){e.preventDefault();if(!requireLogin())return;const id="B"+String(Date.now()).slice(-8);state.books.unshift({id,title:document.getElementById("bookTitle").value.trim(),author:document.getElementById("bookAuthor").value.trim(),isbn:document.getElementById("bookIsbn").value.trim(),category:document.getElementById("bookCategory").value,price:Number(document.getElementById("bookPrice").value),condition:document.getElementById("bookCondition").value,campus:document.getElementById("bookCampus").value,note:document.getElementById("bookNote").value.trim(),owner:currentUser.email,ownerName:currentUser.name,status:"可交換",queue:[]});saveState();renderBooks();closeModal("bookModal");document.getElementById("bookForm").reset();toast("刊登成功！你的教科書已上架。");}
function joinQueue(id){if(!requireLogin())return;const b=state.books.find(x=>x.id===id);if(!b)return;if(b.owner===currentUser.email){toast("這是你刊登的書籍");return;}if(b.queue.some(x=>x.email===currentUser.email)){toast("你已經提出過交換意願");return;}b.queue.push({name:currentUser.name,email:currentUser.email,at:new Date().toISOString()});saveState();toast(`已加入「${b.title}」的交換意願名單，目前第 ${b.queue.length} 位`);}
function showDetail(id){const b=state.books.find(x=>x.id===id);if(!b)return;alert(`書名：${b.title}\n作者：${b.author||"未提供"}\nISBN：${b.isbn||"未提供"}\n分類：${b.category}\n書況：${b.condition}\n價格：${b.price===0?"免費":"NT$ "+b.price}\n校區：${b.campus}\n刊登者：${b.ownerName}\n備註：${b.note||"無"}\n目前交換意願：${b.queue.length} 人`);}
function showMyExchange(){if(!requireLogin())return;const owned=state.books.filter(b=>b.owner===currentUser.email);const joined=state.books.filter(b=>b.queue.some(q=>q.email===currentUser.email));const content=document.getElementById("queueContent");document.getElementById("queueTitle").textContent=`${currentUser.name} 的交換紀錄`;content.innerHTML="";
 const addSection=(title,arr,owner)=>{const h=document.createElement("h3");h.style.cssText="font:700 16px var(--serif);margin:20px 0 8px";h.textContent=title;content.appendChild(h);if(!arr.length){const p=document.createElement("p");p.style.cssText="color:var(--muted);font-size:12px";p.textContent="目前沒有紀錄";content.appendChild(p);return;}arr.forEach(b=>{const row=document.createElement("div");row.className="queue-entry";row.innerHTML=`<div><b>${escapeHTML(b.title)}</b><small>${owner?`交換意願 ${b.queue.length} 人 · ${escapeHTML(b.status)}`:`刊登者：${escapeHTML(b.ownerName)} · ${escapeHTML(b.status)}`}</small></div><div>${owner?`<button data-owner="${b.id}">查看名單</button>`:`<button data-cancel="${b.id}">取消意願</button>`}</div>`;content.appendChild(row);});};
 addSection("我刊登的教科書",owned,true);addSection("我提出的交換意願",joined,false);openModal("queueModal");
}
function cancelInterest(id){const b=state.books.find(x=>x.id===id);if(!b)return;b.queue=b.queue.filter(x=>x.email!==currentUser.email);saveState();showMyExchange();toast("已取消交換意願");}
function viewApplicants(id){const b=state.books.find(x=>x.id===id);if(!b)return;const names=b.queue.length?b.queue.map((q,i)=>`${i+1}. ${q.name}`).join("\n"):"目前還沒有人提出交換意願";alert(`${b.title}｜交換意願名單（依 FIFO 順序）\n\n${names}`);}
function markExchanged(id){const b=state.books.find(x=>x.id===id);if(!b||b.owner!==currentUser.email)return;b.status="已交換";saveState();showMyExchange();renderBooks();toast("已將書籍標記為已交換");}

document.getElementById("loginOpenBtn").addEventListener("click",()=>openAuth("login"));
document.getElementById("logoutBtn").addEventListener("click",()=>{currentUser=null;saveSession();toast("已登出");});
document.getElementById("switchAuthBtn").addEventListener("click",()=>openAuth(authMode==="login"?"register":"login"));
document.getElementById("authForm").addEventListener("submit",handleAuth);
document.getElementById("bookForm").addEventListener("submit",addBook);
document.getElementById("listBookBtn").addEventListener("click",()=>requireLogin()&&openModal("bookModal"));
document.getElementById("listBookHero").addEventListener("click",()=>requireLogin()&&openModal("bookModal"));
document.getElementById("closingListBtn").addEventListener("click",()=>requireLogin()&&openModal("bookModal"));
document.getElementById("emptyListBtn").addEventListener("click",()=>requireLogin()&&openModal("bookModal"));
document.getElementById("myExchangeBtn").addEventListener("click",showMyExchange);
document.getElementById("searchBtn").addEventListener("click",renderBooks);
document.getElementById("searchInput").addEventListener("input",renderBooks);
document.getElementById("sortSelect").addEventListener("change",renderBooks);
document.querySelectorAll(".category-btn").forEach(btn=>btn.addEventListener("click",()=>{selectedCategory=btn.dataset.category;document.querySelectorAll(".category-btn").forEach(x=>x.classList.toggle("active",x===btn));renderBooks();}));
document.querySelectorAll(".filter-chip").forEach(btn=>btn.addEventListener("click",()=>{selectedStatus=btn.dataset.status;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===btn));renderBooks();}));
document.getElementById("bookGrid").addEventListener("click",e=>{const btn=e.target.closest("button");if(!btn)return;if(btn.dataset.action==="queue")joinQueue(btn.dataset.id);if(btn.dataset.action==="detail")showDetail(btn.dataset.id);});
document.getElementById("queueContent").addEventListener("click",e=>{const c=e.target.closest("[data-cancel]");const a=e.target.closest("[data-owner]");if(c)cancelInterest(c.dataset.cancel);if(a)viewApplicants(a.dataset.owner);});
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>closeModal(btn.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(bg=>bg.addEventListener("click",e=>{if(e.target===bg)bg.classList.add("hidden");}));
document.getElementById("mobileMenuBtn").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
renderHeader();renderBooks();
