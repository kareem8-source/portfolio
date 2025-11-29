// كلمات تحفيز يومية جديدة
const motivations = [
  "ابدأ يومك بحماس ونجاح!",
  "كل مهمة تكملها تقربك من هدفك.",
  "لا تؤجل عمل اليوم لالغد.",
  "التركيز يصنع الفرق.",
  "ثق بنفسك وابدأ الآن.",
  "كل يوم جديد فرصة جديدة.",
  "تنظيم الوقت سر النجاح.",
  "ابدأ صغيراً، اكمل كبيراً.",
  "المهام الصغيرة تصنع الانجازات الكبيرة.",
  "ركز على خطوة واحدة في كل مرة."
];
document.getElementById('motivation').innerText = motivations[Math.floor(Math.random()*motivations.length)];

// To-Do List Elements
const taskInput = document.getElementById('taskInput');
const taskTime = document.getElementById('taskTime');
const taskPriority = document.getElementById('taskPriority');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const notificationSound = document.getElementById('notificationSound');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
tasks.forEach(task => addTaskToDOM(task.text, task.time, task.priority, task.completed));

addTaskBtn.addEventListener('click', () => {
  const text = taskInput.value.trim();
  const time = taskTime.value;
  const priority = taskPriority.value;
  if(text === '') return;
  addTaskToDOM(text, time, priority);
  tasks.push({text, time, priority, completed:false});
  sortTasks();
  updateTaskStorage();
  taskInput.value = '';
  taskTime.value = '';
  taskPriority.value = 'normal';
});

// إضافة المهام للDOM
function addTaskToDOM(text, time, priority='normal', completed=false){
  const li = document.createElement('li');
  li.classList.add(priority);
  if(completed) li.classList.add('completed');
  li.innerHTML = `<span>${text} ${time ? '('+time+')':''}</span> 
                  <div>
                    <button class="completeBtn">✔</button> 
                    <button class="deleteBtn">✖</button>
                  </div>`;
  taskList.appendChild(li);

  highlightUpcomingTask(li, time);

  li.querySelector('.completeBtn').addEventListener('click', ()=>{
    li.classList.toggle('completed');
    sortTasks();
    updateTaskStorage();
  });

  li.querySelector('.deleteBtn').addEventListener('click', ()=>{
    li.remove();
    updateTaskStorage();
  });

  sortTasks();
}

// تحديث LocalStorage
function updateTaskStorage(){
  const updatedTasks = [];
  taskList.querySelectorAll('li').forEach(li=>{
    const text = li.querySelector('span').innerText.replace(/\(\d{2}:\d{2}\)/,'').trim();
    const timeMatch = li.querySelector('span').innerText.match(/\((\d{2}:\d{2})\)/);
    const time = timeMatch ? timeMatch[1] : '';
    let priority = 'normal';
    if(li.classList.contains('important')) priority='important';
    if(li.classList.contains('urgent')) priority='urgent';
    const completed = li.classList.contains('completed');
    updatedTasks.push({text, time, priority, completed});
  });
  localStorage.setItem('tasks', JSON.stringify(updatedTasks));
}

// ترتيب المهام حسب الوقت والأولوية
function sortTasks(){
  const items = Array.from(taskList.querySelectorAll('li'));
  items.sort((a,b)=>{
    const priorityOrder = {'urgent':1,'important':2,'normal':3};
    const aPri = priorityOrder[a.classList.contains('urgent')?'urgent':a.classList.contains('important')?'important':'normal'];
    const bPri = priorityOrder[b.classList.contains('urgent')?'urgent':b.classList.contains('important')?'important':'normal'];
    const aTime = a.querySelector('span').innerText.match(/\((\d{2}:\d{2})\)/)?.[1] || '99:99';
    const bTime = b.querySelector('span').innerText.match(/\((\d{2}:\d{2})\)/)?.[1] || '99:99';
    return aPri - bPri || aTime.localeCompare(bTime);
  });
  items.forEach(item => taskList.appendChild(item));
}

// الوضع الليلي/النهاري
const modeToggle = document.getElementById('modeToggle');
if(localStorage.getItem('mode') === 'dark'){
  document.body.classList.add('dark-mode');
  modeToggle.textContent = '☀';
} else {
  document.body.classList.remove('dark-mode');
  modeToggle.textContent = '🌙';
}
modeToggle.addEventListener('click', ()=>{
  document.body.classList.toggle('dark-mode');
  if(document.body.classList.contains('dark-mode')){
    modeToggle.textContent = '☀';
    localStorage.setItem('mode', 'dark');
  } else {
    modeToggle.textContent = '🌙';
    localStorage.setItem('mode', 'light');
  }
});

// Scroll to FAQ
document.getElementById('faqBtn').addEventListener('click', ()=>{
  document.getElementById('faqSection').scrollIntoView({behavior:'smooth'});
});

// Scroll to Support
document.getElementById('supportBtn').addEventListener('click', ()=>{
  document.getElementById('supportSection').scrollIntoView({behavior:'smooth'});
});

// FAQ Toggle
document.querySelectorAll('.faq-toggle').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const answer = btn.nextElementSibling;
    answer.style.display = answer.style.display === 'block' ? 'none' : 'block';
  });
});

// أزرار الدعم كلها توديه واتساب
document.querySelectorAll('.support-buttons a, .support-buttons button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    window.open('https://wa.me/201014830579','_blank');
  });
});

// Notifications + تذكير ذكي + صوت
function highlightUpcomingTask(li, time){
  if(!time) return;
  const now = new Date();
  const [h,m] = time.split(':');
  const taskDate = new Date();
  taskDate.setHours(h, m, 0, 0);

  const diff = (taskDate - now) / 1000 / 60; // دقائق
  if(diff > 0 && diff <= 30 && !li.classList.contains('completed')){
    li.classList.add('upcoming');

    if("Notification" in window){
      Notification.requestPermission().then(permission=>{
        if(permission === "granted"){
          new Notification("تذكير بالمهمة!", {
            body: `المهمة "${li.querySelector('span').innerText}" على وشك الوصول للوقت!`,
            icon: ""
          });
        }
      });
    }
    notificationSound.play();
  }
}

// تحقق لكل المهام عند تحميل الصفحة
taskList.querySelectorAll('li').forEach(li=>{
  const timeMatch = li.querySelector('span').innerText.match(/\((\d{2}:\d{2})\)/);
  if(timeMatch) highlightUpcomingTask(li, timeMatch[1]);
});

// تحقق كل دقيقة
setInterval(()=>{
  taskList.querySelectorAll('li').forEach(li=>{
    const timeMatch = li.querySelector('span').innerText.match(/\((\d{2}:\d{2})\)/);
    if(timeMatch) highlightUpcomingTask(li, timeMatch[1]);
  });
}, 60000);

// تذكير عند فتح/إغلاق المتصفح
window.addEventListener('focus', ()=>{ taskList.querySelectorAll('li').forEach(li=>{ const timeMatch = li.querySelector('span').innerText.match(/\((\d{2}:\d{2})\)/); if(timeMatch) highlightUpcomingTask(li, timeMatch[1]); }); });
