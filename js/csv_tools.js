
window.exportExpensesCSV=function(){
 const rows=(WW.expenses||[]);
 let csv='date,category,amount\n'+rows.map(r=>`${r.date},${r.category},${r.amount}`).join('\n');
 const blob=new Blob([csv],{type:'text/csv'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob); a.download='expenses.csv'; a.click();
}
