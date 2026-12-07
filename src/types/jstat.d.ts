declare module "jstat" {
  interface StudentTDistribution {
    cdf(x: number, df: number): number;
    inv(p: number, df: number): number;
    pdf(x: number, df: number): number;
  }

  const jStat: {
    studentt: StudentTDistribution;
  };

  export { jStat };
  export default jStat;
}
