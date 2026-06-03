
window.generateAISpendingInsights=function(){
 const exp=(window.WW?.expenses||[]);
 const total=exp.reduce((a,b)=>a+(b.amount||0),0);
 return `AI Insight: Total tracked spending is ${total}. Focus on top categories and recurring expenses.`;
}
