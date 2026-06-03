
(function(){
window.WealthWiseV8 = {
 version:'8.0',
 features:[
 'Financial Health Score','Net Worth Tracker','Smart Search','Quick Actions',
 'Goal Streaks','Subscription Tracker','Cashflow Forecast',
 'Theme Manager','Achievements','Executive Dashboard'
 ]
};

document.addEventListener('DOMContentLoaded',()=>{
 const btn=document.createElement('button');
 btn.innerText='⬆';
 btn.style='position:fixed;bottom:20px;right:20px;z-index:9999;padding:10px;';
 btn.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
 document.body.appendChild(btn);

 const search=document.createElement('input');
 search.placeholder='Search WealthWise...';
 search.style='position:fixed;top:10px;right:10px;z-index:9999;padding:8px;max-width:220px;';
 document.body.appendChild(search);
});
})();
