export function score(params: {
  amount: boolean;
  time: boolean;
  beneficiary: boolean;
  enrollment: boolean;
}): number {
  return (params.amount ? 35 : 0)
       + (params.time ? 20 : 0)
       + (params.beneficiary ? 25 : 0)
       + (params.enrollment ? 20 : 0);
}
