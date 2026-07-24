export function score(s:{amount:boolean;time:boolean;beneficiary:boolean;enrollment:boolean}){
 return (s.amount?35:0)+(s.time?20:0)+(s.beneficiary?25:0)+(s.enrollment?20:0);
}
