// Only the publishable key is shipped. The database checks every request with RLS.
(() => {
  let pending;
  window.zhuxueAuth = {
    client() {
      if (!pending) pending = new Promise((resolve, reject) => {
        const config=window.ZHUXUE_AUTH_CONFIG;
        if(!config?.url||!config?.key){reject(new Error('登入服務尚未設定'));return}
        const make=()=>resolve(window.supabase.createClient(config.url,config.key,{auth:{storageKey:'zhuxue-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}));
        if(window.supabase?.createClient){make();return}
        const script=document.createElement('script');
        // The login page and the study page are in the same directory.
        script.src='supabase-2.121.0.js';script.onload=make;script.onerror=()=>reject(new Error('無法載入登入服務'));
        document.head.appendChild(script);
      }).catch(error=>{pending=null;throw error});
      return pending;
    },
    async member(client) {
      const {data,error}=await client.auth.getUser();
      if(error||!data?.user)return null;
      const result=await client.from('study_members').select('enabled').eq('email',data.user.email.toLowerCase()).maybeSingle();
      if(result.error)throw result.error;
      return result.data?.enabled?data.user:null;
    }
  };
})();
