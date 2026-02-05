let theme='light';
let contacts = JSON.parse(localStorage.getItem('contacts'));

if(!contacts || contacts.length === 0){
  contacts = [
   {
    id:1,
    name:'Alice Johnson',
    phone:'+1 555 123 4567',
    email:'alice@email.com',
    work:'Software Engineer',
    notes:'Met at conference',
    fav:false
   },
   {
    id:2,
    name:'Bob Wilson',
    phone:'+1 555 234 5678',
    email:'bob@email.com',
    work:'Manager',
    notes:'',
    fav:false
   },
   {
    id:3,
    name:'Mark Smith',
    phone:'+1 555 345 6789',
    email:'mark@email.com',
    work:'Designer',
    notes:'Gym friend',
    fav:true
   }
  ];
  localStorage.setItem('contacts', JSON.stringify(contacts));
}

function saveToStorage(){
  localStorage.setItem('contacts',JSON.stringify(contacts));
}

/* ================================
   SHARED ADD/EDIT FORM TEMPLATE
================================ */

function renderContactForm(mode, data={}){
  return `
  <div class="add-page ${theme==='dark'?'dark-add':''}">

    <div class="add-topbar">
      <button class="back-btn">←</button>
      <div class="add-title">${mode==='edit'?'Edit Contact':'New Contact'}</div>
      <button id="saveContact" class="save-btn">Save</button>
    </div>

    <div class="add-hero">
      <div class="photo-circle">
        <div class="photo-icon">👤</div>
        <div class="camera-badge">📷</div>
      </div>
      <div class="add-photo-text">Add Photo</div>
    </div>

    <div class="add-form">

      <div class="field">
        <label>Name</label>
        <input id="cName" value="${data.name||''}" placeholder="Enter name">
      </div>

      <div class="field">
        <label>Phone Number *</label>
        <input id="cPhone" value="${data.phone||''}" placeholder="Enter phone number">
      </div>

      <div class="field">
        <label>Email</label>
        <input id="cEmail" value="${data.email||''}" placeholder="Enter email">
      </div>

      <div class="field">
        <label>Work</label>
        <input id="cWork" value="${data.work||''}" placeholder="Enter work/company">
      </div>

      <div class="field">
        <label>Notes</label>
        <textarea id="cNotes" placeholder="Enter notes">${data.notes||''}</textarea>
      </div>

    </div>

  </div>
  `;
}


/* ================================
   RENDER CONTACTS
================================ */

function renderContacts(list=contacts){
  $('#contactList').html('');
  let favs = list.filter(c=>c.fav);
if(favs.length){
  $('#contactList').append(`<div class='alpha'>★ FAVOURITES</div>`);
  favs.forEach(c=>renderContact(c));
}

  let sorted=[...list].sort((a,b)=>a.name.localeCompare(b.name));
  let currentAlpha='';
  sorted.forEach(c=>{
    let alpha=c.name[0]?.toUpperCase()||'#';
    if(alpha!==currentAlpha){
      currentAlpha=alpha;
      $('#contactList').append(`<div class='alpha'>${alpha}</div>`);
    }
    renderContact(c);
  });
}

function renderContact(c){
  $('#contactList').append(`
  <div class='contact' data-id='${c.id}'>
    <div style='display:flex;gap:10px;align-items:center'>
      <div class='avatar'>${c.name.split(' ').map(n=>n[0]).join('')}</div>
      <div>
        <div>${c.name}</div>
        <small>${c.phone}</small>
      </div>
    </div>
    <div class="star ${c.fav?'fav':''}">
  ${c.fav ? '★' : '☆'}
</div>

  </div>`);
}

renderContacts();

/* ================================
   THEME
================================ */

$('#themeToggle').click(()=>{
  if(theme==='light'){
    theme='dark';
    $('body').removeClass('light').addClass('dark');
    $('#themeToggle').text('🌙');
  }else{
    theme='light';
    $('body').removeClass('dark').addClass('light');
    $('#themeToggle').text('☀️');
  }
});

/* ================================
   SEARCH
================================ */

$('#searchInput').on('input',function(){
  let q=$(this).val().toLowerCase();
  let filtered=contacts.filter(c=>
    c.name.toLowerCase().includes(q)||c.phone.includes(q)
  );
  renderContacts(filtered);
});

/* ================================
   FAVORITES (LIST)
================================ */

$(document).on('click','.star',function(e){
  e.stopPropagation();
  let id=$(this).closest('.contact').data('id');
  let c=contacts.find(x=>x.id===id);
  c.fav=!c.fav;
  saveToStorage();
  renderContacts();
});



/* ================================
   DETAILS
================================ */

function openDetails(id){
  let c = contacts.find(x=>x.id===id);

  $('#detailsScreen').data('id',id).html(`
    <div class="details-header">
      <button class="back-btn">←</button>
      <div class="details-actions-top">
        <button id="editBtn">✏️</button>
        <button id="delBtn">🗑️</button>
      </div>
    </div>

    <div class="details-hero">
      <div class="big-avatar">${c.name.split(' ').map(n=>n[0]).join('')}</div>
      <h2>${c.name}</h2>
      <p>${c.phone}</p>
    </div>

    <div class="details-actions">
      <div class="action-btn call" id="callBtn">📞</div>
      <div class="action-btn msg" id="msgBtn">💬</div>
      <button class="fav-btn ${c.fav?'fav':''}">
  ${c.fav ? '★' : '☆'}
</button>

    </div>

    <div class="info-section">
      <div class="info-title">CONTACT INFORMATION</div>
      <div class="info-row">📞 <b>Phone</b><br>${c.phone}</div>
      <div class="info-row">✉️ <b>Email</b><br>${c.email||''}</div>
      <div class="info-row">💼 <b>Work</b><br>${c.work||''}</div>
      <div class="info-row">📝 <b>Notes</b><br>${c.notes||''}</div>
    </div>
  `);

  $('.screen').addClass('hidden');
  $('#detailsScreen').removeClass('hidden');
}

$(document).on('click','.contact',function(){
  let id=$(this).data('id');
  openDetails(id);
});

/* ================================
   FAVORITE (DETAILS)
================================ */

$(document).on('click','.fav-btn',function(){
  let id = $('#detailsScreen').data('id');
  let c = contacts.find(x=>x.id===id);
  c.fav = !c.fav;
  saveToStorage();
  renderContacts();
  openDetails(id);   // refresh UI
});

/* ================================
   ADD CONTACT
================================ */

$('#addBtn').click(function(){
  $('#addScreen')
    .data('mode','add')
    .html(renderContactForm('add'));

  $('.screen').addClass('hidden');
  $('#addScreen').removeClass('hidden');
});

/* ================================
   EDIT CONTACT (SAME UI AS ADD)
================================ */

$(document).on('click','#editBtn',function(){
  let id = $('#detailsScreen').data('id');
  let c = contacts.find(x=>x.id===id);

  $('#addScreen')
    .data('mode','edit')
    .data('id',id)
    .html(renderContactForm('edit',c));

  $('.screen').addClass('hidden');
  $('#addScreen').removeClass('hidden');
});

/* ================================
   SAVE CONTACT (ADD + EDIT)
================================ */

$(document).on('click','#saveContact',function(){

  let mode = $('#addScreen').data('mode') || 'add';
  let id = $('#addScreen').data('id');

  let phone = $('#cPhone').val().trim();
  if(!phone){
    alert('Phone number required');
    return;
  }

  if(mode === 'edit'){
    let c = contacts.find(x=>x.id===id);

    c.name  = $('#cName').val().trim() || phone;
    c.phone = phone;
    c.email = $('#cEmail').val();
    c.work  = $('#cWork').val();
    c.notes = $('#cNotes').val();

  }else{
    let newContact = {
      id: Date.now(),
      name: $('#cName').val().trim() || phone,
      phone: phone,
      email: $('#cEmail').val(),
      work: $('#cWork').val(),
      notes: $('#cNotes').val(),
      fav:false
    };
    contacts.push(newContact);
  }

  saveToStorage();
  renderContacts();
  $('.screen').addClass('hidden');
});

/* ================================
   DELETE CONTACT
================================ */

$(document).on('click','#delBtn',function(){
  let id = $('#detailsScreen').data('id');

  if(confirm('Are you sure you want to delete this contact?')){
    contacts = contacts.filter(c=>c.id!==id);
    saveToStorage();
    renderContacts();
    $('#detailsScreen').addClass('hidden');
  }
});

/* ================================
   MESSAGE
================================ */

$(document).on('click','.msg',function(){
  $('#detailsScreen').addClass('hidden');
  $('#messageScreen').html(`
    <button class='back-btn'>×</button>
    <textarea id='msgBox' placeholder='Type a message...'></textarea>
    <button id='sendBtn' disabled>Send</button>
  `).removeClass('hidden');
});

$(document).on('input','#msgBox',function(){
  if($(this).val().trim()){
    $('#sendBtn').prop('disabled',false).addClass('active');
  }else{
    $('#sendBtn').prop('disabled',true).removeClass('active');
  }
});



$(document).on('click','#sendBtn',function(){
  alert('Message sent');
  $('#messageScreen').addClass('hidden');
});

/* ================================
   BACK BUTTON
================================ */

$(document).on('click','.back-btn',function(){
  $('.screen').addClass('hidden');
});


$(document).on('click','#msgBtn',function(){
  let id = $('#detailsScreen').data('id');
  let c = contacts.find(x=>x.id===id);

  $('#messageScreen').html(`
    <div class="msg-topbar">
      <div class="msg-user">
        <div class="msg-avatar">${c.name.split(' ').map(n=>n[0]).join('')}</div>
        <div class="msg-user-info">
          <div class="msg-name">${c.name}</div>
          <div class="msg-phone">${c.phone}</div>
        </div>
      </div>
      <button class="msg-close">✕</button>
    </div>

    <div class="msg-content" id="msgContent">
      <div class="msg-empty">Start a conversation with ${c.name}</div>
    </div>

    <div class="msg-footer">
      <textarea id="msgBox" placeholder="Type a message..."></textarea>
      <button id="sendBtn" disabled>➤</button>
    </div>
  `);

  $('.screen').addClass('hidden');
  $('#messageScreen').removeClass('hidden');
});


$(document).on('click','#sendBtn',function(){
  let msg = $('#msgBox').val().trim();
  if(!msg) return;

  $('#msgContent .msg-empty').remove();

  $('#msgContent').append(`
    <div class="msg-row sent">
      <div class="msg-bubble">${msg}</div>
    </div>
  `);

  $('#msgBox').val('');
  $('#sendBtn').prop('disabled',true).removeClass('active');

  let box = document.getElementById('msgContent');
  box.scrollTop = box.scrollHeight;
});

$(document).on('click','.msg-close',function(){
  $('#messageScreen').addClass('hidden');
});

$(document).on('click','#callBtn',function(){
  let id = $('#detailsScreen').data('id');
  let c = contacts.find(x=>x.id===id);

  if(c.phone){
    window.location.href = `tel:${c.phone.replace(/\s+/g,'')}`;
  }
});
