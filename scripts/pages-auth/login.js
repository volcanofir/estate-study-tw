(() => {
 const form=document.getElementById('login-form'),status=document.getElementById('login-status'),submit=document.getElementById('login-submit'),pass=document.getElementById('password'),toggle=document.getElementById('toggle-password');
 const say=(s,info=false)=>{status.textContent=s;status.classList.toggle('info',info)};
 const enter=()=>location.replace('study.html');
 toggle.addEventListener('click',()=>{const reveal=pass.type==='password';pass.type=reveal?'text':'password';toggle.textContent=reveal?'隱藏':'顯示';toggle.setAttribute('aria-label',reveal?'隱藏密碼':'顯示密碼');toggle.setAttribute('aria-pressed',String(reveal))});
 let checking=true;submit.disabled=true;
 (async()=>{try{const client=await zhuxueAuth.client();const {data}=await client.auth.getSession();if(data.session){if(await zhuxueAuth.member(client)){enter();return}await client.auth.signOut({scope:'local'});say('此帳號未獲授權。')}}catch{say('無法連線登入服務，請稍後再試。')}finally{checking=false;submit.disabled=false}})();
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(checking)return;checking=true;submit.disabled=true;say('驗證帳號中…',true);
  try{
   const client=await zhuxueAuth.client(),username=document.getElementById('username').value.trim().toLowerCase();
   if(username!=='volcanomap'){say('登入失敗，請確認帳號與密碼。');return}
   const email=username+'@zhuxue.invalid';
   const {error}=await client.auth.signInWithPassword({email,password:pass.value});
   if(error){say('登入失敗，請確認帳號、密碼及帳號是否已啟用。');return}
   if(!await zhuxueAuth.member(client)){await client.auth.signOut({scope:'local'});say('此帳號未獲授權，請聯絡管理者。');return}
   pass.value='';enter();
  }catch{say('無法連線登入服務，請稍後重試。')}
  finally{checking=false;submit.disabled=false}
 });
})();
